import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate} from 'remotion';
import durations from './durations.json';
import assets from './assets.json';
import {Page, FONT, C} from './common';
import {Pop, Move, Pic, Vid, Wipe, Bubble, Callout, CountUp, Enter, Sub} from './motion';

export const FPS = 30;
const GAP = 1.0;
export const KEYS = Object.keys(durations) as (keyof typeof durations)[];
export const sceneFrames = (k: keyof typeof durations) => Math.round((durations[k] + GAP) * FPS);
export const PROCESS_FRAMES = KEYS.reduce((a, k) => a + sceneFrames(k), 0);

const Big: React.FC<{text: string; size?: number; color?: string; delay?: number}> = ({text, size = 96, color = C.ink, delay = 0}) => (
  <Pop delay={delay}><div style={{fontFamily: FONT, fontWeight: 700, fontSize: size, color, textAlign: 'center', lineHeight: 1.3, wordBreak: 'keep-all', padding: '0 120px'}}>{text}</div></Pop>
);
const Src: React.FC<{text: string}> = ({text}) => (
  <div style={{position: 'absolute', right: 50, top: 44, fontFamily: FONT, fontWeight: 300, fontSize: 26, color: '#fff', background: '#0007', padding: '6px 14px', borderRadius: 10}}>{text}</div>
);
const Frame: React.FC<{w: number; h: number; children: React.ReactNode}> = ({w, h, children}) => (
  <div style={{width: w, height: h, borderRadius: 22, overflow: 'hidden', boxShadow: '0 10px 34px #0005'}}>{children}</div>
);
const Lbl: React.FC<{t: string; c?: string}> = ({t, c = C.green}) => (
  <div style={{marginTop: 12, textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 34, color: c}}>{t}</div>
);
const Center: React.FC<{children: React.ReactNode; down?: number}> = ({children, down = 0}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top: 130 + down, display: 'flex', justifyContent: 'center', gap: 36}}>{children}</div>
);
const BubblePos: React.FC<{children: React.ReactNode}> = ({children}) => (<div style={{position: 'absolute', left: 60, top: 36}}>{children}</div>);

