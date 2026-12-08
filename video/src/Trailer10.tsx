import React from 'react';
import {AbsoluteFill, Audio, Loop, Sequence, staticFile, useCurrentFrame, useVideoConfig, interpolate, Easing, OffthreadVideo} from 'remotion';
import {A, AFonts, FONT_TITLE, FONT_SUB, FONT_HAND, Media, Mac, Phone} from './apple';

// 트레일러 v10 「풀면, 열린다」 — 128bpm, 96박 = 45.0초. v9(Trailer9.tsx)은 건드리지 않는다.
const B = 30 * 60 / 128;
const fr = (b: number) => Math.round(b * B);
export const T10_FRAMES = fr(96);
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const shadow = '0 4px 28px #000c, 0 1px 3px #0008';
const ease = Easing.inOut(Easing.cubic);

// ---------- 글자: 어절이 박자에 맞춰 등장 ----------
type Sub = {t: string; b: number; kind?: 'h1' | 'h3'; size?: number; color?: string};
const Subs: React.FC<{b0: number; subs: Sub[]; gradient?: boolean; bottom?: number}> = ({b0, subs, gradient = true, bottom = 110}) => {
  const f = useCurrentFrame();
  const h1 = subs.filter(s => s.kind !== 'h3'), h3 = subs.filter(s => s.kind === 'h3');
  const op = (b: number) => interpolate(f - (fr(b) - fr(b0)), [0, 9], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  return (<AbsoluteFill style={{pointerEvents: 'none'}}>
    {gradient ? <AbsoluteFill style={{background: 'linear-gradient(#0000 38%, #000000b0 72%, #000000d8 100%)'}} /> : null}
    <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: bottom}}>
      <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0 30px', fontFamily: FONT_TITLE, fontWeight: 800, letterSpacing: -3, wordBreak: 'keep-all'}}>
        {h1.map((s, i) => <span key={i} style={{fontSize: s.size ?? 120, color: s.color ?? '#fff', textShadow: '0 3px 24px #000d, 0 0 6px #000a, 0 1px 2px #000', opacity: op(s.b), transform: `translateY(${(1 - op(s.b)) * 34}px)`, display: 'inline-block'}}>{s.t}</span>)}
      </div>
      {h3.map((s, i) => <div key={i} style={{marginTop: 16, fontFamily: FONT_SUB, fontWeight: 600, fontSize: 40, color: '#e5e5ea', textShadow: shadow, opacity: op(s.b), transform: `translateY(${(1 - op(s.b)) * 18}px)`}}>{s.t}</div>)}
    </AbsoluteFill>
  </AbsoluteFill>);
};

// ---------- 영상 + 카메라 ----------
const Clip: React.FC<{src: string; sec: number; z?: [number, number]; o?: [number, number]; dx?: number; dy?: number; loop?: number}> = ({src, sec, z = [1, 1.06], o = [960, 540], dx = 0, dy = 0, loop}) => {
  const f = useCurrentFrame(); const {durationInFrames: d} = useVideoConfig();
  const e = ease(Math.min(1, f / Math.max(1, d)));
  const s = z[0] + (z[1] - z[0]) * e;
  const v = loop
    ? <Loop durationInFrames={loop}><OffthreadVideo src={staticFile(src)} muted startFrom={Math.round(sec * 30)} style={{width: '100%', height: '100%', objectFit: 'cover'}} /></Loop>
    : <Media src={src} from={Math.round(sec * 30)} />;
  return <AbsoluteFill style={{background: A.black, overflow: 'hidden'}}><div style={{width: '100%', height: '100%', transformOrigin: `${o[0]}px ${o[1]}px`, transform: `translate(${dx * e}px, ${dy}px) scale(${s})`}}>{v}</div></AbsoluteFill>;
};
const Flash: React.FC<{n: number; peak?: number}> = ({n, peak = 0.95}) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{background: '#fff', opacity: interpolate(f, [0, n], [peak, 0], clamp), pointerEvents: 'none'}} />;
};
/** 돈이 오르는 숫자(고정 폭 숫자) */
const BerryCount: React.FC = () => {
  const f = useCurrentFrame();
  const v = Math.round(interpolate(f, [4, 26], [0, 42], {...clamp, easing: Easing.out(Easing.cubic)}));
  const o = interpolate(f, [0, 8], [0, 1], clamp);
  return (<AbsoluteFill style={{justifyContent: 'flex-start', alignItems: 'center', paddingTop: 30, opacity: o}}>
    <div style={{fontFamily: FONT_TITLE, fontWeight: 800, fontSize: 124, letterSpacing: -2, color: '#6ff08e', textShadow: '0 0 18px #000c, 0 4px 30px #000e, 0 2px 4px #000', fontVariantNumeric: 'tabular-nums'}}>+{v} 베리</div>
  </AbsoluteFill>);
};

