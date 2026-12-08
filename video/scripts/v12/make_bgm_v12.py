#!/usr/bin/env python3
"""과정 영상 v12 배경 음악 「작은 것부터」 — 직접 작곡한 한 곡(154초, 90 BPM, 4/4, 한 마디 2.667초).

v11은 GarageBand 루프 한 묶음(4마디)을 15번 되풀이해 '같은 루프 무한 반복'이라는 평을 받았다.
v12는 루프를 쓰지 않고 음 하나하나를 악보로 적어, 맥에 들어 있는 Logic/GarageBand 샘플 악기로 연주한다.
  · 피아노: Steinway Grand Piano 2 (piano.py가 샘플을 직접 읽음)
  · 현악 합주 String Ensemble · 콘트라베이스 Upright Jazz Bass · 호른 French Horns Legato · 플루트 Flute Solo Legato
    (render_sampler.swift = AVAudioUnitSampler 오프라인 렌더)
Apple 소프트웨어 사용권에 따라 이 샘플로 만든 음악은 내 작품에 로열티 없이 쓸 수 있다(샘플 자체를 따로 배포하지 않음).

기승전결(영상 장면표와 마디를 맞춤, 마디 n = n×2.667초):
  0– 8마디 (0.0– 21.3초)  기: 피아노 하나. 조용한 왼손 + 주제 선율(4–7마디)            ← 첫 화면·두 버전·의견 15건·비교1 아이 말
  8–16마디 (21.3– 42.7초)  현악 패드가 들어옴(8), 베이스가 들어옴(10)                   ← 비교1 전/후 · 비교2 스킬
 16–24마디 (42.7– 64.0초)  피아노 8분음표, 베이스 4분음표, 현악 선율(16), 호른 선율(20)   ← 비교3 상점·구매
 24–30마디 (64.0– 80.0초)  주제를 한 옥타브 위에서 → 28마디 '사냥만' 에서 거의 다 빠짐(긴장) ← 비교4 아이 말·감액·사냥만
 30–40마디 (80.0–106.7초)  E장조로 전조, 첼로 8분 반복 + 모든 악기, 38–39마디 정점           ← 다시 정함·수학숲·몬스터·+70→+4,940
 40마디 앞 2박 (106.7–108.0초)  완전한 정적 1.33초 (해결되지 않은 딸림화음 뒤)
 40–48마디 (108.0–128.0초)  피아노가 으뜸화음으로 조용히 해결, 플루트가 답 선율(44)           ← 금융·휴대폰·빈 화면·오류
 48–52마디 (128.0–138.7초)  두 번째 부풂(현악 선율)                                        ← 3주 같은 자리 · 고친 날
 52–58마디 (138.7–154.0초)  넓은 마무리: 호른·현악 옥타브, 56마디 E 화음을 길게 울리고 페이드  ← 맺음 문장 · 끝 카드
사용: python3 make_bgm_v12.py [출력.wav]   (numpy, ffmpeg, swiftc 필요)
"""
import json, os, subprocess, sys, tempfile, wave
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from piano import Piano  # noqa: E402

SR = 48000
BEAT = 60 / 90
BAR = 4 * BEAT
END = 154.0
STOP = (40 * BAR, 40 * BAR + 2 * BEAT)  # 정적 구간 106.667–108.0
rng = np.random.default_rng(1208)

LIB = "/Library/Application Support/Logic/Sampler Instruments"
EXS = {
    "strings": f"{LIB}/09 Orchestral/09 Strings/String Ensemble.exs",
    "bass": f"{LIB}/02 Bass/01 Acoustic Bass/Upright Jazz Bass.exs",
    "horns": f"{LIB}/09 Orchestral/02 Brass/French Horns Legato.exs",
    "flute": f"{LIB}/09 Orchestral/01 Woodwinds/Flute Solo Legato.exs",
}

