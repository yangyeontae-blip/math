#!/usr/bin/env python3
"""과정 영상 v13 배경 음악 — v12 한 곡(bgm_v12.wav)을 마디 단위로 이어 붙여 만든 판(새로 연주한 것 없음, 같은 악기·같은 곡).
  · 장면 「아이들 말을 어떻게 들었나」(10.667초 = 4마디)가 들어가서, 맨 앞 피아노 4마디(0–3마디)를 한 번 더 들려줌 → 조용한 시작이 8마디로 늘어남
  · 달력 장면(CAL) 5.333초가 빠져서 v12 50–51마디(133.33–138.67초)를 뺌 → 두 번째 부풂(48–49마디) 뒤에서 바로 넓은 마무리(52마디)로 이어짐
이어 붙이는 자리는 60ms/120ms 짧게 줄이고 키움(박 위치는 그대로). 정적 1.33초·끝 페이드·크기는 v12 그대로.
사용: python3 make_bgm_v13.py [v12.wav] [출력.wav]
"""
import sys, wave
import numpy as np

SR = 48000
BAR = 128000  # 한 마디 2.6667초 = 128000 샘플 (90 BPM, 4/4)


def read(p):
    with wave.open(p) as w:
        a = np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, w.getnchannels()).astype(np.float32) / 32768
    return a


def write(p, a):
    with wave.open(p, "wb") as w:
        w.setnchannels(a.shape[1]); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(a, -1, 1) * 32767).astype(np.int16).tobytes())


def main(src, dst):
    x = read(src)
    n1, n2 = int(0.06 * SR), int(0.12 * SR)
    # 1) 0–3마디 한 번 더: [0, 4마디) 뒤에 [0, 50마디)를 이음 (뒤쪽은 원곡 그대로 이어지므로 4마디 뒤부터는 v12와 똑같음)
    a = x[: 4 * BAR].copy()
    a[-n1:] *= np.linspace(1, 0, n1, dtype=np.float32)[:, None]
    mid = x[: 50 * BAR].copy()
    # 2) 50–51마디를 빼고 52마디부터 이음. 이음 자리 앞 120ms는 (끝나는 소리 → 52마디 직전 울림)으로 겹쳐 키움
    fo = np.linspace(1, 0, n2, dtype=np.float32)[:, None]
    mid[-n2:] = mid[-n2:] * fo + x[52 * BAR - n2: 52 * BAR] * (1 - fo)
    out = np.concatenate([a, mid, x[52 * BAR:]])
    write(dst, out)
    print(f"저장 {dst}: {len(out)/SR:.3f}초 (v12 {len(x)/SR:.3f}초)")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "../../public/audio/bgm_v12.wav", sys.argv[2] if len(sys.argv) > 2 else "../../public/audio/bgm_v13.wav")
