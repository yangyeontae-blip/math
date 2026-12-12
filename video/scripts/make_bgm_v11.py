#!/usr/bin/env python3
"""과정 영상 v11 배경 음악 만들기 (효과음·목소리 없이 이 곡 하나만 씀).
재료: macOS GarageBand 기본 Apple Loops 'Harmonic Waves' 한 묶음(07 Chillwave, 같은 조·90 BPM, 4마디 10.667초).
Apple Loops는 GarageBand 소프트웨어 사용권에 따라 직접 만든 음악·영상 안에서 로열티 없이 쓸 수 있다(루프 자체를 따로 배포하지는 않음).
사용: python3 make_bgm_v11.py [출력.wav]  (ffmpeg, numpy 필요). 끝에 ffmpeg loudnorm으로 -16 LUFS, 최고 -1.5 dBTP.
마디표(한 구절=4마디=10.667초): 아래 PLAN 한 줄 = 한 구절. 영상 장(章) 경계가 구절 경계에 오도록 장면표를 맞췄다.
"""
import subprocess, sys, wave, os, tempfile
import numpy as np
SR = 48000; PH = 512000  # 한 구절 샘플 수(정확히 루프 길이)
SRC = "/Library/Audio/Apple Loops/Apple/07 Chillwave/Harmonic Waves {}.caf"
PARTS = {"pad": "Synth Pad", "bass": "Bass", "gtr": "Guitar", "lead": "Synth Lead"}
# 구절별 음량(0=없음). 0~15구절, 마지막 구절은 페이드아웃.
PLAN = [
  # pad  bass  gtr  lead          영상 장 (과정영상_v11_설계.md 장면표와 같은 경계)
  (0.55, 0,    0,    0),    # 0   0.0– 10.7  서막 S01–S03: 첫 화면 → 오늘 → 같은 길 두 버전
  (0.70, 0,    0.45, 0),    # 1  10.7– 21.3  비교1 이동: 전 · AI에게 한 말
  (0.75, 0.55, 0.55, 0),    # 2  21.3– 32.0  비교1 나란히 · 이유 (베이스 들어옴)
  (0.75, 0.60, 0.60, 0),    # 3  32.0– 42.7  비교2 상점: 전 · AI에게 한 말
  (0.75, 0.60, 0.60, 0),    # 4  42.7– 53.3  비교2 나란히 · 상점 거리 구매
  (0.60, 0,    0.30, 0),    # 5  53.3– 64.0  전환점: 아이 의견 → 사냥만 했다 (베이스 빠짐, 가라앉힘)
  (0.75, 0.55, 0.55, 0),    # 6  64.0– 74.7  수학숲 입장 · 숲 걷기 (다시 올라옴)
  (0.75, 0.60, 0.60, 0),    # 7  74.7– 85.3  몬스터에게 다가가 문제 풀기
  (0.80, 0.65, 0.60, 0.25), # 8  85.3– 96.0  비교3 수학 보상 (리드 처음 들어옴)
  (0.80, 0.65, 0.60, 0.30), # 9  96.0–106.7  비교4 스킬 효과
  (0.80, 0.65, 0.60, 0.20), #10 106.7–117.3  금융의 숲(주식·예적금)
  (0.75, 0.60, 0.55, 0),    #11 117.3–128.0  휴대폰 · 빈 화면 · 오류 상태
  (0.80, 0.65, 0.60, 0.30), #12 128.0–138.7  고친 날 14일 · 3주 전/후 같은 길(두 번째 정점)
  (0.65, 0.40, 0.40, 0),    #13 138.7–149.3  맺음 문장 · 숨 고르기
  (0.50, 0,    0.20, 0),    #14 149.3–160.0  끝 카드 (156초에서 끝, 4초 페이드)
]
END = 156.0; FADE_OUT = 4.0; XF = int(SR * 2.667)  # 악기가 들어오고 나갈 때 1마디에 걸쳐 부드럽게

def load(name):
    tmp = tempfile.mktemp(suffix=".wav")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", SRC.format(name), "-ar", str(SR), "-ac", "2", "-c:a", "pcm_s16le", tmp], check=True)
    with wave.open(tmp) as w: a = np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, 2).astype(np.float32) / 32768
    os.remove(tmp); assert len(a) == PH, (name, len(a)); return a

def main(out):
    loops = {k: load(v) for k, v in PARTS.items()}
    n = PH * len(PLAN); mix = np.zeros((n, 2), np.float32)
    for k, i in zip(PARTS, range(4)):
        g = np.repeat([p[i] for p in PLAN], PH).astype(np.float32)
        # 구절 경계의 음량 계단을 1마디 길이로 매끈하게(이동 평균)
        ker = np.ones(XF, np.float32) / XF; g = np.convolve(np.pad(g, (XF // 2, XF - XF // 2 - 1), mode="edge"), ker, mode="valid")
        mix += np.tile(loops[k], (len(PLAN), 1)) * g[:, None]
    mix = mix[: int(END * SR)]
    t = np.arange(len(mix)) / SR
    env = np.clip(t / 1.5, 0, 1) * np.clip((END - t) / FADE_OUT, 0, 1) ** 1.5
    mix *= env[:, None]
    raw = tempfile.mktemp(suffix=".wav")
    with wave.open(raw, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(mix / max(1e-6, np.abs(mix).max()) * 0.8, -1, 1) * 32767).astype(np.int16).tobytes())
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", str(SR), "-c:a", "pcm_s16le", out], check=True)
    os.remove(raw); print("저장:", out)

if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), "..", "public", "audio", "bgm_v11.wav"))