# ---------------- 음 이름 ----------------
PC = {"C": 0, "C#": 1, "Db": 1, "D": 2, "D#": 3, "Eb": 3, "E": 4, "F": 5, "F#": 6, "Gb": 6, "G": 7, "G#": 8, "Ab": 8, "A": 9, "A#": 10, "Bb": 10, "B": 11}


def m(name):  # 'F#5' → MIDI
    n, o = (name[:-1], int(name[-1]))
    return 12 * (o + 1) + PC[n]


def chord(root, kind, bass=None):
    iv = {"": [0, 4, 7], "m": [0, 3, 7], "7": [0, 4, 7, 10], "m7": [0, 3, 7, 10], "maj7": [0, 4, 7, 11], "sus4": [0, 5, 7],
          "sus2": [0, 2, 7], "add9": [0, 4, 7, 14], "madd9": [0, 3, 7, 14], "6": [0, 4, 7, 9]}[kind]
    r = PC[root]
    return dict(pcs=[(r + i) % 12 for i in iv], bass=PC[bass] if bass else r, name=root + kind + (f"/{bass}" if bass else ""))


C = chord
# 마디별 화음 (58마디). 한 마디 안에서 바뀌는 곳은 (화음, 시작박) 목록
BARS = [
    # 기: D장조
    C("D", ""), C("A", "", "C#"), C("B", "m"), C("G", ""), C("D", ""), C("A", "", "C#"), C("B", "m"), C("G", ""),
    C("D", "", "F#"), C("G", ""), C("E", "m7"), C("A", ""), C("D", "", "F#"), C("G", ""), C("E", "m7"), [(C("A", "sus4"), 0), (C("A", ""), 2)],
    C("B", "m"), C("G", ""), C("D", ""), C("A", ""), C("B", "m"), C("G", ""), C("E", "m7"), C("A", ""),
    C("D", ""), C("A", "", "C#"), C("B", "m"), C("G", ""), C("B", "madd9"), [(C("G", "6"), 0), (C("B", "sus4"), 2), (C("B", ""), 3)],
    # 전: E장조
    C("E", ""), C("B", "", "D#"), C("C#", "m"), C("A", ""), C("E", "", "G#"), C("A", ""), C("F#", "m7"), C("B", ""),
    C("A", ""), C("B", "sus4"),
    # 결
    C("E", ""), C("B", "", "D#"), C("C#", "m7"), C("A", ""), C("E", "", "G#"), C("A", ""), C("F#", "m7"), C("B", ""),
    C("A", ""), C("B", ""), C("G#", "m"), C("C#", "m"),
    C("A", ""), C("E", "", "G#"), C("F#", "m7"), [(C("B", "sus4"), 0), (C("B", ""), 3)], C("E", "add9"), C("E", "add9"),
]
assert len(BARS) == 58


def chords_in(bar):
    b = BARS[bar]
    if isinstance(b, dict):
        return [(b, 0, 4)]
    out = []
    for k, (c, s) in enumerate(b):
        e = b[k + 1][1] if k + 1 < len(b) else 4
        out.append((c, s, e))
    return out


def tones(c, lo, hi):
    return [p for p in range(lo, hi + 1) if p % 12 in c["pcs"]]


def bassnote(c, lo=36, hi=47):
    return [p for p in range(lo, hi + 1) if p % 12 == c["bass"]][0]


def T(bar, beat=0.0):
    return (bar * 4 + beat) * BEAT


