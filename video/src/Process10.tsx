import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate, Easing, OffthreadVideo, Img} from 'remotion';
import {A, AFonts, FONT_TITLE, FONT_SUB, FONT_HAND, Push, Media} from './apple';
import linesJson from './lines10.json';

/* 과정 영상 v10 「같은 길을, 두 번」 — 예전 커밋 빌드와 오늘 빌드를 같은 순서로 직접 녹화해 나란히 놓는다.
   목소리는 읽는 말, 자막은 아라비아 숫자(subs). 주소는 한 곳(APP_URL)에서만 바꾼다. */
export const APP_URL = 'yeontae.com/berryforest';
export const OLD_URL = 'yangyeontae-blip.github.io/math';
const FPS = 30;
const s2f = (s: number) => Math.round(s * FPS);
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const shadow = '0 4px 28px #000c, 0 1px 3px #0008';
const lines = linesJson as Record<string, string>;
const DUR: Record<string, number> = {n01: 2.24, n02: 2.0, n03: 8.48, n04: 2.64, n05: 6.72, n06: 3.36, n07: 4.96, n08: 7.92, n09: 8.4, n10: 3.84, n11: 3.28, n12: 7.92, n13: 7.44, n14: 4.48, n15: 4.4, n16: 4.48, n17: 5.92};
// 읽는 말 → 자막 숫자
const SUBS: [string, string][] = [['십일월 십구일', '11월 19일'], ['십일월 이십육일', '11월 26일'], ['이천사백', '2,400'], ['칠십 베리', '70베리'], ['사천구백사십 베리', '4,940베리'], ['백 마리', '100마리'], ['십사 일', '14일'], ['삼 주', '3주'], ['첫 번째', '첫 번째'], ['AI', 'AI']];
const toSub = (s: string) => SUBS.reduce((t, [a, b]) => t.split(a).join(b), s);

// ---------- 공용 부품 ----------
const FrameCtx = React.createContext(0);
const PERIOD = 135; // 4.5초마다 화면을 다시 잡는다(어두운 3프레임을 끼운 짧은 컷)
const Kb: React.FC<{children: React.ReactNode; max?: number}> = ({children, max = 0.14}) => {
  const f = React.useContext(FrameCtx); const k = f % PERIOD;
  return <div style={{width: '100%', height: '100%', transform: `scale(${1 + max * k / PERIOD})`, transformOrigin: '50% 55%'}}>{children}</div>;
};
const DipLayer: React.FC<{flash?: boolean}> = ({flash}) => {
  const f = React.useContext(FrameCtx); const k = f % PERIOD;
  if ((f < PERIOD && !(flash && f > 0)) || k > 2) return null;
  return <AbsoluteFill style={{background: flash ? '#d9f3e2' : '#000', opacity: k === 1 ? 1 : 0.82}} />;
};
const Vid: React.FC<{src: string; sec: number; style?: React.CSSProperties}> = ({src, sec, style}) => (
  <OffthreadVideo src={staticFile(src)} muted startFrom={s2f(sec)} style={{width: 1920, height: 1080, objectFit: 'cover', ...style}} />);
