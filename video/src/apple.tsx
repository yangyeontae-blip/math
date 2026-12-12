import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, staticFile, interpolate, Easing, useCurrentFrame, useVideoConfig} from 'remotion';

// 글꼴 3종은 여기 한 곳에서만 바꾼다 (제목 / 자막 / 아이 의견 손글씨). 새 글꼴은 AFonts에 @font-face 추가.
export const FONT_TITLE = "'PretendardV', 'Pretendard', 'Apple SD Gothic Neo', sans-serif";
export const FONT_SUB = "'PretendardV', 'Pretendard', 'Apple SD Gothic Neo', sans-serif";
export const FONT_HAND = "'KidHand', 'Gaegu', cursive";
export const PF = FONT_TITLE;
export const A = {black: '#0b0b0c', gray: '#f5f5f7', green: '#4ecb71', ink: '#1d1d1f'};
export const HAND = FONT_HAND;
const PW: [number, string][] = [[100, 'Thin'], [200, 'ExtraLight'], [300, 'Light'], [400, 'Regular'], [500, 'Medium'], [600, 'SemiBold'], [700, 'Bold'], [800, 'ExtraBold'], [900, 'Black']];
export const AFonts: React.FC = () => (
  <style>{PW.map(([w, n]) => `@font-face{font-family:'PretendardV';font-weight:${w};src:url('${staticFile(`fonts/Pretendard-${n}.woff2`)}') format('woff2');}`).join('') + `@font-face{font-family:'KidHand';font-weight:400;src:url('${staticFile('fonts/gaegu-korean-400-normal.woff2')}') format('woff2');}`}</style>
);
const ease = Easing.inOut(Easing.cubic);
export const useT = () => { const f = useCurrentFrame(); const {durationInFrames: d} = useVideoConfig(); return {f, d, t: f / d}; };

/** 푸시인(1.0→1.12) + 가벼운 패럴랙스 */
export const Push: React.FC<{children: React.ReactNode; from?: number; to?: number; dx?: number; dy?: number}> = ({children, from = 1.0, to = 1.12, dx = 0, dy = 0}) => {
  const {f, d} = useT(); const e = ease(Math.min(1, f / d));
  return <div style={{width: '100%', height: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', transform: `translate(${dx * e}px,${dy * e}px) scale(${from + (to - from) * e})`}}>{children}</div>;
};

/** 한 단어씩 등장(박자), 끝에서 위로 밀려 사라짐 */
export const Kinetic: React.FC<{words: string[]; size?: number; color?: string; beat?: number; start?: number; accent?: number[]; align?: 'center' | 'left'}> = ({words, size = 120, color = '#fff', beat = 7, start = 4, accent = [], align = 'center'}) => {
  const {f, d} = useT();
  const out = interpolate(f, [d - 10, d - 2], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: align === 'center' ? 'center' : 'flex-start', gap: `0 ${size * 0.28}px`, fontFamily: PF, fontWeight: 700, fontSize: size, letterSpacing: -2, lineHeight: 1.18,
      transform: `translateY(${-out * 90}px)`, opacity: 1 - out}}>
      {words.map((w, i) => {
        const p = interpolate(f - (start + i * beat), [0, 10], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
        return <span key={i} style={{color: accent.includes(i) ? A.green : color, opacity: p, transform: `translateY(${(1 - p) * 46}px)`, display: 'inline-block'}}>{w}</span>;
      })}
    </div>
  );
};

/** 맥 창 목업 (bare: 창 없이 화면 가득, 위쪽에만 제목용 어두운 막) */
export const Mac: React.FC<{w: number; h: number; children: React.ReactNode; bare?: boolean}> = ({w, h, children, bare}) => bare ? (
  <div style={{width: w, height: h, position: 'relative', overflow: 'hidden'}}>{children}
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 300, background: 'linear-gradient(#000c, #0000)'}} /></div>
) : (
  <div style={{width: w, height: h, borderRadius: 22, overflow: 'hidden', background: '#1c1c1e', boxShadow: '0 40px 100px #000c, 0 0 0 1px #ffffff22', display: 'flex', flexDirection: 'column'}}>
    <div style={{height: 44, display: 'flex', alignItems: 'center', gap: 10, paddingLeft: 18, background: '#2a2a2d'}}>
      {['#ff5f57', '#febc2e', '#28c840'].map((c) => <div key={c} style={{width: 14, height: 14, borderRadius: 7, background: c}} />)}</div>
    <div style={{flex: 1, position: 'relative', overflow: 'hidden'}}>{children}</div>
  </div>
);
/** 아이폰 프레임 목업 */
export const Phone: React.FC<{w: number; h: number; children: React.ReactNode}> = ({w, h, children}) => (
  <div style={{width: w, height: h, borderRadius: 56, padding: 12, background: '#1c1c1e', boxShadow: '0 40px 100px #000c, 0 0 0 2px #ffffff30'}}>
    <div style={{width: '100%', height: '100%', borderRadius: 46, overflow: 'hidden', position: 'relative', background: '#000'}}>{children}</div>
  </div>
);

