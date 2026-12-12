#!/usr/bin/env python3
"""영상 심사단 (표준 라이브러리 + ffmpeg/ffprobe + claude CLI 만 사용).
게이트(check_video.py)를 통과한 영상을 익명의 심사위원 3명이 평가한다. 통과해야만 선생님께 보낸다.
사용법: python3 review_panel.py <영상.mp4> --kind trailer|process|drama [--storyboard storyboard.md] [--out gate/panel_<이름>.md]
출력: 마크다운 한 장(마지막 줄 PASS | REJECT | ESCALATE). 종료코드 PASS=0, 그 외=1.
재제출 횟수는 gate/panel_history.json 에 영상 이름별로 기록(3번째도 REJECT면 ESCALATE).
"""
import argparse, concurrent.futures as cf, json, re, subprocess, sys
from datetime import datetime
from pathlib import Path

HERE = Path(__file__).resolve().parent
FRAMES = 12
MODEL = "sonnet"
MAX_TRIES = 3
PASS_AVG, PASS_ITEM_AVG, FAIL_SCORE = 4.0, 3.5, 2

ITEMS = ["훅/첫 3초", "정보 위계·가독성", "움직임·리듬", "연출·디자인 완성도",
         "소리(음악·목소리, 통계 기준)", "내용 정확성", "아이/사용자 적합성", "오류·어색함 없음"]

PANELS = {
    "trailer": [
        ("가", "AI 활용 교육과정 교수. 대학원 기말 과제로 제출된 영상을 평가한다. 평가표: ① 결과물 디자인이 'AI 기본값'(보라 그라데이션, 둥근 카드 남발, 이모지 장식, 흔한 템플릿 느낌)에서 벗어났는가 ② 기능이 실제 배포 사이트에서 작동하는 모습으로 보이는가 ③ 모바일·빈 화면·오류 상태까지 챙겼는가."),
        ("나", "애플 제품 광고의 호흡을 아는 영상 연출가. 리듬, 정보 위계, 움직임, 과함/지루함을 본다. 장식보다 절제와 한 장면 한 메시지를 중시한다."),
        ("다", "초등 3~4학년 수학 앱을 고르는 학부모. '누구에게 무엇이 좋은 앱인지' 3초 안에 이해되는지, 믿고 아이에게 줄 수 있는지 본다."),
    ],
    "drama": [
        ("가", "초등학교 3학년 담임교사. 수업에 바로 쓸 수 있는가, 수학·생활 내용 오류는 없는가, 아이들에게 해로운 표현은 없는가를 본다."),
        ("나", "초등 3학년 아이(눈높이로 말한다). 재미있는가, 빠져드는가, 목소리가 어색한가, 지루한 곳은 어디인가를 본다."),
        ("다", "영상 연출가. 장면 전환, 컷 리듬, 소리(음악·목소리 균형)를 본다."),
    ],
}
PANELS["process"] = PANELS["trailer"]

KIND_DESC = {
    "trailer": "초등 3학년 수학 학습 RPG 앱의 소개(트레일러) 영상",
    "process": "그 앱을 어떻게 만들었는지 보여 주는 제작 과정 영상(대학원 기말 제출용)",
    "drama": "초등 3학년 수업용 짧은 드라마 영상",
}


def run(cmd):
    p = subprocess.run(cmd, capture_output=True)
    return p.stdout.decode("utf8", "replace") + p.stderr.decode("utf8", "replace")


def duration(video):
    out = run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(video)])
    return float(out.strip().splitlines()[0])


def extract_frames(video, dur, outdir):
    outdir.mkdir(parents=True, exist_ok=True)
    for old in outdir.glob("f*.jpg"):
        old.unlink()
    paths = []
    for i in range(FRAMES):
        t = dur * (i + 0.5) / FRAMES
        p = outdir / f"f{i+1:02d}_{int(t):04d}s.jpg"
        run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-ss", f"{t:.2f}", "-i", str(video),
             "-frames:v", "1", "-vf", "scale=960:-2", "-q:v", "3", str(p)])
        if p.exists():
            paths.append((t, p))
    return paths


