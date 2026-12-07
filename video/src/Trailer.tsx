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
  {n: 8, el: (<Stage><Center y={0}><div style={{textAlign: 'center'}}>
      <Kinetic words={['초등', '수학이']} size={150} start={2} beat={6} /><Kinetic words={['게임이', '된다']} size={150} start={14} beat={6} accent={[0]} />
      <div style={{marginTop: 36, fontFamily: PF, fontWeight: 700, fontSize: 44, color: '#ffffff99'}}>초등 1~6학년 연산 복습 · 선생님과 아이들을 위한</div></div></Center></Stage>)},
  {n: 8, el: (<Stage><Center y={150}><Slide><Push from={1.0} to={1.12}><Mac w={1440} h={790}><Media src="live/walk_after.mp4" from={30} /></Mac></Push></Slide></Center>
      <Title><Kinetic words={['직접', '걸어서', '탐험한다']} size={84} start={10} beat={6} accent={[2]} /></Title></Stage>)},
  {n: 6, el: (<Stage><Center y={150}><Push from={1.0} to={1.12}><Mac w={1440} h={790}><Media src="shots/combat_after.png" /><Spot x={760} y={380} r={190} /></Mac></Push></Center>
      <Title><Kinetic words={['정답이', '힘이', '된다']} size={84} start={4} beat={5} accent={[2]} /></Title></Stage>)},
  {n: 8, el: (<Stage><Center y={150}><Slide dir={-1}><Push from={1.04} to={1.16} dx={-40}><Mac w={1440} h={790}><Media src="live/pc-play.mp4" from={420} /></Mac></Push></Slide></Center>
      <Title><Kinetic words={['문제를', '풀면', '숲이', '열린다']} size={84} start={8} beat={6} accent={[3]} /></Title></Stage>)},
  {n: 8, el: (<Stage><Center y={0}><div style={{textAlign: 'center'}}><Count to={2000} unit="명+" size={260} />
      <Kinetic words={['우리', '학교를', '넘어', '퍼진', '게임']} size={72} start={26} beat={5} color="#fff" /></div></Center></Stage>)},
  {n: 8, el: (<Stage><Center y={150}><Slide><Push from={1.0} to={1.14} dx={-60}><Mac w={1440} h={790}><Media src="shots/xmas.png" /></Mac></Push></Slide></Center>
      <Title><Kinetic words={['크리스마스', '광장도', '아이들', '의견으로']} size={76} start={8} beat={6} accent={[0]} /></Title></Stage>)},
  {n: 12, el: (<Stage><Center y={150}><Push from={1.0} to={1.1}><Mac w={1440} h={790}><BWipe w={1440} h={746} before="shots/before_start.png" after="shots/after_start.png" /></Mac></Push></Center>
      <Title><Kinetic words={['처음', '화면에서', '멈추지', '않았다']} size={80} start={6} beat={6} accent={[3]} /></Title></Stage>)},
  {n: 8, el: (<Stage><AbsoluteFill style={{flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 120}}>
      <Slide><Push from={1.0} to={1.08}><Phone w={430} h={880}><Media src="live/mobile-start.mp4" /></Phone></Push></Slide>
      <Kinetic words={['휴대폰', '크롬북', '설치', '없이']} size={96} start={8} beat={6} accent={[2, 3]} align="left" /></AbsoluteFill></Stage>)},
  {n: 6, el: (<Stage><Center y={150}><Push from={1.0} to={1.1}><Mac w={1440} h={790}><BWipe w={1440} h={746} before="stages/init_plaza.png" after="stages/now_plaza.png" a={0.2} b={0.7} /></Mac></Push></Center>
      <Title><Kinetic words={['처음과', '지금']} size={84} start={4} beat={6} accent={[1]} /></Title></Stage>)},
  {n: 8, el: (<Stage><Center y={0}><div style={{textAlign: 'center'}}><Count to={152} unit="건" size={240} />
      <Kinetic words={['아이들', '의견으로', '함께', '만든', '숲']} size={72} start={24} beat={5} /></div></Center></Stage>)},
  {n: 12, el: (<Stage><AbsoluteFill><Push from={1.0} to={1.14}><div style={{width: '100%', height: '100%'}}><Media src="stages/now_plaza.png" /></div></Push></AbsoluteFill><AbsoluteFill style={{background: '#0b0b0ccc'}} />
      <Center y={0}><div style={{textAlign: 'center'}}><Kinetic words={['베리의', '숲', '모험학교']} size={140} start={4} beat={7} accent={[1]} />
      <div style={{marginTop: 40, fontFamily: PF, fontWeight: 700, fontSize: 48, color: '#ffffffcc'}}>yangyeontae-blip.github.io/math</div></div></Center></Stage>)},
];
export const TRAILER_FRAMES = cuts.reduce((a, c) => a + beats(c.n), 0);
export const Trailer: React.FC = () => {
  let at = 0;
  return (<AbsoluteFill style={{background: A.black}}>
    {cuts.map((c, i) => { const f = at; const len = beats(c.n); at += len; return <Sequence key={i} from={f} durationInFrames={len}>{c.el}</Sequence>; })}
    {assets.bgm_trailer ? <Audio src={staticFile('audio/bgm_trailer.wav')} volume={0.9} /> : null}
  </AbsoluteFill>);
};
