import React from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, staticFile, interpolate, Easing, useCurrentFrame, useVideoConfig} from 'remotion';
import {T, Page, Breath, Rise, Eyebrow, Headline, Sub, Device, Phone, Tag, Fonts} from './v15/kit15';

/* 과정 영상 v15 — v14(Process14.tsx, 보존) 재채점(리뷰어 3명) 겹친 점만 고친 판:
   ① 비교 장면 꼬리표·출처·커밋 줄과 끝 카드 보조 글씨를 36px·진한 색(#1d1d1f/#424245)으로 ② 글자 등장 0.2초, 장면 첫 제목·라벨은 첫 프레임부터
   ③ 메일함·의견 15건 표 글씨 키움 ④ 비교 화면 위에 방금 'AI에게 한 말' 한 줄(36px)을 계속 남김. 아래는 v14 설명.
   과정 영상 v14 — v13(Process13.tsx, 보존) 위에 리뷰어 15명의 고칠 점(작업기록/2026-12-09/기말_고칠점_최종.md P1~P15)을 반영한 판.
   · 비교 4개를 '아이 말 → AI에게 시킨 말(가운데 크게) → 전/후(같은 구도·같은 크기, 확대 + 동그라미 + 여기가 달라요) → 바꾼 이유(40px)' 한 호흡으로.
   · 스킬: 같은 자리·같은 입력 녹화를 느리게(0.3배) 보며 확대 / 상점: 같은 창이 열리는 순간에 맞춤 / 이동: 같은 출발점, 누른 순간을 맞추고 초 세기 /
     수학 보상: 두 빌드 모두 같은 씨앗으로 같은 문제(224÷8, 204÷6)를 새로 녹화(capture/record_v14.mjs).
   · 사냥 보상 판단 과정을 4장면으로 길게, 메일함 장면을 밝게, 짧은 장면의 긴 글 줄임, 끝 카드 1장(주소는 트레일러와 같은 github.io), 음악 v14(scripts/v14/make_bgm_v14.py).
   · 효과음은 넣지 않음(12/8 선생님 반려 "이상한 소리": 잔잔한 음악 하나 + 자막만 — P11은 이 지시를 따름).
   바탕 #f5f5f7 하나, 포인트 #248a3d 하나, Pretendard 하나, 전환은 모두 맞붙임 컷. */
export const APP_URL = 'yangyeontae-blip.github.io/math'; // 주소는 이 한 곳(트레일러와 통일, 12/9 지시)
const APP_QR = 'qr-v14-math.png'; // https://yangyeontae-blip.github.io/math/ (qrcode로 생성)
const COMMITTED = new Set(['11/19', '11/20', '11/21', '11/22', '11/23', '11/24', '11/26', '11/27', '12/1', '12/2', '12/3', '12/4', '12/7', '12/8']);
const DAYS = COMMITTED.size; // 14
const AI_SAID = 4; // 영상에 원문 그대로 쓴 AI에게 한 말(스킬·아이템·이동·금융)

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ease = Easing.bezier(0.25, 0.1, 0.25, 1);
const sec = (s: number) => Math.round(s * 30);

/* ---------- 배치 ---------- */
type Dev = {src: string; sec?: number; rate?: number; zoom?: {s: number; x: number; y: number}; dim?: boolean; drift?: number; aspect?: number};
const dev = (d: Dev, w: number, bz?: number) => <Device src={d.src} sec={d.sec} rate={d.rate} zoom={d.zoom} dim={d.dim} drift={d.drift} aspect={d.aspect} w={w} bz={bz} />;
const SRC = 36; // 출처·커밋 줄 최소 크기(v15: 28 → 36, 색은 T.sub=#424245)

/** C: 가운데 큰 기기, 위에 머리글·제목(·설명). 제목 자리는 늘 top 58 고정(P9) */
const C: React.FC<{eye?: string; head: string; sub?: React.ReactNode; subAt?: number; d: Dev; tag?: string; now?: boolean; w?: number; hs?: number}> = ({eye, head, sub, subAt = 1.0, d, tag, now, w = 1180, hs}) => (
  <Page><Breath>
    <div style={{position: 'absolute', left: 0, right: 0, top: 58, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14}}>
      {eye && <Rise><Eyebrow t={eye} /></Rise>}
      <Rise delay={0.2}><Headline t={head} size={hs} /></Rise>
      {sub && <Rise delay={subAt}><Sub t={sub} /></Rise>}
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, top: sub ? 300 : 250, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      {dev(d, w)}
      {tag && <Tag t={tag} now={now} />}
    </div>
  </Breath></Page>);

