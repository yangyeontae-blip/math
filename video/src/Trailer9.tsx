import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate, Easing, OffthreadVideo} from 'remotion';
import {A, AFonts, FONT_TITLE, FONT_SUB, FONT_HAND, Push, Media, Spot, Count} from './apple';

const B = 30 * 60 / 128;
const fr = (b: number) => Math.round(b * B);
export const T9_FRAMES = fr(96);
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

// ---------- 글자 (위계 3단계, 상자 없음) ----------
const Fade: React.FC<{len: number; children: React.ReactNode; inF?: number; outF?: number}> = ({len, children, inF = 8, outF = 8}) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, inF, len - outF, len], [0, 1, 1, 0], clamp);
  return <div style={{opacity: o, transform: `translateY(${(1 - Math.min(o, 1)) * 18}px)`}}>{children}</div>;
};
const shadow = '0 4px 28px #000c, 0 1px 3px #0008';
const H1: React.FC<{t: string; color?: string; size?: number}> = ({t, color = '#fff', size = 120}) => (
  <div style={{fontFamily: FONT_TITLE, fontWeight: 800, fontSize: size, letterSpacing: -3, color, textShadow: color === '#fff' ? shadow : 'none', textAlign: 'center', wordBreak: 'keep-all'}}>{t}</div>);
const H3: React.FC<{t: string; color?: string}> = ({t, color = '#c7c7cc'}) => (
  <div style={{fontFamily: FONT_SUB, fontWeight: 600, fontSize: 36, letterSpacing: 0, color, textShadow: color === '#c7c7cc' ? shadow : 'none', textAlign: 'center'}}>{t}</div>);
/** 아래쪽 H1 (화면 아래 140px) + 부드러운 하단 그라데이션 */
const Lower: React.FC<{len: number; h1: string; h3?: string}> = ({len, h1, h3}) => (
  <AbsoluteFill>
    <AbsoluteFill style={{background: 'linear-gradient(#0000 55%, #000000b8 100%)'}} />
    <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 120}}>
      <Fade len={len}><H1 t={h1} />{h3 ? <div style={{marginTop: 14}}><H3 t={h3} /></div> : null}</Fade>
    </AbsoluteFill>
  </AbsoluteFill>);
const StepVid: React.FC<{sec: number; n: 1 | 2 | 3; spot?: boolean}> = ({sec, n, spot}) => (
  <AbsoluteFill style={{background: A.black}}>
    <AbsoluteFill style={{transform: 'translateY(-104px) scale(0.80)', borderRadius: 28, overflow: 'hidden', boxShadow: '0 30px 80px #000a'}}><Push from={1.0} to={1.04}><Media src="live2/feedback-send.mp4" from={Math.round(sec * 30)} /></Push>{spot ? <Spot x={830} y={915} r={130} delay={4} /> : null}</AbsoluteFill>
    <StepLabel n={n} />
  </AbsoluteFill>);
const Vid: React.FC<{src: string; sec: number; from?: number; to?: number}> = ({src, sec, from = 1.0, to = 1.05}) => (
  <AbsoluteFill style={{background: A.black}}><Push from={from} to={to}><Media src={src} from={Math.round(sec * 30)} /></Push></AbsoluteFill>);
/** 크리스마스 야간: 블룸(번짐) + 비네트 + 약간 어둡게 */
const XmasGlow: React.FC<{src: string; sec: number; to?: number}> = ({src, sec, to = 1.04}) => (
  <AbsoluteFill style={{background: A.black}}>
    <AbsoluteFill style={{filter: 'brightness(0.86) saturate(1.05)'}}><Push from={1.0} to={to}><Media src={src} from={Math.round(sec * 30)} /></Push></AbsoluteFill>
    <AbsoluteFill style={{mixBlendMode: 'screen', opacity: 0.25, filter: 'blur(24px) brightness(1.15)'}}><Push from={1.0} to={to}><Media src={src} from={Math.round(sec * 30)} /></Push></AbsoluteFill>
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, #0000 45%, #000000a6 100%)'}} />
    <AbsoluteFill style={{background: '#2a3a7a', mixBlendMode: 'soft-light', opacity: 0.28}} />
  </AbsoluteFill>);
const StepLabel: React.FC<{n: 1 | 2 | 3}> = ({n}) => (
  <div style={{position: 'absolute', bottom: 62, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 64, fontFamily: FONT_SUB, fontWeight: 800, fontSize: 68, textShadow: shadow}}>
    {['① 의견 보내기', '② 쓰기', '③ 보내기'].map((s, i) => <span key={s} style={{color: i + 1 === n ? A.green : '#ffffff70'}}>{s}</span>)}
  </div>);
