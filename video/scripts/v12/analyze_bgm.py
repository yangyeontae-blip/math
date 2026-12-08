#!/usr/bin/env python3
"""v12 음악 수치 확인: 20초 구간별 음량·대역 에너지·스펙트럼 중심, 정적 구간, true peak, 마디 반복.
사용: python3 analyze_bgm.py 음악_또는_영상 [마크다운_출력]
"""
import re, subprocess, sys, tempfile, os
import numpy as np

SR = 48000
BAR = 4 * 60 / 90


def load(path):
    tmp = tempfile.mktemp(suffix=".raw")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", path, "-vn", "-ac", "1", "-ar", str(SR), "-f", "f32le", tmp], check=True)
    x = np.fromfile(tmp, np.float32); os.remove(tmp); return x


def db(v):
    return 10 * np.log10(v + 1e-12)


def main(path, out=None):
    x = load(path); dur = len(x) / SR
    L = []
    L.append(f"# 음악 구간 분석 — {os.path.basename(path)} ({dur:.1f}초)\n")
    L.append("| 구간(초) | 음량 RMS(dBFS) | 저역 <250Hz | 중역 250–2k | 고역 2k–8k | 스펙트럼 중심(Hz) | 소리 시작 수/초 |")
    L.append("|---|---|---|---|---|---|---|")
    n = 8192
    for s in range(0, int(dur), 20):
        e = min(dur, s + 20); seg = x[int(s * SR):int(e * SR)]
        if len(seg) < n: continue
        fr = np.lib.stride_tricks.sliding_window_view(seg, n)[::n // 2] * np.hanning(n)
        P = (np.abs(np.fft.rfft(fr)) ** 2).mean(0); f = np.fft.rfftfreq(n, 1 / SR)
        band = lambda a, b: db(P[(f >= a) & (f < b)].sum() / P.sum() * np.mean(seg ** 2))
        cen = (f * P).sum() / P.sum()
        # 소리 시작(onset): 23ms 창 에너지가 앞보다 크게 오르는 순간 수
        w = 2048; F = np.abs(np.fft.rfft(np.lib.stride_tricks.sliding_window_view(seg, w)[::512] * np.hanning(w)))
        flux = np.maximum(0, np.log1p(F[1:]) - np.log1p(F[:-1])).sum(1)
        th = np.median(flux) + 1.5 * flux.std()
        on = int(((flux[1:-1] > th) & (flux[1:-1] >= flux[:-2]) & (flux[1:-1] >= flux[2:])).sum())
        L.append(f"| {s}–{e:.0f} | {db(np.mean(seg ** 2)):.1f} | {band(20, 250):.1f} | {band(250, 2000):.1f} | {band(2000, 8000):.1f} | {cen:.0f} | {on / (e - s):.1f} |")
    # 정적
    w = int(0.05 * SR); r = db((x[: len(x) // w * w].reshape(-1, w) ** 2).mean(1))
    quiet = r < -60; runs = []; i = 0
    while i < len(quiet):
        if quiet[i]:
            j = i
            while j < len(quiet) and quiet[j]: j += 1
            if (j - i) * 0.05 >= 0.5: runs.append((i * 0.05, (j - i) * 0.05))
            i = j
        else: i += 1
    L.append("")
    L.append("정적(−60dBFS 아래 0.5초 이상): " + (", ".join(f"{a:.2f}초부터 {d:.2f}초" for a, d in runs) if runs else "없음"))
    o = subprocess.run(["ffmpeg", "-nostats", "-i", path, "-vn", "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
    I = re.findall(r"I:\s+(-?[\d.]+) LUFS", o)[-1]; TP = re.findall(r"Peak:\s+(-?[\d.]+) dBFS", o)[-1]; LRA = re.findall(r"LRA:\s+(-?[\d.]+) LU", o)[-1]
    L.append(f"통합 음량 {I} LUFS · 음량 범위(LRA) {LRA} LU · true peak {TP} dBTP")
    # 마디 반복: 마디별 스펙트럼(로그 64칸) 코사인 유사도 — 0.995 넘게 똑같은 마디가 이어지는 최장 길이
    nb = int(dur / BAR); feats = []
    for b in range(nb):
        seg = x[int(b * BAR * SR):int((b + 1) * BAR * SR)]
        P = np.abs(np.fft.rfft(seg * np.hanning(len(seg)))) ** 2; f = np.fft.rfftfreq(len(seg), 1 / SR)
        edges = np.geomspace(40, 8000, 65); v = np.array([P[(f >= a) & (f < c)].sum() for a, c in zip(edges[:-1], edges[1:])])
        feats.append(np.log10(v + 1e-9))
    feats = np.array(feats); feats -= feats.mean(1, keepdims=True)
    cos = lambda a, b: float(np.dot(a, b) / (np.linalg.norm(a) * np.linalg.norm(b) + 1e-9))
    # 같은 마디의 되풀이: 각 마디를 1~8마디 앞 마디들과 비교한 최대 유사도. 0.97 넘으면 '거의 같은 마디'
    rep = [max(cos(feats[b], feats[b - k]) for k in range(1, min(8, b) + 1)) for b in range(1, nb)]
    same = [r > 0.97 for r in rep]; best = cur = 0
    for v in same:
        cur = cur + 1 if v else 0; best = max(best, cur)
    L.append(f"마디 되풀이: 앞 8마디 안에 거의 같은(유사도>0.97) 마디가 있는 마디 {sum(same)}/{nb - 1}개 · 그런 마디가 이어진 최장 {best}마디 · 평균 유사도 {np.mean(rep):.3f}")
    txt = "\n".join(L); print(txt)
    if out: open(out, "w").write(txt + "\n")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else None)