# ---------------- 선율 ----------------
# (마디 안 박, 길이 박, 음) — D장조 주제(D|A/C#|Bm|G 위) 와 답(D/F#|G|Em7|A 위)
THEME = [
    [(0, 1.5, "A4"), (1.5, .5, "D5"), (2, 1, "E5"), (3, 1, "F#5")],
    [(0, 2, "E5"), (2, 1, "C#5"), (3, 1, "A4")],
    [(0, 1.5, "D5"), (1.5, .5, "C#5"), (2, 1, "B4"), (3, 1, "F#5")],
    [(0, 1, "E5"), (1, 1, "D5"), (2, 2, "B4")],
]
ANSWER = [
    [(0, 1, "A4"), (1, 2, "F#5"), (3, 1, "E5")],
    [(0, 1, "D5"), (1, 1, "B4"), (2, 1, "D5"), (3, 1, "G5")],
    [(0, 1.5, "F#5"), (1.5, .5, "E5"), (2, 1, "D5"), (3, 1, "B4")],
    [(0, 2, "C#5"), (2, 1, "E5"), (3, 1, "A5")],
]
MEL_C = [  # Bm|G|D|A 위 현악 선율
    [(0, 2, "F#5"), (2, 1, "D5"), (3, 1, "E5")],
    [(0, 2, "B4"), (2, 1, "D5"), (3, 1, "G5")],
    [(0, 2, "F#5"), (2, 1, "A5"), (3, 1, "F#5")],
    [(0, 3, "E5"), (3, 1, "C#5")],
]
MEL_HORN = [  # Bm|G|Em7|A 위 호른
    [(0, 2, "B4"), (2, 1, "D5"), (3, 1, "C#5")],
    [(0, 1.5, "B4"), (1.5, .5, "A4"), (2, 2, "G4")],
    [(0, 1, "G4"), (1, 1, "A4"), (2, 1, "B4"), (3, 1, "D5")],
    [(0, 3, "C#5"), (3, 1, "A4")],
]
PEAK = [  # A | Bsus4 (E장조) — 위로 올라가 멈춤
    [(0, 1, "E5"), (1, 1, "F#5"), (2, 1, "G#5"), (3, 1, "A5")],
    [(0, 4, "B5")],
]
SWELL = [  # A|B|G#m|C#m
    [(0, 1.5, "E5"), (1.5, .5, "C#5"), (2, 1, "E5"), (3, 1, "A5")],
    [(0, 2, "F#5"), (2, 1, "D#5"), (3, 1, "B4")],
    [(0, 1.5, "G#5"), (1.5, .5, "F#5"), (2, 1, "D#5"), (3, 1, "B4")],
    [(0, 2, "C#5"), (2, 1, "E5"), (3, 1, "G#5")],
]
FINAL = [  # A|E/G#|F#m7|Bsus4-B|E
    [(0, 2, "C#5"), (2, 1, "B4"), (3, 1, "A4")],
    [(0, 2, "B4"), (2, 2, "G#4")],
    [(0, 1, "A4"), (1, 1, "C#5"), (2, 2, "E5")],
    [(0, 2, "F#5"), (2, 1, "E5"), (3, 1, "D#5")],
    [(0, 7.5, "E5")],
]


def phrase(mel, bar0, vel, shift=0, octave=0, legato=1.0, only=None):
    out = []
    for k, bar in enumerate(mel):
        for s, d, n in bar:
            if only is not None and not (only[0] <= k * 4 + s < only[1]):
                continue
            out.append((T(bar0 + k, s), d * BEAT * legato, m(n) + shift + 12 * octave, vel))
    return out


