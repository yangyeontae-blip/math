#!/usr/bin/env python3
"""영상 품질 게이트 (표준 라이브러리 + ffmpeg/ffprobe 만 사용, 토큰 0).
사용법: python3 video/gate/check_video.py <영상.mp4> <trailer|process>
결과: 표를 출력하고 gate/last_result.md, gate/contact_<이름>.jpg 저장. 합격 0 / 불합격 1 종료코드.
"""
import json, math, re, subprocess, sys, struct
from pathlib import Path

HERE = Path(__file__).resolve().parent
LIVE = HERE.parent / "public" / "live"
LIVE2 = HERE.parent / "public" / "live2"   # 12/8 추가: 실제 게임 녹화(정지 화면을 만든 pair-hunt-* 와 임시 폴더 제외)

# ---------- 수치 기준 (여기만 고치면 됨) ----------
DUR = {"trailer": (40, 50), "process": (150, 160)}
LUFS_RANGE = (-23.0, -12.0)        # 통합 음량(ebur128)
SILENCE_DB, SILENCE_MIN = -50, 0.5 # 무음 판정
SILENCE_MAX_RATIO = 0.15
BAND_HZ = {"low": (None, 250), "mid": (250, 2000), "high": (2000, 7000)}
MUSIC_ACTIVE_DB = -50              # 1초 창 RMS가 이보다 크면 '소리 있음'
MUSIC_LOW_SUSTAIN = 0.80           # 저역(<250Hz)이 -48dB 넘는 창 비율(말소리는 저역이 약함 → 음악 베이스 대용)
MUSIC_LOW_DB = -48
MUSIC_BAND_SPREAD_DB = 30          # 저·중·고 평균 RMS 차이 최대 허용
MUSIC_MIN_STD_DB = 1.5             # 전체 RMS 1초창 표준편차(평평한 단일음 배제)
FREEZE_DB, FREEZE_MIN = -50, 2.5
FREEZE_MAX_RATIO = 0.10
FREEZE_LONG = 3.0
MOTION_MIN_MEAN = 1.0              # 5fps 회색 64x36 프레임 평균절대차(0~255) 평균
SCENE_T = 0.3
CUT_AVG = (1.5, 6.0)
CUT_LONG = 8.0
GAME_MIN_RATIO = 0.40
GAME_HIST_DIST = 0.45              # 기준 영상과 색 분포 L1/2 거리 이하면 '게임 화면 닮음'
GAME_MOTION_MIN = 0.8              # 그 창의 평균 프레임 차이가 이 이상(움직임)
PASS_SCORE = 0.90
MUST = ("음악", "정지", "게임플레이")

def run(cmd, binary=False):
    p = subprocess.run(cmd, capture_output=True)
    return p.stdout if binary else (p.stdout.decode("utf8", "replace") + p.stderr.decode("utf8", "replace"))

def ff(*a):
    return ["ffmpeg", "-hide_banner", "-nostats", *a]

def probe(path):
    j = json.loads(run(["ffprobe", "-v", "error", "-print_format", "json", "-show_streams", "-show_format", str(path)]))
    v = next((s for s in j["streams"] if s["codec_type"] == "video"), None)
    a = next((s for s in j["streams"] if s["codec_type"] == "audio"), None)
    n, d = (v["r_frame_rate"].split("/") + ["1"])[:2]
    fps = float(n) / float(d or 1) if v else 0
    return v, a, fps, float(j["format"]["duration"])

def band_rms(path, band, dur):
    lo, hi = BAND_HZ[band]
    f = []
    if lo: f.append(f"highpass=f={lo}")
    if hi: f.append(f"lowpass=f={hi}")
    f += ["aresample=16000", "asetnsamples=n=16000:p=0", "astats=metadata=1:reset=1",
          "ametadata=print:key=lavfi.astats.Overall.RMS_level:file=-"]
    out = run(ff("-i", str(path), "-vn", "-af", ",".join(f), "-f", "null", "-"))
    vals = []
    for m in re.finditer(r"RMS_level=(-?[\d.]+|-inf)", out):
        vals.append(-120.0 if m.group(1) == "-inf" else float(m.group(1)))
    return vals