const Subtitle: React.FC<{k: string; delay: number}> = ({k, delay}) => {
  const f = useCurrentFrame(); const text = toSub(lines[k]);
  const parts = text.split(/(?<=[.?!,])\s+/).flatMap((s) => { const out: string[] = []; let cur = ''; s.split(' ').forEach((w) => { if ((cur + ' ' + w).trim().length > 30) { out.push(cur.trim()); cur = w; } else cur += ' ' + w; }); if (cur.trim()) out.push(cur.trim()); return out; });
  const total = parts.reduce((a, p) => a + p.length, 0); const t0 = s2f(delay), t1 = t0 + s2f(DUR[k]);
  let at = t0, cur = '';
  parts.forEach((p) => { const d = (p.length / total) * (t1 - t0); if (f >= at) cur = p; at += d; });
  if (f < t0 || f > t1 + 12 || !cur) return null;
  return (<div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 150, background: 'linear-gradient(#0000, #000b)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', paddingBottom: 34}}>
    <div style={{fontFamily: FONT_SUB, fontWeight: 600, fontSize: 50, color: '#fff', textShadow: shadow, textAlign: 'center', wordBreak: 'keep-all'}}>{cur}</div></div>);
};
const Chip: React.FC<{t: string; kind: 'before' | 'after'; left?: boolean}> = ({t, kind, left = true}) => (
  <div style={{position: 'absolute', top: 26, [left ? 'left' : 'right']: 26, fontFamily: FONT_SUB, fontWeight: 700, fontSize: 32, color: '#fff', background: kind === 'before' ? '#3a3a3cdd' : '#1f7a3fdd', padding: '8px 20px', borderRadius: 14, boxShadow: '0 6px 20px #0006'}}>{t}</div>);
/** 같은 동작을 두 빌드로 녹화한 영상을 왼쪽(전)·오른쪽(지금)에 나란히 */
const Split: React.FC<{b: string; bs: number; a: string; as: number; tb: string; ta: string; big?: React.ReactNode}> = ({b, bs, a, as, tb, ta, big}) => {
  const f0 = React.useContext(FrameCtx); const push = 1 + 0.11 * (f0 % PERIOD) / PERIOD;
  return (<AbsoluteFill style={{background: '#000'}}>
    <div style={{position: 'absolute', left: 0, top: 0, width: 958, height: 1080, overflow: 'hidden'}}><div style={{position: 'absolute', left: -481, top: 0, transform: `scale(${push})`, transformOrigin: '481px 540px', filter: 'saturate(.55) brightness(.95)'}}><Vid src={b} sec={bs} /></div></div>
    <div style={{position: 'absolute', left: 962, top: 0, width: 958, height: 1080, overflow: 'hidden'}}><div style={{position: 'absolute', left: -481, top: 0, transform: `scale(${push})`, transformOrigin: '481px 540px'}}><Vid src={a} sec={as} /></div></div>
    <div style={{position: 'absolute', left: 958, top: 0, width: 4, height: 1080, background: '#fff'}} />
    <Chip t={tb} kind="before" /><Chip t={ta} kind="after" left={false} />
    {big}
  </AbsoluteFill>);
};
const Hand: React.FC<{t: string; size?: number}> = ({t, size = 60}) => (<div style={{fontFamily: FONT_HAND, fontSize: size, color: '#fff', textShadow: shadow, textAlign: 'center', wordBreak: 'keep-all'}}>{t}</div>);
/** AI에게 실제로 한 말(원문) 카드: 뒤 화면은 어둡게 흐리되 계속 재생, 14자/초로 쳐지고 다 쳐진 뒤에도 천천히 커짐 */
const QuoteCard: React.FC<{lines: string[]; tag: string; bg: string; bgSec: number; size?: number; hand?: boolean; gap?: number; note?: string}> = ({lines: ls, tag, bg, bgSec, size = 64, hand, gap = 2.0, note}) => {
  const f = useCurrentFrame();
  const total = ls.reduce((a, l) => a + l.length, 0);
  let budget = Math.max(0, Math.floor((f - 10) / FPS * 14));
  const shown = ls.map((l, i) => { const delay = i === 0 ? 0 : 0; const n = Math.min(l.length, Math.max(0, budget)); budget -= l.length; return l.slice(0, n); });
  const scale = interpolate(f, [0, 240], [1.0, 1.04], clamp);
  const up = interpolate(f, [0, 8], [26, 0], {...clamp, easing: Easing.out(Easing.cubic)});
  return (<AbsoluteFill style={{background: '#000'}}>
    <div style={{position: 'absolute', inset: 0, filter: 'blur(10px) brightness(.3)', transform: 'scale(1.04)'}}><Vid src={bg} sec={bgSec} /></div>
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
      <div style={{width: 1640, textAlign: 'center', transform: `translateY(${up - 40}px) scale(${scale})`}}>
        <div style={{fontFamily: FONT_SUB, fontWeight: 600, fontSize: 32, color: '#9fe3b4', marginBottom: 34, opacity: interpolate(f, [0, 10], [0, 1], clamp)}}>{tag}</div>
        {shown.map((s, i) => (<div key={i} style={{fontFamily: hand ? FONT_HAND : FONT_TITLE, fontWeight: 800, fontSize: size, color: '#fff', lineHeight: 1.3, wordBreak: 'keep-all', minHeight: size * 1.3, textShadow: shadow}}>{s.length ? `“${s}${s.length === ls[i].length ? '”' : ''}` : ''}</div>))}
        {note && <div style={{marginTop: 36, fontFamily: FONT_SUB, fontWeight: 500, fontSize: 30, color: '#c7c7cc', opacity: interpolate(f, [s2f(4), s2f(4.6)], [0, 1], clamp)}}>{note}</div>}
      </div></AbsoluteFill></AbsoluteFill>);
};
const Black: React.FC<{children: React.ReactNode}> = ({children}) => (<AbsoluteFill style={{background: A.black, justifyContent: 'center', alignItems: 'center', flexDirection: 'column'}}>{children}</AbsoluteFill>);