# ---------------- 악기별 악보 ----------------
def piano_part():
    N = []
    for bar in range(58):
        for c, s, e in chords_in(bar):
            span = (e - s)
            b = bassnote(c)
            rh = tones(c, 55, 76)
            if bar < 4:  # 기-1: 왼손 한 음 + 오른손 세 음(띄엄띄엄)
                N.append((T(bar, s), span * BEAT, b, 44))
                up = tones(c, 62, 76)[:3]
                for k, p in enumerate(up):
                    N.append((T(bar, s + 1 + k), (3 - k) * BEAT, p, 34 + 2 * k))
            elif bar < 8:  # 기-2: 왼손 + 5도, 오른손 4분음표
                N.append((T(bar, s), span * BEAT, b, 48)); N.append((T(bar, 2), 2 * BEAT, b + 7, 38))
                seq = tones(c, 57, 71)[:4]
                for k, p in enumerate(seq):
                    N.append((T(bar, k), (4 - k) * BEAT, p, 38 + k))
            elif bar < 16:  # 승-1: 반음표 왼손 + 8분 오르내림
                for bt in (s, s + 2) if span == 4 else (s,):
                    N.append((T(bar, bt), min(2, span) * BEAT, b, 50)); N.append((T(bar, bt), min(2, span) * BEAT, b + 12, 40))
                seq = tones(c, 57, 74)[:5]; pat = seq + seq[-2:0:-1]
                for k in range(int(span * 2)):
                    N.append((T(bar, s + k / 2), 1.2 * BEAT, pat[k % len(pat)], 40 + (k % 4 == 0) * 6))
            elif bar < 24:  # 승-2: 더 넓은 8분음표
                N.append((T(bar, s), span * BEAT, b - 12, 54)); N.append((T(bar, s), span * BEAT, b, 50))
                seq = tones(c, 50, 79)[1:8]; pat = seq + seq[-2:0:-1]
                for k in range(int(span * 2)):
                    N.append((T(bar, s + k / 2), 1.0 * BEAT, pat[k % len(pat)], 48 + (k % 4 == 0) * 8))
            elif bar < 28:  # 전-준비: 승-1 무늬, 조금 세게
                for bt in (0, 2):
                    N.append((T(bar, bt), 2 * BEAT, b, 56)); N.append((T(bar, bt), 2 * BEAT, b - 12, 48))
                seq = tones(c, 57, 74)[:5]; pat = seq + seq[-2:0:-1]
                for k in range(8):
                    N.append((T(bar, k / 2), 1.2 * BEAT, pat[k % len(pat)], 46 + (k % 4 == 0) * 6))
            elif bar < 30:  # '사냥만' — 거의 다 빠짐. 낮은 음 하나 + 높은 음 몇 개
                if bar == 28:
                    N.append((T(28, 0), 4 * BEAT, m("B1"), 42)); N.append((T(28, 0), 4 * BEAT, m("B2"), 36))
                else:
                    if s == 0:
                        N.append((T(29, 0), 2 * BEAT, m("G2"), 40))
                    if s == 2:
                        for k, p in enumerate([m("B2"), m("F#3"), m("B3"), m("E4")]):
                            N.append((T(29, 2 + k * 0.12), 1.0 * BEAT, p, 44 + 3 * k))
                    if s == 3:
                        for k, p in enumerate([m("B2"), m("F#3"), m("B3"), m("D#4")]):
                            N.append((T(29, 3 + k * 0.08), 1.0 * BEAT, p, 50 + 3 * k))
            elif bar < 38:  # 전: 몰아가는 왼손 옥타브 + 8분 오른손
                ramp = (bar - 30) / 8
                for bt in (0, 1.5, 2, 3):
                    v = int(62 + 16 * ramp + (6 if bt == 0 else 0))
                    N.append((T(bar, bt), 0.9 * BEAT, b - 12, v)); N.append((T(bar, bt), 0.9 * BEAT, b, v - 6))
                seq = tones(c, 59, 80)[:6]; pat = seq + seq[-2:0:-1]
                for k in range(8):
                    N.append((T(bar, k / 2), 0.9 * BEAT, pat[k % len(pat)], int(56 + 18 * ramp) + (k % 2 == 0) * 6))
            elif bar < 40:  # 정점: 8분 화음 연타, 39마디 끝에서 뚝 멈춤
                for bt in range(4):
                    N.append((T(bar, bt), 0.95 * BEAT, b - 12, 92)); N.append((T(bar, bt), 0.95 * BEAT, b, 86))
                blk = tones(c, 64, 83)[:4]
                for k in range(8):
                    for p in blk:
                        N.append((T(bar, k / 2), 0.45 * BEAT, p, 84 + (k % 2 == 0) * 8))
            elif bar < 48:  # 결-1: 정적 뒤 조용한 해결, 다시 띄엄띄엄
                if bar == 40:
                    for k, p in enumerate([m("E2"), m("B2"), m("E3"), m("G#3"), m("B3")]):
                        N.append((T(40, 2 + k * 0.1), 2 * BEAT, p, 40 + 2 * k))
                    continue
                N.append((T(bar, s), span * BEAT, b, 46))
                seq = tones(c, 57, 73)[:4]
                for k, p in enumerate(seq):
                    N.append((T(bar, k), (4 - k) * BEAT, p, 38 + k + (bar - 40)))
            elif bar < 52:  # 두 번째 부풂
                N.append((T(bar, s), span * BEAT, b - 12, 56)); N.append((T(bar, s), span * BEAT, b, 52))
                seq = tones(c, 52, 79)[1:8]; pat = seq + seq[-2:0:-1]
                for k in range(int(span * 2)):
                    N.append((T(bar, s + k / 2), 1.0 * BEAT, pat[k % len(pat)], 50 + (k % 4 == 0) * 8))
            elif bar < 56:  # 넓은 마무리: 두 옥타브 오르는 8분
                N.append((T(bar, s), span * BEAT, b - 12, 54)); N.append((T(bar, s), span * BEAT, b, 48))
                seq = tones(c, 55, 86)[:8]
                for k in range(int(span * 2)):
                    N.append((T(bar, s + k / 2), (span - k / 2) * BEAT, seq[k % len(seq)], 42 + k * 2))
            elif bar == 56:  # 마지막 E 화음을 아래에서 위로 굴려 길게
                roll = [m("E1"), m("E2"), m("B2"), m("E3"), m("G#3"), m("B3"), m("F#4"), m("G#4"), m("B4"), m("E5")]
                for k, p in enumerate(roll):
                    N.append((T(56, k * 0.14), END - T(56, k * 0.14), p, 52 + k))
    # 주제·답 선율 (오른손 위)
    N += phrase(THEME, 4, 56)
    N += phrase(ANSWER, 8, 58)
    N += phrase(ANSWER, 12, 54, octave=1, only=(0, 12))
    N += phrase(THEME, 24, 66, octave=1) + phrase(THEME, 24, 54)
    N += [(T(28, 0), 2 * BEAT, m("B5"), 46), (T(28, 2), 2 * BEAT, m("F#5"), 42), (T(29, 0), 2 * BEAT, m("G5"), 44)]
    N += phrase(THEME, 30, 76, shift=2, octave=1) + phrase(THEME, 30, 62, shift=2)
    N += phrase(ANSWER, 34, 80, shift=2, octave=1) + phrase(ANSWER, 34, 66, shift=2)
    N += phrase(PEAK, 38, 100) + phrase(PEAK, 38, 92, octave=-1)
    N += [(T(40, 3), 1 * BEAT, m("G#5"), 50)]
    N += phrase(THEME[1:], 41, 54, shift=2)
    N += phrase(SWELL, 48, 64, octave=1)
    N += phrase(FINAL, 52, 62, octave=1)
    return N