const BG: React.FC<{from?: number; veil: string}> = ({from = 0, veil}) => (<AbsoluteFill><Vid src="live/pc-play.mp4" from={from} /><AbsoluteFill style={{background: veil}} /></AbsoluteFill>);
const scenes: Record<string, React.FC> = {
  v01: () => (<Page dark><AbsoluteFill><Move><Vid src="live/pc-play.mp4" from={90} /></Move></AbsoluteFill><AbsoluteFill style={{background: '#0a1a10b0'}} /><AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
      <Big text="수학 문제를" delay={4} color="#fff" /><Big text="풀 의욕이 없었다" delay={18} color="#ffd36a" /></AbsoluteFill>
      <Sub text="그래서 문제를 풀어야 모험이 이어지는 게임을 만들었습니다" size={46} /></Page>),
  v02: () => (<Page dark><AbsoluteFill><Move z0={1.0} z1={1.15} x1={-60}><Vid src="live/pc-play.mp4" from={30} /></Move></AbsoluteFill>
      <AbsoluteFill style={{background: 'linear-gradient(90deg,#0000 35%,#122017dd 75%)'}} />
      <div style={{position: 'absolute', right: 90, top: 200, textAlign: 'center'}}><CountUp to={152} unit="건" delay={20} /><Pop delay={34}><div style={{fontFamily: FONT, fontSize: 38, color: '#fff', width: 560}}>게임 안 「의견 보내기」로<br/>모은 아이들 의견</div></Pop></div>
      <Sub text="2,000명 넘게 접속 · 닷새마다 묶어 고치고 PC·휴대폰에서 검사 후 배포" size={44} /></Page>),
  v03: () => {
    const Inner: React.FC = () => {
      const f = useCurrentFrame();
      const d = sceneFrames('v03' as keyof typeof durations);
      const i = f < d * 0.34 ? 0 : f < d * 0.67 ? 1 : 2;
      const imgs = [['stages/init_plaza.png', '10/13 첫 기록'], ['stages/mid_plaza.png', '11/9 의견이 쏟아질 때'], ['stages/now_plaza.png', '지금']];
      return (<AbsoluteFill>{imgs.map(([s, l], k) => (i === k ? (<Sequence key={k} from={Math.round(d * [0, 0.34, 0.67][k])}><Enter kind={k === 1 ? 'zoom' : 'slide'}>
        <Move z0={1} z1={1.14} x0={k * 10} x1={-40}><Pic src={s} /></Move>
        <div style={{position: 'absolute', left: 70, top: 50, fontFamily: FONT, fontWeight: 700, fontSize: 60, color: '#fff', background: k === 2 ? C.green : C.berry, padding: '8px 26px', borderRadius: 16}}>{l}</div></Enter></Sequence>) : null))}</AbsoluteFill>);
    };
    return (<Page><Inner /><Sub text="같은 광장이 이렇게 달라졌습니다" /></Page>);
  },
  v04: () => (<Page><Center><Wipe w={1500} h={600} before={<Move z0={1} z1={1.05}><Pic src="shots/before_start.png" /></Move>} after={<Move z0={1} z1={1.05}><Pic src="shots/after_start.png" /></Move>} /></Center>
      <div style={{position: 'absolute', left: 210, top: 770}}><Bubble text="A안 ㄱㄱ" width={620} size={46} delay={30} /></div>
      <Src text="버튼 글자 대비 1.9 → 5.31 · 커밋 기록 확인" /><Sub text="친구와 학년, 이름만 고르면 바로 출발" /></Page>),
  v05: () => (<Page><Center><Wipe w={460} h={800} before={<Pic src="shots/m_before.png" />} after={<Pic src="shots/m_start.png" />} a={0.3} b={0.65} />
      <div style={{width: 760, paddingTop: 140}}><Pop delay={20}><div style={{fontFamily: FONT, fontWeight: 700, fontSize: 46, color: C.ink, lineHeight: 1.5, wordBreak: 'keep-all'}}>휴대폰 첫 화면<br/><span style={{color: C.berry}}>장식을 덜고, 날씨와 등록 카드를 먼저</span></div></Pop>
      <Pop delay={44}><div style={{fontFamily: FONT, fontWeight: 300, fontSize: 36, marginTop: 24, color: '#555', lineHeight: 1.5, wordBreak: 'keep-all'}}>이유: 학생 상당수가 태블릿·휴대폰으로 접속하고, 세 번만 고르면 출발해야 해서</div></Pop></div></Center>
      <Sub text="휴대폰에서도 바로 시작" /></Page>),
  v06: () => (<Page dark><Center down={30}><div><Frame w={880} h={500}><Move z0={1} z1={1.1}><Vid src="live/walk_before.mp4" /></Move></Frame><Lbl t="전 · 누르면 바로 이동" c="#f0b8cf" /></div>
      <div><Frame w={880} h={500}><Move z0={1} z1={1.1} x1={-30}><Vid src="live/walk_after.mp4" /></Move></Frame><Lbl t="후 · 화살표 따라 직접 걷기" c="#bfe5c8" /></div></Center>
      <BubblePos><Bubble text="지도 버튼으로 그냥 딸깍하고 이동하는게 아니라 직접 걸어가야하는 시스템으로 바꿔." width={1500} size={36} delay={12} /></BubblePos>
      <Src text="커밋 7f3b908" /><Sub text="순간이동 대신, 직접 걸어가며 숲을 탐험" /></Page>),
  v07: () => (<Page><Center><Wipe w={1500} h={640} before={<Move z0={1} z1={1.08}><Pic src="shots/combat_before.png" /></Move>} after={<Move z0={1} z1={1.08}><Pic src="shots/combat_after.png" /></Move>} /></Center>
      <BubblePos><Bubble text="스킬 이펙트도 전체적으로 디자인으로 엄청 멋있게" width={1250} size={40} delay={12} /></BubblePos>
      <Sub text="정답의 보상이 눈에 보여야 한 문제 더 풉니다" /></Page>),
  v08: () => (<Page><AbsoluteFill><Move z0={1.05} z1={1.2} x1={-50}><Pic src="shots/xmas.png" /></Move></AbsoluteFill><AbsoluteFill style={{background: '#0008'}} />
      <div style={{position: 'absolute', left: 120, top: 150, display: 'flex', flexDirection: 'column', gap: 26}}>
        {['10/29 「의자에 앉는 기능」 → 1시간 38분 만에', '11/17 「안내판이 거슬려요」 → 11/20 제거', '우리 반 점심시간 의견 → 11/26 크리스마스 광장', '12/2 「눈 내리게 해 주세요」 → 눈 58% → 78%'].map((t, i) => (
          <Pop key={t} delay={14 + i * 22}><div style={{fontFamily: FONT, fontWeight: 700, fontSize: 50, color: '#fff', background: '#2f5d3acc', padding: '10px 28px', borderRadius: 18, display: 'inline-block'}}>{t}</div></Pop>))}</div>
      <Sub text="아이들 의견이 바로 게임이 되었습니다" /></Page>),
  v09: () => (<Page><BG from={200} veil="#fbf4e2e6" /><div style={{position: 'absolute', left: 78, top: 410, display: 'flex', gap: 28}}>
      {[['10/27', '100마리 뒤 보상 25%'], ['11/16', '아이 의견 → 풀기'], ['그 뒤', '사냥만 하고 수학은 건너뜀'], ['11/21', '물약은 수학으로 + 사냥 한도']].map(([a, b], i) => (
        <Pop key={a} delay={10 + i * 38}><div style={{width: 420, height: 210, padding: 30, borderRadius: 22, background: i === 3 ? '#e4f2e6' : '#fff', boxShadow: '0 6px 20px #0002', fontFamily: FONT}}>
          <div style={{fontWeight: 700, fontSize: 46, color: C.green}}>{a}</div><div style={{fontSize: 34, marginTop: 12, wordBreak: 'keep-all'}}>{b}</div></div></Pop>))}</div>
      <BubblePos><Bubble text="100마리 넘게 잡는 건 과하다. 수학을 풀 수 있도록 유도하라" width={1300} size={40} delay={150} /></BubblePos>
      <Src text="커밋 19aabe1 → 3333c9e" /><Sub text="의견도 AI도 그대로 따르지 않고, 본질은 수학" /></Page>),
  v10: () => (<Page><Center down={20}>{[['shots/m_start.png', '휴대폰 첫 화면', 300, 640], ['shots/empty_rank.png', '순위가 비었을 때', 640, 640], ['shots/offline.png', '인터넷이 끊겼을 때', 640, 640]].map(([s, l, w, h], i) => (
      <Pop key={s as string} delay={8 + i * 24}><div><Frame w={w as number} h={h as number}><Move z0={1} z1={1.08}><Pic src={s as string} /></Move></Frame><Lbl t={l as string} /></div></Pop>))}</Center>
      <Sub text="어디서든, 고장 나도 친절하게" /></Page>),
  v11: () => (<Page dark><BG from={500} veil="#122017d0" /><div style={{display: 'flex', flexDirection: 'column', gap: 34, marginBottom: 130}}>
      {['「여기서 수학을 5학년꺼 까지 했어. 2학년이야」', '「수학 문제도 같이 있어서 부모님이 뭐라고 안 해요」', '「이거 집에서 겁나 많이 해요」'].map((t, i) => (
        <Pop key={t} delay={10 + i * 55}><div style={{fontFamily: FONT, fontWeight: 700, fontSize: 56, color: '#fff', wordBreak: 'keep-all', textAlign: 'center', padding: '0 140px'}}>{t}</div></Pop>))}</div>
      <Sub text="의욕이 없던 아이들이 이렇게 말합니다" /></Page>),
  v12: () => (<Page><BG from={700} veil="#fbf4e2e0" /><AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}><Big text="아이들 의견이 가장 좋은 설계도였습니다" size={78} delay={4} />
      <Pop delay={30}><div style={{fontFamily: FONT, fontSize: 36, marginTop: 40, color: C.ink, textAlign: 'center', lineHeight: 1.6}}>https://yangyeontae-blip.github.io/math/<br/>청주 경산초등학교 · 전주교대 혁신미래교육전공 G262701 양연태</div></Pop></AbsoluteFill></Page>),
};

const TRANS: Record<string, 'slide' | 'zoom' | 'iris'> = {v01: 'zoom', v02: 'slide', v04: 'iris', v05: 'slide', v06: 'zoom', v07: 'slide', v08: 'iris', v09: 'zoom', v10: 'slide', v11: 'iris', v12: 'zoom'};

export const Process: React.FC = () => {
  let at = 0; const voice: [number, number][] = [];
  const parts = KEYS.map((k) => { const from = at; const len = sceneFrames(k); at += len; voice.push([from, from + Math.round(durations[k] * FPS)]); return {k, from, len}; });
  const duck = (f: number) => (voice.some(([a, b]) => f >= a && f < b) ? 0.12 : 0.35);
  return (
    <AbsoluteFill>
      {parts.map(({k, from, len}) => { const S = scenes[k]; return (
        <Sequence key={k} from={from} durationInFrames={len}>{TRANS[k] ? <Enter kind={TRANS[k]}><S /></Enter> : <S />}<Audio src={staticFile(`narration/${k}.wav`)} /></Sequence>); })}
      {assets.bgm_process ? <Audio src={staticFile('audio/bgm_process.wav')} volume={(f) => duck(f)} /> : null}
    </AbsoluteFill>
  );
};