/** RL: 한쪽 글, 반대쪽 기기. R = 글 왼쪽·기기 오른쪽 */
const RL: React.FC<{side: 'R' | 'L'; eye?: string; eyeColor?: string; head: React.ReactNode; size?: number; lines?: React.ReactNode[]; src?: React.ReactNode; sub?: React.ReactNode; subAt?: number; d: Dev; custom?: React.ReactNode; tag?: string; now?: boolean; dw?: number; tw?: number}> = ({side, eye, eyeColor, head, size = 56, lines, src, sub, subAt = 1.2, d, custom, tag, now, dw = 880, tw = 700}) => {
  const textSide = side === 'R' ? {left: 120} : {right: 120};
  const devSide = side === 'R' ? {right: 110} : {left: 110};
  return (
    <Page><Breath>
      <div style={{position: 'absolute', ...textSide, top: 0, bottom: 0, width: tw, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 28}}>
        {eye && <Rise><Eyebrow t={eye} color={eyeColor} /></Rise>}
        <Rise delay={0.3}><Headline align="left" size={size} t={head} /></Rise>
        {lines?.map((l, i) => <Rise key={i} delay={1.4 + i * 1.0}><Headline align="left" size={size} t={l} /></Rise>)}
        {sub && <Rise delay={subAt}><Sub align="left" size={32} t={sub} /></Rise>}
        {src && <Rise delay={subAt + (sub ? 0.4 : 0)}><Sub align="left" size={SRC} color={T.sub} t={src} /></Rise>}
      </div>
      <div style={{position: 'absolute', ...devSide, top: 0, bottom: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center'}}>
        {custom ?? dev(d, dw)}
        {tag && <Tag t={tag} now={now} />}
      </div>
    </Breath></Page>);
};

/** F: 게임 화면 가득, 글자 없음 */
const F: React.FC<{d: Dev; from?: number; to?: number; origin?: string}> = ({d, from = 1.0, to = 1.04, origin = '50% 50%'}) => {
  const f = useCurrentFrame(); const {durationInFrames: n} = useVideoConfig();
  const k = interpolate(f, [0, n], [from, to], clamp);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <OffthreadVideo src={staticFile(d.src)} muted startFrom={sec(d.sec ?? 0)} playbackRate={d.rate ?? 1} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${k})`, transformOrigin: origin}} />
    </AbsoluteFill>);
};

/* ---------- AI에게 시킨 말: 화면 가운데 크게(P2·P7) ---------- */
const Prompt: React.FC<{eye: string; quotes: React.ReactNode[]; src: string; size?: number}> = ({eye, quotes, src, size = 66}) => (
  <AbsoluteFill style={{background: '#000'}}><Fonts /><Breath to={1.02}>
    <div style={{position: 'absolute', left: 170, right: 170, top: 0, bottom: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: 30}}>
      <Rise><Eyebrow t={eye} color="#30d158" /></Rise>
      {quotes.map((q, i) => <Rise key={i} delay={0.25 + i * 0.9}><Headline size={size} color="#f5f5f7" t={q} /></Rise>)}
      <Rise delay={0.6 + quotes.length * 0.9}><Sub size={SRC} color="#d2d2d7" t={src} /></Rise>
    </div>
  </Breath></AbsoluteFill>);

/* ---------- 화면 가득 게임 + 아래 자막 한 줄 ---------- */
const FT: React.FC<{d: Dev; eye: string; head: string; sub?: string}> = ({d, eye, head, sub}) => (
  <AbsoluteFill><Fonts />
    <F d={d} from={1.0} to={1.035} />
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 420, background: 'linear-gradient(rgba(0,0,0,0), rgba(0,0,0,0.55) 45%, rgba(0,0,0,0.78))'}} />
    <div style={{position: 'absolute', left: 120, right: 120, bottom: 78, display: 'flex', flexDirection: 'column', gap: 14, textShadow: '0 2px 14px rgba(0,0,0,0.6)'}}>
      <Rise><Eyebrow t={eye} color="#e8e8ed" /></Rise>
      <Rise delay={0.2}><Headline align="left" size={60} color="#fff" t={head} /></Rise>
      {sub && <Rise delay={0.9}><Sub align="left" size={30} color="#e8e8ed" t={sub} /></Rise>}
    </div>
  </AbsoluteFill>);

/* ---------- 전/후 비교(P1): 같은 크기 두 대, 정해진 때에 같은 배율로 확대 + 동그라미 + '여기가 달라요' ---------- */
type Side = Dev & {fx?: number; fy?: number; label?: string; r?: number};
const ZW = 860, ZH = Math.round(860 / (16 / 9)), ZB = 22;
const ZDevice: React.FC<{s: Side; z: number; zoomAt: number; circleAt: number; now?: boolean}> = ({s, z, zoomAt, circleAt, now}) => {
  const f = useCurrentFrame(); const t = f / 30; const {durationInFrames: dn} = useVideoConfig();
  const p = interpolate(t, [zoomAt, zoomAt + 0.9], [0, 1], {...clamp, easing: ease});
  const k = (1 + (z - 1) * p) * (1 + 0.04 * f / dn); const fx = s.fx ?? 0.5, fy = s.fy ?? 0.5;
  const c = interpolate(t, [circleAt, circleAt + 0.2], [0, 1], {...clamp, easing: ease});
  const r = s.r ?? 130; const cx = fx * ZW, cy = fy * ZH;
  const col = now ? T.accent : '#ff9f0a';
  return (
    <div style={{position: 'relative', width: ZW + 2 * ZB, height: ZH + 2 * ZB, padding: ZB, boxSizing: 'border-box', background: T.bezel, borderRadius: ZB * 1.9, boxShadow: '0 24px 60px rgba(0,0,0,0.14), 0 2px 6px rgba(0,0,0,0.08)'}}>
      <div style={{width: ZW, height: ZH, borderRadius: ZB * 0.8, overflow: 'hidden', background: '#000', position: 'relative'}}>
        <OffthreadVideo src={staticFile(s.src)} muted startFrom={sec(s.sec ?? 0)} playbackRate={s.rate ?? 1} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${k})`, transformOrigin: `${fx * 100}% ${fy * 100}%`}} />
        {c > 0 && <div style={{position: 'absolute', left: cx - r, top: cy - r * 0.72, width: 2 * r, height: 2 * r * 0.72, borderRadius: '50%', border: `6px solid ${col}`, boxShadow: '0 0 0 3px rgba(255,255,255,0.85)', opacity: c, transform: `scale(${1.15 - 0.15 * c})`}} />}
      </div>
      {c > 0 && s.label && <div style={{position: 'absolute', left: 0, right: 0, top: -64, textAlign: 'center', opacity: c, fontFamily: T.font, fontWeight: 700, fontSize: 38, color: col, letterSpacing: -0.6}}>{s.label}</div>}
    </div>);
};
const Cmp: React.FC<{eye: string; head: string; l: Side; r: Side; tagL: string; tagR: string; reason: string; z?: number; zoomAt?: number; circleAt?: number; extraL?: React.ReactNode; extraR?: React.ReactNode; said?: React.ReactNode; saidK?: string}> = ({eye, head, l, r, tagL, tagR, reason, z = 2, zoomAt = 3.0, circleAt, extraL, extraR, said, saidK = 'AI에게 한 말'}) => (
  <Page><Breath to={1.02}>
    <div style={{position: 'absolute', left: 0, right: 0, top: 34, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10}}>
      <Eyebrow t={eye} />
      <Headline t={head} size={58} />
      {said && <div style={{marginTop: 2, fontFamily: T.font, fontWeight: 600, fontSize: 36, color: T.ink, letterSpacing: -0.6, whiteSpace: 'nowrap'}}><span style={{color: T.accent, fontWeight: 700}}>{saidK}</span>  {said}</div>}
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 290, display: 'flex', justifyContent: 'center', gap: 40}}>
      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}><ZDevice s={l} z={z} zoomAt={zoomAt} circleAt={circleAt ?? zoomAt + 1.0} />{extraL}<Tag t={tagL} /></div>
      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}><ZDevice s={r} z={z} zoomAt={zoomAt} circleAt={circleAt ?? zoomAt + 1.0} now />{extraR}<Tag t={tagR} now /></div>
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 974, display: 'flex', justifyContent: 'center'}}>
      <Rise delay={1.2}><div style={{fontFamily: T.font, fontWeight: 700, fontSize: 42, color: T.ink, letterSpacing: -1}}><span style={{color: T.accent}}>바꾼 이유</span>  {reason}</div></Rise>
    </div>
  </Breath></Page>);