// ---------- 장면 ----------
type Sc = {key: string; len: number; v?: string; vd?: number; el: (len: number) => React.ReactNode; sfx?: string};
const SC: Sc[] = [
  {key: 'S01', len: 2.9, v: 'n01', vd: 0.3, el: () => (<AbsoluteFill style={{background: '#000'}}><Push from={1.0} to={1.04}><Media src="stages/init_start.png" /></Push>
    <div style={{position: 'absolute', left: 780, top: 380, fontFamily: FONT_TITLE, fontWeight: 800, fontSize: 104, color: '#1d1d1f', lineHeight: 1.2, letterSpacing: -2}}>AI가 처음 준 화면</div>
    <div style={{position: 'absolute', left: 784, top: 680, fontFamily: FONT_SUB, fontWeight: 600, fontSize: 38, color: '#3a3a3c'}}>2026.10.13 · 저장소의 첫 커밋</div></AbsoluteFill>)},
  {key: 'S02', len: 3.3, v: 'n02', vd: 0.3, sfx: 'audio/sfx_hit.wav', el: () => (<AbsoluteFill><Kb><Vid src="live2/v10-R3-forest-battle.mp4" sec={1.2} /></Kb><div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 330, background: 'linear-gradient(#000c, #0000)'}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 70, textAlign: 'center', fontFamily: FONT_TITLE, fontWeight: 800, fontSize: 130, color: '#fff', textShadow: shadow}}>3주 뒤.</div></AbsoluteFill>)},
  {key: 'S03', len: 3.2, el: () => <QuoteCard lines={['A안 ㄱㄱ']} tag="AI에게 실제로 한 말 · 11월 18일 · docs/AI_PROMPTS.md · 원문 그대로" bg="live2/v10-R3-forest-battle.mp4" bgSec={0} size={150} note="화면 두 안 가운데 하나를 고른 한마디였습니다" />},
  {key: 'S04', len: 10.6, v: 'n03', vd: 0.3, el: () => (<><Split b="live2/v10-R0-bc26f3b.mp4" bs={3.0} a="live2/v10-R1-shop.mp4" as={3.0} tb="전 · bc26f3b · 11/18" ta="지금 · 7f3b908 · 11/18 이후" /><Subtitle k="n03" delay={0.3} /></>)},
  {key: 'S05', len: 7.6, v: 'n04', vd: 0.3, el: () => (<><QuoteCard lines={['지도 버튼으로 그냥 딸깍하고 이동하는게 아니라 직접 걸어가야하는 시스템으로 바꿔.']} tag="AI에게 실제로 한 말 · 11월 18일 · docs/AI_PROMPTS.md · 원문 그대로" bg="live2/v10-R0-bc26f3b.mp4" bgSec={8} size={62} /><Subtitle k="n04" delay={0.3} /></>)},
  {key: 'S06', len: 7.8, v: 'n05', vd: 0.4, el: () => (<><Split b="live2/v10-R1-f2bcb2e.mp4" bs={14.8} a="live2/v10-R1-shop.mp4" as={15.8} tb="전 · f2bcb2e · 11/19" ta="지금 · 상점거리 그림 9a19c6f 05c7369" /><Subtitle k="n05" delay={0.4} /></>)},
  {key: 'S07', len: 6.4, v: 'n06', vd: 0.3, el: () => (<><QuoteCard lines={['아이템들 전체적인 디자인(특히 옷, 무기)을 더 게임같이 메이플같이 수정해줘.']} tag="AI에게 실제로 한 말 · 11월 18일 · docs/AI_PROMPTS.md · 원문 그대로" bg="live2/v10-R1-f2bcb2e.mp4" bgSec={12} size={62} /><Subtitle k="n06" delay={0.3} /></>)},
  {key: 'S08', len: 11.4, v: 'n07', vd: 0.3, el: () => (<>
    <Sequence from={0} durationInFrames={s2f(5)}><Kb><Vid src="live2/v10-R1-shop.mp4" sec={11.5} /></Kb></Sequence>
    <Sequence from={s2f(5)} durationInFrames={s2f(6.4)}><Kb><Vid src="live2/v10-R1-shop.mp4" sec={23.5} /></Kb>
      <div style={{position: 'absolute', left: 0, right: 0, top: 70, textAlign: 'center'}}><Sequence from={s2f(3)}><div style={{display: 'inline-block', background: '#000b', borderRadius: 36, padding: '8px 40px', fontFamily: FONT_TITLE, fontWeight: 800, fontSize: 84, color: '#fff'}}>베리 50,020 → <span style={{color: '#9fe3b4'}}>49,630</span></div></Sequence></div></Sequence>
    <Subtitle k="n07" delay={0.3} /></>)},
  {key: 'S09', len: 8.8, v: 'n08', vd: 0.4, el: () => (<><QuoteCard lines={['100마리 넘으면 25포센트 줄어드는게 조금 불편해요..']} tag="아이 의견 · 11월 11일" bg="live2/v10-R3-forest-battle.mp4" bgSec={14} size={84} hand /><Subtitle k="n08" delay={0.4} /></>)},
  {key: 'S10', len: 9.6, v: 'n09', vd: 0.4, el: () => (<><QuoteCard lines={['100마리 넘게 잡는 건 과하다. 수학을 풀도록 유도하라']} tag="선생님이 AI에게 한 말 · 11월 21일 전후 · 기억으로 옮김" bg="live2/v10-R3-forest-battle.mp4" bgSec={20} size={64} note="이 문장은 기록에서 원문을 찾지 못해 기억으로 옮겼습니다" /><Subtitle k="n09" delay={0.4} /></>)},
  {key: 'S11', len: 12.0, v: 'n10', vd: 5.4, el: () => (<><Kb><Vid src="live2/v10-R2-forest-enter.mp4" sec={5.8} /></Kb><Subtitle k="n10" delay={5.4} /></>)},
  {key: 'S12', len: 11.0, v: 'n11', vd: 0.3, el: () => (<><Kb><Vid src="live2/v10-R3-forest-battle.mp4" sec={0.5} /></Kb><Subtitle k="n11" delay={0.3} /></>)},
  {key: 'S13', len: 9.0, v: 'n12', vd: 0.3, el: () => (<><Split b="live2/v10-R3-2aff548.mp4" bs={26.5} a="live2/v10-R3-forest-battle.mp4" as={26.5} tb="전 · 2aff548 · 11/20" ta="지금 · 3333c9e 11/21 · bfe3946 12/1"
    big={<div style={{position: 'absolute', top: 96, display: 'flex', justifyContent: 'center', gap: 50, alignItems: 'center', width: 1000, left: 460, background: '#000b', borderRadius: 40, padding: '10px 0'}}>
      <div style={{fontFamily: FONT_TITLE, fontWeight: 800, fontSize: 96, color: '#fff', textShadow: shadow}}>+70</div><div style={{fontFamily: FONT_TITLE, fontWeight: 800, fontSize: 70, color: '#9fe3b4', textShadow: shadow}}>→</div><div style={{fontFamily: FONT_TITLE, fontWeight: 800, fontSize: 130, color: '#9fe3b4', textShadow: shadow}}>+4,940</div></div>} />
    <div style={{position: 'absolute', left: 460, width: 1000, bottom: 170, background: '#000a', borderRadius: 28, padding: '4px 0'}}><Hand t="이 게임의 본질은 수학이니까" size={58} /></div><Subtitle k="n12" delay={0.3} /></>)},
  {key: 'S14', len: 8.4, v: 'n13', vd: 0.3, el: () => (<><Split b="live2/v10-R3-ce00b21.mp4" bs={5.2} a="live2/v10-R3-forest-battle.mp4" as={5.2} tb="전 · ce00b21 · 11/26 22:18" ta="지금 · 34ae296 · 11/26 22:28" /><Subtitle k="n13" delay={0.3} /></>)},
  {key: 'S15', len: 9.4, v: 'n14', vd: 0.3, el: () => (<>
    <Sequence from={0} durationInFrames={s2f(3.4)}><Kb><Vid src="live2/stock-trade.mp4" sec={24} /></Kb><div style={{position: 'absolute', top: 36, left: 0, right: 0, textAlign: 'center'}}><Chip t="주식 사기 · 금융의 숲" kind="after" /></div></Sequence>
    <Sequence from={s2f(3.4)} durationInFrames={s2f(6.0)}><Kb><Vid src="live2/savings-deposit.mp4" sec={22} /></Kb><div style={{position: 'absolute', top: 36, left: 0, right: 0, textAlign: 'center'}}><Chip t="예금·적금 넣기 · 금융의 숲" kind="after" /></div></Sequence>
    <Subtitle k="n14" delay={0.3} /></>)},
];

