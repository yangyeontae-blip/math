import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import durations from './durations.json';
import lines from './lines.json';
import assets from './assets.json';
import {A, PF, AFonts, Push, Kinetic, Mac, Phone, Media, Spot, BWipe, Count} from './apple';
import {Bubble, Sub} from './motion';

export const FPS = 30;
type K = keyof typeof durations;
export const KEYS = Object.keys(durations) as K[];
const sceneLen = (k: K) => 9 + Math.round(durations[k] * FPS) + 15 + (k === 'v07' || k === 'v09' ? 30 : 0);
const CARD = 36, COLD = 60, END = 90;

type Cut = {w: number; el: React.ReactNode};
/** 장면 하나를 비율(w)로 나눠 하드컷으로 이어 붙인다. 컷마다 푸시인. */
const Cuts: React.FC<{len: number; cuts: Cut[]}> = ({len, cuts}) => {
  const sum = cuts.reduce((a, c) => a + c.w, 0); let at = 0;
  return (<AbsoluteFill>{cuts.map((c, i) => { const from = Math.round(at / sum * len); at += c.w; const to = i === cuts.length - 1 ? len : Math.round(at / sum * len);
    return <Sequence key={i} from={from} durationInFrames={Math.max(1, to - from)}><Push from={1.0} to={1.1} dx={i % 2 ? -30 : 30}>{c.el}</Push>{i > 0 ? <Sequence durationInFrames={3}><AbsoluteFill style={{background: '#fff'}} /></Sequence> : null}</Sequence>; })}</AbsoluteFill>);
};
const Full: React.FC<{src: string; from?: number; dim?: number; gray?: boolean; children?: React.ReactNode}> = ({src, from = 0, dim = 0, gray, children}) => (
  <AbsoluteFill><div style={{position: 'absolute', inset: 0, filter: gray ? 'grayscale(1)' : undefined}}><Media src={src} from={from} /></div>
    <div style={{position: 'absolute', inset: 0, background: `rgba(11,11,12,${dim * 0.55})`}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 200, background: 'linear-gradient(#0008,#0000)'}} />{children}</AbsoluteFill>);
const T: React.FC<{words: string[]; size?: number; accent?: number[]; top?: number; left?: boolean}> = ({words, size = 84, accent = [], top = 110, left}) => (
  <div style={{position: 'absolute', left: left ? 70 : 0, right: left ? undefined : 0, top, display: 'flex', justifyContent: left ? 'flex-start' : 'center'}}><div style={{background: '#000000a0', borderRadius: 26, padding: '8px 44px'}}><Kinetic words={words} size={size} start={0} beat={2} accent={accent} align={left ? 'left' : 'center'} /></div></div>);
const Tag: React.FC<{t: string}> = ({t}) => (<div style={{position: 'absolute', right: 56, top: 40, fontFamily: PF, fontWeight: 700, fontSize: 30, color: '#fff', background: '#000a', padding: '8px 20px', borderRadius: 14}}>{t}</div>);
const Q: React.FC<{text: string; head?: string; w?: number; size?: number; top?: number; left?: number}> = ({text, head, w = 1300, size = 50, top = 300, left = 120}) => (
  <div style={{position: 'absolute', left, top}}><Bubble text={text} head={head} width={w} size={size} delay={6} /></div>);
const Card: React.FC<{no: string; title: string}> = ({no, title}) => (
  <AbsoluteFill style={{background: A.black, justifyContent: 'center', alignItems: 'center', flexDirection: 'column'}}>
    <AbsoluteFill><Media src="live/plaza-pc.mp4" from={90} /></AbsoluteFill><AbsoluteFill style={{background: '#0b0b0ca0'}} />
    <div style={{fontFamily: PF, fontWeight: 700, fontSize: 40, color: A.green}}>{no}</div>
    <Push from={1.0} to={1.05}><div style={{fontFamily: PF, fontWeight: 700, fontSize: 120, color: '#fff'}}>{title}</div></Push></AbsoluteFill>);

