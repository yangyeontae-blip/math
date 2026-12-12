import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate, Easing} from 'remotion';
import durations0 from './durations.json';
import lines0 from './lines.json';
import subs from './subs.json';
const durations = {...durations0, v02: 16.32};
const lines = {...lines0, v02: '크롬북으로 매일 하던 게임은 알림장 큐알을 타고 학교 전체와 인디스쿨까지 퍼져 이천 명이 넘게 접속했습니다. 게임 안 의견 보내기로 모은 의견이 백오십이 건입니다. 닷새마다 묶어 고치고, PC와 휴대폰에서 검사해 올렸습니다.'};
import {A, AFonts, FONT_TITLE, FONT_SUB, FONT_HAND, Push, Media, Phone, Count} from './apple';
import {Fade, H1, H3, XmasGlow, shadow, clamp} from './Trailer8';

const FPS = 30;
type K = keyof typeof durations;
const KEYS = Object.keys(durations) as K[];
const sceneLen = (k: K) => 9 + Math.round(durations[k] * FPS) + 9;
const s2f = (s: number) => Math.round(s * FPS);

// ---------- 틀: 게임 화면은 0.833배로 놓아 위(70px)·아래(110px)에 글자 자리를 둔다 ----------
const Frame: React.FC<{children: React.ReactNode}> = ({children}) => (
  <AbsoluteFill style={{background: A.black}}>
    <AbsoluteFill style={{transform: 'scale(0.9)', borderRadius: 20, overflow: 'hidden', boxShadow: '0 24px 70px #000a'}}>{children}</AbsoluteFill>
  </AbsoluteFill>);
const Top: React.FC<{t: string; strong?: boolean}> = ({t, strong}) => (
  <div style={{position: 'absolute', top: 6, left: 0, right: 0, textAlign: 'center', fontFamily: FONT_SUB, fontWeight: strong ? 800 : 600, fontSize: strong ? 42 : 32, color: strong ? '#fff' : '#c7c7cc', textShadow: shadow}}>{t}</div>);
const Vid: React.FC<{src: string; sec?: number; to?: number}> = ({src, sec = 0, to = 1.05}) => (<Push from={1.0} to={to}><Media src={src} from={s2f(sec)} /></Push>);
const Quote: React.FC<{t: string; sub: string; size?: number}> = ({t, sub, size = 110}) => {
  const f = useCurrentFrame();
  return (<AbsoluteFill style={{background: A.black, justifyContent: 'center', alignItems: 'center'}}><div style={{opacity: interpolate(f, [0, 6], [0, 1], clamp), transform: `scale(${1 + f * 0.0012})`, textAlign: 'center', padding: '0 160px'}}>
    <div style={{fontFamily: FONT_HAND, fontSize: size, color: '#fff', lineHeight: 1.25, wordBreak: 'keep-all'}}>“{t}”</div><div style={{marginTop: 26}}><H3 t={sub} /></div></div></AbsoluteFill>);
};
/** 같은 프레임 와이프(가운데서 잠깐 멈춤). len = 이 조각의 프레임 수 */
const Wipe: React.FC<{b: string; a: string; sb?: number; sa?: number; len: number; tb: string; ta: string}> = ({b, a, sb = 0, sa = 0, len, tb, ta}) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [len * 0.12, len * 0.38, len * 0.62, len * 0.88], [0, 0.5, 0.5, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const x = p * 1920;
  return (<AbsoluteFill>
    <Frame><Media src={b} from={s2f(sb)} /><AbsoluteFill style={{clipPath: `inset(0 0 0 ${x}px)`}}><Media src={a} from={s2f(sa)} /></AbsoluteFill>
      <div style={{position: 'absolute', left: x - 2, top: 0, width: 4, height: 1080, background: '#fff', opacity: p > 0 && p < 1 ? 1 : 0}} /></Frame>
    <Top t={p < 0.5 ? tb : ta} /></AbsoluteFill>);
};
/** 자막: 나레이션을 의미 단위로 나눠 글자 수 비율로 차례로 보여 준다 */
const Subs: React.FC<{k: K; len: number}> = ({k}) => {
  // 목소리 문장 기준으로 줄을 나누고(시간 맞춤 유지), 보여 줄 때만 숫자 표기로 바꾼다. 치환 구절의 공백은 줄바꿈 방지용 NBSP로 보호.
  const text = Object.keys(subs).reduce((t, ph) => t.split(ph).join(ph.replace(/ /g, '\u00A0')), (lines as Record<string, string>)[k]);
  const toSub = (s: string) => Object.entries(subs).reduce((t, [ph, to]) => t.split(ph.replace(/ /g, '\u00A0')).join(to), s.replace(/\u00A0/g, '\u00A0'));
  const parts = text.split(/(?<=[.?!,])\s+/).flatMap((s) => { const out: string[] = []; let cur = ''; s.split(' ').forEach((w) => { if ((cur + ' ' + w).trim().length > 34) { out.push(cur.trim()); cur = w; } else cur += ' ' + w; }); if (cur.trim()) out.push(cur.trim()); return out; });
  const total = parts.reduce((a, p) => a + p.length, 0); const f = useCurrentFrame();
  const t0 = 9, t1 = 9 + s2f(durations[k]);
  let at = t0; let cur = '';
  parts.forEach((p) => { const d = (p.length / total) * (t1 - t0); if (f >= at) cur = toSub(p); at += d; });
  return (<div style={{position: 'absolute', left: 90, right: 90, bottom: 10, textAlign: 'center', fontFamily: FONT_SUB, fontWeight: 600, fontSize: 38, color: '#fff', textShadow: shadow}}>{cur}</div>);
};
/** 장면 = 조각 여러 개(길이 비율 w). 조각 사이에 검은 2프레임 */
type Piece = {w: number; el: (len: number) => React.ReactNode};
const Scene: React.FC<{k: K; len: number; pieces: Piece[]}> = ({k, len, pieces}) => {
  const sum = pieces.reduce((a, p) => a + p.w, 0); let at = 0;
  return (<AbsoluteFill>
    {pieces.map((p, i) => { const from = Math.round(at / sum * len); at += p.w; const to = i === pieces.length - 1 ? len : Math.round(at / sum * len);
      return (<Sequence key={i} from={from} durationInFrames={to - from}>{p.el(to - from)}{<Sequence durationInFrames={2}><AbsoluteFill style={{background: '#000'}} /></Sequence>}</Sequence>); })}
    <Subs k={k} len={len} /></AbsoluteFill>);
};
const PhoneBox: React.FC<{src: string; label: string}> = ({src, label}) => (
  <AbsoluteFill style={{background: A.black, justifyContent: 'center', alignItems: 'center', paddingBottom: 20}}><Push from={1.0} to={1.04}><Phone w={400} h={820}><Media src={src} /></Phone></Push><Top t={label} /></AbsoluteFill>);