/** 이동 비교용 초 세기: 누른 순간(at)부터 도착(arrive)까지 */
const Clock: React.FC<{at: number; arrive: number; done: string; now?: boolean}> = ({at, arrive, done, now}) => {
  const t = useCurrentFrame() / 30; const e = Math.max(0, Math.min(t, arrive) - at); const fin = t >= arrive;
  return (
    <div style={{marginTop: 10, height: 50, fontFamily: T.font, fontWeight: 700, fontSize: 42, letterSpacing: -1, color: fin ? (now ? T.accent : T.ink) : T.sub, fontVariantNumeric: 'tabular-nums'}}>
      {t < at ? '지도에서 ‘상점거리’를 누르면' : fin ? done : `${e.toFixed(1)}초 · 걷는 중`}
    </div>);
};

/* ---------- 메일함(밝게, P5): 제목과 날짜만. 보낸 사람·본문은 그리지 않는다 ---------- */
const MailMock: React.FC = () => {
  const rows: [string, string][] = [['[베리숲 의견] 개선 제안', '11월 16일'], ['[베리숲 의견] 오류 제보', '11월 14일'], ['[베리숲 의견] 좋았던 점', '11월 12일']];
  return (
    <div style={{width: 900, background: '#fff', borderRadius: 22, boxShadow: '0 24px 60px rgba(0,0,0,0.14), 0 2px 6px rgba(0,0,0,0.08)', overflow: 'hidden'}}>
      <div style={{padding: '22px 30px', borderBottom: `1px solid ${T.line}`, fontFamily: T.font, fontWeight: 700, fontSize: 38, color: T.ink, letterSpacing: -0.5}}>받은편지함</div>
      {rows.map(([a, b], i) => (
        <div key={i} style={{display: 'flex', alignItems: 'center', gap: 20, padding: '30px 30px', borderBottom: i < rows.length - 1 ? `1px solid ${T.line}` : 'none'}}>
          <div style={{width: 14, height: 14, borderRadius: 7, background: T.accent, flex: 'none'}} />
          <div style={{flex: 1, fontFamily: T.font, fontWeight: 700, fontSize: 42, color: T.ink, letterSpacing: -0.8}}>{a}</div>
          <div style={{fontFamily: T.font, fontWeight: 600, fontSize: 36, color: T.ink}}>{b}</div>
        </div>))}
    </div>);
};
const MailScene: React.FC = () => (
  <Page><Breath>
    <div style={{position: 'absolute', left: 120, top: 0, bottom: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center'}}>
      <MailMock />
      <div style={{marginTop: 22, fontFamily: T.font, fontWeight: 600, fontSize: SRC, color: T.sub}}>다시 그린 모양 · 실제 메일 내용은 싣지 않음</div>
    </div>
    <div style={{position: 'absolute', right: 110, top: 0, bottom: 0, width: 700, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 28}}>
      <Rise><Eyebrow t="메일로 도착" /></Rise>
      <Rise delay={0.2}><Headline align="left" size={60} t="선생님 메일함에, 종류별로." /></Rise>
      <Rise delay={0.8}><Sub align="left" size={SRC} color={T.sub} t={<span>worker/feedback.js<br />제목 = [베리숲 의견] + 종류</span>} /></Rise>
    </div>
  </Breath></Page>);

/* ---------- 의견 15건 표(S04): 저장소 docs/feedback-20261116.md 의 실제 줄 ---------- */
const OpinionTable: React.FC = () => {
  const rows: [string, string][] = [['칭호 효과·새 스킬', '1 · 보는 것'], ['새 직업·무기', '2 · 사는 것'], ['베리 사용처 부족', '2 · 사는 것'], ['100마리 이후25% 보상 불편', '4 · 푸는 것']];
  return (
    <Page><Breath>
      <div style={{position: 'absolute', left: 110, top: 0, bottom: 0, width: 840, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 22}}>
        <Rise><Eyebrow t="아이들 의견 · 11월 11일 ~ 16일" /></Rise>
        <Rise delay={0.3}><Headline align="left" size={56} t="닷새 동안 온 의견 15건을, 한 표로 묶었습니다." /></Rise>
        <div style={{marginTop: 18, borderTop: `1px solid ${T.line}`}}>
          {rows.map(([a, b], i) => (
            <Rise key={i} delay={0.5 + i * 0.3}>
              <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', padding: '20px 0', borderBottom: `1px solid ${T.line}`}}>
                <div style={{fontFamily: T.font, fontWeight: 700, fontSize: 44, color: T.ink, letterSpacing: -0.8}}>{a}</div>
                <div style={{fontFamily: T.font, fontWeight: 700, fontSize: 38, color: T.accent}}>{b}</div>
              </div>
            </Rise>))}
        </div>
        <Rise delay={1.9}><Sub align="left" size={SRC} color={T.sub} t="docs/feedback-20261116.md에 적힌 줄 그대로" /></Rise>
      </div>
      <div style={{position: 'absolute', right: 80, top: 0, bottom: 0, display: 'flex', alignItems: 'center'}}>{dev({src: 'live2/plaza-free-roam.mp4', sec: 1}, 820)}</div>
    </Breath></Page>);
};

/* ---------- 사냥 보상 판단(P4): 숫자 두 줄 ---------- */
const Rule: React.FC<{k: string; a: React.ReactNode; b: React.ReactNode; at: number; strong?: boolean}> = ({k, a, b, at, strong}) => (
  <Rise delay={at}><div style={{display: 'flex', alignItems: 'baseline', gap: 28, padding: '22px 0', borderBottom: `1px solid ${T.line}`}}>
    <div style={{width: 150, fontFamily: T.font, fontWeight: 600, fontSize: 32, color: T.sub}}>{k}</div>
    <div style={{fontFamily: T.font, fontWeight: 600, fontSize: 38, color: T.sub, letterSpacing: -0.6}}>{a}</div>
    <div style={{fontFamily: T.font, fontWeight: 500, fontSize: 38, color: T.sub}}>→</div>
    <div style={{fontFamily: T.font, fontWeight: 700, fontSize: 42, color: strong ? T.accent : T.ink, letterSpacing: -0.8}}>{b}</div>
  </div></Rise>);

/* ---------- 큰 숫자(P1 수학 보상 2~3초 더) ---------- */
const BigNumber: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}><Fonts /><Breath to={1.025}>
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: 34}}>
      <Rise><Eyebrow t="같은 몬스터 · 같은 두 문제(224÷8, 204÷6)를 맞혔을 때" color="#a1a1a6" /></Rise>
      <Rise delay={0.2}><div style={{fontFamily: T.font, fontWeight: 700, fontSize: 150, letterSpacing: -5, color: '#f5f5f7', lineHeight: 1}}>
        <span style={{color: '#86868b'}}>+70</span> <span style={{fontWeight: 500, color: '#86868b'}}>→</span> <span style={{color: '#30d158'}}>+4,940</span><span style={{fontSize: 72, letterSpacing: -2}}> 베리</span></div></Rise>
      <Rise delay={0.9}><Sub size={36} color="#e8e8ed" t="11월 20일 빌드 → 12월 8일 빌드 · 레벨 300 시연 캐릭터" /></Rise>
    </div>
  </Breath></AbsoluteFill>);