const scene = (k: K, len: number): React.ReactNode => {
  const sub = <Sub text={(lines as Record<string, string>)[k]} size={40} />;
  switch (k) {
    case 'v01': return (<AbsoluteFill><Cuts len={len} cuts={[
      {w: 3, el: <Full src="live/battle-pc.mp4" from={0} dim={0.35}><T words={['수학', '문제를', '풀', '의욕이', '없었다']} accent={[4]} /></Full>},
      {w: 3, el: <Full src="live/battle-pc.mp4" from={110} dim={0.1}><T words={['풀어야', '열리는', '모험']} accent={[2]} /><Spot x={1000} y={400} r={230} /></Full>},
      {w: 3, el: <Full src="live/plaza-pc.mp4" from={60} dim={0.2} />},
      {w: 3, el: <Full src="stages/init_start.png" gray dim={0.2}><T words={['10월 13일', '첫', '기록']} accent={[0]} /></Full>}]} />{sub}</AbsoluteFill>);
    case 'v02': return (<AbsoluteFill><Cuts len={len} cuts={[
      {w: 3, el: <Full src="live/walk-start-pc.mp4" from={150} dim={0.25}><T words={['크롬북으로', '매일']} accent={[1]} /></Full>},
      {w: 4, el: <Full src="live/plaza-pc.mp4" from={150} dim={0.5}><div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}><Count to={2000} unit="명+" size={240} /><div style={{fontFamily: PF, fontWeight: 700, fontSize: 44, color: '#fff'}}>우리 반 → 형제 → 학교 → 인디스쿨</div></div></Full>},
      {w: 3, el: <AbsoluteFill style={{background: A.gray, justifyContent: 'center', alignItems: 'center', flexDirection: 'column'}}><Count to={152} unit="건" size={260} color="#1d9a46" /><Kinetic words={['게임', '안', '의견', '보내기로']} size={64} start={14} beat={5} color="#1d1d1f" /></AbsoluteFill>},
      {w: 3, el: <Full src="live/shop-pc.mp4" from={0} dim={0.3}><T words={['닷새마다', '묶어', '고친다']} accent={[2]} /></Full>},
      {w: 3, el: (<AbsoluteFill style={{background: A.black}}><div style={{position: 'absolute', left: 80, top: 140, width: 1000, height: 640, borderRadius: 22, overflow: 'hidden'}}><Media src="live/walk-start-pc.mp4" from={300} /></div>
        <div style={{position: 'absolute', right: 140, top: 130}}><Phone w={380} h={780}><Media src="live/mobile-start.mp4" /></Phone></div><T words={['PC와', '휴대폰에서', '검사']} accent={[2]} /></AbsoluteFill>)}]} />{sub}</AbsoluteFill>);
    case 'v03': return (<AbsoluteFill><Cuts len={len} cuts={[
      {w: 3, el: <Full src="live/plaza-pc.mp4" from={200} dim={0.1}><Tag t="11월 9일 · 의견이 쏟아질 때" /></Full>},
      {w: 4, el: <AbsoluteFill><BWipe w={1920} h={1080} before="stages/mid_plaza.png" after="stages/now_plaza.png" b={0.3} /><Tag t="같은 광장, 다른 숲" /></AbsoluteFill>}]} />{sub}</AbsoluteFill>);
    case 'v04': return (<AbsoluteFill><Cuts len={len} cuts={[
      {w: 3, el: <Full src="shots/before_start.png" gray dim={0.15}><Tag t="11월 18일 전 · 대비 1.9" /><Spot x={650} y={820} r={150} delay={30} /></Full>},
      {w: 3, el: <Full src="live/plaza-pc.mp4" from={100} dim={0.55}><Q text="A안 ㄱㄱ" head="AI에게 한 말 · 11/18" w={760} size={72} top={380} left={580} /></Full>},
      {w: 4, el: <AbsoluteFill><BWipe w={1920} h={1080} before="shots/before_start.png" after="shots/after_start.png" b={0.2} /><Tag t="대비 1.9 → 5.31" /></AbsoluteFill>}]} />{sub}</AbsoluteFill>);
    case 'v05': return (<AbsoluteFill style={{background: A.black}}><Cuts len={len} cuts={[
      {w: 3, el: <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', paddingTop: 130}}><Phone w={380} h={780}><div style={{width: '100%', height: '100%', filter: 'grayscale(1)'}}><Media src="shots/m_before.png" /></div></Phone><T words={['휴대폰도', '같은', '방향']} accent={[2]} /></AbsoluteFill>},
      {w: 3, el: <AbsoluteFill style={{background: '#16301f', justifyContent: 'center', alignItems: 'center', paddingTop: 130}}><Phone w={380} h={780}><Media src="shots/m_start.png" /></Phone><T words={['날씨와 등록 카드']} accent={[3]} /></AbsoluteFill>},
      {w: 3, el: <AbsoluteFill style={{background: A.gray, justifyContent: 'center', alignItems: 'center', paddingTop: 130}}><Phone w={380} h={780}><Media src="live/mobile-start.mp4" /></Phone><T words={['세', '번', '고르면', '출발']} accent={[3]} /></AbsoluteFill>}]} />{sub}</AbsoluteFill>);
    case 'v06': return (<AbsoluteFill><Cuts len={len} cuts={[
      {w: 3, el: <Full src="live/walk_before.mp4" from={60} gray dim={0.15}><Tag t="전 · 누르면 바로 이동" /></Full>},
      {w: 3, el: <Full src="live/walk_before.mp4" from={150} gray dim={0.7}><Q text="지도 버튼으로 그냥 딸깍하고 이동하는게 아니라 직접 걸어가야하는 시스템으로 바꿔." head="AI에게 한 말 · 11/18" w={1500} size={50} top={380} left={210} /></Full>},
      {w: 3, el: <Full src="live/walk_after.mp4" from={130} dim={0.1}><Tag t="후 · 화살표 따라 걷기" /></Full>},
      {w: 2, el: <Full src="live/walk_after.mp4" from={220} dim={0.1}><T words={['직접', '걸어간다']} accent={[1]} /></Full>}]} />{sub}</AbsoluteFill>);
    case 'v07': return (<AbsoluteFill><Cuts len={len} cuts={[
      {w: 3, el: <Full src="live/battle-pc.mp4" from={60} dim={0.15}><Tag t="전 · 문제를 풀어야 쓰는 스킬" /></Full>},
      {w: 4, el: <Full src="live/battle-pc.mp4" from={210} dim={0.55}><Q text="스킬 이펙트도 전체적으로 디자인으로 엄청 멋있게" head="AI에게 한 말 · 11/18" w={1500} size={54} top={380} left={210} /></Full>},
      {w: 4, el: <AbsoluteFill><BWipe w={1920} h={1080} before="shots/cb_before.png" after="shots/cb_after.png" b={0.25} /><Tag t="정답의 보상이 눈에 보이게" /></AbsoluteFill>},
      {w: 2, el: <Full src="shots/cb_after2.png" dim={0.1}><T words={['다시', '만들게', '했다']} accent={[2]} /></Full>}]} />{sub}</AbsoluteFill>);
    case 'v08': return (<AbsoluteFill><Cuts len={len} cuts={[
      {w: 3, el: <Full src="live/shop-pc.mp4" from={150} dim={0.35}><T words={['의자에', '앉고', '싶다']} /><div style={{position: 'absolute', left: 0, right: 0, top: 480, display: 'flex', justifyContent: 'center'}}><Kinetic words={['1시간', '38분', '만에']} size={150} start={14} beat={6} accent={[1]} /></div></Full>},
      {w: 3, el: <Full src="live/walk_after.mp4" from={150} dim={0.2}><T words={['크리스마스', '광장']} accent={[0]} /><Tag t="우리 반 점심시간 의견 → 11/26" /></Full>},
      {w: 3, el: <Full src="live/plaza-pc.mp4" from={250} dim={0.35}><T words={['눈이', '더', '자주', '내린다']} accent={[3]} /><Tag t="58% → 78%" /></Full>}]} />{sub}</AbsoluteFill>);
    case 'v09': return (<AbsoluteFill><Cuts len={len} cuts={[
      {w: 3, el: <Full src="live/plaza-pc.mp4" from={0} dim={0.35}><T words={['11월', '16일', '감액', '없앴다']} accent={[3]} /><Tag t="커밋 19aabe1" /></Full>},
      {w: 3, el: <Full src="live/battle-pc.mp4" from={210} dim={0.35}><T words={['사냥만', '하고', '수학은', '건너뜀']} accent={[3]} /></Full>},
      {w: 5, el: <Full src="live/shop-pc.mp4" from={200} dim={0.5}><Q text="100마리 넘게 잡는 건 과하다. 수학을 풀 수 있도록 유도하라" head="AI에게 한 말 · 11/21" w={1500} size={58} top={350} left={210} /></Full>},
      {w: 4, el: <Full src="live/battle-pc.mp4" from={100} dim={0.1}><T words={['물약은', '수학으로']} accent={[1]} /><Tag t="3333c9e 물약 공방" /><Spot x={1000} y={400} r={230} /></Full>},
      {w: 3, el: <Full src="live/battle-pc.mp4" from={420} dim={0.2}><T words={['본질은', '수학']} accent={[1]} /></Full>}]} />{sub}</AbsoluteFill>);
    case 'v10': return (<AbsoluteFill style={{background: A.black}}><Cuts len={len} cuts={[
      {w: 2, el: <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', paddingTop: 130}}><Phone w={380} h={780}><Media src="live/mobile-start.mp4" from={90} /></Phone><T words={['휴대폰']} /></AbsoluteFill>},
      {w: 2, el: <Full src="live/shop-pc.mp4" from={60} dim={0.2}><T words={['순위가', '빌', '때']} accent={[2]} /></Full>},
      {w: 2, el: <Full src="live/plaza-pc.mp4" from={30} dim={0.2}><T words={['인터넷이', '끊길', '때']} accent={[2]} /></Full>}]} />{sub}</AbsoluteFill>);
    case 'v11': return (<AbsoluteFill><Cuts len={len} cuts={[
      {w: 3, el: <Full src="live/plaza-pc.mp4" from={100} dim={0.4}><T words={['의욕이', '없던', '아이들이']} accent={[2]} /></Full>},
      {w: 3, el: <Full src="live/shop-pc.mp4" from={20} dim={0.45}><Q text="여기서 수학을 5학년꺼 까지 했어. 2학년이야" head="우리 반 아이" w={1500} size={60} top={400} left={210} /></Full>},
      {w: 3, el: <Full src="live/walk-start-pc.mp4" from={420} dim={0.45}><Q text="수학 문제도 같이 있어서 부모님이 뭐라고 안 해요" head="우리 반 아이" w={1500} size={60} top={400} left={210} /></Full>}]} />{sub}</AbsoluteFill>);
    case 'v12': return (<AbsoluteFill><Cuts len={len} cuts={[
      {w: 3, el: <Full src="live/walk-start-pc.mp4" from={30} dim={0.2}><T words={['10월', '13일']} /></Full>},
      {w: 3, el: <Full src="live/plaza-pc.mp4" from={150} dim={0.15}><T words={['11월', '9일']} /></Full>},
      {w: 3, el: <Full src="live/plaza-pc.mp4" from={300} dim={0.1}><T words={['지금']} accent={[0]} /></Full>},
      {w: 3, el: <Full src="live/plaza-pc.mp4" from={300} dim={0.3}><T words={['우리', '아이들을', '위한', '게임']} accent={[3]} /></Full>}]} />{sub}</AbsoluteFill>);
  }
  return null;
};

type Seg = {key: string; len: number; kind: 'cold' | 'scene' | 'card' | 'end'; k?: K; no?: string; title?: string};
const SEGS: Seg[] = [];
const push = (s: Seg) => SEGS.push(s);
push({key: 'cold', len: COLD, kind: 'cold'});
const CARDS: Record<string, [string, string]> = {v04: ['전·후 ①', '첫 화면'], v06: ['전·후 ②', '이동 방식'], v07: ['전·후 ③', '스킬 효과'], v09: ['전·후 ④', '사냥보다 수학']};
KEYS.forEach((k) => { if (CARDS[k]) push({key: 'card' + k, len: CARD, kind: 'card', no: CARDS[k][0], title: CARDS[k][1]}); push({key: k, len: sceneLen(k), kind: 'scene', k}); });
push({key: 'end', len: END, kind: 'end'});
export const PROCESS_FRAMES = SEGS.reduce((a, s) => a + s.len, 0);

const Grade: React.FC = () => {
  const f = useCurrentFrame();
  return (<AbsoluteFill style={{pointerEvents: 'none'}}>
    <AbsoluteFill style={{background: '#ff8a2a', mixBlendMode: 'soft-light', opacity: 0.2}} />
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, #0000 55%, #00000090 100%)'}} />
    <AbsoluteFill style={{opacity: 0.06, mixBlendMode: 'overlay', backgroundImage: `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='400'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' seed='${f % 8}'/></filter><rect width='400' height='400' filter='url(%23n)'/></svg>")`}} />
  </AbsoluteFill>);
};
export const Process: React.FC = () => {
  let at = 0; const voice: [number, number][] = []; const parts = SEGS.map((s) => { const from = at; at += s.len; if (s.k) voice.push([from + 9, from + 9 + Math.round(durations[s.k] * FPS)]); return {s, from}; });
  const duck = (f: number) => (voice.some(([a, b]) => f >= a - 6 && f < b + 6) ? 0.14 : 0.5);
  return (
    <AbsoluteFill style={{background: A.black, fontFamily: PF}}><AFonts />
      {parts.map(({s, from}) => (
        <Sequence key={s.key} from={from} durationInFrames={s.len}>
          {s.kind === 'cold' && <Full src="live/pc-play.mp4" from={330} dim={0.3}><T words={['베리의', '숲', '모험학교']} accent={[1]} size={110} top={420} /><div style={{position: 'absolute', left: 0, right: 0, top: 600, textAlign: 'center', fontFamily: PF, fontWeight: 700, fontSize: 48, color: '#fff'}}>만든 과정</div></Full>}
          {s.kind === 'card' && <><Card no={s.no!} title={s.title!} /><Audio src={staticFile('audio/sfx_hit.wav')} volume={0.5} /></>}
          {s.kind === 'scene' && (<>{scene(s.k!, s.len)}<Sequence from={9}><Audio src={staticFile(`narration/${s.k}.wav`)} /></Sequence></>)}
          {s.kind === 'end' && (<AbsoluteFill style={{background: A.black}}><Push from={1.0} to={1.04}><div style={{position: 'relative', width: 1920, height: 1080}}>
            <div style={{position: 'absolute', left: 140, top: 150, width: 300, height: 300}}><Media src="shots/berry.png" /></div>
            <div style={{position: 'absolute', left: 140, top: 470}}><Kinetic words={['베리의', '숲', '모험학교']} size={110} start={4} beat={7} accent={[1]} align="left" /></div>
            <div style={{position: 'absolute', left: 140, top: 700}}><Kinetic words={['yangyeontae-blip.github.io/math']} size={46} start={30} align="left" /></div>
            <div style={{position: 'absolute', left: 140, top: 800, fontFamily: PF, fontWeight: 700, fontSize: 28, color: '#9a9aa0'}}>청주 경산초등학교 · 전주교대 혁신미래교육전공 G262701 양연태</div>
            <div style={{position: 'absolute', left: 1280, top: 300, width: 460, height: 460, background: '#fff', borderRadius: 28, padding: 30, boxSizing: 'border-box'}}><Media src="shots/qr.png" /></div></div></Push></AbsoluteFill>)}
        </Sequence>))}
      <Grade />
      {assets.bgm_process ? <Audio src={staticFile('audio/bgm_process.wav')} volume={(f) => duck(f)} /> : null}
    </AbsoluteFill>);
};