export const Media: React.FC<{src: string; from?: number}> = ({src, from = 0}) =>
  src.endsWith('.mp4') ? <OffthreadVideo src={staticFile(src)} muted startFrom={from} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
    : <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />;

/** 스포트라이트: 핵심 이외 어둡게 + 얇은 원 */
export const Spot: React.FC<{x: number; y: number; r: number; delay?: number}> = ({x, y, r, delay = 14}) => {
  const {f} = useT(); const p = interpolate(f - delay, [0, 16], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (<>
    <div style={{position: 'absolute', inset: 0, background: `radial-gradient(circle at ${x}px ${y}px, #0000 ${r}px, #000000${Math.round(p * 150).toString(16).padStart(2, '0')} ${r * 1.9}px)`}} />
    <div style={{position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', border: `3px solid ${A.green}`, opacity: p, transform: `scale(${1.1 - 0.1 * p})`}} />
  </>);
};

/** 전(왼쪽, 흑백) | 후(오른쪽, 컬러) 나란히 — 가운데 선이 오른쪽에서 들어와 멈춘다 */
export const BWipe: React.FC<{w: number; h: number; before: string; after: string; a?: number; b?: number}> = ({w, h, before, after, a = 0.0, b = 0.12}) => {
  const {t} = useT(); const p = interpolate(t, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease}); const x = w - p * (w / 2);
  const lab = (s: string, left: boolean, c: string) => (<div style={{position: 'absolute', top: 18, [left ? 'left' : 'right']: 18, fontFamily: PF, fontWeight: 700, fontSize: 34, color: '#fff', background: c, padding: '6px 20px', borderRadius: 14}}>{s}</div>);
  return (
    <div style={{position: 'relative', width: w, height: h}}>
      <div style={{position: 'absolute', inset: 0, filter: 'grayscale(1) brightness(1.05)'}}><Media src={before} /></div>
      <div style={{position: 'absolute', inset: 0, clipPath: `inset(0 0 0 ${x}px)`}}><Media src={after} /></div>
      <div style={{position: 'absolute', left: x - 2, top: 0, width: 4, height: h, background: '#fff'}} />
      {lab('전', true, '#666')}{lab('후', false, A.green)}
    </div>);
};

export const Count: React.FC<{to: number; unit?: string; size?: number; color?: string; start?: number}> = ({to, unit = '', size = 220, color = A.green, start = 0}) => {
  const {f} = useT(); const v = Math.round(interpolate(f - start, [0, 8], [0, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)}));
  return <div style={{fontFamily: PF, fontWeight: 700, fontSize: size, color, letterSpacing: -4}}>{v.toLocaleString()}{unit}</div>;
};

/** 장면 진입: 목업이 옆에서 미끄러져 들어오며 회전(매치컷 느낌) */
export const Slide: React.FC<{children: React.ReactNode; dir?: 1 | -1}> = ({children, dir = 1}) => {
  const {f} = useT(); const e = ease(Math.min(1, f / 14));
  return <div style={{transform: `translateX(${(1 - e) * 900 * dir}px) rotate(${(1 - e) * 4 * dir}deg) scale(${0.92 + 0.08 * e})`, opacity: Math.min(1, e * 2)}}>{children}</div>;
};
