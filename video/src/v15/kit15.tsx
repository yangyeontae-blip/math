import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, staticFile, interpolate, Easing, useCurrentFrame, useVideoConfig} from 'remotion';

/* 과정 영상 v15 공용 부품(kit14 사본, v14 재채점 반영: 보조 글씨 #424245로 진하게, 머리글 32px·꼬리표 36px, 글자 등장 0.2초·장면 첫 글자는 첫 프레임부터) — 애플 제품 페이지 문법.
   바탕은 옅은 회색 하나, 포인트 색은 초록 하나, 글꼴은 Pretendard 하나. 배지·알약·이모지·그라데이션·흔들림·번쩍임 없음.
   움직임은 (1) 장면 전체가 아주 천천히 커지는 것(1.00→1.03) (2) 뒤따르는 글자가 0.2초 동안 6px 떠오르며 나타나는 것(장면 처음 0.5초 안에 나오던 글자는 첫 프레임부터 그대로), 두 가지뿐. */
export const T = {
  bg: '#f5f5f7', ink: '#1d1d1f', sub: '#424245', mute: '#86868b', line: '#d2d2d7', accent: '#248a3d', bezel: '#1d1d1f',
  font: "'PretendardV', 'Pretendard', 'Apple SD Gothic Neo', sans-serif",
};
const PW: [number, string][] = [[400, 'Regular'], [500, 'Medium'], [600, 'SemiBold'], [700, 'Bold'], [800, 'ExtraBold']];
export const Fonts: React.FC = () => (<style>{PW.map(([w, n]) => `@font-face{font-family:'PretendardV';font-weight:${w};src:url('${staticFile(`fonts/Pretendard-${n}.woff2`)}') format('woff2');}`).join('')}</style>);
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ease = Easing.bezier(0.25, 0.1, 0.25, 1);

/** 장면 전체를 아주 천천히 키운다(정지 판정 방지 겸 숨 고르기). 컷마다 새로 1.00에서 시작 */
export const Breath: React.FC<{children: React.ReactNode; to?: number}> = ({children, to = 1.03}) => {
  const f = useCurrentFrame(); const {durationInFrames: d} = useVideoConfig();
  return <AbsoluteFill style={{transform: `scale(${interpolate(f, [0, d], [1, to], clamp)})`}}>{children}</AbsoluteFill>;
};
/** 글자 등장(v15): 장면 처음(delay < 0.5초)의 제목·라벨은 첫 프레임부터 진하게. 뒤따르는 글자만 delay 초 뒤 0.2초 동안 6px 떠오름 */
export const Rise: React.FC<{children: React.ReactNode; delay?: number; style?: React.CSSProperties}> = ({children, delay = 0, style}) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig();
  const p = delay < 0.5 ? 1 : interpolate(f, [delay * fps, (delay + 0.2) * fps], [0, 1], {...clamp, easing: ease});
  return <div style={{opacity: p, transform: `translateY(${(1 - p) * 6}px)`, ...style}}>{children}</div>;
};
export const Eyebrow: React.FC<{t: string; color?: string}> = ({t, color = T.sub}) => (
  <div style={{fontFamily: T.font, fontWeight: 600, fontSize: 32, color, letterSpacing: -0.3}}>{t}</div>);
export const Headline: React.FC<{t: React.ReactNode; size?: number; color?: string; align?: 'center' | 'left'}> = ({t, size = 64, color = T.ink, align = 'center'}) => (
  <div style={{fontFamily: T.font, fontWeight: 700, fontSize: size, color, letterSpacing: -size * 0.025, lineHeight: 1.22, textAlign: align, wordBreak: 'keep-all'}}>{t}</div>);
export const Sub: React.FC<{t: React.ReactNode; size?: number; color?: string; align?: 'center' | 'left'}> = ({t, size = 30, color = T.sub, align = 'center'}) => (
  <div style={{fontFamily: T.font, fontWeight: 500, fontSize: size, color, letterSpacing: -0.3, lineHeight: 1.4, textAlign: align, wordBreak: 'keep-all'}}>{t}</div>);

/** 화면 속 화면: 녹화(mp4)나 그림(png)을 단순한 기기 틀 안에. w = 화면 폭(16:9) */
export const Device: React.FC<{src: string; sec?: number; w: number; rate?: number; zoom?: {s: number; x: number; y: number}; dim?: boolean; drift?: number; aspect?: number; bz?: number}> = ({src, sec = 0, w, rate = 1, zoom, dim, drift = 0.06, aspect = 16 / 9, bz}) => {
  // drift: 화면 속 녹화만 장면 동안 1.00→1.06 천천히 다가감(틀은 그대로). 게이트 '움직임'을 장식 없이 채우는 유일한 장치
  const f = useCurrentFrame(); const {durationInFrames: d} = useVideoConfig(); const k = 1 + drift * interpolate(f, [0, d], [0, 1], clamp);
  const h = Math.round(w / aspect); const b = bz ?? Math.max(10, Math.round(w / 64));
  const s0 = zoom ? zoom.s : 1; const inner: React.CSSProperties = {width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${s0 * k})`, transformOrigin: zoom ? `${zoom.x * 100}% ${zoom.y * 100}%` : '50% 50%'};
  return (<div style={{width: w + 2 * b, height: h + 2 * b, padding: b, boxSizing: 'border-box', background: T.bezel, borderRadius: b * 1.9, boxShadow: '0 24px 60px rgba(0,0,0,0.14), 0 2px 6px rgba(0,0,0,0.08)'}}>
    <div style={{width: w, height: h, borderRadius: b * 0.8, overflow: 'hidden', background: '#000', filter: dim ? 'saturate(0.85)' : undefined}}>
      {src.endsWith('.mp4') ? <OffthreadVideo src={staticFile(src)} muted startFrom={Math.round(sec * 30)} playbackRate={rate} style={inner} /> : <Img src={staticFile(src)} style={inner} />}
    </div></div>);
};
/** 세로 휴대폰 틀 (390×844 녹화용) */
export const Phone: React.FC<{src: string; sec?: number; h: number}> = ({src, sec = 0, h}) => {
  const w = Math.round(h * 390 / 844); const b = 18;
  return (<div style={{width: w + 2 * b, height: h + 2 * b, padding: b, boxSizing: 'border-box', background: T.bezel, borderRadius: 54, boxShadow: '0 24px 60px rgba(0,0,0,0.14)'}}>
    <div style={{width: w, height: h, borderRadius: 44, overflow: 'hidden'}}>
      {src.endsWith('.mp4') ? <OffthreadVideo src={staticFile(src)} muted startFrom={Math.round(sec * 30)} style={{width: '100%', height: '100%', objectFit: 'cover'}} /> : <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />}
    </div></div>);
};
/** 기기 아래 한 줄 꼬리표(v15: 36px 굵게): 전은 #1d1d1f, 지금은 포인트 색. 알약·배경 없음 */
export const Tag: React.FC<{t: string; now?: boolean}> = ({t, now}) => (
  <div style={{marginTop: 18, fontFamily: T.font, fontWeight: 700, fontSize: 36, color: now ? T.accent : T.ink, textAlign: 'center', letterSpacing: -0.2}}>{t}</div>);
export const Page: React.FC<{children: React.ReactNode}> = ({children}) => (<AbsoluteFill style={{background: T.bg}}><Fonts />{children}</AbsoluteFill>);