def pad(bar0, bar1, lo, hi, vel, n=3, legato=1.02):
    out = []
    for bar in range(bar0, bar1):
        for c, s, e in chords_in(bar):
            ts = tones(c, lo, hi)
            pick = ts[:n] if len(ts) >= n else ts
            for p in pick:
                out.append((T(bar, s), (e - s) * BEAT * legato, p, vel))
    return out


def strings_part():
    N = []
    N += pad(8, 16, 55, 74, 46) + [(T(b), BAR, bassnote(chords_in(b)[0][0], 43, 54), 40) for b in range(8, 16)]
    N += pad(16, 28, 57, 76, 54) + [(T(b), BAR, bassnote(chords_in(b)[0][0], 40, 51), 52) for b in range(16, 28)]
    N += phrase(MEL_C, 16, 68, legato=1.05)
    N += [(T(28), 2 * BAR, m("B5"), 38), (T(28), 2 * BAR - 2 * BEAT, m("F#5"), 34), (T(29, 3), 1 * BEAT, m("D#5"), 40)]
    N += pad(30, 40, 59, 80, 66, n=4) + [(T(b), BAR, bassnote(chords_in(b)[0][0], 40, 51), 64) for b in range(30, 40)]
    # 첼로 8분 반복(박자 쌓기) 32–39마디
    for bar in range(32, 40):
        c = chords_in(bar)[0][0]; r = bassnote(c, 40, 51)
        for k in range(8):
            N.append((T(bar, k / 2), 0.42 * BEAT, r + (12 if k % 4 == 2 else 0), 70 + (k % 2 == 0) * 8))
    N += phrase(THEME, 30, 74, shift=2, octave=1, legato=1.05) + phrase(ANSWER, 34, 80, shift=2, octave=1, legato=1.05)
    N += phrase(PEAK, 38, 100, octave=1)
    N += pad(42, 48, 56, 73, 42) + pad(48, 52, 57, 76, 60, n=4)
    N += phrase(SWELL, 48, 70, legato=1.05)
    N += pad(52, 56, 52, 76, 62, n=4) + phrase(FINAL, 52, 72, octave=1, legato=1.05)
    N += [(T(56), END - T(56), p, 64) for p in (m("E3"), m("B3"), m("E4"), m("G#4"), m("B4"), m("E5"))]
    return N