/** 같은 프레임 와이프: 전 화면 → 세로선이 지나가며 후 화면, 가운데서 멈춤 */
const SameWipe: React.FC<{before: string; after: string; sec: number; len: number}> = ({before, after, sec, len}) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [fr(1), fr(2.2), fr(3.3), fr(4.5)], [0, 0.5, 0.5, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const x = p * 1920;
  return (<AbsoluteFill style={{background: A.black}}>
    <Media src={before} from={Math.round(sec * 30)} />
    <AbsoluteFill style={{clipPath: `inset(0 0 0 ${x}px)`}}><Media src={after} from={Math.round(sec * 30)} /></AbsoluteFill>
    <div style={{position: 'absolute', left: x - 2, top: 0, width: 4, height: 1080, background: '#fff', opacity: p > 0 && p < 1 ? 1 : 0}} />
  </AbsoluteFill>);
};

/** 영상을 살짝 줄여 위쪽에 두고 아래 여백에 H1을 놓는다(게임 화면과 글자가 겹치지 않게) */
const Boxed: React.FC<{src: string; sec: number; len: number; h1: string; h3?: string; delay?: number}> = ({src, sec, len, h1, h3, delay = 0}) => (
  <AbsoluteFill style={{background: A.black}}>
    <AbsoluteFill style={{transform: 'translateY(-104px) scale(0.80)', borderRadius: 28, overflow: 'hidden', boxShadow: '0 30px 80px #000a'}}><Push from={1.0} to={1.05}><Media src={src} from={Math.round(sec * 30)} /></Push></AbsoluteFill>
    <Sequence from={delay}><AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 30}}><Fade len={len - delay}><H1 t={h1} size={88} />{h3 ? <div style={{marginTop: 8}}><H3 t={h3} /></div> : null}</Fade></AbsoluteFill></Sequence>
  </AbsoluteFill>);

