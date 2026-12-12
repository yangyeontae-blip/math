"""맥에 들어 있는 Logic 'Steinway Grand Piano 2' 샘플을 직접 읽어 연주하는 작은 피아노 샘플러.
AVAudioUnitSampler가 이 악기(.exs + 한 파일로 묶인 샘플)를 못 열어서, .exs 구역표를 파이썬으로 읽는다.
- 구역(zone): 뿌리음·건반 범위·샘플 시작 위치. 그룹: 세기 범위(0-39, 40-59, 60-89, 90-127)와 그룹 음량.
- 샘플은 44.1kHz 스테레오 16비트(빅 엔디언) 한 파일. 구역 소리는 '그 구역 시작 ~ 다음 구역 시작'.
- 건반에서 손을 떼면(음 길이 끝) 0.35초 동안 댐퍼처럼 줄어든다. 맨 위 음역(No Dampers 그룹)은 그대로 울린다.
"""
import struct
import numpy as np

EXS = "/Library/Application Support/Logic/Sampler Instruments/01 Acoustic Pianos/Steinway Grand Piano 2.exs"
CAF = "/Library/Application Support/Logic/EXS Factory Samples/01 Acoustic Pianos/Steinway Piano_consolidated.caf"
SRC_SR = 44100


def _read_exs(path):
    b = open(path, "rb").read()
    zones, groups, i = [], [], 0
    while i < len(b):
        t, size = struct.unpack("<II", b[i:i + 8])
        kind = (t >> 24) & 0xFF
        d = b[i:i + 84 + size]
        if kind == 0x41:
            zones.append(dict(root=d[85], lo=d[90], hi=d[91], vol=struct.unpack("b", d[88:89])[0],
                              s=struct.unpack("<i", d[96:100])[0], grp=struct.unpack("<i", d[172:176])[0]))
        elif kind == 0x42:
            g = d[84:]
            groups.append(dict(name=d[20:84].split(b"\0")[0].decode(), vol=struct.unpack("b", g[0:1])[0], vlo=g[5], vhi=g[6]))
        i += 84 + size
    return zones, groups


class Piano:
    def __init__(self, sr=48000):
        self.sr = sr
        zones, groups = _read_exs(EXS)
        self.data = np.memmap(CAF, dtype=">i2", mode="r", offset=4096).reshape(-1, 2)
        starts = sorted({z["s"] for z in zones} | {len(self.data)})
        nxt = {s: starts[k + 1] for k, s in enumerate(starts[:-1])}
        self.zones = []
        for z in zones:
            g = groups[z["grp"]]
            if g["name"].startswith("p"):
                continue  # 페달 소리 그룹은 쓰지 않음
            self.zones.append(dict(z, e=nxt[z["s"]], vlo=g["vlo"], vhi=g["vhi"], gvol=g["vol"], nodamp="No Dampers" in g["name"]))

    def _zone(self, pitch, vel):
        c = [z for z in self.zones if z["lo"] <= pitch <= z["hi"] and z["vlo"] <= vel <= z["vhi"]]
        if not c:  # 범위 밖이면 가장 가까운 뿌리음
            c = sorted((z for z in self.zones if z["vlo"] <= vel <= z["vhi"]), key=lambda z: abs(z["root"] - pitch))[:1]
        return c[0]

    def note(self, pitch, vel, dur):
        """한 음을 렌더해 (샘플수, 2) 배열로 돌려줌."""
        z = self._zone(int(pitch), int(vel))
        ratio = 2 ** ((pitch - z["root"]) / 12) * SRC_SR / self.sr
        avail = z["e"] - z["s"] - 2
        rel = 0.35
        n_play = int((dur + (6.0 if z["nodamp"] else rel)) * self.sr)
        n_play = min(n_play, int(avail / ratio))
        pos = np.arange(n_play) * ratio
        i0 = pos.astype(np.int64); fr = (pos - i0).astype(np.float32)[:, None]
        src = np.asarray(self.data[z["s"]:z["s"] + int(pos[-1]) + 2], dtype=np.float32) / 32768
        out = src[i0] * (1 - fr) + src[i0 + 1] * fr
        env = np.ones(n_play, np.float32)
        off = int(dur * self.sr)
        if not z["nodamp"] and off < n_play:
            k = np.arange(n_play - off) / self.sr
            env[off:] = np.exp(-k / (rel / 4))
        fade = min(n_play, int(0.08 * self.sr)); env[-fade:] *= np.linspace(1, 0, fade)  # 샘플 끝 부드럽게
        # 같은 세기 층 안에서도 세기에 따라 음량을 조금씩(층 경계 튐 줄이기)
        lo, hi = z["vlo"], z["vhi"]
        within = 0.72 + 0.28 * ((vel - lo) / max(1, hi - lo))
        gain = within * 10 ** ((z["gvol"] + z["vol"]) / 20)
        return out * (env * gain)[:, None]

    def render(self, notes, length):
        """notes: [(시작초, 길이초, 음높이, 세기)] → (length*sr, 2)"""
        out = np.zeros((int(length * self.sr) + self.sr * 8, 2), np.float32)
        for t, d, p, v in notes:
            a = self.note(p, v, d); s = int(t * self.sr)
            out[s:s + len(a)] += a
        return out[: int(length * self.sr)]