def audio_stats(video):
    """음량·에너지 통계만(소리 내용은 판단 불가)."""
    out = run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(video), "-vn", "-af",
               "aresample=16000,asetnsamples=n=16000:p=0,astats=metadata=1:reset=1,"
               "ametadata=print:key=lavfi.astats.Overall.RMS_level:file=-", "-f", "null", "-"])
    vals = [(-90.0 if m == "-inf" else float(m)) for m in re.findall(r"RMS_level=(-?[\d.]+|-inf)", out)]
    if not vals:
        return "오디오 통계를 얻지 못함(오디오 스트림 없음 가능)."
    lufs_all = re.findall(r"I:\s+(-?[\d.]+) LUFS", run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(video), "-vn",
                                                  "-af", "ebur128", "-f", "null", "-"]))
    lufs = lufs_all[-1] if lufs_all else None  # 마지막 값 = 전체 통합
    quiet = sum(v < -50 for v in vals) / len(vals)
    buckets = [round(sum(vals[i:i + 10]) / len(vals[i:i + 10]), 1) for i in range(0, len(vals), 10)]
    mean = sum(vals) / len(vals)
    sd = (sum((v - mean) ** 2 for v in vals) / len(vals)) ** 0.5
    return (f"통합 음량 {lufs + ' LUFS' if lufs else '측정 실패'}, 1초창 RMS 평균 {mean:.1f}dB, 표준편차 {sd:.1f}dB, "
            f"무음(-50dB 미만) 비율 {quiet:.0%}. 10초 구간별 평균 RMS(dB): {buckets}")


def gate_numbers(video, kind):
    last = HERE / "last_result.md"
    if last.exists() and video.name in last.read_text(encoding="utf8").splitlines()[0]:
        return last.read_text(encoding="utf8")
    if kind in ("trailer", "process"):
        run([sys.executable, str(HERE / "check_video.py"), str(video), kind])
        if last.exists():
            return last.read_text(encoding="utf8")
    return "(이 영상의 게이트 수치 없음)"


def build_prompt(role_no, role, kind, video_name_anon, frames, dur, gate, audio, storyboard):
    frame_lines = "\n".join(f"- {t:.0f}초 지점: {p}" for t, p in frames)
    items = "\n".join(f"{i+1}. {n}" for i, n in enumerate(ITEMS))
    sb = f"\n[스토리보드(의도)]\n{storyboard}\n" if storyboard else ""
    return f"""당신은 영상 심사위원 '{role_no}'입니다. 역할: {role}
다른 심사위원의 의견·이전 점수·만든 사람은 모릅니다. 오직 아래 자료만으로 '결과 A'를 평가하세요.

[대상] 결과 A — {KIND_DESC[kind]}. 길이 {dur:.0f}초.
[정지 사진 {len(frames)}장] 아래 파일을 Read 도구로 모두 열어서 직접 보세요(균등 간격 추출).
{frame_lines}

[게이트 수치(자동 측정)]
{gate[:3500]}

[소리 통계] {audio}
한계 명시: 당신은 소리를 들을 수 없습니다. 위는 음량·에너지 통계뿐이며 음악·목소리의 질은 '사람이 들어야' 알 수 있습니다. 소리 항목은 통계 기준으로만 매기고, 근거에 '통계 기준'이라 쓰세요. 정지 사진 12장 사이의 움직임도 직접 볼 수 없으니 사진 간 변화와 게이트의 움직임·컷 수치로 추정하세요.
{sb}
[평가 항목 8개 — 각각 1~5점 정수]
{items}

[채점 원칙] 지나치게 후하게 주지 마세요. 4점 이상은 '지금 바로 공개해도 부끄럽지 않은 수준'일 때만 줍니다. 보통 수준은 3점, 눈에 띄는 결함이 있으면 2점 이하입니다. 사진에서 실제로 본 것과 수치에 근거해 한 줄로 이유를 쓰세요(보이지 않는 것은 지어내지 마세요).
'반드시 고칠 점'은 3개 이내, 만든 사람이 바로 행동할 수 있게 구체적으로(어느 시점·무엇을·어떻게).

[출력] JSON 한 개만 출력하세요(설명·코드펜스 없이). 한국어. 형식:
{{"scores":[{{"item":"항목이름","score":3,"reason":"한 줄 근거"}} ... 8개, 위 항목 순서·이름 그대로],"must_fix":["...","..."],"overall":"한 줄 총평"}}"""