def mean(x): return sum(x) / len(x) if x else 0.0
def std(x):
    m = mean(x); return math.sqrt(mean([(i - m) ** 2 for i in x])) if x else 0.0

def gray_frames(path, fps, w, h):
    raw = run(ff("-i", str(path), "-an", "-vf", f"fps={fps},scale={w}:{h}:flags=area,format=gray", "-f", "rawvideo", "-"), binary=True)
    n = w * h
    return [raw[i:i + n] for i in range(0, len(raw) - n + 1, n)]

def rgb_hists(path, fps, w=64, h=36, bins=4):
    raw = run(ff("-i", str(path), "-an", "-vf", f"fps={fps},scale={w}:{h}:flags=area,format=rgb24", "-f", "rawvideo", "-"), binary=True)
    n = w * h * 3; out = []
    step = 256 // bins
    for i in range(0, len(raw) - n + 1, n):
        fr = raw[i:i + n]; hist = [0] * (bins ** 3)
        for p in range(0, n, 3):
            hist[(fr[p] // step) * bins * bins + (fr[p + 1] // step) * bins + fr[p + 2] // step] += 1
        t = float(w * h); out.append([c / t for c in hist])
    return out

def diffs(frames):
    return [mean([abs(a - b) for a, b in zip(f0, f1)]) if False else sum(abs(a - b) for a, b in zip(f0, f1)) / len(f0)
            for f0, f1 in zip(frames, frames[1:])]

def l1(a, b): return sum(abs(x - y) for x, y in zip(a, b)) / 2

def contact(path, name, dur):
    out = HERE / f"contact_{name}.jpg"
    run(ff("-y", "-ss", f"{dur/16:.3f}", "-i", str(path), "-vf", f"fps=8/{dur:.3f},scale=480:270,tile=4x2",
           "-frames:v", "1", "-q:v", "3", str(out)))
    return out

def main():
    if len(sys.argv) != 3 or sys.argv[2] not in DUR:
        sys.exit("사용법: python3 check_video.py <영상.mp4> <trailer|process>")
    path = Path(sys.argv[1]).resolve(); kind = sys.argv[2]; name = path.stem
    rows = []  # (그룹, 항목, 기준, 측정값, PASS?)
    notes = []
    def add(group, item, crit, val, ok): rows.append((group, item, crit, val, bool(ok)))

    v, a, fps, dur = probe(path)
    # 1) 형식
    wh = f"{v['width']}x{v['height']}" if v else "없음"
    add("형식", "해상도", "1920x1080", wh, wh == "1920x1080")
    add("형식", "프레임률", "30fps", f"{fps:.2f}", abs(fps - 30) < 0.01)
    lo, hi = DUR[kind]
    add("형식", "길이", f"{lo}~{hi}초", f"{dur:.1f}초", lo <= dur <= hi)

    # 2) 소리
    add("소리", "오디오 스트림", "있음", "있음" if a else "없음", a)
    lufs = None; sil_ratio = None
    if a:
        o = run(ff("-i", str(path), "-vn", "-af", "ebur128=peak=none", "-f", "null", "-"))
        m = re.findall(r"I:\s+(-?[\d.]+) LUFS", o)
        lufs = float(m[-1]) if m else None
        add("소리", "평균 음량", f"{LUFS_RANGE[0]}~{LUFS_RANGE[1]} LUFS", f"{lufs} LUFS" if lufs is not None else "측정불가",
            lufs is not None and LUFS_RANGE[0] <= lufs <= LUFS_RANGE[1])
        o = run(ff("-i", str(path), "-vn", "-af", f"silencedetect=noise={SILENCE_DB}dB:d={SILENCE_MIN}", "-f", "null", "-"))
        sil = [float(x) for x in re.findall(r"silence_duration: ([\d.]+)", o)]
        # 끝까지 이어진 무음은 duration 이 안 찍힐 수 있어 start 만 있으면 끝까지로 계산
        starts = re.findall(r"silence_start: ([\d.]+)", o)
        if len(starts) > len(sil): sil.append(max(0.0, dur - float(starts[-1])))
        sil_ratio = sum(sil) / dur
        add("소리", "무음 비율", f"≤{SILENCE_MAX_RATIO*100:.0f}% ({SILENCE_DB}dB, {SILENCE_MIN}s↑)", f"{sil_ratio*100:.1f}%", sil_ratio <= SILENCE_MAX_RATIO)
    else:
        add("소리", "평균 음량", "-", "오디오 없음", False)
        add("소리", "무음 비율", "-", "오디오 없음", False)

    # 3) 음악 존재(추정)
    if a:
        bands = {b: band_rms(path, b, dur) for b in BAND_HZ}
        tot = band_rms_total = None
        o = run(ff("-i", str(path), "-vn", "-af", "aresample=16000,asetnsamples=n=16000:p=0,astats=metadata=1:reset=1,ametadata=print:key=lavfi.astats.Overall.RMS_level:file=-", "-f", "null", "-"))
        tot = [-120.0 if x == "-inf" else float(x) for x in re.findall(r"RMS_level=(-?[\d.]+|-inf)", o)]
        active = [t for t in tot if t > MUSIC_ACTIVE_DB]
        act_ratio = len(active) / len(tot) if tot else 0
        low = bands["low"]; low_sus = sum(1 for x in low if x > MUSIC_LOW_DB) / len(low) if low else 0
        bm = {b: mean([max(x, -90) for x in vals]) for b, vals in bands.items()}
        spread = max(bm.values()) - min(bm.values())
        sd = std([t for t in tot if t > -90])
        add("음악", "소리 지속(1초창 활성)", "≥85%", f"{act_ratio*100:.0f}%", act_ratio >= 0.85)
        add("음악", "저역 지속(베이스, 말소리 밖 에너지 대용)", f"≥{MUSIC_LOW_SUSTAIN*100:.0f}%", f"{low_sus*100:.0f}%", low_sus >= MUSIC_LOW_SUSTAIN)
        add("음악", "저·중·고역 균형", f"세 대역 모두 ≥{MUSIC_ACTIVE_DB}dB, 차이≤{MUSIC_BAND_SPREAD_DB}dB", f"저{bm['low']:.0f}/중{bm['mid']:.0f}/고{bm['high']:.0f}dB (차 {spread:.0f})", spread <= MUSIC_BAND_SPREAD_DB and min(bm.values()) > MUSIC_ACTIVE_DB)
        add("음악", "에너지 변화(평탄하지 않음)", f"표준편차≥{MUSIC_MIN_STD_DB}dB", f"{sd:.1f}dB", sd >= MUSIC_MIN_STD_DB)
    else:
        for it in ("소리 지속", "저역 지속", "저·중·고역 균형", "에너지 변화"): add("음악", it, "-", "오디오 없음", False)

    # 4) 움직임
    o = run(ff("-i", str(path), "-an", "-vf", f"freezedetect=n={FREEZE_DB}dB:d={FREEZE_MIN}", "-f", "null", "-"))
    st = [float(x) for x in re.findall(r"freeze_start: ([\d.]+)", o)]
    fd = [float(x) for x in re.findall(r"freeze_duration: ([\d.]+)", o)]
    if len(st) > len(fd): fd.append(max(0.0, dur - st[-1]))
    fr = list(zip(st, fd)); fz = sum(fd) / dur
    add("정지", "정지 구간 비율", f"≤{FREEZE_MAX_RATIO*100:.0f}% ({FREEZE_DB}dB, {FREEZE_MIN}s↑)", f"{fz*100:.1f}%", fz <= FREEZE_MAX_RATIO)
    longs = [(s, d) for s, d in fr if d > FREEZE_LONG]
    add("정지", f"{FREEZE_LONG:.0f}초 넘는 정지", "0개", f"{len(longs)}개" + (": " + ", ".join(f"{s:.0f}s(+{d:.0f}s)" for s, d in longs[:12]) + (" …" if len(longs) > 12 else "") if longs else ""), not longs)
    g = gray_frames(path, 5, 64, 36); dv = diffs(g)
    mm = mean(dv); still = sum(1 for x in dv if x < 0.05) / len(dv) if dv else 1
    add("움직임", "프레임 차이 평균(5fps)", f"≥{MOTION_MIN_MEAN}", f"{mm:.2f} (거의 같은 프레임 {still*100:.0f}%)", mm >= MOTION_MIN_MEAN)

    # 5) 컷 리듬
    o = run(ff("-i", str(path), "-an", "-vf", f"scale=480:-1,select='gt(scene,{SCENE_T})',metadata=print:file=-", "-f", "null", "-"))
    cuts = [float(x) for x in re.findall(r"pts_time:([\d.]+)", o)]
    pts = [0.0] + cuts + [dur]; seg = [b - a_ for a_, b in zip(pts, pts[1:])]
    avg = mean(seg)
    add("컷", "평균 컷 길이", f"{CUT_AVG[0]}~{CUT_AVG[1]}초", f"{avg:.1f}초 (컷 {len(seg)}개)", CUT_AVG[0] <= avg <= CUT_AVG[1])
    lc = [(p, s) for p, s in zip(pts, seg) if s > CUT_LONG]
    add("컷", f"{CUT_LONG:.0f}초 넘는 컷", "0개", f"{len(lc)}개" + (": " + ", ".join(f"{p:.0f}s(+{s:.0f}s)" for p, s in lc[:12]) if lc else ""), not lc)

    # 6) 게임플레이 비중
    refs = []
    for f in sorted(list(LIVE.glob("*.mp4")) + [x for x in LIVE2.glob("*.mp4") if not x.name.startswith("pair-hunt")]):
        refs += rgb_hists(f, 2)
    if refs:
        hs = rgb_hists(path, 1)
        gdv = diffs(gray_frames(path, 5, 64, 36))  # 5fps 차이 → 1초 창 평균
        game = 0; gs = []
        for i, h in enumerate(hs):
            near = min(l1(h, r) for r in refs)
            w = gdv[i * 5:(i + 1) * 5]
            mo = mean(w) if w else 0
            ok = near <= GAME_HIST_DIST and mo >= GAME_MOTION_MIN
            game += ok; gs.append(ok)
        ratio = game / len(hs) if hs else 0
        add("게임플레이", "게임 화면 비중", f"≥{GAME_MIN_RATIO*100:.0f}%", f"{ratio*100:.0f}% ({game}/{len(hs)}초, 기준 프레임 live+live2 {len(refs)}개)", ratio >= GAME_MIN_RATIO)
    else:
        add("게임플레이", "게임 화면 비중", "reference 필요", f"{LIVE} 에 mp4 없음", False)

    # 7) contact sheet
    cs = contact(path, name, dur)

    # ---------- 점수 ----------
    passed = sum(r[4] for r in rows); score = passed / len(rows)
    grp_fail = [m for m in MUST if any(r[0] == m and not r[4] for r in rows)]
    # '움직임' 그룹도 정지 판정에 포함
    if any(r[0] == "움직임" and not r[4] for r in rows) and "정지" not in grp_fail: grp_fail.append("정지")
    ok = score >= PASS_SCORE and not grp_fail
    L = [f"# 영상 게이트 결과: {path.name} ({kind})", "", f"| 그룹 | 항목 | 기준 | 측정 | 판정 |", "|---|---|---|---|---|"]
    for gp, it, cr, va, k in rows: L.append(f"| {gp} | {it} | {cr} | {va} | {'PASS' if k else '**FAIL**'} |")
    L += ["", f"총점: {passed}/{len(rows)} = {score*100:.0f}% (합격선 {PASS_SCORE*100:.0f}% + 음악·정지·게임플레이 FAIL 없음)",
          f"필수 그룹 FAIL: {', '.join(grp_fail) if grp_fail else '없음'}",
          f"**최종: {'합격' if ok else '불합격'}**", "", f"contact sheet: {cs}",
          "", "한계: 음악은 말소리와 분리하지 못해 저역 지속·대역 균형·에너지 변화로 추정(말소리만 있어도 통과할 수 있고, 조용한 음악은 놓칠 수 있음). "
          "게임플레이는 live/*.mp4 와 색 분포가 닮고 움직임이 있는 초의 비율이라 비슷한 색의 다른 화면을 게임으로 셀 수 있음. "
          "컷은 장면 전환 점수 0.3 기준이라 페이드·모션 위주 영상은 컷 수가 적게 잡힘."]
    txt = "\n".join(L); print(txt)
    (HERE / "last_result.md").write_text(txt + "\n", encoding="utf8")
    sys.exit(0 if ok else 1)

if __name__ == "__main__":
    main()