/* ---------- 맺음(P13) ---------- */
const Closing: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}><Fonts /><Breath to={1.025}>
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: 34}}>
      <Rise delay={0.2}><Headline size={84} color="#f5f5f7" t="무엇을 남길지는," /></Rise>
      <Rise delay={0.9}><Headline size={84} color="#f5f5f7" t={<span><span style={{color: '#30d158'}}>교사와 아이들</span>이 정했습니다.</span>} /></Rise>
    </div>
  </Breath></AbsoluteFill>);

/* ---------- 끝 카드 1장(P10) ---------- */
const EndCard: React.FC = () => (
  <Page><Breath to={1.02}>
    <div style={{position: 'absolute', left: 200, top: 150, width: 76, height: 76}}><Img src={staticFile('shots/berry.png')} style={{width: '100%', height: '100%', objectFit: 'contain'}} /></div>
    <div style={{position: 'absolute', left: 200, top: 246}}><Headline align="left" size={92} t="베리의 숲 모험학교" /></div>
    <div style={{position: 'absolute', left: 204, top: 378, fontFamily: T.font, fontWeight: 700, fontSize: 60, color: T.ink, letterSpacing: -1.2}}>{APP_URL}</div>
    <div style={{position: 'absolute', left: 204, top: 680, display: 'flex', gap: 80}}>
      {[['4', '고친 곳', '이전 커밋을 빌드해 녹화'], [`${AI_SAID}`, 'AI에게 한 말', 'AI_PROMPTS.md 원문'], [`${DAYS}일`, '개발한 날', '11월 19일 ~ 12월 8일']].map(([n2, a, b], i) => (
        <Rise key={i} delay={0.5 + i * 0.4}><div style={{borderTop: `1px solid ${T.line}`, paddingTop: 22, width: 450}}>
          <div style={{fontFamily: T.font, fontWeight: 700, fontSize: 96, letterSpacing: -3, color: T.ink, lineHeight: 1}}>{n2}</div>
          <div style={{marginTop: 16, fontFamily: T.font, fontWeight: 700, fontSize: 36, color: T.ink}}>{a}</div>
          <div style={{marginTop: 8, fontFamily: T.font, fontWeight: 600, fontSize: SRC, color: T.sub}}>{b}</div></div></Rise>))}
    </div>
    <div style={{position: 'absolute', left: 204, top: 960, fontFamily: T.font, fontWeight: 600, fontSize: SRC, color: T.sub}}>
      시연용 가짜 저장으로 녹화 · 음악 직접 작곡 · 전주교대 G262701 양연태</div>
    <div style={{position: 'absolute', right: 200, top: 210, width: 360, height: 360, background: '#fff', borderRadius: 24, padding: 20, boxSizing: 'border-box', boxShadow: '0 12px 30px rgba(0,0,0,0.08)'}}><Img src={staticFile(APP_QR)} style={{width: '100%', height: '100%'}} /></div>
    <div style={{position: 'absolute', right: 200, top: 592, width: 360, textAlign: 'center', fontFamily: T.font, fontWeight: 700, fontSize: 36, color: T.ink}}>휴대폰으로 바로 열기</div>
  </Breath></Page>);

