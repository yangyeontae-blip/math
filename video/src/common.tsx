import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, interpolate} from 'remotion';

export const FONT = "'MapleStory', 'Maplestory', sans-serif";
export const C = {bg: '#fbf4e2', ink: '#2c2a22', green: '#2f5d3a', berry: '#8a3a5c', gold: '#e3a82b'};

export const Fonts: React.FC = () => (
  <style>{`
@font-face{font-family:'MapleStory';font-weight:700;src:url('${staticFile('fonts/MaplestoryBold.ttf')}') format('truetype');}
@font-face{font-family:'MapleStory';font-weight:300;src:url('${staticFile('fonts/MaplestoryLight.ttf')}') format('truetype');}
`}</style>
);

export const FadeIn: React.FC<{children: React.ReactNode; delay?: number}> = ({children, delay = 0}) => {
  const f = useCurrentFrame();
  const o = interpolate(f - delay, [0, 12], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const y = interpolate(f - delay, [0, 12], [18, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return <div style={{opacity: o, transform: `translateY(${y}px)`}}>{children}</div>;
};

/** 큰 자막 한 줄(최대 2줄). 글자가 넘치지 않게 폭과 크기를 제한한다. */
export const Caption: React.FC<{text: string; size?: number}> = ({text, size = 64}) => (
  <div style={{position: 'absolute', left: 120, right: 120, bottom: 70, textAlign: 'center', fontFamily: FONT, fontWeight: 700,
    fontSize: size, lineHeight: 1.3, color: '#fff', wordBreak: 'keep-all', background: 'rgba(30,40,30,.78)', padding: '22px 36px', borderRadius: 24}}>
    {text}
  </div>
);

export const Tag: React.FC<{text: string}> = ({text}) => (
  <div style={{position: 'absolute', left: 60, top: 40, fontFamily: FONT, fontWeight: 300, fontSize: 30, color: C.ink, background: '#ffffffcc',
    padding: '8px 18px', borderRadius: 14}}>{text}</div>
);

export const Shot: React.FC<{src: string; label?: string; w?: number; h?: number}> = ({src, label, w = 820, h = 470}) => (
  <div style={{width: w, textAlign: 'center'}}>
    <div style={{width: w, height: h, borderRadius: 20, overflow: 'hidden', boxShadow: '0 8px 28px #0003', background: '#fff'}}>
      <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
    </div>
    {label ? <div style={{marginTop: 14, fontFamily: FONT, fontWeight: 700, fontSize: 34, color: C.green}}>{label}</div> : null}
  </div>
);

export const Page: React.FC<{children: React.ReactNode; dark?: boolean}> = ({children, dark}) => (
  <AbsoluteFill style={{background: dark ? '#22362a' : C.bg, fontFamily: FONT, justifyContent: 'center', alignItems: 'center'}}>
    <Fonts />
    {children}
  </AbsoluteFill>
);
