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
  {n: 8, el: (<Stage><AbsoluteFill><Push from={1.05} to={1.2}><Media src="live/pc-play.mp4" from={150} /></Push></AbsoluteFill><AbsoluteFill style={{background: '#0b0b0c99'}} /><Center y={0}><div style={{textAlign: 'center'}}>
      <Kinetic words={['초등', '수학이']} size={150} start={2} beat={6} /><Kinetic words={['게임이', '된다']} size={150} start={14} beat={6} accent={[0]} />
      <div style={{marginTop: 36, display: 'inline-block', background: '#000a', padding: '10px 28px', borderRadius: 18, fontFamily: PF, fontWeight: 700, fontSize: 44, color: '#fff'}}>초등 1~6학년 연산 복습 · 선생님과 아이들을 위한</div></div></Center></Stage>)},
  {n: 8, el: (<Stage><Center y={150}><Slide><Push from={1.0} to={1.12}><Mac w={1920} h={1080} bare><Media src="live/walk_after.mp4" from={30} /></Mac></Push></Slide></Center>
      <Title><Kinetic words={['직접', '걸어서', '탐험한다']} size={84} start={10} beat={6} accent={[2]} /></Title></Stage>)},
  {n: 6, el: (<Stage><Center y={150}><Push from={1.0} to={1.12}><Mac w={1920} h={1080} bare><Media src="live/pc-play.mp4" from={240} /><Spot x={760} y={380} r={190} /></Mac></Push></Center>
      <Title><Kinetic words={['정답이', '힘이', '된다']} size={84} start={4} beat={5} accent={[2]} /></Title></Stage>)},
  {n: 6, el: (<Stage><Center y={150}><Push from={1.0} to={1.1}><Mac w={1440} h={790}><Media src="shots/question.png" /><Spot x={720} y={330} r={210} /></Mac></Push></Center>
      <Title><Kinetic words={['문제를', '풀면', '힘이', '생긴다']} size={80} start={4} beat={5} accent={[3]} /></Title></Stage>)},
  {n: 8, el: (<Stage><Center y={150}><Slide dir={-1}><Push from={1.04} to={1.16} dx={-40}><Mac w={1920} h={1080} bare><Media src="live/pc-play.mp4" from={420} /></Mac></Push></Slide></Center>
      <Title><Kinetic words={['문제를', '풀면', '숲이', '열린다']} size={84} start={8} beat={6} accent={[3]} /></Title></Stage>)},
  {n: 8, el: (<Stage><AbsoluteFill><Push from={1.0} to={1.18}><Media src="live/pc-play.mp4" from={600} /></Push></AbsoluteFill><AbsoluteFill style={{background: '#0b0b0c60'}} /><Center y={0}><div style={{textAlign: 'center'}}><Count to={2000} unit="명+" size={260} />
      <Kinetic words={['우리', '학교를', '넘어', '퍼진', '게임']} size={72} start={22} beat={5} color="#fff" /><div style={{marginTop: 26, fontFamily: PF, fontWeight: 700, fontSize: 30, color: '#ffffffaa'}}>게임 안 명예의 전당 누적 접속 기록 기준</div></div></Center></Stage>)},
  {n: 8, el: (<Stage><Center y={150}><Slide><Push from={1.0} to={1.14} dx={-60}><Mac w={1920} h={1080} bare><Media src="live/walk_after.mp4" from={150} /></Mac></Push></Slide></Center>
      <Title><Kinetic words={['크리스마스', '광장도', '아이들', '의견으로']} size={76} start={8} beat={6} accent={[0]} /></Title></Stage>)},
  {n: 8, el: (<Stage><Center y={150}><Push from={1.0} to={1.1}><Mac w={1440} h={790}><BWipe w={1440} h={746} before="shots/before_start.png" after="shots/after_start.png" a={0.04} b={0.22} /></Mac></Push></Center>
      <Title><Kinetic words={['처음', '화면에서', '멈추지', '않았다']} size={80} start={6} beat={6} accent={[3]} /></Title></Stage>)},
  {n: 8, el: (<Stage><AbsoluteFill style={{flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 120}}>
      <Slide><Push from={1.0} to={1.08}><Phone w={430} h={880}><Media src="live/mobile-start.mp4" /></Phone></Push></Slide>
      <Kinetic words={['휴대폰,', '크롬북,', '설치', '없이']} size={96} start={8} beat={6} accent={[2, 3]} align="left" /></AbsoluteFill></Stage>)},
  {n: 6, el: (<Stage><Center y={150}><Push from={1.0} to={1.1}><Mac w={1440} h={790}><BWipe w={1440} h={746} before="live/walk_before.mp4" after="live/walk_after.mp4" a={0.25} b={0.6} /></Mac></Push></Center>
      <Title><Kinetic words={['처음과', '지금']} size={84} start={4} beat={6} accent={[1]} /></Title></Stage>)},
  {n: 8, el: (<Stage><AbsoluteFill><Push from={1.0} to={1.18}><Media src="live/walk_before.mp4" from={60} /></Push></AbsoluteFill><AbsoluteFill style={{background: '#0b0b0c60'}} /><Center y={0}><div style={{textAlign: 'center'}}><Count to={152} unit="건" size={240} />
      <Kinetic words={['아이들', '의견으로', '함께', '만든', '숲']} size={72} start={18} beat={5} /><div style={{marginTop: 26, fontFamily: PF, fontWeight: 700, fontSize: 30, color: '#ffffffaa'}}>게임 안 「의견 보내기」로 받은 의견</div></div></Center></Stage>)},
  {n: 10, el: (<Stage><AbsoluteFill><Push from={1.0} to={1.14}><div style={{width: '100%', height: '100%'}}><Media src="live/pc-play.mp4" from={900} /></div></Push></AbsoluteFill><AbsoluteFill style={{background: '#0b0b0c99'}} />
      <Center y={0}><div style={{textAlign: 'center'}}><Kinetic words={['베리의', '숲', '모험학교']} size={140} start={4} beat={7} accent={[1]} />
      <Kinetic words={['yangyeontae-blip.github.io/math']} size={48} start={44} color="#ffffffdd" /></div></Center></Stage>)},
];
export const TRAILER_FRAMES = cuts.reduce((a, c) => a + beats(c.n), 0);
export const Trailer: React.FC = () => {
  let at = 0;
  return (<AbsoluteFill style={{background: A.black}}>
    {cuts.map((c, i) => { const f = at; const len = beats(c.n); at += len; return <Sequence key={i} from={f} durationInFrames={len}>{c.el}</Sequence>; })}
    {assets.bgm_trailer ? <Audio src={staticFile('audio/bgm_trailer.wav')} volume={(f) => { const s = f / 30; return s < 5 ? 0.25 + 0.15 * s : s < 14 ? 0.55 : s < 20 ? 0.3 : s < 34 ? 0.95 : s < 38 ? 0.45 : 0.8; }} /> : null}
  </AbsoluteFill>);
};
