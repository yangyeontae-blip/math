import React from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, staticFile, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {T, Page, Breath, Rise, Eyebrow, Headline, Sub, Device, Phone, Tag, Fonts} from './v11/kit';

/* 과정 영상 v13 「작은 것부터」 — v12 위에 선생님 지적 4가지만 고친 판(광장 걷기 컷 교체 · 명예의 전당 서버 랭킹 · 맺음 문장 담백하게 · '아이들 말을 어떻게 들었나' 장면 추가). 결과_과정영상v13.md 참고.
   줄기: 비교마다 '아이들 말(기록에 있는 것만) → AI에게 한 말(docs/AI_PROMPTS.md 원문) → 전/후 나란히',
   비교 4개를 작은 변화 → 큰 변화 순으로: 1 보는 것(스킬) · 2 사는 것(상점) · 3 걷는 것(이동) · 4 푸는 것(수학 보상).
   음악은 v12의 직접 작곡한 한 곡을 마디 단위로 이어 붙인 판(scripts/v13/make_bgm_v13.py, 90 BPM). 모든 컷은 박(0.667초) 위, 장(章)은 마디 첫 박에 맞춤.
   바탕 #f5f5f7 하나, 포인트 #248a3d 하나, Pretendard 하나, 효과음·해설 0, 전환은 모두 맞붙임 컷. */
export const APP_URL = 'yeontae.com/berryforest'; // 주소는 이 한 곳. 렌더 직전 결과_주소통합.md·접속 200 확인
const COMMIT_DAYS = ['11/19', '11/20', '11/21', '11/22', '11/23', '11/24', '11/25', '11/26', '11/27', '11/28', '11/29', '11/30', '12/1', '12/2', '12/3', '12/4', '12/5', '12/6', '12/7', '12/8'];
const COMMITTED = new Set(['11/19', '11/20', '11/21', '11/22', '11/23', '11/24', '11/26', '11/27', '12/1', '12/2', '12/3', '12/4', '12/7', '12/8']);
const DAYS = COMMITTED.size; // 14
const AI_SAID = 4; // 영상에 원문 그대로 쓴 AI에게 한 말(스킬·아이템·이동·금융)

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const sec = (s: number) => Math.round(s * 30);

/* ---------- 배치 ---------- */
type Dev = {src: string; sec?: number; rate?: number; zoom?: {s: number; x: number; y: number}; dim?: boolean; drift?: number; aspect?: number};
const dev = (d: Dev, w: number, bz?: number) => <Device src={d.src} sec={d.sec} rate={d.rate} zoom={d.zoom} dim={d.dim} drift={d.drift} aspect={d.aspect} w={w} bz={bz} />;

/** C: 가운데 큰 기기, 위에 머리글·제목(·설명) */
const C: React.FC<{eye?: string; head: string; sub?: React.ReactNode; subAt?: number; d: Dev; tag?: string; now?: boolean; w?: number; big?: boolean; hs?: number; instant?: boolean}> = ({eye, head, sub, subAt = 1.0, d, tag, now, w = 1200, big, hs, instant}) => (
  <Page><Breath>
    <div style={{position: 'absolute', left: 0, right: 0, top: big ? 36 : 58, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14}}>
      {eye && (instant ? <Eyebrow t={eye} /> : <Rise><Eyebrow t={eye} /></Rise>)}
      {instant ? <Headline t={head} size={hs} /> : <Rise delay={0.2}><Headline t={head} size={hs} /></Rise>}
      {sub && <Rise delay={subAt}><Sub t={sub} /></Rise>}
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, top: big ? 208 : 282, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      {dev(d, big ? 1320 : w)}
      {tag && <Tag t={tag} now={now} />}
    </div>
  </Breath></Page>);

