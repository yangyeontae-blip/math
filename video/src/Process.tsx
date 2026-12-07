import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, OffthreadVideo} from 'remotion';
import durations from './durations.json';
import {Caption, Tag, Shot, Page, FadeIn, FONT, C} from './common';

export const FPS = 30;
const GAP = 1.2; // 장면 사이 여백(초)
export const KEYS = Object.keys(durations) as (keyof typeof durations)[];
export const sceneFrames = (k: keyof typeof durations) => Math.round((durations[k] + GAP) * FPS);
export const PROCESS_FRAMES = KEYS.reduce((a, k) => a + sceneFrames(k), 0);

const Big: React.FC<{text: string; size?: number; color?: string}> = ({text, size = 96, color = C.ink}) => (
  <div style={{fontFamily: FONT, fontWeight: 700, fontSize: size, color, textAlign: 'center', lineHeight: 1.3, wordBreak: 'keep-all', padding: '0 120px'}}>{text}</div>
);
const Row: React.FC<{children: React.ReactNode}> = ({children}) => (
  <div style={{display: 'flex', gap: 40, alignItems: 'flex-start', justifyContent: 'center', marginBottom: 170}}>{children}</div>
);
const Small: React.FC<{text: string}> = ({text}) => (
  <div style={{position: 'absolute', right: 50, top: 44, fontFamily: FONT, fontWeight: 300, fontSize: 26, color: '#9a9a8a', maxWidth: 760, textAlign: 'right'}}>{text}</div>
);

