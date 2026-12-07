import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, staticFile, spring, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {FONT, C} from './common';

export const usePop = (delay = 0) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig();
  return spring({frame: f - delay, fps, config: {damping: 12, stiffness: 140}});
};
export const Pop: React.FC<{children: React.ReactNode; delay?: number; style?: React.CSSProperties}> = ({children, delay = 0, style}) => {
  const s = usePop(delay);
  return <div style={{transform: `scale(${0.6 + 0.4 * s})`, opacity: Math.min(1, s * 1.4), ...style}}>{children}</div>;
};

/** 확대/이동: 약 2.3초마다 다른 부분으로 빠르게 점프(컷) + 그 사이 천천히 이동. 정지 화면이 오래 머물지 않게 한다. */
const PRESET = [
  {z: 1.0, x: 0, y: 0}, {z: 1.55, x: -260, y: -120}, {z: 1.4, x: 280, y: 140}, {z: 1.9, x: -120, y: 160}, {z: 1.3, x: 200, y: -150}, {z: 1.0, x: 0, y: 0},
];
export const Move: React.FC<{children: React.ReactNode; z0?: number; z1?: number; x0?: number; x1?: number; y0?: number; y1?: number; style?: React.CSSProperties; seg?: number}> = ({children, seg = 84, style}) => {
  const f = useCurrentFrame();
  const i = Math.floor(f / seg); const loc = f - i * seg;
  const cur = PRESET[i % PRESET.length];
  const drift = loc / seg;
  const z = cur.z + 0.12 * drift, x = cur.x - 50 * drift, y = cur.y + 20 * drift; // 하드컷 + 구간 안에서 천천히 이동
  const flash = loc < 3 ? 0.35 : 0;
  return <div style={{position: 'relative', width: '100%', height: '100%', overflow: 'hidden', ...style}}><div style={{width: '100%', height: '100%', transform: `translate(${x}px,${y}px) scale(${z})`}}>{children}</div>{flash ? <div style={{position: 'absolute', inset: 0, background: '#fff', opacity: flash}} /> : null}</div>;
};

export const Pic: React.FC<{src: string}> = ({src}) => <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />;
export const Vid: React.FC<{src: string; from?: number}> = ({src, from = 0}) => (
  <OffthreadVideo src={staticFile(src)} muted startFrom={from} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
);