const Black: React.FC<{children: React.ReactNode}> = ({children}) => (<AbsoluteFill style={{background: A.black, justifyContent: 'center', alignItems: 'center', flexDirection: 'column'}}>{children}</AbsoluteFill>);
const XmasFrame: React.FC<{src: string; sec: number}> = ({src, sec}) => (<AbsoluteFill><XmasGlow src={src} sec={sec} /></AbsoluteFill>);

const SCENES: Record<string, () => Piece[]> = {
  v01: () => [{w: 1, el: () => <Frame><Vid src="live2/solve-pc-zoom.mp4" sec={0} /></Frame>}, {w: 1, el: () => <Frame><Vid src="live2/solve-pc-zoom.mp4" sec={5} /></Frame>}, {w: 1, el: () => <><Frame><Vid src="live2/solve-pc-zoom.mp4" sec={10} /></Frame><Top t="첫 기록 · 10월 13일" /></>}],
  v02: () => [
    {w: 3, el: () => <><Frame><Vid src="live2/plaza-show-pc.mp4" sec={0} /></Frame><div style={{position: 'absolute', top: 120, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}><Count to={2000} unit="명+" size={130} /></div></>},
    {w: 2.6, el: () => <><Frame><Vid src="live2/feedback-send.mp4" sec={1.8} /></Frame><Top t="① 의견 보내기" strong /></>},
    {w: 2.6, el: () => <><Frame><Vid src="live2/feedback-send.mp4" sec={12.5} /></Frame><Top t="② 쓰기" strong /></>},
    {w: 2.6, el: () => <><Frame><Vid src="live2/feedback-send.mp4" sec={24.2} /></Frame><Top t="③ 보내기" strong /></>},
    {w: 2, el: () => <Black><Count to={152} unit="건" size={240} /><div style={{marginTop: 6}}><H1 t="닷새마다 모아서 고쳤습니다" size={64} /></div></Black>},
    {w: 2.6, el: () => <PhoneBox src="live2/feedback-mobile.mp4" label="④ PC와 휴대폰에서 검사" />}],
  v03: () => [{w: 1.8, el: () => <Quote t="오늘의모험을 좀 작게해주세요 거슬려요" sub="아이 의견 · 11월 17일" size={96} />},
    {w: 5, el: (l) => <Wipe b="live2/pair-board-before.mp4" a="live2/pair-board-after.mp4" len={l} tb="11월 17일 전 · 큰 오늘의 모험" ta="지금 · 작은 버튼으로 줄였습니다" />}],
  v04: () => [{w: 5.6, el: (l) => <Wipe b="shots/before_start.png" a="shots/after_start.png" len={l} tb="11월 18일 전" ta="지금" />}, {w: 7.3, el: () => <><Frame><Vid src="live/walk-start-pc.mp4" sec={8} /></Frame><Top t="실제 출발" /></>}],
  v05: () => [{w: 2, el: () => <PhoneBox src="shots/m_before.png" label="휴대폰 · 전" />}, {w: 2, el: () => <PhoneBox src="shots/m_start.png" label="휴대폰 · 지금" />}, {w: 6, el: () => <PhoneBox src="live/mobile-start.mp4" label="세 번만 고르면 출발" />}],
  v06: () => [{w: 6, el: (l) => <Wipe b="live/walk_before.mp4" a="live/walk_after.mp4" sb={2} sa={4.5} len={l} tb="전 · 누르면 바로 이동" ta="지금 · 직접 걸어서" />}, {w: 5, el: () => <><Frame><Vid src="live2/walk-to-math-forest.mp4" sec={28} /></Frame><Top t="광장에서 수학숲까지" /></>}],
  v07: () => [{w: 3, el: (l) => <Wipe b="shots/combat_before.png" a="shots/combat_after.png" len={l} tb="전 · 스킬 효과" ta="지금 · 다시 만든 스킬" />}, {w: 6.3, el: () => <><Frame><Vid src="live/battle-pc.mp4" sec={7} /></Frame><Top t="문제를 맞히면 스킬이 나갑니다" /></>}],
  v08: () => [{w: 4.5, el: () => <><XmasFrame src="live2/christmas-event.mp4" sec={15} /><Top t="점심시간 의견으로 연 크리스마스 광장" /></>}, {w: 1.2, el: () => <Quote t="눈내리게 해주세요요요요!!!!!" sub="아이 의견 · 12월 2일" size={110} />}, {w: 4.6, el: (l) => <Wipe b="live2/pair-snow-before.mp4" a="live2/pair-snow-after.mp4" len={l} tb="전" ta="지금 · 눈 오는 확률 58% → 78%" />}],
  v09: () => [{w: 2, el: () => <Quote t="100마리 넘으면 25포센트 줄어드는게 조금 불편해요.." sub="아이 의견 · 11월 11일" size={88} />}, {w: 5, el: (l) => <Wipe b="live2/pair-hunt-before.mp4" a="live2/pair-hunt-after.mp4" len={l} tb="11월 16일 전 · 100마리 뒤 보상 25% 감소" ta="지금 · 감액을 없앴습니다" />},
    {w: 3, el: () => <><Frame><Vid src="live/battle-pc.mp4" sec={0} /></Frame><Top t="사냥만 하게 되자" /></>}, {w: 2.8, el: () => <Quote t="100마리 넘게 잡는 건 과하다, 수학을 풀도록 유도하라" sub="AI에게 한 말 (요지) · 11월 21일 전후" size={90} />},
    {w: 4.8, el: () => <><Frame><Vid src="live/shop-pc.mp4" sec={2} /></Frame><Top t="물약은 수학을 풀어야 생깁니다" /></>}],
  v10: () => [{w: 1, el: () => <PhoneBox src="live/battle-mobile.mp4" label="휴대폰" />}, {w: 1, el: () => <PhoneBox src="shots/empty_rank.png" label="순위가 비었을 때" />}, {w: 1, el: () => <PhoneBox src="shots/offline.png" label="인터넷이 끊겼을 때" />}],
  v11: () => [{w: 1, el: () => <><Frame><Vid src="live2/character-customize.mp4" sec={21} /></Frame><Top t="의상 고르기" /></>}, {w: 1, el: () => <><Frame><Vid src="live2/character-customize.mp4" sec={49} /></Frame><Top t="모습이 바뀝니다" /></>}, {w: 1, el: () => <><Frame><Vid src="live2/plaza-show-pc.mp4" sec={1} /></Frame><Top t="광장에서 뽐내기" /></>}],
  v12: () => [{w: 6, el: () => <XmasFrame src="live2/xmas-tree-close.mp4" sec={0} />}, {w: 2.4, el: () => <Black><Count to={152} unit="건" size={260} /><div style={{marginTop: 6}}><H1 t="아이들이 보낸 의견" size={64} /></div></Black>}, {w: 7, el: (l) => <Wipe b="live2/trade-before-after.mp4" a="live2/trade-before-after.mp4" sb={3.2} sa={22.5} len={l} tb="시험용 서버 시연 · 거래 전 · 무기 2 · 옷 1" ta="시험용 서버 시연 · 거래 후 · 무기 1 · 옷 2 · 2,996베리" />}],
};

const CARDS: Partial<Record<K, [string, string]>> = {v01: ['1장', '풀어야 이어지는 모험'], v03: ['2장', '의견이 화면을 바꿨습니다'], v06: ['3장', '직접 걷고, 직접 싸웁니다'], v08: ['4장', '아이들이 말하면, 숲이 바뀝니다'], v10: ['5장', '아이가 당황하지 않게, 그리고 즐겁게']};
const Card: React.FC<{no: string; t: string}> = ({no, t}) => (<AbsoluteFill style={{background: A.black, justifyContent: 'center', alignItems: 'center', flexDirection: 'column'}}><Fade len={36} inF={6} outF={6}><H3 t={no} color={A.green} /><div style={{height: 14}} /><H1 t={t} size={96} /></Fade></AbsoluteFill>);
type Seg = {key: string; len: number; kind: 'hook' | 'card' | 'scene' | 'end'; k?: K; no?: string; t?: string};
const SEGS: Seg[] = [{key: 'hook', len: 75, kind: 'hook'}];
KEYS.forEach((k) => { const c = CARDS[k]; if (c) SEGS.push({key: 'c' + k, len: 36, kind: 'card', no: c[0], t: c[1]}); SEGS.push({key: k, len: sceneLen(k), kind: 'scene', k}); });
SEGS.push({key: 'end', len: 90, kind: 'end'});
export const P9A_FRAMES = SEGS.reduce((a, s) => a + s.len, 0);

export const Process9a: React.FC = () => {
  let at = 0; const voice: [number, number][] = [];
  const parts = SEGS.map((s) => { const from = at; at += s.len; if (s.k) voice.push([from + 9, from + 9 + s2f(durations[s.k])]); return {s, from}; });
  const duck = (f: number) => (voice.some(([a, b]) => f >= a - 6 && f < b + 6) ? 0.13 : 0.45);
  return (<AbsoluteFill style={{background: A.black}}><AFonts />
    {parts.map(({s, from}) => (<Sequence key={s.key} from={from} durationInFrames={s.len}>
      {s.kind === 'hook' && <Black><Fade len={75} inF={14} outF={10}><H1 t="아이들 의견 152건이" size={100} /><H1 t="이 게임의 설계도였습니다." size={100} /></Fade></Black>}
      {s.kind === 'card' && <><Card no={s.no!} t={s.t!} /><Audio src={staticFile('audio/sfx_hit.wav')} volume={0.45} /></>}
      {s.kind === 'scene' && (<><Scene k={s.k!} len={s.len} pieces={SCENES[s.k!]()} /><Sequence from={9}><Audio src={staticFile(`narration/${s.k === 'v02' ? 'v02_a' : s.k}.wav`)} /></Sequence></>)}
      {s.kind === 'end' && (<AbsoluteFill style={{background: A.gray}}><Push from={1.0} to={1.04}><div style={{position: 'relative', width: 1920, height: 1080}}>
        <div style={{position: 'absolute', left: 220, top: 150, width: 240, height: 240}}><Media src="shots/berry.png" /></div>
        <div style={{position: 'absolute', left: 220, top: 440, fontFamily: FONT_TITLE, fontWeight: 800, fontSize: 112, letterSpacing: -3, color: A.ink}}>베리의 숲 모험학교</div>
        <div style={{position: 'absolute', left: 224, top: 640, fontFamily: FONT_SUB, fontWeight: 500, fontSize: 40, color: '#6e6e73'}}>yangyeontae-blip.github.io/math</div>
        <div style={{position: 'absolute', left: 224, top: 720, fontFamily: FONT_SUB, fontWeight: 500, fontSize: 28, color: '#8e8e93'}}>청주 경산초등학교 · 전주교대 혁신미래교육전공 G262701 양연태</div>
        <div style={{position: 'absolute', left: 1290, top: 310, width: 440, height: 440, background: '#fff', borderRadius: 24, padding: 28, boxSizing: 'border-box'}}><Media src="shots/qr.png" /></div></div></Push></AbsoluteFill>)}
    </Sequence>))}
    <Audio src={staticFile('audio/bgm_process.wav')} volume={duck} />
  </AbsoluteFill>);
};
