import type { Save } from './rules';
import { ensureFinanceSociology, STICKER_IDS, type CoopBuildKind } from './finance-sociology';
import { canClaimSeedGrant, claimSeedGrant, testUmbrellaEmergency } from './budget-ledger';
import { questStatus, claimForestQuest, forestStage } from './forest-progress';
import { showBudgetLedger, type FinSocViewHooks } from './budget-ledger-view';
import { showJuiceShop } from './juice-shop-view';
import { showCriticalDetective } from './critical-finance-view';
import { showCoopBudget } from './coop-budget-view';
import { showTeacherFinanceGuide } from './teacher-finance';
import { frame, bindFrame, art, icon, esc, commit, act, burst } from './forest-view';

export interface FinanceHubHooks extends FinSocViewHooks {
  inFinanceForest:()=>boolean; enterForest:()=>void;
  guideBooth:(booth:'seed'|'goal'|'juice'|'detective'|'coop')=>void;
  onCoopChanged:(choice:CoopBuildKind)=>void; openReport:()=>void;
}
const stickerNames=['베리 동전','도토리 금고','빈 저금통','꽉 찬 저금통','오렌지 주스','베리 주스','블루베리 주스','돋보기','단서 쪽지','벤치','가로등','선물 상자','별 스티커'];
const stickerHints=['금융의 숲에서 처음 베리 벌기','비상금 100베리 넣기','꿈 목표 고르기','목표 다 모으기','햇살 날씨에 처음 팔기','산들바람 날씨에 처음 팔기','비 오는 날씨에 처음 팔기','첫 사건 해결','오늘의 쪽지 5번','공방에서 벤치 짓기','공방에서 가로등 짓기','공방에서 선물 상자 짓기','오늘의 부탁 처음 끝내기'];
export function showFinanceSociologyHub(s:Save,h:FinanceHubHooks):void {
  const f=ensureFinanceSociology(s), sub:FinSocViewHooks={...h,back:()=>showFinanceSociologyHub(s,h),openGoal:()=>showBudgetLedger(s,sub),openJuice:()=>showJuiceShop(s,sub)};
  const openBooth=(id:'seed'|'goal'|'juice'|'detective'|'coop')=>{
    if(id==='seed'||id==='goal')showBudgetLedger(s,sub);
    else if(id==='juice')showJuiceShop(s,sub);
    else if(id==='detective')showCriticalDetective(s,sub);
    else showCoopBudget(s,{...sub,onCoopChanged:h.onCoopChanged});
  };
  const q=questStatus(s);
  if(!f.tutorialDone) {
    tutorial(q.claimed?4:q.ready?3:0);return;
  }
  if(f.pendingShower&&!f.emergencyTested) {
    f.pendingShower=false;commit(s,h);
    h.open(frame(s,'갑자기 소나기!','seed','squirrel','앗, 우산이 찢어졌어요!',`<div class="ff-rain"></div><button class="primary" id="shower-fix">금고에서 꺼내 고치기</button>`),'finsoc-modal');bindFrame(s,sub);
    document.querySelector('#shower-fix')?.addEventListener('click',()=>{
      const res=testUmbrellaEmergency(s);commit(s,h);
      const msg=res.prepared?res.message:'금고가 비었어요. 다음엔 조금 남겨 둬요.';
      document.querySelector('.ff-bubble')!.textContent=msg;document.querySelector('#shower-fix')?.remove();document.querySelector('.ff-rain')?.remove();burst(document.querySelector('.ff-chat'),'♥');
    });return;
  }
  renderHub();
  function renderHub() {
    const q=questStatus(s), count=f.stickers?.length??0;
    const props=(f.builtProps??[]).map(k=>icon({flowers:'bench',lanterns:'street-lamp',starter:'gift-box'}[k])).join('');
    const booths=[['juice','bear','꿀꺽이 주스 가게'],['detective','fox','살구 탐정 사무소'],['seed','squirrel','밤톨 촌장의 도토리 금고'],['coop','rabbit','톱톱이 목수 공방']] as const;
    const active=['juice','detective','seed','detective','juice'][q.id];
    const body=`<div class="ff-hub-map" data-stage="${Math.floor(count/3)}" style="background-image:url('${art('hub-bg')}')"><div class="ff-flora" aria-hidden="true">${count>=3?Array.from({length:count>=9?12:5},(_,i)=>`<i style="--i:${i}">❀</i>`).join(''):''}${count>=6?'<span class="ff-butterflies">🦋</span>':''}${count>=12?Array.from({length:9},(_,i)=>`<span class="ff-firefly" style="--i:${i}"></span>`).join(''):''}</div><b class="ff-growth">${forestStage(count)} · 스티커 ${count}/13</b><div class="ff-props">${props}${'❀'.repeat(f.flowerBeds??0)}</div><div class="ff-booths">${booths.map(([id,who,name])=>`<button class="ff-booth ${!q.claimed&&id===active?'is-selected':''}" data-hub-open-booth="${id}"><img src="${art(who+((f.hearts?.[who]?.n??0)>=3?'-happy':'-default'))}" alt=""><b>${name}</b></button>`).join('')}</div></div><div class="ff-quest"><div><b>오늘의 숲 부탁</b><p>${q.claimed?'내일 또 부탁할게요. 잘 쉬어요!':esc(q.text)}</p><span>${q.value}/${q.target}</span></div>${q.claimed?'':q.ready?'<button class="primary" id="quest-claim">부탁 완료 · +30베리 ⭐1</button>':`<button class="primary" data-hub-open-booth="${active}">부탁하러 가기</button>`}</div><div class="ff-actions"><button id="hub-stickers">${icon('star-sticker')} 스티커북 ${count}/13</button>${!h.inFinanceForest()?'<button id="hub-enter-forest">숲에서 걷기</button>':''}${s.teacherMode?'<button id="hub-open-teacher">교사용 4차시 가이드</button>':''}</div>`;
    h.open(frame(s,'금융의 숲','hub-bg','owl',q.claimed?'부엉! 약속을 지켰네요. 별 하나 받아요!':'부엉! 오늘도 숲을 부탁해요.',body,q.claimed).replace('ff2"','ff2 ff-hub"'),'finsoc-modal');bindFrame(s,h);
    document.querySelectorAll<HTMLButtonElement>('[data-hub-open-booth]').forEach(b=>b.onclick=()=>openBooth(b.dataset.hubOpenBooth as 'seed'));
    document.querySelector('#quest-claim')?.addEventListener('click',()=>{if(claimForestQuest(s)){commit(s,h);renderHub();burst(document.querySelector('.ff-chat'));}});
    document.querySelector('#hub-stickers')?.addEventListener('click',stickers);
    document.querySelector('#hub-enter-forest')?.addEventListener('click',h.enterForest);
    document.querySelector('#hub-open-teacher')?.addEventListener('click',()=>showTeacherFinanceGuide(s,{...sub,openBooth}));
  }
  function stickers() {
    const body=`<div class="ff-stickers">${STICKER_IDS.map((id,i)=>`<div class="ff-sticker ${f.stickers?.includes(id)?'':'is-locked'}">${icon(id)}<b>${stickerNames[i]}</b>${f.stickers?.includes(id)?'<span>모았어요 ✓</span>':`<span>어떻게 얻을까?</span><small>${stickerHints[i]}</small>`}</div>`).join('')}</div>`;
    h.open(frame(s,'스티커북','coop','owl','부엉! 오늘도 숲을 부탁해요.',body),'finsoc-modal');bindFrame(s,sub);
  }
  function tutorial(step:number) {
    const eligible=canClaimSeedGrant(s).eligible;
    const speech=step===0?'부엉! 금융의 숲에 온 걸 환영해요!':step===1?(eligible?'베리가 모자라면 시작 선물을 줄게요.':'벌써 베리가 넉넉하네요!'):step===2?'첫 부탁이에요. 꿀꺽이 가게에서 주스 1번 팔아 주세요.':step===3?'부엉! 약속을 지켰네요. 별 하나 받아요!':'별을 모으면 톱톱이 목수가 숲에 벤치를 지어 줘요. 별 2개면 돼요!';
    const who=step===1?'squirrel':step===2?'bear':'owl';
    const body=step===4?`<div class="ff-cards">${icon('bench')}${icon('street-lamp')}${icon('gift-box')}</div><button class="primary" id="tutorial-next">숲으로 가기</button>`:`<button class="primary" id="tutorial-next">${step===0?'안녕하세요!':step===1?(eligible?'씨앗 선물 받기':'다음'):step===2?'꿀꺽이 가게로 가기':'부탁 완료 · +30베리 ⭐1'}</button>`;
    h.open(frame(s,'금융의 숲',step===1?'seed':'hub-bg',who,speech,body,step>=3).replace('ff2"','ff2 ff-tutorial"').replace('</section>','<button class="ff-skip" id="tutorial-skip">나중에 볼래요</button></section>'),'finsoc-modal');
    bindFrame(s,sub);
    document.querySelector('#tutorial-next')?.addEventListener('click',()=>act(h,()=>{
      if(step===0)tutorial(1);
      else if(step===1){if(eligible)claimSeedGrant(s);commit(s,h);tutorial(2);}
      else if(step===2)showJuiceShop(s,sub);
      else if(step===3){claimForestQuest(s);commit(s,h);tutorial(4);burst(document.querySelector('.ff-chat'));}
      else {f.tutorialDone=true;commit(s,h);renderHub();}
    }));
    document.querySelector('#tutorial-skip')?.addEventListener('click',()=>{f.tutorialDone=true;commit(s,h);renderHub();});
  }
}