/* ---------- 휴대폰 컷 ---------- */
const PhoneCut: React.FC = () => (
  <Page><Breath>
    <div style={{position: 'absolute', left: 260, top: 0, bottom: 0, display: 'flex', alignItems: 'center'}}><Phone src="live/mobile-start.mp4" sec={0.6} h={900} /></div>
    <div style={{position: 'absolute', right: 140, top: 0, bottom: 0, width: 760, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 26}}>
      <Rise><Eyebrow t="끝까지 챙긴 것 · 휴대폰 폭 390" /></Rise>
      <Rise delay={0.3}><Headline align="left" size={58} t={<span>휴대폰에서도,<br />출발 버튼이 첫 화면 안에.</span>} /></Rise>
      <Rise delay={1.2}><Sub align="left" size={34} color={T.ink} t="바꾼 이유 · 태블릿·휴대폰으로 많이 들어와서" /></Rise>
    </div>
  </Breath></Page>);

/* ---------- 장면 ---------- */
const Q = (s: string) => `“${s}”`;
const R1 = 'live2/v10-R1-shop.mp4', R1B = 'live2/v10-R1-f2bcb2e.mp4', R0 = 'live2/v10-R0-bc26f3b.mp4';
const RF = 'live2/v10-R2-forest-enter.mp4', RB = 'live2/v10-R3-forest-battle.mp4';
const SK0 = 'live2/v10-R4-skill-7ab0e51.mp4', SK1 = 'live2/v10-R4-skill-now.mp4';
const SHOP0 = 'live2/v14-shop-before.mp4', MOVE0 = 'live2/v14-move-before.mp4';
const M0 = 'live2/v14-math-2aff548.mp4', M1 = 'live2/v14-math-now.mp4';
const HALL_SEC = 12.6;
const PB_SEC = 3.6;
const KID = T.accent;

