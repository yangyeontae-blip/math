import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile} from 'remotion';
import assets from './assets.json';
import {A, PF, AFonts, Push, Kinetic, Mac, Phone, Media, Spot, BWipe, Count, Slide} from './apple';

export const TRAILER_FPS = 30;
const B = 30 * 60 / 128; // 1박(128bpm) ≈ 14.06프레임
const beats = (n: number) => Math.round(n * B);

const Stage: React.FC<{light?: boolean; children: React.ReactNode}> = ({light, children}) => (
  <AbsoluteFill style={{background: light ? A.gray : A.black, fontFamily: PF}}><AFonts />{children}</AbsoluteFill>);
const Title: React.FC<{children: React.ReactNode; top?: number}> = ({children, top = 56}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top, display: 'flex', justifyContent: 'center'}}>{children}</div>);
const Sub: React.FC<{t: string}> = ({t}) => (
  <div style={{position: 'absolute', left: 0, right: 0, bottom: 64, textAlign: 'center', fontFamily: PF, fontWeight: 700, fontSize: 40, color: '#ffffffb0'}}>{t}</div>);
const Center: React.FC<{children: React.ReactNode; y?: number}> = ({children, y = 40}) => (
  <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', paddingTop: y}}>{children}</AbsoluteFill>);

type Cut = {n: number; el: React.ReactNode};
const cuts: Cut[] = [
  {n: 8, el: (<Stage><AbsoluteFill><Push from={1.05} to={1.2}><Media src="live/plaza-pc.mp4" from={30} /></Push></AbsoluteFill><AbsoluteFill style={{background: '#0b0b0cb0'}} /><Center y={0}><div style={{textAlign: 'center'}}>
      <Kinetic words={['초등', '수학이']} size={150} start={2} beat={6} /><Kinetic words={['게임이', '된다']} size={150} start={14} beat={6} accent={[0]} />
      <div style={{marginTop: 30, fontFamily: PF, fontWeight: 700, fontSize: 52, color: '#fff'}}>내 학년을 골라 연산을 복습</div></div></Center></Stage>)},
  {n: 8, el: (<Stage><AbsoluteFill><Push from={1.0} to={1.14} dx={0}><Media src="live/walk-start-pc.mp4" from={300} /></Push></AbsoluteFill><AbsoluteFill style={{position: 'absolute', left: 0, right: 0, top: 0, height: 300, background: 'linear-gradient(#000c,#0000)'}} /><Title><Kinetic words={['직접','걸어서','탐험한다']} size={84} start={6} beat={6} accent={[2]} /></Title></Stage>)},
  {n: 8, el: (<Stage><AbsoluteFill><Push from={1.0} to={1.1} dx={0}><Media src="live/battle-pc.mp4" from={210} /></Push></AbsoluteFill><AbsoluteFill style={{position: 'absolute', left: 0, right: 0, top: 0, height: 300, background: 'linear-gradient(#000c,#0000)'}} /><Spot x={960} y={680} r={260} /><Title><Kinetic words={['문제를','풀면','힘이','생긴다']} size={80} start={6} beat={6} accent={[3]} /></Title></Stage>)},
  {n: 8, el: (<Stage><AbsoluteFill><Push from={1.0} to={1.12} dx={-40}><Media src="live/shop-pc.mp4" from={0} /></Push></AbsoluteFill><AbsoluteFill style={{position: 'absolute', left: 0, right: 0, top: 0, height: 300, background: 'linear-gradient(#000c,#0000)'}} /><Title><Kinetic words={['상점과','공방도','열린다']} size={84} start={6} beat={6} accent={[2]} /></Title></Stage>)},
  {n: 8, el: (<Stage><AbsoluteFill><Push from={1.0} to={1.08} dx={0}><Media src="live/shop-pc.mp4" from={150} /></Push></AbsoluteFill><AbsoluteFill style={{position: 'absolute', left: 0, right: 0, top: 0, height: 300, background: 'linear-gradient(#000c,#0000)'}} /><Title><Kinetic words={['수학을','풀어야','물약이','만들어진다']} size={76} start={6} beat={6} accent={[3]} /></Title></Stage>)},
  {n: 8, el: (<Stage><AbsoluteFill><Push from={1.0} to={1.12}><Media src="live/plaza-pc.mp4" from={60} /></Push></AbsoluteFill><AbsoluteFill style={{background: '#0b0b0cc8', backdropFilter: 'blur(10px)'}} /><Center y={0}><div style={{textAlign: 'center', width: 1760}}>
      <Kinetic words={['우리','게임을','거쳐','간','아이']} size={76} start={2} beat={5} color="#fff" /><Count to={2000} unit="명+" size={260} />
      <div style={{marginTop: 24, fontFamily: PF, fontWeight: 700, fontSize: 56, color: '#fff'}}>게임 안 명예의 전당 누적 접속 기록 기준</div></div></Center></Stage>)},
  {n: 8, el: (<Stage><AbsoluteFill><Push from={1.0} to={1.14} dx={-60}><Media src="live/walk_after.mp4" from={150} /></Push></AbsoluteFill><AbsoluteFill style={{position: 'absolute', left: 0, right: 0, top: 0, height: 300, background: 'linear-gradient(#000c,#0000)'}} /><Title><Kinetic words={['크리스마스','광장도','아이들','의견으로']} size={76} start={6} beat={6} accent={[0]} /></Title></Stage>)},
  {n: 8, el: (<Stage><AbsoluteFill style={{background: '#16301f'}} /><AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}><Push from={1.0} to={1.06}><Phone w={500} h={1020}><Media src="live/mobile-start.mp4" /></Phone></Push></AbsoluteFill>
      <div style={{position: 'absolute', left: 90, top: 380}}><Kinetic words={['모바일에서도', '그대로']} size={84} start={3} beat={5} accent={[1]} align="left" /></div>
      <div style={{position: 'absolute', right: 90, top: 380}}><Kinetic words={['크롬북,', '설치', '없이']} size={84} start={10} beat={5} accent={[2]} align="left" /></div></Stage>)},
  {n: 8, el: (<Stage><Center y={0}><Push from={1.0} to={1.1}><Mac w={1920} h={1080} bare><BWipe w={1920} h={1080} before="shots/cb_before.png" after="shots/cb_after.png" /></Mac></Push></Center>
      <Title><Kinetic words={['정답의', '보상이', '눈에 보인다']} size={84} start={4} beat={6} accent={[2]} /></Title></Stage>)},
  {n: 6, el: (<Stage><AbsoluteFill><Push from={1.0} to={1.08}><div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}><div style={{position: 'absolute', inset: 0, transform: 'scale(1.9)', transformOrigin: '50% 100%'}}><Media src="shots/empty_rank.png" /></div></div></Push></AbsoluteFill><AbsoluteFill style={{position: 'absolute', left: 0, right: 0, top: 0, height: 260, background: 'linear-gradient(#000d,#0000)'}} />
      <Title><Kinetic words={['순위가', '비어도', '안내해요']} size={84} start={4} beat={5} accent={[2]} /></Title></Stage>)},
  {n: 8, el: (<Stage><AbsoluteFill><Push from={1.0} to={1.12}><Media src="live/plaza-pc.mp4" from={200} /></Push></AbsoluteFill><AbsoluteFill style={{background: '#0b0b0cc8', backdropFilter: 'blur(10px)'}} /><Center y={0}><div style={{textAlign: 'center', width: 1760}}>
      <Kinetic words={['아이들', '의견', '함께', '만든', '숲']} size={76} start={2} beat={5} color="#fff" /><Count to={152} unit="건" size={240} />
      <div style={{marginTop: 24, fontFamily: PF, fontWeight: 700, fontSize: 56, color: '#fff'}}>게임 안 「의견 보내기」로 받은 의견</div></div></Center></Stage>)},
  {n: 10, el: (<Stage light><AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}><Push from={1.0} to={1.12}><div style={{position: 'relative', width: 1920, height: 1080}}>
      <div style={{position: 'absolute', left: 150, top: 330}}><Kinetic words={['베리의', '숲']} size={110} start={4} beat={7} color="#1d1d1f" accent={[1]} align="left" /><Kinetic words={['모험학교']} size={110} start={18} beat={7} color="#1d1d1f" align="left" /></div>
      <div style={{position: 'absolute', left: 150, top: 700}}><Kinetic words={['yangyeontae-blip.github.io/math']} size={36} start={36} color="#1d1d1fcc" align="left" /></div>
      <div style={{position: 'absolute', left: 1020, top: 270, width: 760, height: 540, borderRadius: 28, overflow: 'hidden', boxShadow: '0 30px 80px #0004'}}><Media src="stages/now_plaza.png" /></div></div></Push></AbsoluteFill></Stage>)},
];
export const TRAILER_FRAMES = cuts.reduce((a, c) => a + beats(c.n), 0);
export const Trailer: React.FC = () => {
  let at = 0;
  return (<AbsoluteFill style={{background: A.black}}>
    {cuts.map((c, i) => { const f = at; const len = beats(c.n); at += len; return <Sequence key={i} from={f} durationInFrames={len}>{c.el}</Sequence>; })}
    {assets.bgm_trailer ? <Audio src={staticFile('audio/bgm_trailer.wav')} volume={(f) => { const s = f / 30; return s < 5 ? 0.25 + 0.15 * s : s < 14 ? 0.55 : s < 20 ? 0.3 : s < 34 ? 0.95 : s < 38 ? 0.45 : 0.8; }} /> : null}
  </AbsoluteFill>);
};