type SceneProps = {k: keyof typeof durations};
const scenes: Record<string, React.FC> = {
  v01: () => (<Page><Big text="수학 문제를 풀 의욕이 없었다" /><Caption text="그래서 문제를 풀어야 모험이 이어지는 게임 「베리의 숲 모험학교」를 만들었습니다" size={46} /></Page>),
  v02: () => (<Page dark><Row><div style={{width: 1000, height: 560, borderRadius: 20, overflow: 'hidden'}}><OffthreadVideo src={staticFile('live/pc-play.mp4')} muted style={{width: '100%'}} /></div>
      <div style={{width: 640, textAlign: 'center'}}><FadeIn><div style={{fontFamily: FONT, fontWeight: 700, fontSize: 150, color: C.gold}}>152건</div><div style={{fontFamily: FONT, fontSize: 38, color: '#fff'}}>게임 안 「의견 보내기」로 모은 아이들 의견</div></FadeIn></div></Row>
      <Caption text="2,000명 넘게 접속 · 닷새마다 묶어 고치고 PC·휴대폰에서 검사 후 배포" size={44} /></Page>),
  v03: () => (<Page><Row><Shot src="stages/init_plaza.png" label="10/13 첫 기록" w={560} h={320} /><Shot src="stages/mid_plaza.png" label="11/9" w={560} h={320} /><Shot src="stages/now_plaza.png" label="지금" w={560} h={320} /></Row>
      <Caption text="같은 광장이 이렇게 달라졌습니다" /></Page>),
  v04: () => (<Page><Row><Shot src="shots/before_start.png" label="11/18 전" w={760} h={430} /><Shot src="shots/after_start.png" label="지금" w={760} h={430} /></Row>
      <Tag text="AI에게 한 말: 「A안 ㄱㄱ」" /><Small text="버튼 글자 대비 1.9 → 5.31 · CHECKLIST 디자인 「첫 화면 구성」" /><Caption text="친구와 학년, 이름만 고르면 바로 출발" /></Page>),
  v05: () => (<Page><Row><Shot src="shots/after_shop.png" label="광장 상점거리" w={900} h={500} />
      <div style={{width: 700, fontFamily: FONT, fontSize: 44, color: C.ink, lineHeight: 1.5, wordBreak: 'keep-all'}}><FadeIn><div style={{color: C.berry, fontWeight: 700}}>아이 의견 11/10</div>「다른 사람에게 베리를 줄 수 있는 기능」</FadeIn></div></Row>
      <Tag text="AI에게 한 말: 「광장에서 거래할 수 있도록 거래기능을 만들어줘. (거래할때마다 수수료 1퍼)」" /><Small text="커밋 58dcd72" /><Caption text="그래서 광장 거래를 만들게 했습니다" /></Page>),
  v06: () => (<Page dark><Row><div style={{width: 820, height: 460, borderRadius: 20, overflow: 'hidden'}}><OffthreadVideo src={staticFile('live/walk_before.mp4')} muted style={{width: '100%'}} /></div>
      <div style={{width: 820, height: 460, borderRadius: 20, overflow: 'hidden'}}><OffthreadVideo src={staticFile('live/walk_after.mp4')} muted style={{width: '100%'}} /></div></Row>
      <Tag text="AI에게 한 말: 「지도 버튼으로 그냥 딸깍하고 이동하는게 아니라 직접 걸어가야하는 시스템으로 바꿔.」" /><Small text="커밋 7f3b908" /><Caption text="순간이동 대신, 화살표를 따라 직접 걸어가기" /></Page>),
  v07: () => (<Page><Row><Shot src="shots/combat_before.png" label="전" w={760} h={430} /><Shot src="shots/combat_after.png" label="후" w={760} h={430} /></Row>
      <Tag text="AI에게 한 말: 「스킬 이펙트도 전체적으로 디자인으로 엄청 멋있게」" /><Caption text="정답의 보상이 눈에 보여야 한 문제 더 풉니다" /></Page>),
  v08: () => (<Page><Row><Shot src="shots/xmas.png" label="11/26 크리스마스 광장" w={820} h={460} />
      <div style={{width: 760, fontFamily: FONT, fontSize: 42, lineHeight: 1.6, color: C.ink, wordBreak: 'keep-all'}}><FadeIn>10/29 「집에서 의자에 앉는 기능」 → 1시간 38분<br/>11/17 「안내판이 거슬려요」 → 11/20<br/>우리 반 아이들 점심시간 의견 → 크리스마스 광장<br/>12/2 눈 내리게 해 주세요 → 확률 58% → 78%</FadeIn></div></Row>
      <Caption text="아이들 의견이 바로 게임이 되었습니다" /></Page>),
  v09: () => (<Page><div style={{display: 'flex', gap: 28, marginBottom: 190}}>
      {[['10/27', '100마리 뒤 보상 25%'], ['11/16', '아이 의견 → 풀기'], ['그 뒤', '사냥만 하고 수학은 건너뜀'], ['11/21', '물약은 수학으로 + 사냥 한도']].map(([a, b]) => (
        <div key={a} style={{width: 420, padding: 30, borderRadius: 22, background: '#fff', boxShadow: '0 6px 20px #0002', fontFamily: FONT}}>
          <div style={{fontWeight: 700, fontSize: 44, color: C.green}}>{a}</div><div style={{fontSize: 34, marginTop: 12, wordBreak: 'keep-all'}}>{b}</div></div>))}</div>
      <Tag text="AI에게 한 말: 「100마리 넘게 잡는 건 과하다. 수학을 풀 수 있도록 유도하라」" /><Small text="커밋 19aabe1 → 3333c9e" />
      <Caption text="의견도 AI도 그대로 따르지 않고, 본질은 수학" /></Page>),
  v10: () => (<Page><Row><Shot src="shots/m_start.png" label="휴대폰 첫 화면" w={300} h={460} /><Shot src="shots/empty_rank.png" label="빈 순위" w={600} h={460} /><Shot src="shots/offline.png" label="인터넷 끊김" w={600} h={460} /></Row>
      <Caption text="어디서든, 고장 나도 친절하게" /></Page>),
  v11: () => (<Page dark><div style={{display: 'flex', flexDirection: 'column', gap: 26, marginBottom: 150}}>
      {['「여기서 수학을 5학년꺼 까지 했어. 2학년이야」', '「수학 문제도 같이 있어서 부모님이 뭐라고 안 해요」', '「이거 집에서 겁나 많이 해요」'].map((t, i) => (
        <FadeIn key={t} delay={i * 40}><div style={{fontFamily: FONT, fontWeight: 700, fontSize: 56, color: '#fff', wordBreak: 'keep-all', textAlign: 'center', padding: '0 140px'}}>{t}</div></FadeIn>))}</div>
      <Caption text="의욕이 없던 아이들이 이렇게 말합니다" /></Page>),
  v12: () => (<Page><Big text="아이들 의견이 가장 좋은 설계도였습니다" size={80} />
      <div style={{fontFamily: FONT, fontSize: 36, marginTop: 40, color: C.ink, textAlign: 'center', lineHeight: 1.6}}>https://yangyeontae-blip.github.io/math/<br/>청주 경산초등학교 · 전주교대 혁신미래교육전공 G262701 양연태</div></Page>),
};

export const Process: React.FC = () => {
  let at = 0;
  return (
    <AbsoluteFill>
      {KEYS.map((k) => {
        const from = at; const len = sceneFrames(k); at += len;
        const S = scenes[k];
        return (
          <Sequence key={k} from={from} durationInFrames={len}>
            <S /><Audio src={staticFile(`narration/${k}.wav`)} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
