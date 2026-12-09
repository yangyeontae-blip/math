import React from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame, interpolate, Easing} from 'remotion';
import {A, AFonts, FONT_TITLE, FONT_SUB, FONT_HAND} from './apple';

// 트레일러 v12 — v11 재채점(3명) 남은 점 1~5만 고친 판. Trailer11은 그대로 둔다.
// 1 사냥: 마지막 정답 → 몬스터 그림·기운 0/2 확대+번쩍 → 고양이가 사라진 들판(t12_KILL)  2 58%→78% 처음부터 78  3 설치·무료 줄 60px 진하게
// 4 첫 장면: 몬스터 두 마리 옆을 걸어가는 숲(t12_HOOK)  5 편지+152건을 게임 화면 위 한 카드(3.3초)로
// 128bpm 박자 격자(1박 = 14.0625프레임). 총 91박 = 42.67초.
// 녹화: capture/record_t11.mjs + record_t12.mjs(KILL·HOOK) (시험용 캐릭터 '베리' Lv.42, 로컬 시험 빌드, 외부 요청 차단) → public/live3/
const APP_URL = 'https://yangyeontae-blip.github.io/math/'; // 끝 카드·QR 주소(과정 영상과 같은 주소). 바꿀 땐 이 한 줄 + qr_t11.png
const APP_URL_SHORT = APP_URL.replace(/^https:\/\//, '').replace(/\/$/, '');
const B = 30 * 60 / 128;
const fr = (b: number) => Math.round(b * B);
export const T12_FRAMES = fr(91);
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ease = Easing.inOut(Easing.cubic);
const SHADOW = '0 3px 24px #000d, 0 0 6px #000a, 0 1px 2px #000';

// ---------- 한 규격 자막(T9): 아래 가운데, 88px, 굵게, 흰 글씨 + 어두운 바닥 ----------
const Caption: React.FC<{t: string; sub?: string; delay?: number}> = ({t, sub, delay = 0}) => {
  const f = useCurrentFrame();
  const o = interpolate(f - delay, [0, 8], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  return (<AbsoluteFill style={{pointerEvents: 'none'}}>
    <AbsoluteFill style={{background: 'linear-gradient(#0000 55%, #0000008c 78%, #000000c8 100%)', opacity: o}} />
    <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: sub ? 70 : 96}}>
      <div style={{fontFamily: FONT_TITLE, fontWeight: 800, fontSize: 88, letterSpacing: -2.5, color: '#fff', textShadow: SHADOW, opacity: o, transform: `translateY(${(1 - o) * 24}px)`, wordBreak: 'keep-all'}}>{t}</div>
      {sub ? <div style={{marginTop: 10, fontFamily: FONT_SUB, fontWeight: 700, fontSize: 48, color: '#f2f2f7', textShadow: SHADOW, opacity: o}}>{sub}</div> : null}
    </AbsoluteFill>
  </AbsoluteFill>);
};

