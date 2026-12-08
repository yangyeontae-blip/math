import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {T, Page, Breath, Rise, Eyebrow, Headline, Sub, Device, Tag} from './kit';

/* v11 시안 정지 화면용(설계 단계). 본편 구현은 Process11.tsx에서 이 배치를 그대로 쓴다. props.shot으로 장면을 고른다. */
export const APP_URL = 'yeontae.com/berryforest';

const QuoteRight: React.FC = () => (<Page><Breath>
  <div style={{position: 'absolute', left: 120, top: 0, bottom: 0, width: 700, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 28}}>
    <Rise><Eyebrow t="AI에게 한 말 · 11월 18일" /></Rise>
    <Rise delay={0.4}><Headline align="left" size={54} t="“지도 버튼으로 그냥 딸깍하고 이동하는게 아니라 직접 걸어가야하는 시스템으로 바꿔.”" /></Rise>
    <Rise delay={1.2}><Sub align="left" size={24} color={T.mute} t="docs/AI_PROMPTS.md · 원문 그대로" /></Rise>
  </div>
  <div style={{position: 'absolute', right: 110, top: 0, bottom: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center'}}>
    <Device src="live2/v10-R1-shop.mp4" sec={6.0} w={880} />
    <Tag t="지금 · 화살표를 따라 걸어갑니다" now />
  </div></Breath></Page>);

const Purchase: React.FC = () => (<Page><Breath>
  <div style={{position: 'absolute', left: 0, right: 0, top: 58, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14}}>
    <Rise><Eyebrow t="상점 거리 · 지금" /></Rise>
    <Rise delay={0.2}><Headline t="직접 걸어 들어가, 입어 보고, 삽니다." /></Rise>
    <Rise delay={3.0}><Sub t={<span>50,020베리 → <span style={{color: T.accent, fontWeight: 700}}>49,630베리</span></span>} /></Rise>
  </div>
  <div style={{position: 'absolute', left: 0, right: 0, top: 282, display: 'flex', justifyContent: 'center'}}>
    <Device src="live2/v10-R1-shop.mp4" sec={22.5} w={1200} />
  </div></Breath></Page>);

const MathSplit: React.FC = () => (<Page><Breath>
  <div style={{position: 'absolute', left: 0, right: 0, top: 58, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14}}>
    <Rise><Eyebrow t="비교 3 · 수학 보상" /></Rise>
    <Rise delay={0.2}><Headline t="수학 정답 보상을 레벨에 맞게 키웠습니다." /></Rise>
  </div>
  <div style={{position: 'absolute', left: 0, right: 0, top: 244, display: 'flex', justifyContent: 'center', gap: 56}}>
    <div><Device src="live2/v10-R3-2aff548.mp4" sec={24.0} w={816} dim /><Tag t="전 · 11월 20일 · 2aff548" /></div>
    <div><Device src="live2/v10-R3-forest-battle.mp4" sec={24.0} w={816} /><Tag t="지금 · 3333c9e 11월 21일 · bfe3946 12월 1일" now /></div>
  </div>
  <div style={{position: 'absolute', left: 0, right: 0, top: 836, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18}}>
    <Rise delay={1.5}><div style={{fontFamily: T.font, fontWeight: 700, fontSize: 60, letterSpacing: -1.5, color: T.mute}}>+70베리 <span style={{fontWeight: 500}}>→</span> <span style={{color: T.accent}}>+4,940베리</span></div></Rise>
    <Rise delay={2.4}><Sub size={28} t="몬스터 문제 2개를 풀었을 때 · 바꾼 이유: 이 게임의 본질은 수학이니까" /></Rise>
  </div></Breath></Page>);

const EndCard: React.FC = () => (<Page><Breath to={1.02}>
  <div style={{position: 'absolute', left: 200, top: 170, width: 70, height: 70}}><Img src={staticFile('shots/berry.png')} style={{width: '100%', height: '100%', objectFit: 'contain'}} /></div>
  <div style={{position: 'absolute', left: 200, top: 262}}><Headline align="left" size={92} t="베리의 숲 모험학교" /></div>
  <div style={{position: 'absolute', left: 204, top: 390}}><Sub align="left" size={44} color={T.accent} t={APP_URL} /></div>
  <div style={{position: 'absolute', left: 204, top: 520, display: 'flex', gap: 90}}>
    {[['4', '고치기 전과 후', '이전 커밋을 직접 빌드해 녹화'], ['4', 'AI에게 한 말 원문', 'docs/AI_PROMPTS.md'], ['14', '고친 날', '11월 19일 ~ 12월 8일']].map(([n, a, b], i) => (
      <Rise key={n} delay={0.6 + i * 0.5}><div style={{borderTop: `1px solid ${T.line}`, paddingTop: 22, width: 300}}>
        <div style={{fontFamily: T.font, fontWeight: 700, fontSize: 84, letterSpacing: -3, color: T.ink, lineHeight: 1}}>{n}</div>
        <div style={{marginTop: 14, fontFamily: T.font, fontWeight: 600, fontSize: 28, color: T.ink}}>{a}</div>
        <div style={{marginTop: 6, fontFamily: T.font, fontWeight: 500, fontSize: 22, color: T.mute}}>{b}</div></div></Rise>))}
  </div>
  <div style={{position: 'absolute', left: 204, top: 900, fontFamily: T.font, fontWeight: 500, fontSize: 21, color: T.mute, lineHeight: 1.7}}>
    예전 주소 yangyeontae-blip.github.io/math 도 열립니다 · 영상 코드는 저장소 video 폴더<br />
    시연 화면은 시연용 가짜 저장으로 녹화했습니다 · 배경 음악: GarageBand Apple Loops로 만듦 · 전주교대 G262701 양연태</div>
  <div style={{position: 'absolute', right: 200, top: 250, width: 300, height: 300, background: '#fff', borderRadius: 20, padding: 22, boxSizing: 'border-box', boxShadow: '0 1px 0 rgba(0,0,0,0.04)'}}><Img src={staticFile('qr-berryforest.png')} style={{width: '100%', height: '100%'}} /></div>
  <div style={{position: 'absolute', right: 200, top: 572, width: 300, textAlign: 'center', fontFamily: T.font, fontWeight: 500, fontSize: 22, color: T.mute}}>휴대폰으로 바로 열기</div>
</Breath></Page>);

export const Draft11: React.FC<{shot: string}> = ({shot}) => (
  shot === 'S05' ? <QuoteRight /> : shot === 'S11' ? <Purchase /> : shot === 'S19' ? <MathSplit /> : <EndCard />);