type Scene = {key: string; len: number; el: React.ReactNode};
export const SCENES: Scene[] = [
  /* 서막 */
  {key: 'S01', len: 2.667, el: <Page><Breath to={1.02}>
    <div style={{position: 'absolute', left: 0, right: 0, top: 58, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14}}>
      <Rise><Eyebrow t="2026년 10월 13일 · ecc9c9b" /></Rise><Rise delay={0.2}><Headline t="저장소에 남은 첫 화면." /></Rise></div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 250, display: 'flex', justifyContent: 'center'}}>{dev({src: 'stages/init_start.png', drift: 0.04}, 1180)}</div>
  </Breath></Page>},
  {key: 'S02', len: 2.667, el: <F d={{src: 'live2/t10_SKILL.mp4', sec: 0}} />},
  {key: 'S03', len: 5.333, el: <Cmp eye="고치기 전 커밋을 직접 빌드해, 같은 순서로 녹화" head="같은 길을, 두 버전으로 다시 걸었습니다." l={{src: R1B, sec: 10}} r={{src: R1, sec: 11}} tagL="전 · 11월 19일 · f2bcb2e" tagR="후 · 12월 8일 빌드" reason="같은 동작, 다른 버전" zoomAt={99} />},
  /* 아이들 말을 어떻게 들었나 */
  {key: 'FB1', len: 4.0, el: <RL side="R" eye="아이들 말을 어떻게 들었나 · 10월 24일" head="처음엔, ‘의견 보내기’로 받았습니다." sub="운영자 의견 메일 → 메인 화면으로" subAt={1.0} src="7d83a47 → 1ef5adf · 시연 문장·가짜 전송" d={{src: 'live2/feedback-send.mp4', sec: 14}} />},
  {key: 'FB2', len: 3.333, el: <MailScene />},
  {key: 'FB3', len: 3.333, el: <FT eye="11월 23일 · 1d2b8a1" head="광장에 ‘베리숲 우체통’을 세웠습니다." sub="편지로 온 의견은 → 의견 정리표로" d={{src: 'live2/postbox-letter.mp4', sec: PB_SEC, rate: 2.2}} />},
  {key: 'S04', len: 5.333, el: <OpinionTable />},

  /* 1 · 보는 것 — 스킬 효과 */
  {key: 'K1', len: 4.0, el: <RL side="L" eye="1 · 보는 것 — 아이들 의견" eyeColor={KID} head="아이들은 새 스킬을 원했습니다." size={60} src="의견 정리표 ‘칭호 효과·새 스킬’" subAt={1.2} d={{src: SK0, sec: 1.3, rate: 0.6}} tag="전 · 11월 18일" />},
  {key: 'A1', len: 4.667, el: <Prompt eye="AI에게 시킨 말 · 11월 18일" quotes={[Q('스킬 이펙트도 전체적으로 디자인으로 엄청 멋있게'), Q('몬스터들도 진짜 게임에서 나오는 것처럼 수정해.')]} src="docs/AI_PROMPTS.md · 원문 그대로" />},
  {key: 'P1', len: 7.667, el: <Cmp eye="1 · 보는 것 · 같은 자리, 같은 스킬 · 3배 느리게 두 번" head="정답으로 쓰는 스킬에, 마법진과 빛기둥을." l={{src: 'live2/v14-skill-before.mp4', sec: 0, fx: 0.479, fy: 0.47, r: 190, label: '전 · 얇은 고리 하나'}} r={{src: 'live2/v14-skill-now.mp4', sec: 0, fx: 0.479, fy: 0.47, r: 190, label: '여기가 달라요 · 마법진'}} z={2.0} zoomAt={0.4} circleAt={2.4} tagL="전 · 11월 18일 · 7ab0e51" tagR="후 · 12월 8일 빌드" reason="정답의 보상이 눈에 보이게" said={Q('스킬 이펙트도 전체적으로 디자인으로 엄청 멋있게')} />},

  /* 2 · 사는 것 — 상점 물건 */
  {key: 'K2', len: 4.0, el: <RL side="L" eye="2 · 사는 것 — 아이들 의견" eyeColor={KID} head="새 무기를 원했고, 베리를 쓸 곳이 모자랐습니다." size={54} src="의견 정리표 ‘새 직업·무기’ · ‘베리 사용처 부족’" subAt={1.2} d={{src: R1B, sec: 3}} tag="전 · 11월 19일" />},
  {key: 'A2', len: 4.667, el: <Prompt eye="AI에게 시킨 말 · 11월 18일" quotes={[Q('아이템들 전체적인 디자인(특히 옷, 무기)을 더 게임같이 …수정해줘.')]} src="docs/AI_PROMPTS.md · 원문에서 한 부분을 …로 줄임" />},
  {key: 'P2', len: 7.667, el: <Cmp eye="2 · 사는 것 · 같은 가게, 같은 창" head="옷과 무기를, 게임 속 물건처럼." l={{src: SHOP0, sec: 0.93, fx: 0.347, fy: 0.62, r: 170, label: '전 · 납작한 그림 카드'}} r={{src: 'live2/v14-shop-now.mp4', sec: 0, fx: 0.354, fy: 0.76, r: 170, label: '여기가 달라요 · 테두리와 그림'}} z={2.2} zoomAt={2.6} tagL="전 · 11월 19일 · f2bcb2e" tagR="후 · 12월 8일 빌드" reason="게임 속 물건처럼 보이게" said={Q('아이템들 전체적인 디자인(특히 옷, 무기)을 더 게임같이 …수정해줘.')} />},
  {key: 'S11', len: 5.333, el: <C eye="상점 거리 · 지금" head="직접 걸어 들어가, 입어 보고, 삽니다." sub={<span>50,020베리 → <span style={{color: T.accent, fontWeight: 700}}>49,630베리</span></span>} subAt={2.6} d={{src: R1, sec: 22.5}} w={1080} />},

  /* 3 · 걷는 것 — 이동 방식 */
  {key: 'K3', len: 4.0, el: <RL side="L" eye="3 · 걷는 것 — 아이들이 하던 것" eyeColor={KID} head="지도 버튼만 누르면, 어디든 바로 도착했습니다." size={54} src="CHECKLIST ‘이동 방식’ 행" subAt={1.2} d={{src: R0, sec: 7}} tag="전 · 11월 18일" />},
  {key: 'A3', len: 4.667, el: <Prompt eye="AI에게 시킨 말 · 11월 18일" quotes={[Q('지도 버튼으로 그냥 딸깍하고 이동하는게 아니라'), Q('직접 걸어가야하는 시스템으로 바꿔.')]} src="docs/AI_PROMPTS.md · 원문 그대로" />},
  {key: 'P3', len: 7.667, el: <Cmp eye="3 · 걷는 것 · 같은 출발점, 같은 버튼" head="이제는 길만 알려 주고, 직접 걸어갑니다." l={{src: MOVE0, sec: 10.533}} r={{src: R1, sec: 5.267}} zoomAt={99} tagL="전 · 11월 18일 · bc26f3b" tagR="후 · 12월 8일 빌드"
    extraL={<Clock at={1.0} arrive={1.0} done="0초 · 바로 도착" />} extraR={<Clock at={1.0} arrive={6.9} done="5.9초 · 걸어서 도착" now />} reason="스스로 찾아가는 탐험 느낌" said={Q('…그냥 딸깍하고 이동하는게 아니라 직접 걸어가야하는 시스템으로 바꿔.')} />},

  /* 4 · 푸는 것 — 수학 보상: 판단 과정을 길게(P4) */
  {key: 'K4', len: 5.333, el: <RL side="L" eye="4 · 푸는 것 — 아이 의견 · 11월 11일" eyeColor={KID} head={Q('100마리 넘으면 25포센트 줄어드는게 조금 불편해요..')} size={58} src="아이가 보낸 의견 (원문 그대로)" subAt={1.6} d={{src: SK1, sec: 2.4, rate: 0.6}} tag="사냥터 · 하루 100마리 뒤 보상 25%" />},
  {key: 'O4A', len: 4.667, el: <RL side="R" eye="11월 16일 · 아이 의견대로" head="AI에게 감액을 풀게 했습니다." size={60} sub={<span>하루 100마리 뒤 보상 25% → <b style={{color: T.ink}}>계속 100%</b></span>} subAt={1.2} src="CHECKLIST ‘사냥 보상’ 행" d={{src: 'live2/t10_HUNT.mp4', sec: 0, rate: 0.575}} />},
  {key: 'O4B', len: 6.0, el: <C eye="그랬더니" head="아이들은 사냥만 하고, 수학은 풀지 않았습니다." hs={60} d={{src: 'live2/t10_HUNT.mp4', sec: 2.3, rate: 0.575}} tag="CHECKLIST ‘사냥 보상’ 행 · 바꾼 이유 칸" w={1080} />},
  {key: 'D4', len: 7.333, el: <Page><Breath to={1.02}>
    <div style={{position: 'absolute', left: 200, right: 200, top: 0, bottom: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 20}}>
      <Rise><Eyebrow t="11월 21일 · 3333c9e" /></Rise>
      <Rise delay={0.2}><Headline align="left" size={72} t={<span>그래서 다시 정했습니다. <span style={{color: T.accent}}>본질은 수학이니까.</span></span>} /></Rise>
      <div style={{marginTop: 26, borderTop: `1px solid ${T.line}`}}>
        <Rule k="사냥" a="계속 100%" b="하루 100마리 뒤 25% (다시 걸기)" at={1.4} />
        <Rule k="수학 정답" a="숲 단계 보상만" b="한 문제마다 + 레벨×4베리" at={2.4} strong />
      </div>
      <Rise delay={3.4}><Sub align="left" size={SRC} color={T.sub} t="커밋 3333c9e 설명 · Math monsters add level x 4 berries per round" /></Rise>
    </div>
  </Breath></Page>},
  {key: 'E4', len: 4.0, el: <FT eye="수학숲 · 지금" head="수학숲 입구에서, 오늘 갈 숲을 고릅니다." d={{src: RF, sec: 10}} />},
  {key: 'E6', len: 4.0, el: <FT eye="수학숲 · 지금" head="몬스터에게 다가가, 문제를 풉니다." d={{src: RB, sec: 0}} />},
  {key: 'E7', len: 4.0, el: <F d={{src: RB, sec: 8}} from={1.15} to={1.2} />},
  {key: 'P4', len: 7.667, el: <Cmp eye="4 · 푸는 것 · 같은 몬스터, 같은 두 문제" head="수학 정답 보상을, 레벨에 맞게 키웠습니다." l={{src: M0, sec: 23.77, fx: 0.5, fy: 0.70, r: 210, label: '전 · +70베리'}} r={{src: M1, sec: 23.4, fx: 0.584, fy: 0.64, r: 210, label: '여기가 달라요 · +4,940베리'}} z={1.9} zoomAt={3.6} tagL="전 · 11월 20일 · 2aff548" tagR="후 · 12월 8일 빌드" reason="이 게임의 본질은 수학" saidK="다시 정한 것 · 3333c9e" said="수학 한 문제마다 + 레벨×4베리" />},
  {key: 'BIG', len: 4.0, el: <BigNumber />},

  /* 끝까지 챙긴 것 */
  {key: 'FIN1', len: 5.333, el: <RL side="R" eye="AI에게 시킨 말 · 12월 4일" head={<span>“금융의 숲 보면은 절대 이해하기,<br />초등학생이 이해하기 어려운 말로<br />다 돼 있어.”</span>} size={46} lines={[<span>“그리고 별로 참여하고 싶지도<br />않게 돼 있어.”</span>]} src="docs/AI_PROMPTS.md 원문 → 79b7bcf 초3 말로" subAt={2.8} d={{src: 'live2/stock-trade.mp4', sec: 24}} tag="후 · 금융의 숲 주식 거래소" now />},
  {key: 'FIN2', len: 4.0, el: <FT eye="금융의 숲 · 예금·적금" head="예금과 적금으로 베리를 키웁니다." sub="근거 · 학교에서 금융이해력(원칙·인내·책임)을 기른다 — 이동성(2026)" d={{src: 'live2/savings-deposit.mp4', sec: 22}} />},
  {key: 'PH', len: 4.0, el: <PhoneCut />},
  {key: 'EMP', len: 3.333, el: <RL side="R" eye="빈 화면" head="기록이 없을 때도, 다음에 할 일을." size={54} sub="‘아직 모험 기록이 없어요’" subAt={0.8} d={{src: 'shots/empty_rank.png', aspect: 16 / 10, drift: 0.04}} />},
  {key: 'ERR1', len: 2.667, el: <C eye="명예의 전당 · 서버가 열려 있을 때" head="배포 사이트의 실제 랭킹" d={{src: 'live2/hall-of-fame.mp4', sec: HALL_SEC, rate: 0.6}} />},
  {key: 'ERR2', len: 3.333, el: <C eye="명예의 전당 · 서버가 쉴 때" head="랭킹이 안 열려도, 멈추지 않게." d={{src: 'shots10/hall_down.png', aspect: 16 / 10, drift: 0.04}} w={1000} />},

  /* 마무리 */
  {key: 'W3', len: 5.333, el: <Cmp eye="같은 자리 · 같은 걸음" head="같은 자리, 3주의 차이." l={{src: 'live2/v10-rewind-1119.mp4', sec: 0, rate: 0.9}} r={{src: 'live2/v10-rewind-1208.mp4', sec: 0, rate: 0.9}} zoomAt={99} tagL="전 · 11월 19일 · f2bcb2e" tagR="후 · 12월 8일" reason="아이들 의견 15건에서 네 가지" />},
  {key: 'END1', len: 4.0, el: <RL side="L" head={<span>AI는 처음을<br />빠르게 만들어 줍니다.</span>} size={64} d={{src: 'live2/t10_RUNA.mp4', sec: 0}} />},
  {key: 'END2', len: 4.0, el: <Closing />},
  {key: 'CARD', len: 6.0, el: <EndCard />},
];

const LENS = SCENES.map((s) => sec(s.len));
const TOTAL = 5100; // 170.0초 = 음악(bgm_v14.wav) 길이
LENS[LENS.length - 1] += TOTAL - LENS.reduce((a, b) => a + b, 0);
export const P15_FRAMES = TOTAL;

export const Process15: React.FC = () => {
  let at = 0;
  return (
    <AbsoluteFill style={{background: T.bg}}>
      {SCENES.map((s, i) => { const from = at; at += LENS[i]; return <Sequence key={s.key} from={from} durationInFrames={LENS[i]}>{s.el}</Sequence>; })}
      <Audio src={staticFile('audio/bgm_v14.wav')} volume={1} />
    </AbsoluteFill>);
};

/** 정지 화면 확인용: 장면 시작 시각 목록 */
export const P15_STARTS = (() => { let at = 0; return SCENES.map((s, i) => { const r = {key: s.key, at: at / 30, len: LENS[i] / 30}; at += LENS[i]; return r; }); })();