// ---------- 영상 조각: 원본 from초부터, 카메라 z[0]→z[1] 확대(o는 고정점) ----------
type Piece = {src: string; from: number; dur: number; z?: [number, number]; o?: [number, number]; flash?: boolean; rate?: number};
const Shot: React.FC<{p: Piece}> = ({p}) => {
  const f = useCurrentFrame();
  const z = p.z ?? [1, 1.04], o = p.o ?? [960, 540];
  const s = z[0] + (z[1] - z[0]) * ease(Math.min(1, f / Math.max(1, p.dur)));
  return (<AbsoluteFill style={{background: A.black, overflow: 'hidden'}}>
    <div style={{width: 1920, height: 1080, transformOrigin: `${o[0]}px ${o[1]}px`, transform: `scale(${s})`}}>
      <OffthreadVideo src={staticFile(p.src)} muted startFrom={Math.round(p.from * 30)} playbackRate={p.rate ?? 1} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
    </div>
    {p.flash ? <Flash n={4} peak={0.55} /> : null}
  </AbsoluteFill>);
};
/** 조각을 이어 붙인다(사이에 빈 프레임 없음, T11). */
const Pieces: React.FC<{list: Piece[]}> = ({list}) => {
  let at = 0;
  return <>{list.map((p, i) => { const from = at; at += p.dur; return <Sequence key={i} from={from} durationInFrames={p.dur}><Shot p={p} /></Sequence>; })}</>;
};
const Flash: React.FC<{n: number; peak?: number}> = ({n, peak = 0.9}) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{background: '#fff', opacity: interpolate(f, [0, n], [peak, 0], clamp), pointerEvents: 'none'}} />;
};
/** 정답 공격 순간: 하얀 번쩍 + 바깥 고리 */
const Strike: React.FC<{x: number; y: number}> = ({x, y}) => {
  const f = useCurrentFrame();
  const r = interpolate(f, [0, 12], [40, 260], {...clamp, easing: Easing.out(Easing.cubic)});
  const o = interpolate(f, [0, 12], [0.95, 0], clamp);
  return (<AbsoluteFill style={{pointerEvents: 'none'}}>
    <AbsoluteFill style={{background: '#fff', opacity: interpolate(f, [0, 5], [0.5, 0], clamp)}} />
    <div style={{position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%', border: '14px solid #ffe27a', opacity: o, boxShadow: '0 0 40px #ffd54a'}} />
  </AbsoluteFill>);
};
/** 크게 오르는 숫자(고정 폭) */
const BigCount: React.FC<{from: number; to: number; unit: string; color?: string; top?: number; prefix?: string}> = ({from, to, unit, color = '#6ff08e', top = 40, prefix = '+'}) => {
  const f = useCurrentFrame();
  const v = Math.round(interpolate(f, [2, 20], [from, to], {...clamp, easing: Easing.out(Easing.cubic)}));
  const o = interpolate(f, [0, 6], [0, 1], clamp), s = interpolate(f, [0, 8], [0.85, 1], {...clamp, easing: Easing.out(Easing.back(2))});
  return (<AbsoluteFill style={{justifyContent: 'flex-start', alignItems: 'center', paddingTop: top, opacity: o}}>
    <div style={{transform: `scale(${s})`, padding: '6px 44px 14px', borderRadius: 40, background: 'rgba(12,14,18,0.72)', fontFamily: FONT_TITLE, fontWeight: 800, fontSize: 120, letterSpacing: -2, color, textShadow: '0 2px 10px #000a', fontVariantNumeric: 'tabular-nums'}}>{prefix}{v.toLocaleString()}{unit}</div>
  </AbsoluteFill>);
};

// ---------- 장면 ----------
const L3 = (n: string) => `live3/t11_${n}.mp4`;
// 정답 공격 시각(장면 안 프레임) — 녹화 기록 t11_events.json 기준, 박에 맞게 조각 시작점을 잡았다.
const L12 = (n: string) => `live3/t12_${n}.mp4`;
// v12(고칠 점 1): 둘째 정답 직후 → 몬스터 그림·기운 막대(0/2) 확대 + 번쩍 → 창을 닫으면 고양이가 사라진 들판.
// 게임은 문제 창이 떠 있는 동안 들판을 멈추므로, '쓰러짐'은 창 속 몬스터 그림의 쓰러짐 움직임(실제 CSS)과 창을 닫은 뒤 빈자리(실제 world.defeat)로 보여 준다.
const HUNT1: Piece[] = [
  {src: L3('HUNT1'), from: 0.0, dur: 40, z: [1.55, 1.7], o: [1080, 430]},       // 고양이에게 걸어가 '싸우기'
  {src: L3('HUNT1'), from: 2.2, dur: 20, z: [1.52, 1.55], o: [960, 470]},        // 문제 창
  {src: L3('HUNT1'), from: 4.2, dur: 48, z: [1.55, 1.56], o: [960, 470]},        // 첫 정답 → 공격, 기운 2→1
  {src: L12('KILL'), from: 4.88, dur: 44, z: [1.56, 1.58], o: [960, 470]},       // 둘째 문제·정답(KILL 녹화 하나로 이어서: 문제 → 정답 → 쓰러짐 → 빈 들판)
  {src: L12('KILL'), from: 6.37, dur: 30, z: [2.45, 2.7], o: [700, 600], flash: true}, // 몬스터 그림 쓰러짐 + 기운 0/2 크게
  {src: L12('KILL'), from: 7.84, dur: 43, z: [1.5, 1.62], o: [960, 470]},        // 창을 닫으면 고양이가 없어진 들판
];
const H1_HITS = [40 + 20 + Math.round((5.084 - 4.2) * 30), 40 + 20 + 48 + Math.round((6.301 - 4.88) * 30)];
const H1_KO = 40 + 20 + 48 + 44, H1_FIELD = H1_KO + 30;
const HUNT2: Piece[] = [
  {src: L3('HUNT2'), from: 0.0, dur: 27, z: [1.5, 1.6], o: [980, 420]},         // 더 센 양에게
  {src: L3('HUNT2'), from: 10.54, dur: 85, z: [1.55, 1.75], o: [1050, 650]},    // 셋째 정답 → 레벨 업
];
const H2_HIT = 27 + Math.round((11.512 - 10.54) * 30);
const scenes: {b0: number; b1: number; el: () => React.ReactNode}[] = [
  // 1 첫 3초(T1, v12 고칠 점 4): 고양이·도토리 정령 옆을 걸어가는 수학숲 + 대상·좋은 점 큰 글씨. 0프레임부터 글씨가 보인다(패들렛 썸네일).
  {b0: 0, b1: 8, el: () => (<AbsoluteFill>
    <Shot p={{src: L12('HOOK'), from: 0.0, dur: fr(8), z: [1.12, 1.3], o: [960, 430], rate: 0.97}} />
    <AbsoluteFill style={{background: 'linear-gradient(#0000 35%, #000000a0 70%, #000000d8 100%)'}} />
    <Hook />
  </AbsoluteFill>)},
  // 2 숲 고르기: 네 가지 연산
  {b0: 8, b1: 13, el: () => (<AbsoluteFill>
    <Shot p={{src: L3('ENTER'), from: 3.1, dur: fr(13) - fr(8), z: [1.45, 1.55], o: [960, 600]}} />
    <Caption t="덧셈·뺄셈·곱셈·나눗셈" />
  </AbsoluteFill>)},
  // 3 사냥 한 판(T2): 만남 → 문제 → 정답 → 공격 → 쓰러짐 → 베리
  {b0: 13, b1: 29, el: () => (<AbsoluteFill>
    <Pieces list={HUNT1} />
    {H1_HITS.map((h, i) => <Sequence key={i} from={h} durationInFrames={Math.min(14, H1_KO - h)}><Strike x={545} y={462} /></Sequence>)}
    <Sequence from={H1_KO} durationInFrames={30}><KoBadge /></Sequence>
    <Sequence from={H1_FIELD + 4}><BigCount from={0} to={780} unit=" 베리" /></Sequence>
    <Sequence from={40} durationInFrames={H1_KO - 40}><Caption t="정답이 곧 공격!" /></Sequence>
    <Sequence from={H1_FIELD}><Caption t="몬스터를 물리쳤어요" /></Sequence>
  </AbsoluteFill>)},
  // 4 두 번째 판: 세 문제짜리 센 친구 → 레벨 업
  {b0: 29, b1: 37, el: () => (<AbsoluteFill>
    <Pieces list={HUNT2} />
    <Sequence from={H2_HIT} durationInFrames={14}><Strike x={480} y={380} /></Sequence>
    <Sequence from={H2_HIT + 8}><BigCount from={42} to={43} unit="" prefix="Lv. " color="#ffd76a" /></Sequence>
    <Caption t="더 센 친구, 레벨 업!" />
  </AbsoluteFill>)},
  // 5 스킬
  {b0: 37, b1: 42, el: () => (<AbsoluteFill>
    <Pieces list={[{src: 'live2/t10_SKILL.mp4', from: 0.05, dur: 33, z: [1.45, 1.55], o: [930, 470]}, {src: 'live2/t10_SKILL.mp4', from: 3.0, dur: fr(42) - fr(37) - 33, z: [1.45, 1.55], o: [1010, 530], flash: true}]} />
    <Caption t="레벨이 오르면, 스킬도" />
  </AbsoluteFill>)},
  // 6 상점거리 → 옷 가게 → 입혀 보기 → 베리로 사서 입기 → 새 옷으로 거리(T6, 필수 컷 1)
  {b0: 42, b1: 51, el: () => (<AbsoluteFill>
    <Pieces list={[
      {src: L3('SHOP'), from: 0.3, dur: 30, z: [1.4, 1.5], o: [960, 450]},
      {src: L3('SHOP'), from: 6.3, dur: 30, z: [1.7, 1.75], o: [1470, 1080]},
      {src: L3('SHOP'), from: 8.35, dur: 30, z: [1.7, 1.75], o: [1470, 1080]},
      {src: L3('SHOP'), from: 10.25, dur: 18, z: [1.7, 1.72], o: [1470, 1080]},
      {src: L3('SHOP'), from: 12.8, dur: fr(51) - fr(42) - 108, z: [1.55, 1.62], o: [975, 520]},
    ]} />
    <Sequence from={90} durationInFrames={36}><BigCount from={0} to={390} unit=" 베리" prefix="−" color="#ffb4a8" /></Sequence>
    <Caption t="푼 만큼, 내 캐릭터가 커요" />
  </AbsoluteFill>)},
  // 7 주식·예금(필수 컷 4)
  {b0: 51, b1: 58, el: () => (<AbsoluteFill>
    <Pieces list={[
      {src: 'live2/stock-trade.mp4', from: 30.3, dur: 50, z: [1.55, 1.62], o: [1180, 640]},
      {src: 'live2/savings-deposit.mp4', from: 28.7, dur: fr(58) - fr(51) - 50, z: [1.6, 1.68], o: [960, 240]},
    ]} />
    <Caption t="모은 베리로 주식·예금까지" />
  </AbsoluteFill>)},
  // 8 (v12 고칠 점 5) 편지 원문 + 152건을 게임 화면 위 한 카드로, 3.3초
  {b0: 58, b1: 65, el: () => <LetterVoices />},
  // 8b 눈 오는 날 58% → 78%(T5, v12 고칠 점 2: 처음부터 78%)
  {b0: 65, b1: 73, el: () => (<AbsoluteFill>
    <Shot p={{src: 'live2/pair-snow-after.mp4', from: 1.0, dur: fr(73) - fr(65), z: [1.16, 1.22], o: [960, 420]}} />
    <SnowBand />
  </AbsoluteFill>)},
  // 9 누구에게 좋은가(T7)
  {b0: 73, b1: 82, el: () => <Benefits />},
];

const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const s = 1 + 0.025 * Math.min(1, f / fr(8));
  return (<AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 110}}>
    <div style={{transform: `scale(${s})`, textAlign: 'center', fontFamily: FONT_TITLE, wordBreak: 'keep-all'}}>
      <div style={{fontWeight: 800, fontSize: 124, letterSpacing: -4, color: '#fff', textShadow: SHADOW, lineHeight: 1.1}}>초등 1~6학년 연산</div>
      <div style={{marginTop: 18, fontWeight: 800, fontSize: 96, letterSpacing: -3, color: '#9af5b0', textShadow: SHADOW, lineHeight: 1.1}}>풀면, 몬스터를 물리쳐요</div>
    </div>
  </AbsoluteFill>);
};
/** 기운 0/2 확대 위에 얹는 짧은 표시 */
const KoBadge: React.FC = () => {
  const f = useCurrentFrame();
  const s = interpolate(f, [0, 7], [0.6, 1], {...clamp, easing: Easing.out(Easing.back(1.4))}), o = interpolate(f, [0, 4, 24, 30], [0, 1, 1, 0], clamp);
  return (<AbsoluteFill style={{justifyContent: 'flex-start', alignItems: 'flex-end', padding: '96px 120px', pointerEvents: 'none'}}>
    <div style={{transform: `scale(${s}) rotate(-4deg)`, opacity: o, padding: '10px 40px 18px', borderRadius: 36, background: 'rgba(12,14,18,0.78)', fontFamily: FONT_TITLE, fontWeight: 800, fontSize: 104, letterSpacing: -2, color: '#ffe27a', textShadow: '0 2px 10px #000a'}}>기운 0 · 쓰러짐!</div>
  </AbsoluteFill>);
};
const LetterVoices: React.FC = () => {
  const f = useCurrentFrame();
  const o1 = interpolate(f, [0, 6], [0.6, 1], clamp), o2 = interpolate(f, [8, 16], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  return (<AbsoluteFill>
    <Shot p={{src: 'live2/pair-snow-after.mp4', from: 0.0, dur: fr(65) - fr(58), z: [1.3, 1.34], o: [960, 420]}} />
    <AbsoluteFill style={{background: 'rgba(14,16,20,0.84)', justifyContent: 'center', alignItems: 'center', textAlign: 'center', wordBreak: 'keep-all'}}>
      <div style={{opacity: o1, fontFamily: FONT_TITLE, fontWeight: 800, fontSize: 100, letterSpacing: -3, color: '#fff', lineHeight: 1.15}}>우리 반 친구들 의견 <span style={{color: '#9af5b0'}}>152건</span>으로 만든 게임</div>
      <div style={{opacity: o2, transform: `translateY(${(1 - o2) * 18}px)`, marginTop: 56, fontFamily: FONT_HAND, fontSize: 104, color: '#fff', lineHeight: 1.2}}>“눈내리게해주세요요요요!!!!!”</div>
      <div style={{opacity: o2, marginTop: 22, fontFamily: FONT_SUB, fontWeight: 700, fontSize: 48, color: '#e5e5ea'}}>12월 2일 광장 우체통 편지 · 원문 그대로</div>
    </AbsoluteFill>
  </AbsoluteFill>);
};
const SnowBand: React.FC = () => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, 8], [0, 1], clamp);
  const p = interpolate(f, [4, 14], [0.7, 1], {...clamp, easing: Easing.out(Easing.back(2))}); // 78%는 처음부터 78, 살짝 커지기만
  return (<AbsoluteFill style={{justifyContent: 'flex-end'}}>
    <div style={{height: 330, background: 'rgba(10,12,16,0.86)', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', opacity: o}}>
      <div style={{fontFamily: FONT_TITLE, fontWeight: 800, fontSize: 116, letterSpacing: -3, color: '#fff', fontVariantNumeric: 'tabular-nums'}}>
        눈 오는 날 <span style={{color: '#9ad7ff'}}>58%</span> → <span style={{color: '#9ad7ff', display: 'inline-block', transform: `scale(${p})`}}>78%</span>
      </div>
      <div style={{marginTop: 12, fontFamily: FONT_SUB, fontWeight: 700, fontSize: 48, color: '#e5e5ea'}}>편지 다음 날, 겨울 광장에 눈이 더 자주 내려요</div>
    </div>
  </AbsoluteFill>);
};
const Benefits: React.FC = () => {
  const f = useCurrentFrame();
  const o = (b: number) => interpolate(f - (fr(b) - fr(73)), [0, 9], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const rows: [string, string, number][] = [['학생', '풀수록 커지는 나의 모험', 73], ['선생님', '학년에 맞춘 사칙연산 연습', 74.5], ['학부모', '광고·결제 없이 안심', 76]];
  return (<AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
    <Shot p={{src: L3('SHOP'), from: 12.6, dur: fr(82) - fr(73), z: [1.25, 1.35], o: [975, 520]}} />
    <AbsoluteFill style={{background: 'rgba(14,16,20,0.80)'}} />
    <div style={{width: 1440, position: 'relative'}}>
      {rows.map(([who, what, b], i) => (<div key={i} style={{display: 'flex', alignItems: 'baseline', padding: '30px 0', borderBottom: i < 2 ? '2px solid #ffffff33' : 'none', opacity: o(b), transform: `translateY(${(1 - o(b)) * 20}px)`}}>
        <div style={{width: 300, fontFamily: FONT_TITLE, fontWeight: 700, fontSize: 60, color: '#9af5b0'}}>{who}</div>
        <div style={{fontFamily: FONT_TITLE, fontWeight: 800, fontSize: 80, letterSpacing: -2.5, color: '#fff'}}>{what}</div>
      </div>))}
      <div style={{marginTop: 40, fontFamily: FONT_TITLE, fontWeight: 800, fontSize: 60, letterSpacing: -1.5, color: '#fff', textShadow: '0 2px 12px #000c', opacity: o(77.5)}}>설치 없이 휴대폰·태블릿·크롬북에서 바로 · <span style={{color: '#9af5b0'}}>무료</span></div>
    </div>
  </AbsoluteFill>);
};

// ---------- 끝 카드(T4): 4.2초, 주소 64px 진한 색, QR 크게 ----------
const EndCard: React.FC = () => {
  const f = useCurrentFrame();
  const o = (d: number) => interpolate(f - d, [0, 10], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const row = (d: number): React.CSSProperties => ({opacity: o(d), transform: `translateY(${(1 - o(d)) * 20}px)`});
  const z = 1 + 0.06 * ease(Math.min(1, f / 127));
  return (<AbsoluteFill style={{background: A.gray}}><AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: '960px 540px'}}>
    <div style={{position: 'absolute', left: 170, top: 190, width: 150, height: 150, ...row(0)}}><Img src={staticFile('shots/berry.png')} style={{width: '100%', height: '100%', objectFit: 'contain'}} /></div>
    <div style={{position: 'absolute', left: 170, top: 370, fontFamily: FONT_TITLE, fontWeight: 800, fontSize: 110, letterSpacing: -3, color: A.ink, ...row(2)}}>베리의 숲 모험학교</div>
    <div style={{position: 'absolute', left: 174, top: 520, fontFamily: FONT_TITLE, fontWeight: 700, fontSize: 56, letterSpacing: -1, color: '#2e7d32', ...row(5)}}>풀면, 몬스터를 물리쳐요</div>
    <div style={{position: 'absolute', left: 174, top: 690, fontFamily: FONT_SUB, fontWeight: 600, fontSize: 40, color: '#6e6e73', ...row(8)}}>지금 바로 해 보기</div>
    <div style={{position: 'absolute', left: 170, top: 750, fontFamily: FONT_TITLE, fontWeight: 800, fontSize: 64, letterSpacing: -1, color: A.ink, ...row(8)}}>{APP_URL_SHORT}</div>
    <div style={{position: 'absolute', left: 1290, top: 250, width: 480, height: 480, background: '#fff', borderRadius: 32, padding: 28, boxSizing: 'border-box', boxShadow: '0 14px 50px #0002', ...row(4)}}><Img src={staticFile('live3/qr_t11.png')} style={{width: '100%', height: '100%'}} /></div>
    <div style={{position: 'absolute', left: 1290, top: 760, width: 480, textAlign: 'center', fontFamily: FONT_SUB, fontWeight: 700, fontSize: 40, color: '#3a3a3c', ...row(6)}}>휴대폰 카메라로 비추기</div>
  </AbsoluteFill></AbsoluteFill>);
};

export const Trailer12: React.FC = () => {
  // 소리(T10): 첫 프레임부터 음악(0.8), 마지막 8초 한 단계 올림, 끝 0.6초 정리. 정답 공격마다 sfx_hit, 끝 카드에 마무리 효과음.
  const last8 = T12_FRAMES - 240;
  const vol = (f: number) => f < last8 ? 0.8 : f < T12_FRAMES - 18 ? 1.0 : Math.max(0, (T12_FRAMES - f) / 18);
  const s3 = fr(13), s4 = fr(29);
  const hits = [s3 + H1_HITS[0], s3 + H1_HITS[1], s3 + H1_KO, s4 + H2_HIT];
  return (<AbsoluteFill style={{background: A.black}}><AFonts />
    {scenes.map((c, i) => (<Sequence key={i} from={fr(c.b0)} durationInFrames={fr(c.b1) - fr(c.b0)}>{c.el()}</Sequence>))}
    <Sequence from={fr(82)} durationInFrames={T12_FRAMES - fr(82)}><EndCard /></Sequence>
    <Audio src={staticFile('audio/bgm_trailer.wav')} volume={vol} />
    {hits.map((h, i) => <Sequence key={i} from={h - 1} durationInFrames={60}><Audio src={staticFile('audio/sfx_hit.wav')} volume={0.9} /></Sequence>)}
    <Sequence from={fr(82)} durationInFrames={30}><Audio src={staticFile('audio/sfx_boom.wav')} volume={0.55} /></Sequence>
  </AbsoluteFill>);
};