def bass_part():
    N = []
    for bar in range(10, 58):
        if 28 <= bar < 30 or 40 <= bar < 44:
            continue
        for c, s, e in chords_in(bar):
            r = bassnote(c, 28, 40)
            if bar < 16 or 24 <= bar < 28 or 44 <= bar < 48 or 52 <= bar < 56:
                for bt in ([s, s + 2] if e - s == 4 else [s]):
                    N.append((T(bar, bt), min(2, e - s) * BEAT * 0.95, r, 62 if bar < 16 else 66))
            elif bar == 56 or bar == 57:
                if bar == 56:
                    N.append((T(56), END - T(56), m("E1"), 70))
            else:
                v = 78 if 30 <= bar < 40 else 70
                for k in range(int(e - s)):
                    p = r if k % 2 == 0 else r + 7
                    N.append((T(bar, s + k), 0.9 * BEAT, p, v + (8 if k == 0 else 0)))
    return N


def horns_part():
    N = phrase(MEL_HORN, 20, 62, shift=-12, legato=1.03)
    N += pad(30, 34, 52, 67, 52, n=3)
    N += phrase(ANSWER, 34, 84, shift=2 - 12, legato=1.03) + phrase(PEAK, 38, 100, octave=-1)
    N += phrase(FINAL, 52, 70, legato=1.03)
    N += [(T(56), END - T(56) - 2, p, 60) for p in (m("E3"), m("B3"), m("G#4"))]
    return N


def flute_part():
    return phrase(ANSWER, 44, 62, shift=2, octave=1, legato=1.02) + phrase(SWELL, 48, 50, octave=1, legato=1.02)


def humanize(notes, t_ms=7, v=4):
    out = []
    for t, d, p, vel in notes:
        if STOP[0] - 0.02 < t < STOP[1]:
            continue
        if t < STOP[0] < t + d:  # 정적 앞에서 소리가 넘어가지 않게
            d = STOP[0] - t - 0.01
        if t + d > END:
            d = END - t
        if d <= 0.03 or t >= END:
            continue
        out.append((max(0.0, t + rng.normal(0, t_ms / 1000)) if t > 0 else 0.0, d, int(p), int(np.clip(vel + rng.integers(-v, v + 1), 1, 127))))
    return out


# ---------------- 렌더·믹스 ----------------
def sampler_bin():
    b = os.path.join(tempfile.gettempdir(), "v12_render_sampler")
    src = os.path.join(HERE, "render_sampler.swift")
    if not os.path.exists(b) or os.path.getmtime(b) < os.path.getmtime(src):
        subprocess.run(["swiftc", "-O", "-suppress-warnings", "-o", b, src], check=True)
    return b