/** R / L: 한쪽 글, 반대쪽 기기. R = 글 왼쪽·기기 오른쪽 */
const RL: React.FC<{side: 'R' | 'L'; eye?: string; eyeColor?: string; head: React.ReactNode; size?: number; lines?: React.ReactNode[]; src?: React.ReactNode; sub?: React.ReactNode; subAt?: number; d: Dev; custom?: React.ReactNode; tag?: string; now?: boolean; dw?: number; tw?: number}> = ({side, eye, eyeColor, head, size = 54, lines, src, sub, subAt = 1.2, d, custom, tag, now, dw = 880, tw = 700}) => {
  const textSide = side === 'R' ? {left: 120} : {right: 120};
  const devSide = side === 'R' ? {right: 110} : {left: 110};
  return (
    <Page><Breath>
      <div style={{position: 'absolute', ...textSide, top: 0, bottom: 0, width: tw, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 28}}>
        {eye && <Rise><Eyebrow t={eye} color={eyeColor} /></Rise>}
        <Rise delay={0.4}><Headline align="left" size={size} t={head} /></Rise>
        {lines?.map((l, i) => <Rise key={i} delay={1.6 + i * 1.2}><Headline align="left" size={size} t={l} /></Rise>)}
        {sub && <Rise delay={subAt}><Sub align="left" size={28} t={sub} /></Rise>}
        {src && <Rise delay={subAt + (sub ? 0.4 : 0)}><Sub align="left" size={23} color={T.mute} t={src} /></Rise>}
      </div>
      <div style={{position: 'absolute', ...devSide, top: 0, bottom: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center'}}>
        {custom ?? dev(d, dw)}
        {tag && <Tag t={tag} now={now} />}
      </div>
    </Breath></Page>);
};

/** S: 두 대 나란히 (전 왼쪽, 지금 오른쪽) */
const S: React.FC<{eye?: string; head: string; l: Dev; r: Dev; tagL: string; tagR: string; below?: React.ReactNode; belowAt?: number; below2?: React.ReactNode; below2At?: number; top?: number}> = ({eye, head, l, r, tagL, tagR, below, belowAt = 1.5, below2, below2At = 2.4, top = 236}) => (
  <Page><Breath>
    <div style={{position: 'absolute', left: 0, right: 0, top: 58, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14}}>
      {eye && <Rise><Eyebrow t={eye} /></Rise>}
      <Rise delay={0.2}><Headline t={head} /></Rise>
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, top, display: 'flex', justifyContent: 'center', gap: 40}}>
      <div>{dev({...l, dim: false}, 860, 22)}<Tag t={tagL} /></div>
      <div>{dev(r, 860, 22)}<Tag t={tagR} now /></div>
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


/* ---------- 새 장면 부품: 코드 한 줄 · 메일함 흉내 ---------- */
const Code: React.FC<{file: string; line: string; dark?: boolean}> = ({file, line, dark}) => (
  <div style={{display: 'flex', flexDirection: 'column', gap: 8}}>
    <div style={{fontFamily: T.font, fontWeight: 500, fontSize: 21, color: T.mute}}>{file} · 실제 코드 한 줄</div>
    <div style={{fontFamily: "'SF Mono', Menlo, Monaco, monospace", fontSize: 22, color: dark ? '#f5f5f7' : T.ink, background: dark ? '#2c2c2e' : '#ececf0', borderRadius: 10, padding: '12px 16px', lineHeight: 1.45, wordBreak: 'break-all'}}>{line}</div>
  </div>);

/** 메일함 흉내(다시 그림): 제목과 날짜만. 보낸 사람·본문은 그리지 않는다 */
const MailMock: React.FC<{dark?: boolean}> = ({dark}) => {
  const rows: [string, string][] = [['[베리숲 의견] 개선 제안', '11월 16일'], ['[베리숲 의견] 오류 제보', '11월 14일'], ['[베리숲 의견] 좋았던 점', '11월 12일']];
  return (
    <div style={{width: 880, background: dark ? '#1c1c1e' : '#fff', borderRadius: 22, boxShadow: dark ? 'none' : '0 24px 60px rgba(0,0,0,0.14), 0 2px 6px rgba(0,0,0,0.08)', overflow: 'hidden'}}>
      <div style={{padding: '22px 30px', borderBottom: `1px solid ${dark ? '#38383a' : T.line}`, fontFamily: T.font, fontWeight: 700, fontSize: 30, color: dark ? '#f5f5f7' : T.ink, letterSpacing: -0.5}}>받은편지함</div>
      {rows.map(([a, b], i) => (
        <Rise key={i} delay={0.5 + i * 0.35}>
          <div style={{display: 'flex', alignItems: 'center', gap: 20, padding: '30px 30px', borderBottom: i < rows.length - 1 ? `1px solid ${dark ? '#38383a' : T.line}` : 'none'}}>
            <div style={{width: 14, height: 14, borderRadius: 7, background: T.accent, flex: 'none'}} />
            <div style={{flex: 1, fontFamily: T.font, fontWeight: 600, fontSize: 34, color: dark ? '#f5f5f7' : T.ink, letterSpacing: -0.6}}>{a}</div>
            <div style={{fontFamily: T.font, fontWeight: 500, fontSize: 26, color: T.mute}}>{b}</div>
          </div>
        </Rise>))}
    </div>);
};

/** 어두운 바탕 장면(메일함): 앞뒤 장면과 확실히 구분되는 컷 */
const MailScene: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}><Fonts /><Breath>
    <div style={{position: 'absolute', left: 120, top: 0, bottom: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center'}}>
      <MailMock dark />
      <div style={{marginTop: 22, fontFamily: T.font, fontWeight: 600, fontSize: 26, color: '#86868b', letterSpacing: -0.2}}>다시 그린 모양 · 실제 메일 내용은 싣지 않았습니다</div>
    </div>
    <div style={{position: 'absolute', right: 110, top: 0, bottom: 0, width: 700, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 28}}>
      <Rise><Eyebrow t="메일로 도착" /></Rise>
      <Rise delay={0.3}><Headline align="left" size={56} color="#f5f5f7" t="선생님 메일함에, 종류별로." /></Rise>
      <Rise delay={1.0}><Sub align="left" size={28} color="#a1a1a6" t="이메일은 Resend로 보냅니다" /></Rise>
      <Rise delay={1.4}><Code file="worker/feedback.js" line={'subject: `[베리숲 의견] ${data.category}`'} dark /></Rise>
    </div>
  </Breath></AbsoluteFill>);

/* ---------- 의견 15건 표(S04): 저장소 docs/feedback-20261116.md 의 실제 줄 ---------- */
const OpinionTable: React.FC = () => {
  const rows: [string, string][] = [
    ['칭호 효과·새 스킬', '1 · 보는 것'],
    ['새 직업·무기', '2 · 사는 것'],
    ['베리 사용처 부족', '2 · 사는 것'],
    ['100마리 이후25% 보상 불편', '4 · 푸는 것'],
  ];
  return (
    <Page><Breath>
      <div style={{position: 'absolute', left: 120, top: 0, bottom: 0, width: 760, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 22}}>
        <Rise><Eyebrow t="아이들 의견 · 11월 11일 ~ 16일" /></Rise>
        <Rise delay={0.3}><Headline align="left" size={56} t="닷새 동안 온 의견 15건을, 한 표로 묶었습니다." /></Rise>
        <div style={{marginTop: 18, borderTop: `1px solid ${T.line}`}}>
          {rows.map(([a], i) => (
            <Rise key={i} delay={1.2 + i * 0.5}>
              <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', padding: '18px 0', borderBottom: `1px solid ${T.line}`}}>
                <div style={{fontFamily: T.font, fontWeight: 600, fontSize: 34, color: T.ink, letterSpacing: -0.5}}>{a}</div>
              </div>
            </Rise>))}
        </div>
        <Rise delay={3.4}><Sub align="left" size={23} color={T.mute} t="docs/feedback-20261116.md에 적힌 줄 그대로 · 이 중에서 작은 것부터" /></Rise>
      </div>
      <div style={{position: 'absolute', right: 110, top: 0, bottom: 0, display: 'flex', alignItems: 'center'}}>{dev({src: 'live2/plaza-free-roam.mp4', sec: 1}, 860)}</div>
    </Breath></Page>);
};

/* ---------- 달력 ---------- */
const Calendar: React.FC = () => {
  const f = useCurrentFrame(); const t = f / 30;
  const lit = (i: number) => (COMMITTED.has(COMMIT_DAYS[i]) ? t >= 0.4 + i * 0.18 : false);
  const shown = Math.min(DAYS, COMMIT_DAYS.slice(0, Math.max(0, Math.floor((t - 0.4) / 0.18) + 1)).filter((d) => COMMITTED.has(d)).length);
  return (
    <Page><Breath>
      <div style={{position: 'absolute', left: 0, right: 0, top: 110, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22}}>
        <Rise><Eyebrow t="고친 날" /></Rise>
        <div style={{fontFamily: T.font, fontWeight: 700, fontSize: 240, letterSpacing: -7, color: T.ink, lineHeight: 1}}>{shown}일</div>
        <Rise delay={0.6}><Sub t="고친 내용을 저장한 날 · 11월 19일 ~ 12월 8일 · 커밋 130개 넘게" /></Rise>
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

/* ---------- 맺음 둘째 줄: 글만 ---------- */
const Closing: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}><Fonts /><Breath to={1.025}>
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: 34}}>
      <Rise delay={0.2}><Headline size={84} color="#f5f5f7" t="아이들 의견 15건에서," /></Rise>
      <Rise delay={0.9}><Headline size={84} color="#f5f5f7" t={<span>작은 것부터 <span style={{color: '#30d158'}}>네 가지</span>를 고쳤습니다.</span>} /></Rise>
    </div>
  </Breath></AbsoluteFill>);

