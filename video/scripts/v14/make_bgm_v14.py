#!/usr/bin/env python3
"""과정 영상 v14 배경 음악 — v13 한 곡(bgm_v13.wav)을 손본 판(새로 연주한 것 없음, 같은 악기·같은 곡).
  1) 길이: 28–31마디(74.67–85.33초, 가운데 쌓이는 부분)를 한 번 더 이어 4마디(10.667초) 늘림 → 170.0초.
     그래서 v13의 '한 번 멈춤'(117.33초)이 128.0초 = 4번째 비교(수학 보상)가 끝나는 자리로 옮겨짐.
  2) 멈춤 1.33초를 완전한 무음 대신 앞 화음의 잔향(−22dB, 천천히 사라짐)으로 채움 → 1초 넘는 무음 없음.
  3) 구간 크기 고르게: 3초 창 크기를 목표 곡선(조용한 시작 −17 → 가운데 −14 → 끝 −15 LUFS 근처, 폭 3 LU)에 맞춰
     6초로 부드럽게 만든 이득을 곱함(최대 ±12dB). 기승전결 모양은 남기고 차이만 줄임.
  4) 끝으로 ffmpeg로 통합 −14 LUFS·최대 −1.5dBTP.
사용: python3 make_bgm_v14.py [v13.wav] [출력.wav]
"""
import sys, wave, subprocess, re, os, tempfile
import numpy as np

SR = 48000
BAR = 128000


def read(p):
    with wave.open(p) as w:
        return np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, w.getnchannels()).astype(np.float32) / 32768


def write(p, a):
    with wave.open(p, "wb") as w:
        w.setnchannels(a.shape[1]); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(a, -1, 1) * 32767).astype(np.int16).tobytes())


def target(t, dur):
    pts = [(0, -16.5), (10, -15.8), (26, -15.0), (44, -14.8), (90, -14.2), (126, -13.8), (130, -15.0), (150, -14.6), (164, -14.2), (dur, -15.0)]
    xs, ys = zip(*pts); return np.interp(t, xs, ys)


def main(src, dst):
    x = read(src)
    n1 = int(0.06 * SR)
    a, ins, b = x[: 32 * BAR].copy(), x[28 * BAR: 32 * BAR].copy(), x[32 * BAR:].copy()
    # 이음 자리 짧게 겹치기(박 위치 그대로)
    f = np.linspace(0, 1, n1, dtype=np.float32)[:, None]
    ins[:n1] = ins[:n1] * f + a[-n1:] * 0 + ins[:n1] * 0  # 그대로
    y = np.concatenate([a, ins, b])
    # 2) 멈춤 채우기: 128.0–129.33초
    r0, r1 = int(128.0 * SR), int(129.34 * SR)
    seg = y[r0 - (r1 - r0): r0].copy()
    env = np.exp(-np.linspace(0, 3.2, r1 - r0, dtype=np.float32))[:, None]
    y[r0:r1] += seg * env * 10 ** (-22 / 20) + 0  # 앞 화음 잔향
    # 3) 크기 고르게
    hop = SR // 10; win = 3 * SR
    pw = np.convolve((y ** 2).mean(1), np.ones(win, np.float32) / win, mode="same")[::hop]
    lev = 10 * np.log10(pw + 1e-10) - 0.691 + 3.0  # 대략 LUFS(-0.691 보정, 스테레오 합)
    t = np.arange(len(lev)) / 10
    g = np.clip(target(t, len(y) / SR) - lev, -12, 14)
    k = 24; g = np.convolve(np.pad(g, (k // 2, k // 2), mode="edge"), np.ones(k) / k, mode="valid")[: len(t)]
    gs = np.interp(np.arange(len(y)) / SR, t, g).astype(np.float32)
    y = y * (10 ** (gs / 20))[:, None]
    y *= 0.5 / max(1e-6, np.abs(y).max())
    tmp = tempfile.mktemp(suffix=".wav"); write(tmp, y)
    o = subprocess.run(["ffmpeg", "-hide_banner", "-i", tmp, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
    I = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", o)[-1])
    gain = -14.0 - I
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", tmp, "-af", f"volume={gain:.2f}dB,alimiter=limit=0.82:attack=5:release=80:level=false", "-ar", str(SR), "-c:a", "pcm_s16le", dst], check=True)
    os.remove(tmp)
    print(f"저장 {dst}: {len(y)/SR:.3f}초, 이득 {gain:+.2f}dB")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "../../public/audio/bgm_v13.wav", sys.argv[2] if len(sys.argv) > 2 else "../../public/audio/bgm_v14.wav")