def read_wav(path):
    out = tempfile.mktemp(suffix=".wav")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", path, "-ar", str(SR), "-ac", "2", "-c:a", "pcm_f32le", out], check=True)
    with open(out, "rb") as f:
        raw = f.read()
    os.remove(out)
    i = raw.find(b"data") + 8
    return np.frombuffer(raw[i:], np.float32).reshape(-1, 2).copy()


def render_exs(name, notes):
    tmp = tempfile.mkdtemp()
    sj, sw = os.path.join(tmp, "s.json"), os.path.join(tmp, "s.wav")
    json.dump(dict(exs=EXS[name], length=END + 3, notes=[[t, d, p, v] for t, d, p, v in notes]), open(sj, "w"))
    subprocess.run([sampler_bin(), sj, sw], check=True, stdout=subprocess.DEVNULL)
    a = read_wav(sw)[: int(END * SR)]
    return np.pad(a, ((0, int(END * SR) - len(a)), (0, 0)))


def reverb_ir(sec=3.0, rt60=2.3):
    n = int(sec * SR); t = np.arange(n) / SR
    env = 10 ** (-3 * t / rt60)
    ir = rng.standard_normal((n, 2)).astype(np.float32) * env[:, None]
    # 고역이 빨리 줄도록 간단한 저역 통과(뒤로 갈수록 어둡게)
    for ch in range(2):
        x = ir[:, ch]; y = np.empty_like(x); a = 0.0
        for k in range(0, n, 4800):
            alpha = 0.35 + 0.55 * min(1, k / n * 2)
            seg = x[k:k + 4800]; out = np.empty_like(seg)
            for j in range(len(seg)):
                a = a + (1 - alpha) * (seg[j] - a); out[j] = a
            y[k:k + 4800] = out
        ir[:, ch] = y
    pre = int(0.025 * SR)
    ir = np.vstack([np.zeros((pre, 2), np.float32), ir])
    return ir / np.sqrt((ir ** 2).sum(0))


def convolve(x, ir):
    n = len(x) + len(ir) - 1; N = 1 << (n - 1).bit_length()
    out = np.zeros((len(x), 2), np.float32)
    for ch in range(2):
        out[:, ch] = np.fft.irfft(np.fft.rfft(x[:, ch], N) * np.fft.rfft(ir[:, ch], N), N)[: len(x)]
    return out


def lufs(x):
    tmp = tempfile.mktemp(suffix=".wav"); write_wav(tmp, x)
    o = subprocess.run(["ffmpeg", "-nostats", "-i", tmp, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
    os.remove(tmp)
    import re
    I = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", o)[-1]); P = float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", o)[-1])
    return I, P


def write_wav(path, x, bits=16):
    with wave.open(path, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())


def limiter(x, ceiling_db=-2.0, look=0.005, rel=0.12):
    c = 10 ** (ceiling_db / 20); a = np.abs(x).max(1)
    need = np.minimum(1.0, c / np.maximum(a, 1e-9))
    L = int(look * SR)
    # 앞을 미리 보고(최솟값), 풀릴 때는 천천히
    from numpy.lib.stride_tricks import sliding_window_view
    padd = np.pad(need, (0, L), constant_values=1.0)
    g = sliding_window_view(padd, L + 1).min(1)[: len(need)]
    k = np.exp(-1 / (rel * SR)); out = np.empty_like(g); cur = 1.0
    for i in range(len(g)):
        cur = g[i] if g[i] < cur else g[i] + (cur - g[i]) * k
        out[i] = cur
    return x * out[:, None]


