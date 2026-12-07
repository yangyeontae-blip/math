import React from 'react';
import {AbsoluteFill, Sequence, staticFile, OffthreadVideo} from 'remotion';
import {Page, Shot, FONT, C, Caption} from './common';

export const TRAILER_FPS = 30;
const cuts: {sec: number; el: React.ReactNode}[] = [
  {sec: 3, el: <Page dark><div style={{fontFamily: FONT, fontWeight: 700, fontSize: 90, color: '#fff', textAlign: 'center', lineHeight: 1.4}}>초등 1~6학년<br/>연산 복습 모험</div></Page>},
  {sec: 3, el: <Page dark><div style={{fontFamily: FONT, fontWeight: 700, fontSize: 100, color: C.gold, textAlign: 'center', lineHeight: 1.4}}>문제를 풀면<br/>숲이 열린다!</div></Page>},
  {sec: 6, el: <Page dark><div style={{width: 1500, height: 760, borderRadius: 24, overflow: 'hidden'}}><OffthreadVideo src={staticFile('live/pc-play.mp4')} muted style={{width: '100%'}} /></div><Caption text="크롬북·휴대폰, 설치 없이" /></Page>},
  {sec: 6, el: <Page dark><div style={{width: 1500, height: 780, borderRadius: 24, overflow: 'hidden'}}><OffthreadVideo src={staticFile('live/walk_after.mp4')} muted style={{width: '100%'}} /></div><Caption text="직접 걸어서 모험" /></Page>},
  {sec: 5, el: <Page><Shot src="shots/combat_after.png" w={1400} h={790} /><Caption text="문제를 맞히면 스킬이 터진다" /></Page>},
  {sec: 5, el: <Page><Shot src="shots/xmas.png" w={1400} h={790} /><Caption text="친구와 거래하고, 크리스마스 광장까지" /></Page>},
  {sec: 5, el: <Page><Shot src="shots/m_start.png" w={420} h={760} /><Caption text="휴대폰에서도 바로" /></Page>},
  {sec: 6, el: <Page dark><div style={{fontFamily: FONT, fontWeight: 700, fontSize: 76, color: '#fff', textAlign: 'center', lineHeight: 1.5}}>아이들 의견 152건으로<br/>함께 만든 숲</div></Page>},
  {sec: 5, el: <Page dark><div style={{fontFamily: FONT, fontWeight: 700, fontSize: 84, color: C.gold}}>베리의 숲 모험학교</div><div style={{fontFamily: FONT, fontSize: 40, color: '#fff', marginTop: 30}}>yangyeontae-blip.github.io/math</div></Page>},
];
export const TRAILER_FRAMES = cuts.reduce((a, c) => a + c.sec * TRAILER_FPS, 0);
export const Trailer: React.FC = () => {
  let at = 0;
  return (<AbsoluteFill>{cuts.map((c, i) => { const f = at; at += c.sec * TRAILER_FPS; return <Sequence key={i} from={f} durationInFrames={c.sec * TRAILER_FPS}>{c.el}</Sequence>; })}</AbsoluteFill>);
};