def call_claude(prompt, cwd):
    p = subprocess.run(["claude", "-p", "--model", MODEL, "--allowedTools", "Read", "--add-dir", str(cwd),
                        "--output-format", "text"],
                       input=prompt.encode("utf8"), capture_output=True, cwd=str(cwd), timeout=900)
    return p.stdout.decode("utf8", "replace"), p.stderr.decode("utf8", "replace")


def parse_json(text):
    m = re.search(r"\{.*\}", text, re.S)
    if not m:
        raise ValueError("JSON 없음")
    d = json.loads(m.group(0))
    sc = d["scores"]
    if len(sc) != len(ITEMS):
        raise ValueError(f"항목 {len(sc)}개")
    d["scores"] = [int(s["score"]) for s in sc]
    d["reasons"] = [str(s.get("reason", "")) for s in sc]
    if not all(1 <= s <= 5 for s in d["scores"]):
        raise ValueError("점수 범위 밖")
    d["must_fix"] = [str(x) for x in d.get("must_fix", [])][:3]
    return d


def judge(args):
    no, role, kwargs = args
    prompt = build_prompt(no, role, **kwargs)
    last_err = ""
    for _ in range(2):  # 형식 오류 때만 1회 재시도
        try:
            out, err = call_claude(prompt, kwargs["frames"][0][1].parent)
            return no, parse_json(out), out
        except Exception as e:  # noqa
            last_err = f"{e}"
    return no, None, last_err


def keywords(s):
    return set(re.findall(r"[가-힣A-Za-z0-9]{2,}", s))


