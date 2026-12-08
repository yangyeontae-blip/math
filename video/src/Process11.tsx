import React from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, staticFile, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {T, Page, Breath, Rise, Eyebrow, Headline, Sub, Device, Phone, Tag} from './v11/kit';

/* 과정 영상 v11 「같은 길, 조용하게」 — 설계서 과정영상_v11_설계.md 그대로.
   바탕 #f5f5f7 하나, 포인트 #248a3d 하나, Pretendard 하나, 음악 한 곡, 효과음·해설 0. 전환은 모두 맞붙임 컷. */
export const APP_URL = 'yeontae.com/berryforest'; // 주소는 이 한 곳. 렌더 직전 결과_주소통합.md·접속 200 확인
const COMMIT_DAYS = ['11/19', '11/20', '11/21', '11/22', '11/23', '11/24', '11/25', '11/26', '11/27', '11/28', '11/29', '11/30', '12/1', '12/2', '12/3', '12/4', '12/5', '12/6', '12/7', '12/8'];
const COMMITTED = new Set(['11/19', '11/20', '11/21', '11/22', '11/23', '11/24', '11/26', '11/27', '12/1', '12/2', '12/3', '12/4', '12/7', '12/8']);
const DAYS = COMMITTED.size; // 14

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const sec = (s: number) => Math.round(s * 30);

/* ---------- 배치 ---------- */
type Dev = {src: string; sec?: number; rate?: number; zoom?: {s: number; x: number; y: number}; dim?: boolean; drift?: number; aspect?: number};
const dev = (d: Dev, w: number, bz?: number) => <Device src={d.src} sec={d.sec} rate={d.rate} zoom={d.zoom} dim={d.dim} drift={d.drift} aspect={d.aspect} w={w} bz={bz} />;

/** C: 가운데 큰 기기, 위에 머리글·제목(·설명) */
const C: React.FC<{eye?: string; head: string; sub?: React.ReactNode; subAt?: number; d: Dev; tag?: string; now?: boolean; w?: number; big?: boolean; hs?: number}> = ({eye, head, sub, subAt = 1.0, d, tag, now, w = 1200, big, hs}) => (
  <Page><Breath>
    <div style={{position: 'absolute', left: 0, right: 0, top: big ? 36 : 58, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14}}>
      {eye && <Rise><Eyebrow t={eye} /></Rise>}
      <Rise delay={0.2}><Headline t={head} size={hs} /></Rise>
      {sub && <Rise delay={subAt}><Sub t={sub} /></Rise>}
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, top: big ? 208 : 282, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      {dev(d, big ? 1320 : w)}
      {tag && <Tag t={tag} now={now} />}
    </div>
  </Breath></Page>);

/** R / L: 한쪽 글, 반대쪽 기기. L은 R의 좌우를 뒤집은 것 */
const RL: React.FC<{side: 'R' | 'L'; eye?: string; head: string; size?: number; lines?: React.ReactNode[]; src?: string; sub?: React.ReactNode; subAt?: number; d: Dev; tag?: string; now?: boolean}> = ({side, eye, head, size = 54, lines, src, sub, subAt = 1.2, d, tag, now}) => {
  const textSide = side === 'R' ? {left: 120} : {right: 120};
  const devSide = side === 'R' ? {right: 110} : {left: 110};
  return (
    <Page><Breath>
      <div style={{position: 'absolute', ...textSide, top: 0, bottom: 0, width: 700, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 28}}>
        {eye && <Rise><Eyebrow t={eye} /></Rise>}
        <Rise delay={0.4}><Headline align="left" size={size} t={head} /></Rise>
        {lines?.map((l, i) => <Rise key={i} delay={1.6 + i * 1.2}><Headline align="left" size={size} t={l} /></Rise>)}
        {src && <Rise delay={subAt}><Sub align="left" size={24} color={T.mute} t={src} /></Rise>}
        {sub && <Rise delay={subAt}><Sub align="left" size={28} t={sub} /></Rise>}
      </div>
      <div style={{position: 'absolute', ...devSide, top: 0, bottom: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center'}}>
        {dev(d, 880)}
        {tag && <Tag t={tag} now={now} />}
      </div>
    </Breath></Page>);
};

/** S: 두 대 나란히 (전 왼쪽, 지금 오른쪽) */
const S: React.FC<{eye?: string; head: string; l: Dev; r: Dev; tagL: string; tagR: string; below?: React.ReactNode; belowAt?: number; below2?: React.ReactNode; below2At?: number; top?: number; wide?: boolean}> = ({eye, head, l, r, tagL, tagR, below, belowAt = 1.5, below2, below2At = 2.4, top = 244, wide}) => (
  <Page><Breath>
    <div style={{position: 'absolute', left: 0, right: 0, top: 58, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14}}>
      {eye && <Rise><Eyebrow t={eye} /></Rise>}
      <Rise delay={0.2}><Headline t={head} /></Rise>
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, top, display: 'flex', justifyContent: 'center', gap: wide ? 40 : 56}}>
      <div>{dev({...l, dim: false}, wide ? 860 : 816, wide ? 22 : undefined)}<Tag t={tagL} /></div>
      <div>{dev(r, wide ? 860 : 816, wide ? 22 : undefined)}<Tag t={tagR} now /></div>
    </div>
    {(below || below2) && <div style={{position: 'absolute', left: 0, right: 0, top: 836, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18}}>
      {below && <Rise delay={belowAt}>{below}</Rise>}
      {below2 && <Rise delay={below2At}><Sub size={28} t={below2} /></Rise>}
    </div>}
  </Breath></Page>);