/* ---------- 끝 카드 ---------- */
const EndCard: React.FC = () => (
  <Page><Breath to={1.02}>
    <div style={{position: 'absolute', left: 200, top: 170, width: 70, height: 70}}><Img src={staticFile('shots/berry.png')} style={{width: '100%', height: '100%', objectFit: 'contain'}} /></div>
    <div style={{position: 'absolute', left: 200, top: 262}}><Headline align="left" size={92} t="베리의 숲 모험학교" /></div>
    <div style={{position: 'absolute', left: 204, top: 390}}><Sub align="left" size={44} color={T.accent} t={APP_URL} /></div>
    <div style={{position: 'absolute', left: 204, top: 520, display: 'flex', gap: 90}}>
      {[['4', '고치기 전과 후', '이전 커밋을 직접 빌드해 녹화'], [`${AI_SAID}`, 'AI에게 한 말 원문', 'docs/AI_PROMPTS.md'], [`${DAYS}`, '고친 날', '11월 19일 ~ 12월 8일']].map(([n2, a, b], i) => (
        <Rise key={i} delay={0.6 + i * 0.5}><div style={{borderTop: `1px solid ${T.line}`, paddingTop: 22, width: 300}}>
          <div style={{fontFamily: T.font, fontWeight: 700, fontSize: 84, letterSpacing: -3, color: T.ink, lineHeight: 1}}>{n2}</div>
          <div style={{marginTop: 14, fontFamily: T.font, fontWeight: 600, fontSize: 28, color: T.ink}}>{a}</div>
          <div style={{marginTop: 6, fontFamily: T.font, fontWeight: 500, fontSize: 22, color: T.mute}}>{b}</div></div></Rise>))}
    </div>
    <div style={{position: 'absolute', left: 204, top: 900, fontFamily: T.font, fontWeight: 500, fontSize: 21, color: T.mute, lineHeight: 1.7}}>
      예전 주소 yangyeontae-blip.github.io/math 도 열립니다 · 영상 코드는 저장소 video 폴더<br />
      시연 화면은 시연용 가짜 저장으로 녹화했습니다 · 배경 음악: 직접 작곡(맥 내장 Logic 악기 음원) · 전주교대 G262701 양연태</div>
    <div style={{position: 'absolute', right: 200, top: 250, width: 300, height: 300, background: '#fff', borderRadius: 20, padding: 22, boxSizing: 'border-box'}}><Img src={staticFile('qr-berryforest.png')} style={{width: '100%', height: '100%'}} /></div>
    <div style={{position: 'absolute', right: 200, top: 572, width: 300, textAlign: 'center', fontFamily: T.font, fontWeight: 500, fontSize: 22, color: T.mute}}>휴대폰으로 바로 열기</div>
  </Breath></Page>);