def merge_fixes(results):
    """세 사람 지적 중 겹치는 것을 앞에, 3개로 압축."""
    allfix = [(no, f) for no, d in results.items() for f in d["must_fix"]]
    groups = []
    for no, f in allfix:
        for g in groups:
            if len(keywords(f) & keywords(g["text"])) >= 3:
                g["who"].add(no)
                break
        else:
            groups.append({"text": f, "who": {no}})
    groups.sort(key=lambda g: -len(g["who"]))
    return [f"{g['text']} (지적: 심사위원 {'·'.join(sorted(g['who']))})" for g in groups[:3]]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video")
    ap.add_argument("--kind", required=True, choices=["trailer", "process", "drama"])
    ap.add_argument("--storyboard")
    ap.add_argument("--out")
    a = ap.parse_args()
    video = Path(a.video).resolve()
    if not video.exists():
        sys.exit(f"영상 없음: {video}")
    stem = video.stem
    out_md = Path(a.out) if a.out else HERE / f"panel_{stem}.md"
    dur = duration(video)

    frames = extract_frames(video, dur, HERE / "panel_frames" / stem)
    if len(frames) < FRAMES:
        sys.exit("사진 추출 실패")
    gate = gate_numbers(video, a.kind)
    audio = audio_stats(video)
    sb = Path(a.storyboard).read_text(encoding="utf8")[:3000] if a.storyboard else ""

    common = dict(kind=a.kind, video_name_anon="결과 A", frames=frames, dur=dur, gate=gate, audio=audio, storyboard=sb)
    jobs = [(no, role, common) for no, role in PANELS[a.kind]]
    results, raw_fail = {}, {}
    with cf.ThreadPoolExecutor(3) as ex:
        for no, d, raw in ex.map(judge, jobs):
            if d:
                results[no] = d
            else:
                raw_fail[no] = raw

    # 이력
    hp = HERE / "panel_history.json"
    hist = json.loads(hp.read_text(encoding="utf8")) if hp.exists() else {}
    rec = hist.setdefault(video.name, [])

    if len(results) < 3:
        verdict, body = "ERROR", f"심사위원 {sorted(raw_fail)} 응답 실패: {raw_fail}\n(이력에 기록하지 않음)"
        out_md.write_text(f"# 심사단 결과: {video.name}\n\n{body}\n\nERROR\n", encoding="utf8")
        print(out_md.read_text(encoding="utf8"))
        sys.exit(2)

    nos = sorted(results)
    item_avg = [sum(results[n]["scores"][i] for n in nos) / 3 for i in range(len(ITEMS))]
    total = sum(item_avg) / len(ITEMS)
    low_i = min(range(len(ITEMS)), key=lambda i: item_avg[i])
    low2 = [(n, ITEMS[i], results[n]["scores"][i]) for n in nos for i in range(len(ITEMS))
            if results[n]["scores"][i] <= FAIL_SCORE]
    reasons = []
    if total < PASS_AVG:
        reasons.append(f"전체 평균 {total:.2f} < {PASS_AVG}")
    for i, v in enumerate(item_avg):
        if v < PASS_ITEM_AVG:
            reasons.append(f"항목 평균 미달: {ITEMS[i]} {v:.2f} < {PASS_ITEM_AVG}")
    for n, it, s in low2:
        reasons.append(f"2점 이하: 심사위원 {n}의 '{it}' {s}점")
    passed = not reasons

    attempt = len(rec) + 1
    verdict = "PASS" if passed else ("ESCALATE" if attempt >= MAX_TRIES else "REJECT")
    rec.append({"time": datetime.now().isoformat(timespec="seconds"), "kind": a.kind,
                "total": round(total, 2), "verdict": "PASS" if passed else "REJECT"})
    hp.write_text(json.dumps(hist, ensure_ascii=False, indent=2), encoding="utf8")

    L = [f"# 심사단 결과: {video.name} ({a.kind})", "",
         f"제출 {attempt}/{MAX_TRIES}번째 · 길이 {dur:.0f}초 · 심사 모델 {MODEL}(익명 3명, 서로 격리)", "",
         "## 점수표", "", "| 항목 | " + " | ".join(f"심사위원 {n}" for n in nos) + " | 평균 |",
         "|---|" + "---|" * (len(nos) + 1)]
    for i, name in enumerate(ITEMS):
        L.append(f"| {name} | " + " | ".join(str(results[n]['scores'][i]) for n in nos) + f" | {item_avg[i]:.2f} |")
    L += ["", f"**전체 평균 {total:.2f}** (기준 ≥{PASS_AVG}) · 최저 항목: {ITEMS[low_i]} {item_avg[low_i]:.2f} (기준 ≥{PASS_ITEM_AVG}) · "
          f"2점 이하 {len(low2)}개", "", "## 항목별 근거", ""]
    for i, name in enumerate(ITEMS):
        L.append(f"- **{name}**: " + " / ".join(f"{n}: {results[n]['reasons'][i]}" for n in nos))
    L += ["", "## 총평", ""] + [f"- 심사위원 {n}: {results[n].get('overall', '')}" for n in nos]
    if not passed:
        L += ["", "## 반려 사유", "", "미달 조건:"] + [f"- {r}" for r in reasons]
        L += ["", "반드시 고칠 점(겹치는 지적 우선, 3개):"] + [f"{k+1}. {f}" for k, f in enumerate(merge_fixes(results))]
    if verdict == "ESCALATE":
        L += ["", f"**{MAX_TRIES}번째에도 반려 → 팀장 보고 필요.**"]
    L += ["", "## 사진 경로(12장)", ""] + [f"- {p}" for _, p in frames]
    L += ["", "한계: 심사위원(AI)은 소리를 들을 수 없고(통계만), 움직임도 사진 12장과 수치로 추정한다. 최종 청취·시청은 사람이 한다.", "", verdict]
    out_md.parent.mkdir(parents=True, exist_ok=True)
    out_md.write_text("\n".join(L) + "\n", encoding="utf8")
    print("\n".join(L))
    sys.exit(0 if passed else 1)


if __name__ == "__main__":
    main()