const DAYS = ['11/19', '11/20', '11/21', '11/22', '11/23', '11/24', '11/25', '11/26', '11/27', '11/28', '11/29', '11/30', '12/1', '12/2', '12/3', '12/4', '12/5', '12/6', '12/7', '12/8'];
const LIT = new Set(['11/19', '11/20', '11/21', '11/22', '11/23', '11/24', '11/26', '11/27', '12/1', '12/2', '12/3', '12/4', '12/7', '12/8']);
const THUMBS: [string, string, string][] = [['shots10/t_items.png', '11/19', '아이템 그림'], ['shots10/t_workshop.png', '11/21', '물약 공방'], ['shots10/t_mathforest.png', '11/21', '수학숲 입구'], ['shots10/t_xmas.png', '11/26', '크리스마스 광장'], ['shots10/t_tree.png', '11/27', '3D 트리'], ['shots10/t_map.png', '12/7', '지도 창 아이콘']];
const Calendar: React.FC = () => {
  const f = useCurrentFrame(); let n = 0;
  return (<AbsoluteFill style={{background: A.gray}}>
    <div style={{position: 'absolute', left: 0, right: 0, top: 54, textAlign: 'center', fontFamily: FONT_TITLE, fontWeight: 800, fontSize: 110, color: A.ink, letterSpacing: -3}}>고친 내용을 저장한 날 {Math.min(14, Math.round(interpolate(f, [10, 150], [0, 14], clamp)))}일</div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 190, textAlign: 'center', fontFamily: FONT_SUB, fontWeight: 500, fontSize: 30, color: '#6e6e73'}}>11월 19일 ~ 12월 8일 · 커밋 129개 (git log로 센 값)</div>
    <div style={{position: 'absolute', left: 90, right: 90, top: 260, display: 'flex', gap: 8}}>
      {DAYS.map((d) => { const lit = LIT.has(d); const idx = lit ? n++ : -1; const on = lit && f >= 10 + idx * 10;
        return (<div key={d} style={{flex: 1, height: 96, borderRadius: 16, background: on ? '#34c759' : '#e5e5ea', color: on ? '#fff' : '#8e8e93', fontFamily: FONT_SUB, fontWeight: 700, fontSize: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${on ? 1 : 0.96})`}}>{d}</div>); })}
    </div>
    <div style={{position: 'absolute', left: 90, right: 90, top: 395, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 26}}>
      {THUMBS.map(([src, d, t], i) => { const p = interpolate(f, [s2f(1.4 + i * 1.3), s2f(1.4 + i * 1.3) + 10], [0, 1], clamp);
        return (<div key={src} style={{opacity: p, transform: `translateY(${(1 - p) * 30}px)`, background: '#fff', borderRadius: 20, overflow: 'hidden', boxShadow: '0 10px 30px #0002'}}><div style={{height: 190, overflow: 'hidden'}}><Media src={src} /></div><div style={{padding: '8px 20px', fontFamily: FONT_SUB, fontWeight: 700, fontSize: 26, color: A.ink}}>{d} · {t}</div></div>); })}
    </div></AbsoluteFill>);
};
const Mobile: React.FC = () => {
  const items: [string, string, number, boolean][] = [['shots/m_start.png', '휴대폰 화면 (폭 390)', 3.0, true], ['shots/empty_rank.png', '기록이 없는 빈 화면', 3.3, false], ['shots10/hall_down.png', '서버가 쉴 때 안내', 3.7, false]];
  let at = 0;
  return (<AbsoluteFill style={{background: A.black}}>
    {items.map(([src, t, d, phone]) => { const from = at; at += s2f(d);
      return (<Sequence key={src} from={from} durationInFrames={s2f(d)}><div style={{position: 'absolute', inset: 0, paddingTop: 110, paddingBottom: 150, boxSizing: 'border-box'}}><Push from={1.0} to={1.03}>
        {phone ? <div style={{width: 400, height: 780, borderRadius: 52, padding: 11, background: '#1c1c1e', boxShadow: '0 0 0 2px #ffffff30'}}><div style={{width: '100%', height: '100%', borderRadius: 42, overflow: 'hidden'}}><Media src={src} /></div></div>
          : <div style={{width: 1180, height: 738, borderRadius: 28, overflow: 'hidden', boxShadow: '0 0 0 2px #ffffff30'}}><Media src={src} /></div>}</Push></div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 26, textAlign: 'center', fontFamily: FONT_TITLE, fontWeight: 800, fontSize: 52, color: '#fff'}}>{t}</div></Sequence>); })}
  </AbsoluteFill>);
};
const SC2: Sc[] = [
  {key: 'S16', len: 11.0, v: 'n15', vd: 0.3, el: () => (<><Calendar /><Subtitle k="n15" delay={0.3} /></>)},
  {key: 'S17', len: 10.0, v: 'n16', vd: 0.3, el: () => (<><Mobile /><Subtitle k="n16" delay={0.3} /></>)},
  {key: 'S18', len: 7.6, v: 'n17', vd: 0.5, el: () => (<Black><Push from={1.0} to={1.04}><div style={{textAlign: 'center'}}>
    <div style={{fontFamily: FONT_TITLE, fontWeight: 800, fontSize: 82, color: '#fff', letterSpacing: -2}}>AI는 처음을 빨리 만들어 줍니다.</div>
    <div style={{fontFamily: FONT_TITLE, fontWeight: 800, fontSize: 82, color: '#9fe3b4', marginTop: 20, letterSpacing: -2}}>깎는 건, 아이들 말을 들은 제 몫이었습니다.</div></div></Push></Black>)},
  {key: 'S19', len: 5.8, el: () => (<AbsoluteFill style={{background: A.gray}}><Push from={1.0} to={1.03}><div style={{position: 'relative', width: 1920, height: 1080}}>
    <div style={{position: 'absolute', left: 200, top: 130, width: 220, height: 220}}><Media src="shots/berry.png" /></div>
    <div style={{position: 'absolute', left: 200, top: 400, fontFamily: FONT_TITLE, fontWeight: 800, fontSize: 108, letterSpacing: -3, color: A.ink}}>베리의 숲 모험학교</div>
    <div style={{position: 'absolute', left: 204, top: 560, fontFamily: FONT_SUB, fontWeight: 700, fontSize: 56, color: '#1f7a3f'}}>{APP_URL}</div>
    <div style={{position: 'absolute', left: 204, top: 640, fontFamily: FONT_SUB, fontWeight: 500, fontSize: 30, color: '#6e6e73'}}>예전 주소 {OLD_URL} 도 열립니다</div>
    <div style={{position: 'absolute', left: 204, top: 760, fontFamily: FONT_SUB, fontWeight: 500, fontSize: 28, color: '#8e8e93'}}>청주 경산초등학교 · 전주교대 혁신미래교육전공 G262701 양연태</div>
    <div style={{position: 'absolute', left: 204, top: 810, fontFamily: FONT_SUB, fontWeight: 500, fontSize: 26, color: '#8e8e93'}}>시연 화면은 시연용 가짜 저장으로 녹화했습니다 · 영상 코드는 저장소 video 폴더</div>
    <div style={{position: 'absolute', left: 1290, top: 290, width: 440, height: 440, background: '#fff', borderRadius: 24, padding: 28, boxSizing: 'border-box'}}><Media src="qr-berryforest.png" /></div></div></Push></AbsoluteFill>)},
];
const ALL = [...SC, ...SC2];
const starts: number[] = []; { let at = 0; ALL.forEach((s) => { starts.push(at); at += s2f(s.len); }); }
export const P10_FRAMES = ALL.reduce((a, s) => a + s2f(s.len), 0);

const SceneBody: React.FC<{children: React.ReactNode; flash?: boolean}> = ({children, flash}) => {
  const f = useCurrentFrame();
  return <FrameCtx.Provider value={f}><AbsoluteFill>{children}</AbsoluteFill><DipLayer flash={flash} /></FrameCtx.Provider>;
};
export const Process10: React.FC = () => {
  const voice: [number, number][] = ALL.map((s, i) => s.v ? [starts[i] + s2f(s.vd ?? 0.3), starts[i] + s2f((s.vd ?? 0.3) + DUR[s.v])] as [number, number] : null).filter(Boolean) as [number, number][];
  const duck = (f: number) => { const base = f > P10_FRAMES - 30 ? interpolate(f, [P10_FRAMES - 30, P10_FRAMES], [0.4, 0], clamp) : 0.4; return voice.some(([a, b]) => f >= a - 6 && f < b + 6) ? base * 0.32 : base; };
  return (<AbsoluteFill style={{background: '#000'}}><AFonts />
    {ALL.map((s, i) => (<Sequence key={s.key} from={starts[i]} durationInFrames={s2f(s.len)}>
      <SceneBody flash={s.key === 'S09' || s.key === 'S10'}>{s.el(s2f(s.len))}</SceneBody>
      {s.v && <Sequence from={s2f(s.vd ?? 0.3)}><Audio src={staticFile(`narration/v10b/${s.v}.wav`)} /></Sequence>}
      {s.sfx && <Audio src={staticFile(s.sfx)} volume={0.5} />}
    </Sequence>))}
    <Audio src={staticFile('audio/bgm_process.wav')} volume={duck} />
  </AbsoluteFill>);
};