/* ---------- 휴대폰 컷 ---------- */
const PhoneCut: React.FC = () => (
  <Page><Breath>
    <div style={{position: 'absolute', left: 260, top: 0, bottom: 0, display: 'flex', alignItems: 'center'}}><Phone src="live/mobile-start.mp4" sec={0.6} h={900} /></div>
    <div style={{position: 'absolute', right: 140, top: 0, bottom: 0, width: 760, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 26}}>
      <Rise><Eyebrow t="그리고, 끝까지 챙긴 것 · 휴대폰 폭 390" /></Rise>
      <Rise delay={0.3}><Headline align="left" size={56} t={<span>휴대폰에서도,<br />출발 버튼이 첫 화면 안에.</span>} /></Rise>
      <Rise delay={1.2}><Sub align="left" t="바꾼 이유 · 학생 상당수가 태블릿·휴대폰으로 접속" /></Rise>
    </div>
  </Breath></Page>);

/* ---------- 장면 ---------- */
const Q = (s: string) => `“${s}”`;
const R1 = 'live2/v10-R1-shop.mp4', R1B = 'live2/v10-R1-f2bcb2e.mp4', R0 = 'live2/v10-R0-bc26f3b.mp4';
const RF = 'live2/v10-R2-forest-enter.mp4', RB = 'live2/v10-R3-forest-battle.mp4', RB0 = 'live2/v10-R3-2aff548.mp4';
const SK0 = 'live2/v10-R4-skill-7ab0e51.mp4', SK1 = 'live2/v10-R4-skill-now.mp4';
const ZOOM = {s: 1.8, x: 0.5, y: 0.45};
const RB_REWARD = 24.7; // 수학숲 몬스터 문제: 정답 → 보상 창(R1 교체 컷)
const HALL_SEC = 12.6; // 명예의 전당 랭킹이 보이는 구간
const PB_SEC = 3.6; // 우체통 편지 쓰기 구간
const KID = T.accent; // '아이들' 머리글만 포인트 색