// ---------- 컷 ----------
const Tagline: React.FC = () => {
  const f = useCurrentFrame();
  const a = fr(1.2), z = fr(15.6);
  const o = interpolate(f, [a, a + 12, z - 12, z], [0, 1, 1, 0], clamp);
  return (<AbsoluteFill style={{pointerEvents: 'none'}}>
    <AbsoluteFill style={{background: 'linear-gradient(#0000 80%, #000000a0 100%)', opacity: o}} />
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 30, textAlign: 'center', opacity: o, transform: `translateY(${(1 - o) * 10}px)`, fontFamily: FONT_SUB, fontWeight: 600, fontSize: 44, letterSpacing: -0.5, color: '#f5f5f7', textShadow: shadow}}>초등 1~6학년 연산 · 선생님이 우리 반 아이들과 만든 수학 모험 게임</div>
  </AbsoluteFill>);
};
type Cut = {b0: number; b1: number; el: (len: number) => React.ReactNode};
const cuts: Cut[] = [
  {b0: 0, b1: 8, el: (l) => (<AbsoluteFill style={{background: A.black, justifyContent: 'center', alignItems: 'center'}}><Push from={1.0} to={1.03}><Fade len={l} inF={14} outF={14}><H1 t="문제를 풀어야, 숲이 열립니다." size={104} /></Fade></Push></AbsoluteFill>)},
  {b0: 8, b1: 16, el: () => (<AbsoluteFill><Vid src="live2/solve-pc-zoom.mp4" sec={0} /></AbsoluteFill>)},
  {b0: 16, b1: 28, el: (l) => (<Boxed src="live2/solve-pc-zoom.mp4" sec={3.75} len={l} h1="맞히면" delay={fr(9)} />)},
  {b0: 28, b1: 36, el: (l) => (<Boxed src="live2/solve-pc-zoom.mp4" sec={9.4} len={l} h1="힘이 생깁니다" h3="정답마다 베리와 경험치" />)},
  {b0: 36, b1: 41, el: (l) => (<Boxed src="live2/character-customize.mp4" sec={21} len={l} h1="모은 베리로" />)},
  {b0: 41, b1: 47, el: (l) => (<Boxed src="live2/character-customize.mp4" sec={49} len={l} h1="나를 꾸미고" />)},
  {b0: 47, b1: 52, el: (l) => (<AbsoluteFill><Vid src="live2/plaza-show-pc.mp4" sec={6} /><Lower len={l} h1="광장에서 뽐냅니다" /></AbsoluteFill>)},
  {b0: 52, b1: 57, el: () => (<AbsoluteFill><XmasGlow src="live2/christmas-event.mp4" sec={6} /></AbsoluteFill>)},
  {b0: 57, b1: 62, el: () => (<AbsoluteFill><XmasGlow src="live2/xmas-tree-close.mp4" sec={2} /></AbsoluteFill>)},
  {b0: 62, b1: 64, el: () => (<StepVid sec={1.8} n={1} spot />)},
  {b0: 64, b1: 66, el: () => (<StepVid sec={12.5} n={2} />)},
  {b0: 66, b1: 68, el: () => (<StepVid sec={24.2} n={3} />)},
  {b0: 68, b1: 69, el: () => (<AbsoluteFill style={{background: '#000'}} />)},
  {b0: 69, b1: 73, el: (l) => (<AbsoluteFill style={{background: A.black, justifyContent: 'center', alignItems: 'center'}}><Fade len={l} inF={4} outF={6}><div style={{fontFamily: FONT_HAND, fontSize: 132, color: '#fff', textAlign: 'center', lineHeight: 1.2}}>“눈내리게 해주세요요요요!!!!!”</div><div style={{marginTop: 26}}><H3 t="아이 의견 · 12월 2일 · 광장 우체통" /></div></Fade></AbsoluteFill>)},
  {b0: 73, b1: 80, el: (l) => (<AbsoluteFill><SameWipe before="live2/pair-snow-before.mp4" after="live2/pair-snow-after.mp4" sec={0} len={l} /><Sequence from={fr(4.6)}><Lower len={l - fr(4.6)} h1="눈 오는 확률 58% → 78%" h3="12월 3일 반영" /></Sequence><Sequence durationInFrames={fr(2.2)}><AbsoluteFill style={{alignItems: 'center', paddingTop: 80}}><H3 t="12월 2일 전" /></AbsoluteFill></Sequence></AbsoluteFill>)},
  {b0: 80, b1: 88, el: () => (<AbsoluteFill style={{background: A.black}}>
      <AbsoluteFill style={{opacity: 0.3, filter: 'blur(20px)'}}><Media src="live2/plaza-show-pc.mp4" from={240} /></AbsoluteFill>
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', flexDirection: 'column'}}>
        <Count to={152} unit="건" size={260} /><div style={{marginTop: 10}}><div style={{fontFamily: FONT_TITLE, fontWeight: 700, fontSize: 56, color: '#ffffffcc', textShadow: shadow}}>아이들이 보낸 의견</div></div>
        <div style={{marginTop: 18}}><H3 t="게임 안 「의견 보내기」로 받은 의견" /></div></AbsoluteFill></AbsoluteFill>)},
  {b0: 88, b1: 96, el: () => (<AbsoluteFill style={{background: A.gray}}><Push from={1.0} to={1.04}><div style={{position: 'relative', width: 1920, height: 1080}}>
      <div style={{position: 'absolute', left: 220, top: 150, width: 240, height: 240}}><Media src="shots/berry.png" /></div>
      <div style={{position: 'absolute', left: 220, top: 440, fontFamily: FONT_TITLE, fontWeight: 800, fontSize: 112, letterSpacing: -3, color: A.ink}}>베리의 숲 모험학교</div>
      <div style={{position: 'absolute', left: 224, top: 640, fontFamily: FONT_SUB, fontWeight: 500, fontSize: 40, color: '#6e6e73'}}>yangyeontae-blip.github.io/math</div>
      <div style={{position: 'absolute', left: 224, top: 820, fontFamily: FONT_SUB, fontWeight: 600, fontSize: 42, letterSpacing: -0.5, color: A.ink}}>초등 1~6학년 연산 · 선생님이 우리 반 아이들과 만든 수학 모험 게임</div>
      <div style={{position: 'absolute', left: 1290, top: 310, width: 440, height: 440, background: '#fff', borderRadius: 24, padding: 28, boxSizing: 'border-box'}}><Media src="shots/qr.png" /></div></div></Push></AbsoluteFill>)},
];

export const Trailer9: React.FC = () => {
  const vol = (f: number) => { const b = f / B; return b < 8 ? 0.3 : b < 36 ? 0.3 + 0.4 * (b - 8) / 28 : b < 68 ? 0.7 + 0.25 * (b - 36) / 32 : b < 69 ? 0 : b < 88 ? 0.9 : Math.max(0, 0.9 * (96 - b) / 8); };
  return (<AbsoluteFill style={{background: A.black}}><AFonts />
    {cuts.map((c, i) => <Sequence key={i} from={fr(c.b0)} durationInFrames={fr(c.b1) - fr(c.b0)}>{c.el(fr(c.b1) - fr(c.b0))}{[28, 36, 41, 47].includes(c.b0) ? <Sequence durationInFrames={2}><AbsoluteFill style={{background: '#000'}} /></Sequence> : null}</Sequence>)}
    <Tagline /><Audio src={staticFile('audio/bgm_trailer.wav')} volume={vol} />
    <Audio src={staticFile('audio/sfx_trailer8.wav')} volume={0.85} />
  </AbsoluteFill>);
};