/** 전/후 슬라이더 와이프: 전 → (가운데 선이 지나가며) → 후. */
export const Wipe: React.FC<{before: React.ReactNode; after: React.ReactNode; w: number; h: number; a?: number; b?: number}> = ({before, after, w, h, a = 0.25, b = 0.6}) => {
  const f = useCurrentFrame(); const {durationInFrames: d} = useVideoConfig();
  const p = interpolate(f / d, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const x = p * w;
  const lab = (t: string, side: 'l' | 'r', on: boolean) => (
    <div style={{position: 'absolute', top: 16, [side === 'l' ? 'left' : 'right']: 16, fontFamily: FONT, fontWeight: 700, fontSize: 34, color: '#fff',
      background: side === 'l' ? '#8a3a5c' : C.green, padding: '6px 18px', borderRadius: 12, opacity: on ? 1 : 0.35}}>{t}</div>);
  return (
    <div style={{position: 'relative', width: w, height: h, borderRadius: 22, overflow: 'hidden', boxShadow: '0 10px 34px #0005', background: '#fff'}}>
      <div style={{position: 'absolute', inset: 0}}>{before}</div>
      <div style={{position: 'absolute', inset: 0, clipPath: `inset(0 ${w - x}px 0 0)`}}>{after}</div>
      <div style={{position: 'absolute', left: x - 3, top: 0, width: 6, height: h, background: '#fff', boxShadow: '0 0 14px #000a'}} />
      {lab('전', 'l', p < 0.5)}{lab('후', 'r', p >= 0.5)}
    </div>
  );
};

/** 말풍선 타이핑: 'AI에게 시킨 말' */
export const Bubble: React.FC<{text: string; delay?: number; head?: string; width?: number; size?: number}> = ({text, delay = 10, head = 'AI에게 한 말', width = 1200, size = 40}) => {
  const f = useCurrentFrame();
  const n = Math.max(0, Math.floor((f - delay) / 1.4));
  const s = usePop(delay - 6);
  return (
    <div style={{width, background: '#fff', borderRadius: 28, padding: '18px 30px', boxShadow: '0 8px 26px #0003', transform: `scale(${0.7 + 0.3 * s})`, opacity: Math.min(1, s * 1.5), transformOrigin: 'left top'}}>
      <div style={{fontFamily: FONT, fontWeight: 300, fontSize: 26, color: C.berry}}>{head}</div>
      <div style={{fontFamily: FONT, fontWeight: 700, fontSize: size, color: C.ink, lineHeight: 1.4, wordBreak: 'keep-all'}}>
        「{text.slice(0, n)}{n < text.length ? '▌' : ''}」
      </div>
    </div>
  );
};

/** 핵심 부분 동그라미 + 말풍선 라벨 */
export const Callout: React.FC<{x: number; y: number; r?: number; label?: string; delay?: number}> = ({x, y, r = 90, label, delay = 20}) => {
  const f = useCurrentFrame();
  const p = interpolate(f - delay, [0, 18], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const pulse = 1 + 0.06 * Math.sin(f / 5);
  const len = 2 * Math.PI * r;
  return (
    <div style={{position: 'absolute', left: x - r - 10, top: y - r - 10, width: 2 * r + 20, height: 2 * r + 20, transform: `scale(${pulse})`, pointerEvents: 'none'}}>
      <svg width={2 * r + 20} height={2 * r + 20}><circle cx={r + 10} cy={r + 10} r={r} fill="none" stroke={C.gold} strokeWidth={9} strokeDasharray={len} strokeDashoffset={len * (1 - p)} strokeLinecap="round" /></svg>
      {label ? <div style={{position: 'absolute', left: r * 1.4, top: -34, fontFamily: FONT, fontWeight: 700, fontSize: 34, color: '#fff', background: C.berry, padding: '6px 16px', borderRadius: 14, whiteSpace: 'nowrap', opacity: p}}>{label}</div> : null}
    </div>
  );
};

export const CountUp: React.FC<{to: number; unit?: string; delay?: number; size?: number}> = ({to, unit = '', delay = 0, size = 170}) => {
  const f = useCurrentFrame();
  const v = Math.round(interpolate(f - delay, [0, 40], [0, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
  const s = usePop(delay);
  return <div style={{fontFamily: FONT, fontWeight: 700, fontSize: size, color: C.gold, transform: `scale(${0.8 + 0.2 * s})`}}>{v.toLocaleString()}{unit}</div>;
};

/** 장면 들어올 때 전환: slide | zoom | iris */
export const Enter: React.FC<{kind?: 'slide' | 'zoom' | 'iris'; children: React.ReactNode}> = ({kind = 'slide', children}) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [0, 14], [0, 1], {extrapolateRight: 'clamp'});
  const e = 1 - Math.pow(1 - t, 3);
  const st: React.CSSProperties = kind === 'slide' ? {transform: `translateX(${(1 - e) * 1920}px)`}
    : kind === 'zoom' ? {transform: `scale(${0.7 + 0.3 * e})`, opacity: e}
    : {clipPath: `circle(${e * 1400}px at 50% 50%)`};
  return <AbsoluteFill style={st}>{children}</AbsoluteFill>;
};

/** 자막: 아래에서 튀어 오르며 등장 */
export const Sub: React.FC<{text: string; size?: number}> = ({text, size = 58}) => {
  const s = usePop(6);
  return (
    <div style={{position: 'absolute', left: 120, right: 120, bottom: 56, display: 'flex', justifyContent: 'center', transform: `translateY(${(1 - s) * 60}px)`, opacity: Math.min(1, s * 1.5)}}>
      <div style={{fontFamily: FONT, fontWeight: 700, fontSize: size, lineHeight: 1.3, color: '#fff', wordBreak: 'keep-all', textAlign: 'center', background: 'rgba(30,40,30,.82)', padding: '18px 40px', borderRadius: 24}}>{text}</div>
    </div>
  );
};