type Scene = {key: string; len: number; el: React.ReactNode};
export const SCENES: Scene[] = [
  /* 서막 — 피아노 하나 (0~8마디) */
  {key: 'S01', len: 2.667, el: <Page><Breath to={1.02}>
    <div style={{position: 'absolute', left: 0, right: 0, top: 58, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14}}>
      <Rise><Eyebrow t="2026년 10월 13일 · ecc9c9b" /></Rise><Rise delay={0.2}><Headline t="저장소에 남은 첫 화면." /></Rise></div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 282, display: 'flex', justifyContent: 'center'}}>{dev({src: 'stages/init_start.png', drift: 0.04}, 1200)}</div>
  </Breath></Page>},
  {key: 'S02', len: 2.667, el: <F d={{src: 'live2/t10_SKILL.mp4', sec: 0}} />},
  {key: 'S03', len: 5.333, el: <S head="같은 길을, 두 버전으로 다시 걸었습니다." l={{src: R1B, sec: 10}} r={{src: R1, sec: 11}} tagL="11월 19일 · f2bcb2e" tagR="12월 8일" below={<Sub t="고치기 전 커밋을 직접 빌드해, 지금과 같은 순서로 녹화했습니다." />} belowAt={1.0} />},
  /* 아이들 말을 어떻게 들었나 — 10.667초(4마디) */
  {key: 'FB1', len: 4.0, el: <RL side="R" eye="아이들 말을 어떻게 들었나 · 10월 24일" head="처음엔, ‘의견 보내기’로 받았습니다." size={56} sub="7d83a47 운영자 의견 메일 → 1ef5adf 메인 화면으로 옮김" subAt={1.2} src="시연 문장으로 녹화 · 전송은 가짜 응답" d={{src: 'live2/feedback-send.mp4', sec: 14}} />},
  {key: 'FB2', len: 3.333, el: <MailScene />},
  {key: 'FB3', len: 3.333, el: <C eye="그리고 11월 23일 · 1d2b8a1" head="광장에 ‘베리숲 우체통’을 세웠습니다." sub="아이들이 편지로 보낸 의견은 → 의견 정리표로" subAt={1.0} d={{src: 'live2/postbox-letter.mp4', sec: PB_SEC, rate: 2.2}} tag="src/postbox.ts · 실제 코드 한 줄: category: '개선 제안'" />},
  {key: 'S04', len: 5.333, el: <OpinionTable />},

  /* 1 · 보는 것 — 스킬 효과 (가장 작은 변화) */
  {key: 'K1', len: 5.333, el: <RL side="L" eye="1 · 보는 것 — 아이들 의견" eyeColor={KID} head="아이들은 새 스킬을 원했습니다." size={60} src="의견 정리표 ‘칭호 효과·새 스킬’ · docs/feedback-20261116.md" subAt={1.4} d={{src: SK0, sec: 2}} tag="전 · 11월 18일 · 7ab0e51" />},
  {key: 'A1', len: 5.333, el: <RL side="R" eye="AI에게 한 말 · 11월 18일" head={Q('스킬 이펙트도 전체적으로 디자인으로 엄청 멋있게')} lines={[Q('몬스터들도 진짜 게임에서 나오는 것처럼 수정해.')]} src="docs/AI_PROMPTS.md · 원문 그대로" subAt={3.0} d={{src: SK0, sec: 0, zoom: ZOOM}} tag="전 · 11월 18일 · 7ab0e51" />},
  {key: 'P1', len: 5.333, el: <S eye="1 · 보는 것" head="정답으로 쓰는 스킬에, 마법진과 빛기둥을." l={{src: SK0, sec: 0.5, zoom: ZOOM}} r={{src: SK1, sec: 0, zoom: ZOOM}} tagL="전 · 11월 18일 · 7ab0e51" tagR="지금 · 8043075 11월 18일 이후" below={<Sub t="바꾼 이유 · 정답의 보상이 눈에 보여야 한 문제 더 풀고 싶어지니까" />} belowAt={1.0} />},

  /* 2 · 사는 것 — 상점 물건 */
  {key: 'K2', len: 5.333, el: <RL side="L" eye="2 · 사는 것 — 아이들 의견" eyeColor={KID} head="아이들은 새 무기를 원했고, 베리를 쓸 곳이 모자랐습니다." size={56} src="의견 정리표 ‘새 직업·무기’ · ‘베리 사용처 부족’" subAt={1.6} d={{src: R1B, sec: 3}} tag="전 · 11월 19일 · f2bcb2e" />},
  {key: 'A2', len: 5.333, el: <C big instant eye="AI에게 한 말 · 11월 18일 · docs/AI_PROMPTS.md (원문에서 한 부분을 …로 줄임)" head={Q('아이템들 전체적인 디자인(특히 옷, 무기)을 더 게임같이 …수정해줘.')} hs={50} d={{src: R1B, sec: 14}} tag="전 · 11월 19일 · f2bcb2e" />},
  {key: 'P2', len: 5.333, el: <S eye="2 · 사는 것" head="옷과 무기를 게임 속 물건처럼 다시 그렸습니다." l={{src: R1B, sec: 16}} r={{src: R1, sec: 17}} tagL="전 · 11월 19일 · f2bcb2e" tagR="지금 · a83fa3f 11월 19일 · 05c7369 11월 22일" below={<Sub t="바꾼 이유 · 옷과 무기가 게임 속 물건처럼 보이게(AI에게 한 말 그대로)" />} belowAt={1.0} />},
  {key: 'S11', len: 5.333, el: <C eye="상점 거리 · 지금" head="직접 걸어 들어가, 입어 보고, 삽니다." sub={<span>50,020베리 → <span style={{color: T.accent, fontWeight: 700}}>49,630베리</span></span>} subAt={3.0} d={{src: R1, sec: 22.5}} />},

  /* 3 · 걷는 것 — 이동 방식 */
  {key: 'K3', len: 5.333, el: <RL side="L" eye="3 · 걷는 것 — 아이들이 하던 것" eyeColor={KID} head="아이들은 지도 버튼만 누르면, 어디든 바로 도착했습니다." size={56} src="CHECKLIST ‘이동 방식’ · 지도 버튼을 누르면 순간이동" subAt={1.6} d={{src: R0, sec: 2}} tag="전 · 11월 18일 · bc26f3b" />},
  {key: 'A3', len: 5.333, el: <RL side="R" eye="AI에게 한 말 · 11월 18일" head={Q('지도 버튼으로 그냥 딸깍하고 이동하는게 아니라 직접 걸어가야하는 시스템으로 바꿔.')} src="docs/AI_PROMPTS.md · 원문 그대로" d={{src: R1, sec: 6}} tag="지금 · 화살표를 따라 걸어갑니다" now />},
  {key: 'P3', len: 5.333, el: <S eye="3 · 걷는 것" head="이제는 길만 알려 주고, 직접 걸어갑니다." l={{src: R0, sec: 7.5}} r={{src: R1, sec: 3.5}} tagL="전 · 11월 18일 · bc26f3b" tagR="지금 · 7f3b908 11월 18일 이후" below={<Sub t="바꾼 이유 · 숲을 스스로 찾아가는 탐험 느낌을 살리려고" />} belowAt={1.0} />},

  /* 4 · 푸는 것 — 수학 보상 (가장 큰 변화) */
  {key: 'K4', len: 5.333, el: <RL side="L" eye="4 · 푸는 것 — 아이 의견 · 11월 11일" eyeColor={KID} head={Q('100마리 넘으면 25포센트 줄어드는게 조금 불편해요..')} size={60} src="아이가 보낸 의견 원문 · 정리표 ‘100마리 이후25% 보상 불편’" subAt={1.6} d={{src: SK1, sec: 2.4, rate: 0.6}} />},
  {key: 'O4', len: 5.333, el: <RL side="R" eye="11월 16일, 감액을 풀었더니" head="아이들은 사냥만 하고, 수학은 풀지 않았습니다." size={60} src="CHECKLIST ‘사냥 보상’ 행" subAt={1.6} d={{src: 'live2/t10_HUNT.mp4', sec: 0, rate: 0.575}} />},
  {key: 'D4', len: 5.333, el: <RL side="L" eye="11월 21일 · 3333c9e" head="그래서 다시 정했습니다." lines={["이 게임의 본질은 수학이니까."]} size={58} sub="사냥 한도를 다시 걸고, 수학 정답 보상을 레벨×4베리로" subAt={2.8} src="CHECKLIST ‘사냥 보상’ 행 · 커밋 3333c9e" d={{src: RB, sec: 18}} tag="지금 · 수학숲 몬스터 문제" now />},
  {key: 'E4', len: 4.0, el: <C big eye="수학숲 · 지금" head="수학숲 입구에서, 오늘 갈 숲을 고릅니다." d={{src: RF, sec: 10}} />},
  {key: 'E5', len: 4.0, el: <F d={{src: RF, sec: 18.5}} />},
  {key: 'E6', len: 4.0, el: <C eye="수학숲 · 지금" head="몬스터에게 다가가, 문제를 풉니다." d={{src: RB, sec: 0}} />},
  {key: 'E7', len: 4.0, el: <F d={{src: RB, sec: 8}} from={1.15} to={1.2} />},
  {key: 'P4', len: 5.333, el: <S eye="4 · 푸는 것" head="수학 정답 보상을 레벨에 맞게 키웠습니다." l={{src: RB0, sec: 24}} r={{src: RB, sec: 24}} tagL="전 · 11월 20일 · 2aff548" tagR="지금 · 3333c9e 11월 21일 · bfe3946 12월 1일"
    below={<div style={{fontFamily: T.font, fontWeight: 700, fontSize: 60, letterSpacing: -1.5, color: T.mute}}>+70베리 <span style={{fontWeight: 500}}>→</span> <span style={{color: T.accent}}>+4,940베리</span></div>}
    below2="몬스터 문제 2개를 풀었을 때 · 바꾼 이유: 이 게임의 본질은 수학이니까" />},

  /* 음악 정적 1.33초 뒤 — 끝까지 챙긴 것 */
  {key: 'R1', len: 2.0, el: <F d={{src: RB, sec: RB_REWARD}} />},
  {key: 'FIN1', len: 5.333, el: <RL side="R" eye="AI에게 한 말 · 12월 4일 08:26" head={<span>“금융의 숲 보면은 절대 이해하기,<br />초등학생이 이해하기 어려운 말로<br />다 돼 있어.”</span>} size={46} lines={[<span>“그리고 별로 참여하고 싶지도<br />않게 돼 있어.”</span>]} src="docs/AI_PROMPTS.md · 원문 그대로 → 79b7bcf 초3 말로" subAt={3.0} d={{src: 'live2/stock-trade.mp4', sec: 24}} tag="지금 · 금융의 숲 주식 거래소" now />},
  {key: 'FIN2', len: 3.333, el: <C big eye="금융의 숲 · 예금·적금" head="예금과 적금으로 베리를 키웁니다." d={{src: 'live2/savings-deposit.mp4', sec: 22}} tag="바꾼 이유 · 학교에서 금융이해력(원칙·인내·책임)을 길러야 하니까 — 이동성(2026)" />},
  {key: 'PH', len: 4.0, el: <PhoneCut />},
  {key: 'EMP', len: 2.667, el: <RL side="R" eye="빈 화면" head="기록이 없을 때도, 다음에 할 일을." size={52} sub="‘아직 모험 기록이 없어요’" subAt={1.0} d={{src: 'shots/empty_rank.png', aspect: 16 / 10, drift: 0.04}} />},
  {key: 'ERR1', len: 2.0, el: <C big instant eye="명예의 전당 · 서버가 열려 있을 때" head="배포 사이트의 실제 랭킹" hs={48} d={{src: 'live2/hall-of-fame.mp4', sec: HALL_SEC, rate: 0.6}} />},
  {key: 'ERR2', len: 2.0, el: <C eye="명예의 전당 · 서버가 쉴 때" head="랭킹이 안 열려도, 멈추지 않습니다." sub="바꾼 이유 · 멈추지 않고 다음 행동을 고르게(CHECKLIST 29행)" subAt={0.6} d={{src: 'shots10/hall_down.png', aspect: 16 / 10, drift: 0.04}} w={900} />},

  /* 두 번째 부풂 → 넓은 마무리 */
  {key: 'W3', len: 5.333, el: <S head="같은 자리, 3주의 차이." l={{src: 'live2/v10-rewind-1119.mp4', sec: 0, rate: 0.9}} r={{src: 'live2/v10-rewind-1208.mp4', sec: 0, rate: 0.9}} tagL="11월 19일 · f2bcb2e 빌드" tagR="12월 8일" top={250} />},
  {key: 'END1', len: 4.0, el: <RL side="L" head={<span>AI는 처음을<br />빨리 만들어 줍니다.</span>} size={64} d={{src: 'live2/t10_RUNA.mp4', sec: 0}} />},
  {key: 'END2', len: 4.0, el: <Closing />},
  {key: 'CARD', len: 7.333, el: <EndCard />},
];

const LENS = SCENES.map((s) => sec(s.len));
const TOTAL = 4780; // 159.333초 (v12 154.0 + 새 장면 10.667 − 달력 5.333)
LENS[LENS.length - 1] += TOTAL - LENS.reduce((a, b) => a + b, 0);
export const P13_FRAMES = TOTAL;

export const Process13: React.FC = () => {
  let at = 0;
  return (
    <AbsoluteFill style={{background: T.bg}}>
      {SCENES.map((s, i) => { const from = at; at += LENS[i]; return <Sequence key={s.key} from={from} durationInFrames={LENS[i]}>{s.el}</Sequence>; })}
      <Audio src={staticFile('audio/bgm_v13.wav')} volume={1} />
    </AbsoluteFill>);
};

/** 정지 화면 확인용: 장면 시작 시각 목록 */
export const P13_STARTS = (() => { let at = 0; return SCENES.map((s, i) => { const r = {key: s.key, at: at / 30}; at += LENS[i]; return r; }); })();