/** F: 게임 화면 가득, 글자 없음 */
const F: React.FC<{d: Dev; from?: number; to?: number; origin?: string}> = ({d, from = 1.0, to = 1.04, origin = '50% 50%'}) => {
  const f = useCurrentFrame(); const {durationInFrames: n} = useVideoConfig();
  const k = interpolate(f, [0, n], [from, to], clamp);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <OffthreadVideo src={staticFile(d.src)} muted startFrom={sec(d.sec ?? 0)} playbackRate={d.rate ?? 1} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${k})`, transformOrigin: origin}} />
    </AbsoluteFill>);
};

/* ---------- 달력(S27) ---------- */
const Calendar: React.FC = () => {
  const f = useCurrentFrame(); const t = f / 30;
  const lit = (i: number) => (COMMITTED.has(COMMIT_DAYS[i]) ? t >= 0.4 + i * 0.18 : false);
  const shown = Math.min(DAYS, COMMIT_DAYS.slice(0, Math.max(0, Math.floor((t - 0.4) / 0.18) + 1)).filter((d) => COMMITTED.has(d)).length);
  return (
    <Page><Breath>
      <div style={{position: 'absolute', left: 0, right: 0, top: 110, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22}}>
        <Rise><Eyebrow t="고친 날" /></Rise>
        <div style={{fontFamily: T.font, fontWeight: 700, fontSize: 240, letterSpacing: -7, color: T.ink, lineHeight: 1}}>{shown}일</div>
        <Rise delay={0.6}><Sub t="고친 내용을 저장한 날 · 11월 19일 ~ 12월 8일 · 커밋 130개" /></Rise>
      </div>
      <div style={{position: 'absolute', left: 100, right: 100, top: 700, display: 'flex', justifyContent: 'space-between'}}>
        {COMMIT_DAYS.map((d, i) => (
          <div key={d} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22, width: 80}}>
            <div style={{fontFamily: T.font, fontWeight: lit(i) ? 600 : 500, fontSize: 26, color: lit(i) ? T.ink : T.mute}}>{d}</div>
            <div style={{width: 16, height: 16, borderRadius: 8, background: lit(i) ? T.accent : T.line}} />
          </div>))}
      </div>
    </Breath></Page>);
};

/* ---------- 끝 카드(S31) ---------- */
const EndCard: React.FC = () => {
  return (
    <Page><Breath to={1.02}>
      <div style={{position: 'absolute', left: 200, top: 170, width: 70, height: 70}}><Img src={staticFile('shots/berry.png')} style={{width: '100%', height: '100%', objectFit: 'contain'}} /></div>
      <div style={{position: 'absolute', left: 200, top: 262}}><Headline align="left" size={92} t="베리의 숲 모험학교" /></div>
      <div style={{position: 'absolute', left: 204, top: 390}}><Sub align="left" size={44} color={T.accent} t={APP_URL} /></div>
      <div style={{position: 'absolute', left: 204, top: 520, display: 'flex', gap: 90}}>
        {[[`4`, '고치기 전과 후', '이전 커밋을 직접 빌드해 녹화'], ['4', 'AI에게 한 말 원문', 'docs/AI_PROMPTS.md'], [`${DAYS}`, '고친 날', '11월 19일 ~ 12월 8일']].map(([n2, a, b], i) => (
          <Rise key={i} delay={0.6 + i * 0.5}><div style={{borderTop: `1px solid ${T.line}`, paddingTop: 22, width: 300}}>
            <div style={{fontFamily: T.font, fontWeight: 700, fontSize: 84, letterSpacing: -3, color: T.ink, lineHeight: 1}}>{n2}</div>
            <div style={{marginTop: 14, fontFamily: T.font, fontWeight: 600, fontSize: 28, color: T.ink}}>{a}</div>
            <div style={{marginTop: 6, fontFamily: T.font, fontWeight: 500, fontSize: 22, color: T.mute}}>{b}</div></div></Rise>))}
      </div>
      <div style={{position: 'absolute', left: 204, top: 900, fontFamily: T.font, fontWeight: 500, fontSize: 21, color: T.mute, lineHeight: 1.7}}>
        예전 주소 yangyeontae-blip.github.io/math 도 열립니다 · 영상 코드는 저장소 video 폴더<br />
        시연 화면은 시연용 가짜 저장으로 녹화했습니다 · 배경 음악: GarageBand Apple Loops로 만듦 · 전주교대 G262701 양연태</div>
      <div style={{position: 'absolute', right: 200, top: 250, width: 300, height: 300, background: '#fff', borderRadius: 20, padding: 22, boxSizing: 'border-box'}}><Img src={staticFile('qr-berryforest.png')} style={{width: '100%', height: '100%'}} /></div>
      <div style={{position: 'absolute', right: 200, top: 572, width: 300, textAlign: 'center', fontFamily: T.font, fontWeight: 500, fontSize: 22, color: T.mute}}>휴대폰으로 바로 열기</div>
    </Breath></Page>);
};

/* ---------- 휴대폰 컷(S24) ---------- */
const PhoneCut: React.FC = () => (
  <Page><Breath>
    <div style={{position: 'absolute', left: 260, top: 0, bottom: 0, display: 'flex', alignItems: 'center'}}><Phone src="live/mobile-start.mp4" sec={0.6} h={900} /></div>
    <div style={{position: 'absolute', right: 140, top: 0, bottom: 0, width: 760, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 26}}>
      <Rise><Eyebrow t="휴대폰 · 폭 390" /></Rise>
      <Rise delay={0.3}><Headline align="left" size={56} t="휴대폰에서도, 출발 버튼이 첫 화면 안에." /></Rise>
      <Rise delay={1.2}><Sub align="left" t="바꾼 이유 · 학생 상당수가 태블릿·휴대폰으로 접속" /></Rise>
    </div>
  </Breath></Page>);

/* ---------- 31컷 ---------- */
const Q = (s: string) => `“${s}”`;
const R1 = 'live2/v10-R1-shop.mp4', R1B = 'live2/v10-R1-f2bcb2e.mp4', R0 = 'live2/v10-R0-bc26f3b.mp4';
const RF = 'live2/v10-R2-forest-enter.mp4', RB = 'live2/v10-R3-forest-battle.mp4', RB0 = 'live2/v10-R3-2aff548.mp4';
const SK0 = 'live2/v10-R4-skill-7ab0e51.mp4', SK1 = 'live2/v10-R4-skill-now.mp4';
const ZOOM = {s: 1.8, x: 0.5, y: 0.45};

type Scene = {key: string; len: number; el: React.ReactNode};
const SCENES: Scene[] = [
  {key: 'S01', len: 2.667, el: <Page><Breath to={1.02}>
    <div style={{position: 'absolute', left: 0, right: 0, top: 58, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14}}>
      <Rise><Eyebrow t="2026년 10월 13일 · ecc9c9b" /></Rise><Rise delay={0.2}><Headline t="저장소에 남은 첫 화면." /></Rise></div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 282, display: 'flex', justifyContent: 'center'}}>{dev({src: 'stages/init_start.png', drift: 0.04}, 1200)}</div>
  </Breath></Page>},
  {key: 'S02', len: 2.667, el: <F d={{src: 'live2/t10_SKILL.mp4', sec: 0}} />},
  {key: 'S03', len: 5.333, el: <S head="같은 길을, 두 버전으로 다시 걸었습니다." l={{src: R1B, sec: 10}} r={{src: R1, sec: 11}} tagL="11월 19일 · f2bcb2e" tagR="12월 8일" below={<Sub t="고치기 전 커밋을 직접 빌드해, 지금과 같은 순서로 녹화했습니다." />} belowAt={1.0} />},
  {key: 'S04', len: 4.0, el: <C eye="비교 1 · 이동" head="전에는 지도를 누르면 바로 도착했습니다." d={{src: R0, sec: 8}} tag="전 · 11월 18일 · bc26f3b" />},
  {key: 'S05', len: 6.667, el: <RL side="R" eye="AI에게 한 말 · 11월 18일" head={Q('지도 버튼으로 그냥 딸깍하고 이동하는게 아니라 직접 걸어가야하는 시스템으로 바꿔.')} src="docs/AI_PROMPTS.md · 원문 그대로" d={{src: R1, sec: 6}} tag="지금 · 화살표를 따라 걸어갑니다" now />},
  {key: 'S06', len: 5.333, el: <S wide top={236} eye="비교 1 · 이동" head="이제는 길만 알려 주고, 직접 걸어갑니다." l={{src: R0, sec: 7.5}} r={{src: R1, sec: 3.5}} tagL="전 · 11월 18일 · bc26f3b" tagR="지금 · 7f3b908 11월 18일 이후" />},
  {key: 'S07', len: 5.333, el: <RL side="L" eye="바꾼 이유" head="숲을 스스로 찾아가는 탐험 느낌을 살리려고." size={56} src="CHECKLIST 27행" d={{src: RF, sec: 4.5}} />},
  {key: 'S08', len: 4.0, el: <C big eye="비교 2 · 상점" head="과제를 시작한 날 아침의 옷가게." d={{src: R1B, sec: 16.5}} tag="전 · 11월 19일 · f2bcb2e" />},
  {key: 'S09', len: 6.667, el: <RL side="R" eye="AI에게 한 말 · 11월 18일" head={Q('아이템들 전체적인 디자인(특히 옷, 무기)을 더 게임같이 메이플같이 수정해줘.')} src="docs/AI_PROMPTS.md · 원문 그대로" d={{src: R1B, sec: 14}} tag="전 · 11월 19일" />},
  {key: 'S10', len: 5.333, el: <S wide top={236} eye="비교 2 · 상점" head="옷과 무기를 게임 속 물건처럼 다시 그렸습니다." l={{src: R1B, sec: 16}} r={{src: R1, sec: 17}} tagL="전 · 11월 19일 · f2bcb2e" tagR="지금 · a83fa3f 11월 19일 · 05c7369 11월 22일" below={<Sub t="바꾼 이유 · 옷과 무기가 게임 속 물건처럼 보이게(AI에게 한 말 그대로)" />} belowAt={1.0} />},
  {key: 'S11', len: 5.333, el: <C eye="상점 거리 · 지금" head="직접 걸어 들어가, 입어 보고, 삽니다." sub={<span>50,020베리 → <span style={{color: T.accent, fontWeight: 700}}>49,630베리</span></span>} subAt={3.0} d={{src: R1, sec: 22.5}} />},
  {key: 'S12', len: 5.333, el: <RL side="R" eye="아이 의견 · 11월 11일" head={Q('100마리 넘으면 25포센트 줄어드는게 조금 불편해요..')} d={{src: SK1, sec: 2.4, rate: 0.6}} />},
  {key: 'S13', len: 5.333, el: <RL side="L" eye="11월 16일, 감액을 풀었더니" head="아이들은 사냥만 하고, 수학은 풀지 않았습니다." size={56} src="CHECKLIST 37행" d={{src: 'live2/t10_HUNT.mp4', sec: 0, rate: 0.575}} />},
  {key: 'S14', len: 5.333, el: <C eye="수학숲 · 지금" head="수학숲 입구에서, 오늘 갈 숲을 고릅니다." d={{src: RF, sec: 10}} />},
  {key: 'S15', len: 5.333, el: <F d={{src: RF, sec: 18.5}} />},
  {key: 'S16', len: 5.333, el: <C eye="수학숲 · 지금" head="몬스터에게 다가가, 문제를 풉니다." d={{src: RB, sec: 0}} />},
  {key: 'S17', len: 5.333, el: <F d={{src: RB, sec: 8}} from={1.15} to={1.2} origin="50% 50%" />},
  {key: 'S18', len: 5.333, el: <C eye="선생님이 AI에게 한 말 · 11월 21일 무렵" head={Q('100마리 넘게 잡는 건 과하다. 수학을 풀도록 유도하라')} hs={52} sub="기록 원문을 찾지 못해 기억으로 옮겼습니다" subAt={1.0} d={{src: RB0, sec: 4}} tag="전 · 11월 20일 · 2aff548" w={1160} />},
  {key: 'S19', len: 5.333, el: <S wide top={236} eye="비교 3 · 수학 보상" head="수학 정답 보상을 레벨에 맞게 키웠습니다." l={{src: RB0, sec: 24}} r={{src: RB, sec: 24}} tagL="전 · 11월 20일 · 2aff548" tagR="지금 · 3333c9e 11월 21일 · bfe3946 12월 1일"
    below={<div style={{fontFamily: T.font, fontWeight: 700, fontSize: 60, letterSpacing: -1.5, color: T.mute}}>+70베리 <span style={{fontWeight: 500}}>→</span> <span style={{color: T.accent}}>+4,940베리</span></div>}
    below2="몬스터 문제 2개를 풀었을 때 · 바꾼 이유: 이 게임의 본질은 수학이니까" />},
  {key: 'S20', len: 5.333, el: <RL side="R" eye="AI에게 한 말 · 11월 18일" head={Q('스킬 이펙트도 전체적으로 디자인으로 엄청 멋있게')} lines={[Q('공격 모션도 전부다 구리니까 다 수정하고')]} src="docs/AI_PROMPTS.md · 원문 그대로" subAt={3.0} d={{src: SK0, sec: 0, zoom: ZOOM}} tag="전 · 11월 18일 · 7ab0e51" />},
  {key: 'S21', len: 5.333, el: <S wide top={236} eye="비교 4 · 스킬" head="정답으로 쓰는 스킬에, 마법진과 빛기둥을." l={{src: SK0, sec: 0.5, zoom: ZOOM}} r={{src: SK1, sec: 0, zoom: ZOOM}} tagL="전 · 11월 18일 · 7ab0e51" tagR="지금 · 8043075 11월 18일 이후" below={<Sub t="바꾼 이유 · 정답의 보상이 눈에 보여야 한 문제 더 풀고 싶어지니까" />} belowAt={1.0} />},
  {key: 'S22', len: 5.333, el: <RL side="R" eye="금융의 숲 · 12월 2일~4일" head="숲속 주식을 사고 팔고," size={56} sub="AI에게 한 말 · 12월 4일 “애들이 뭔 재미가 있다고 저기에 가겠냐”" subAt={1.4} d={{src: 'live2/stock-trade.mp4', sec: 24}} />},
  {key: 'S23', len: 5.333, el: <C big eye="금융의 숲 · 예금·적금" head="예금과 적금으로 베리를 키웁니다." d={{src: 'live2/savings-deposit.mp4', sec: 22}} tag="바꾼 이유 · 학교에서 금융이해력(원칙·인내·책임)을 길러야 하니까 — 이동성(2026)" />},
  {key: 'S30', len: 5.333, el: <F d={{src: 'live2/t10_RUND.mp4', sec: 0}} />},
  {key: 'S24', len: 4.0, el: <PhoneCut />},
  {key: 'S25', len: 3.333, el: <RL side="R" eye="빈 화면" head="기록이 없을 때도, 다음에 할 일을." size={52} sub="‘아직 모험 기록이 없어요’" subAt={1.0} d={{src: 'shots/empty_rank.png', aspect: 16 / 10, drift: 0.04}} />},
  {key: 'S26', len: 3.333, el: <C eye="오류 상태 · 서버가 쉴 때" head="멈추지 않고, 다음 행동을 고르게." sub="바꾼 이유 · CHECKLIST 29행" subAt={0.8} d={{src: 'shots10/hall_down.png', aspect: 16 / 10, drift: 0.04}} w={1000} />},
  {key: 'S28', len: 5.333, el: <S wide head="같은 자리, 3주의 차이." l={{src: 'live2/v10-rewind-1119.mp4', sec: 0, rate: 0.9}} r={{src: 'live2/v10-rewind-1208.mp4', sec: 0, rate: 0.9}} tagL="11월 19일 · f2bcb2e 빌드" tagR="12월 8일" top={250} />},
  {key: 'S27', len: 5.333, el: <Calendar />},
  {key: 'S29', len: 5.333, el: <RL side="L" head="AI는 처음을 빨리 만들어 줍니다." size={56} lines={[<span>고치는 건, 아이들 말을 들은<br />제 몫이었습니다.</span>]} d={{src: 'live2/t10_RUNA.mp4', sec: 0}} />},
  {key: 'S31', len: 6.667, el: <EndCard />},
];

const LENS = SCENES.map((s) => sec(s.len));
// 4,680프레임이 되도록 마지막 컷에서 반올림 오차 흡수
const TOTAL = 4680;
LENS[LENS.length - 1] += TOTAL - LENS.reduce((a, b) => a + b, 0);
export const P11_FRAMES = TOTAL;

export const Process11: React.FC = () => {
  let at = 0;
  return (
    <AbsoluteFill style={{background: T.bg}}>
      {SCENES.map((s, i) => { const from = at; at += LENS[i]; return <Sequence key={s.key} from={from} durationInFrames={LENS[i]}>{s.el}</Sequence>; })}
      <Audio src={staticFile('audio/bgm_v11.wav')} volume={1} />
    </AbsoluteFill>);
};