// ---------- 장면 ----------
type Scene = {b0: number; b1: number; el: () => React.ReactNode; flash?: number};
const dim = (s: React.ReactNode) => s;
const scenes: Scene[] = [
  // S1 훅: 식 칸 확대
  {b0: 0, b1: 4, el: () => <Clip src="live/battle-pc.mp4" sec={4.15} z={[2.0, 2.15]} o={[1130, 430]} />},
  // S2 정답: 확대에서 빠지며 보상
  {b0: 4, b1: 6, el: () => <Clip src="live/battle-pc.mp4" sec={8.0} z={[2.0, 1.0]} o={[960, 470]} />},
  // S3 숲으로 달려 나감 + 약속 문장
  {b0: 6, b1: 11, flash: 2, el: () => (<AbsoluteFill><Clip src="live2/t10_RUNA.mp4" sec={0.2} z={[1.28, 1.36]} o={[960, 520]} />
    <Subs b0={6} subs={[{t: '문제를 풀면,', b: 6}, {t: '숲이', b: 8}, {t: '열립니다.', b: 9}]} /></AbsoluteFill>)},
  // S4a 대상: 크롬북 + 휴대폰
  {b0: 11, b1: 16, el: () => (<AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 40%, #26292e 0%, #0b0b0c 75%)'}}>
      <div style={{position: 'absolute', left: 640, top: 70, width: 1200, height: 700}}><Mac w={1200} h={700}><Clip src="live/battle-pc.mp4" sec={4.0} z={[1.0, 1.04]} /></Mac></div>
      <div style={{position: 'absolute', left: 170, top: 40, width: 360, height: 760}}><Phone w={360} h={760}><Clip src="live/battle-mobile.mp4" sec={3.0} z={[1.0, 1.04]} /></Phone></div>
      <Subs b0={11} gradient={false} bottom={90} subs={[{t: '초등', b: 11}, {t: '1~6학년', b: 11}, {t: '연산', b: 11}, {t: '크롬북·휴대폰에서 설치 없이, 무료', b: 13, kind: 'h3'}]} /></AbsoluteFill>)},
  // S4b 우리 반 아이들
  {b0: 16, b1: 21, el: () => (<AbsoluteFill><Clip src="live/plaza-pc.mp4" sec={2.0} z={[1.0, 1.12]} o={[800, 500]} />
    <Subs b0={16} subs={[{t: '수학을 미루던 아이도,', b: 16, size: 100}, {t: '먼저 문제를 찾아 나서는 게임', b: 18, size: 100}, {t: '선생님이 우리 반 아이들과 함께 만들었어요', b: 19, kind: 'h3'}]} /></AbsoluteFill>)},
  // S5 몬스터
  {b0: 21, b1: 24, el: () => (<AbsoluteFill><Clip src="live2/t10_HUNT.mp4" sec={0.0} z={[1.3, 1.4]} o={[960, 520]} />
    <Subs b0={21} subs={[{t: '몬스터를 만나면', b: 21}]} /></AbsoluteFill>)},
  // S6 문제로 싸움
  {b0: 24, b1: 28, el: () => (<AbsoluteFill><Clip src="live/battle-pc.mp4" sec={5.4} z={[1.0, 1.1]} o={[960, 300]} dy={-110} />
    <Subs b0={24} subs={[{t: '문제로 싸워요', b: 24}, {t: '덧셈·뺄셈·곱셈·나눗셈, 학년별 단계', b: 25, kind: 'h3'}]} /></AbsoluteFill>)},
  // S7 스킬
  {b0: 28, b1: 32, flash: 3, el: () => (<AbsoluteFill><Clip src="live2/t10_SKILL.mp4" sec={0.1} z={[1.35, 1.5]} o={[960, 500]} />
    <Subs b0={28} subs={[{t: '푼 만큼 레벨이 오르고,', b: 28, size: 104}, {t: '스킬이 열립니다', b: 30, size: 104}]} /></AbsoluteFill>)},
  // S8 보상
  {b0: 32, b1: 37, el: () => (<AbsoluteFill><Clip src="live/battle-pc.mp4" sec={8.0} z={[1.0, 1.08]} o={[960, 700]} dy={40} />
    <Sequence from={fr(0.4)}><BerryCount /></Sequence>
    <Subs b0={32} subs={[{t: '정답마다 베리와 경험치', b: 34}]} /></AbsoluteFill>)},
  // S9 눈 광장 달리기
  {b0: 37, b1: 42, el: () => (<AbsoluteFill><Clip src="live2/t10_RUNB.mp4" sec={0.4} z={[1.22, 1.3]} o={[960, 540]} />
    <Subs b0={37} subs={[{t: '달리고,', b: 37}]} /></AbsoluteFill>)},
  // S10 상점거리
  {b0: 42, b1: 46, el: () => (<AbsoluteFill><Clip src="live2/t10_RUNC.mp4" sec={0.3} z={[1.22, 1.3]} o={[960, 540]} />
    <Subs b0={42} subs={[{t: '둘러보고,', b: 42}]} /></AbsoluteFill>)},
  // S11 사냥터 3곳
  {b0: 46, b1: 50, el: () => (<AbsoluteFill>
      <Sequence durationInFrames={19}><Clip src="live2/t10_ZONE0.mp4" sec={0.9} z={[1.3, 1.38]} o={[960, 520]} /></Sequence>
      <Sequence from={19} durationInFrames={19}><Clip src="live2/t10_ZONE1.mp4" sec={0.9} z={[1.3, 1.38]} o={[960, 520]} /><Flash n={5} peak={0.4} /></Sequence>
      <Sequence from={38}><Clip src="live2/t10_ZONE2.mp4" sec={0.9} z={[1.3, 1.38]} o={[960, 520]} /><Flash n={5} peak={0.4} /></Sequence>
      <Subs b0={46} subs={[{t: '더 깊은 숲으로', b: 46}]} /></AbsoluteFill>)},
  // S12 계절 광장
  {b0: 50, b1: 53, el: () => (<AbsoluteFill><Clip src="live2/xmas-tree-close.mp4" sec={2.0} z={[1.0, 1.06]} dx={-30} />
    <Subs b0={50} subs={[{t: '계절마다 바뀌는 광장', b: 50}]} /></AbsoluteFill>)},
  // S13 친구
  {b0: 53, b1: 57, el: () => (<AbsoluteFill><Clip src="live/plaza-pc.mp4" sec={6.0} z={[1.0, 1.12]} o={[800, 500]} />
    <Subs b0={53} subs={[{t: '친구를 만나고,', b: 53}]} /></AbsoluteFill>)},
  // S14 교환
  {b0: 57, b1: 61, el: () => (<AbsoluteFill><Clip src="live2/trade-before-after.mp4" sec={14.2} z={[1.0, 1.14]} o={[960, 420]} />
    <Subs b0={57} subs={[{t: '물건을 바꾸고,', b: 57}, {t: '수수료 1%까지 계산하는 거래', b: 59, kind: 'h3'}]} /></AbsoluteFill>)},
  // S15 명예의 전당
  {b0: 61, b1: 69, el: () => (<AbsoluteFill><Clip src="live2/hall-of-fame.mp4" sec={6.8} z={[1.0, 1.1]} o={[960, 420]} />
    <Subs b0={61} subs={[{t: '명예의 전당에 오릅니다', b: 61}, {t: '레벨 1위 Lv. 1,908 · 상위 200명', b: 63, kind: 'h3'}]} /></AbsoluteFill>)},
  // S17 아이들 의견(짧게)
  {b0: 69, b1: 73, el: () => (<AbsoluteFill style={{background: A.black}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: 760, height: 1080, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#141416'}}>
        <div style={{fontFamily: FONT_HAND, fontSize: 84, color: '#fff', textAlign: 'center', lineHeight: 1.25, padding: '0 60px'}}>“눈 내리게<br />해 주세요”</div></div>
      <div style={{position: 'absolute', left: 760, top: 0, width: 1160, height: 1080, overflow: 'hidden'}}><Clip src="live2/pair-snow-after.mp4" sec={1.0} z={[1.0, 1.08]} /></div>
      <Subs b0={69} gradient={false} bottom={80} subs={[{t: '아이들 의견 152건으로, 지금도 자랍니다', b: 70, size: 64}, {t: '12월 2일 의견 → 12월 3일 눈', b: 71, kind: 'h3'}]} /></AbsoluteFill>)},
  // S18 영웅 컷: 광장 → 모험학교, 끝에서 시야가 넓어짐
  {b0: 73, b1: 83, el: () => (<AbsoluteFill><Clip src="live2/t10_RUND.mp4" sec={2.4} z={[1.15, 1.0]} o={[960, 520]} />
    <Subs b0={73} bottom={470} gradient={false} subs={[{t: '베리의 숲 모험학교', b: 78, size: 140}]} /></AbsoluteFill>)},
];

// ---------- 끝 카드 ----------
const EndCard: React.FC = () => {
  const f = useCurrentFrame(); const {durationInFrames: d} = useVideoConfig();
  const z = 1 + 0.04 * (f / d);
  const o = (b: number) => interpolate(f, [fr(b - 83), fr(b - 83) + 10], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const row = (b: number): React.CSSProperties => ({opacity: o(b), transform: `translateY(${(1 - o(b)) * 24}px)`});
  return (<AbsoluteFill style={{background: A.gray}}><div style={{width: 1920, height: 1080, transform: `scale(${z})`, position: 'relative'}}>
    <div style={{position: 'absolute', left: 200, top: 150, width: 160, height: 160, ...row(83)}}><Media src="shots/berry.png" /></div>
    <div style={{position: 'absolute', left: 200, top: 350, fontFamily: FONT_TITLE, fontWeight: 800, fontSize: 112, letterSpacing: -3, color: A.ink, ...row(84)}}>베리의 숲 모험학교</div>
    <div style={{position: 'absolute', left: 204, top: 500, fontFamily: FONT_TITLE, fontWeight: 700, fontSize: 52, letterSpacing: -1, color: '#2e7d32', ...row(86)}}>문제를 풀면, 숲이 열립니다.</div>
    <div style={{position: 'absolute', left: 204, top: 590, fontFamily: FONT_SUB, fontWeight: 500, fontSize: 36, color: '#6e6e73', ...row(87)}}>초등 1~6학년 연산 · 크롬북·휴대폰 · 설치 없이 무료</div>
    <div style={{position: 'absolute', left: 204, top: 700, fontFamily: FONT_SUB, fontWeight: 600, fontSize: 40, color: A.ink, ...row(88)}}>yangyeontae-blip.github.io/math</div>
    <div style={{position: 'absolute', left: 204, top: 790, width: 240, height: 240, background: '#fff', borderRadius: 20, padding: 18, boxSizing: 'border-box', boxShadow: '0 8px 30px #0001', ...row(88)}}><Media src="shots/qr.png" /></div>
    <div style={{position: 'absolute', left: 1060, top: 190, width: 700, height: 700, borderRadius: 28, overflow: 'hidden', boxShadow: '0 20px 60px #0003', ...row(85)}}><Clip src="live2/t10_RUNA.mp4" sec={0.3} z={[1.12, 1.2]} o={[350, 350]} loop={150} /></div>
  </div></AbsoluteFill>);
};

export const Trailer10: React.FC = () => {
  const vol = (f: number) => { const b = f / B; return b < 8 ? 0.35 : b < 28 ? 0.35 + 0.5 * (b - 8) / 20 : b < 69 ? 0.9 : b < 73 ? 0.6 : b < 88 ? 1.0 : Math.max(0, 1.0 * (96 - b) / 8); };
  return (<AbsoluteFill style={{background: A.black}}><AFonts />
    {scenes.map((c, i) => (<Sequence key={i} from={fr(c.b0)} durationInFrames={fr(c.b1) - fr(c.b0)}>{c.el()}{c.flash ? <Flash n={c.flash} /> : null}</Sequence>))}
    <Sequence from={fr(83)} durationInFrames={T10_FRAMES - fr(83)}><EndCard /></Sequence>
    <Audio src={staticFile('audio/bgm_trailer.wav')} volume={vol} />
    <Audio src={staticFile('audio/sfx_trailer8.wav')} volume={0.6} />
  </AbsoluteFill>);
};