def main(out_path):
    parts = {
        "piano": humanize(piano_part()),
        "strings": humanize(strings_part(), 10, 3),
        "bass": humanize(bass_part(), 6, 3),
        "horns": humanize(horns_part(), 10, 3),
        "flute": humanize(flute_part(), 8, 3),
    }
    for k, v in parts.items():
        print(f"{k}: 음 {len(v)}개")
    stems = {"piano": Piano(SR).render(parts["piano"], END)}
    for k in ("strings", "bass", "horns", "flute"):
        stems[k] = render_exs(k, parts[k])
    # 악기가 소리 내는 구간만 재서(0.1초 창, 가장 큰 창보다 40dB 안쪽) 목표 크기에 맞춤
    TARGET = {"piano": -14.0, "strings": -16.5, "bass": -19.0, "horns": -19.5, "flute": -21.0}
    gain_db = {}
    for k, a in stems.items():
        w = int(0.1 * SR); x = a[: len(a) // w * w].mean(1).reshape(-1, w)
        r = 10 * np.log10((x ** 2).mean(1) + 1e-12); act = r[r > r.max() - 40]
        gain_db[k] = TARGET[k] - 10 * np.log10(np.mean(10 ** (act / 10)))
    pan = {"piano": 0.0, "strings": 0.0, "bass": 0.0, "horns": -0.25, "flute": 0.3}
    dry = np.zeros((int(END * SR), 2), np.float32)
    for k, a in stems.items():
        a = a * 10 ** (gain_db[k] / 20)
        if pan[k]:
            l, r = np.cos((pan[k] + 1) * np.pi / 4), np.sin((pan[k] + 1) * np.pi / 4)
            a = a * np.array([l, r], np.float32) * np.sqrt(2)
        dry += a
        write_wav(os.path.join(tempfile.gettempdir(), f"v12_stem_{k}.wav"), a / max(1e-6, np.abs(a).max()) * 0.9)
    for k, a in stems.items():
        print(f"  {k} 평균 {20*np.log10(np.sqrt(np.mean((a*10**(gain_db[k]/20))**2))+1e-9):.1f} dB")
    # 마디별 셈여림(dB): 조용한 시작 → 차례로 커짐 → 28마디 가라앉음 → 정점 → 정적 → 다시 작게 → 두 번째 부풂 → 넓은 끝
    CURVE = [(0, -9), (4, -8), (8, -7), (12, -5.5), (16, -4), (24, -3), (27.5, -3), (28.2, -7.5), (29.6, -6), (30, -2.5),
             (34, -0.5), (38, 1.5), (40, 1.5), (40.5, -9), (44, -7), (48, -3), (52, -2), (56, -1.5), (58, -2)]
    bt = np.arange(len(dry)) / SR / BAR
    curve = np.interp(bt, [c[0] for c in CURVE], [c[1] for c in CURVE])
    dry *= (10 ** (curve / 20)).astype(np.float32)[:, None]
    wet = convolve(dry, reverb_ir())
    mix = dry * 0.82 + wet * 0.30
    # 전체 틀: 시작 0.4초 페이드 인, 정적 구간 완전 무음(앞 0.06초 짧게 줄임), 끝 3.2초 페이드 아웃
    t = np.arange(len(mix)) / SR
    env = np.clip(t / 0.4, 0, 1)
    s0, s1 = STOP
    env *= np.where(t < s0 - 0.06, 1, np.where(t < s0, (s0 - t) / 0.06, np.where(t < s1, 0, 1)))
    env *= np.clip((END - t) / 3.2, 0, 1) ** 1.3
    mix *= env[:, None].astype(np.float32)
    I, _ = lufs(mix)
    mix *= 10 ** ((-16.0 - I) / 20)
    mix = limiter(mix, -2.0)
    mix *= env[:, None].astype(np.float32)  # 리미터 뒤에도 정적 구간은 0
    write_wav(out_path, mix)
    I2, P2 = lufs(mix)
    print(f"저장: {out_path}  통합 {I2:.1f} LUFS, true peak {P2:.1f} dBTP")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "..", "..", "public", "audio", "bgm_v12.wav"))
