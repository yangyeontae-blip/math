import type { Save } from './rules';
import { ensureFinanceSociology } from './finance-sociology';
import { DREAM_GOALS, canClaimSeedGrant, cancelDreamGoal, chooseDreamGoal, claimDreamGoal, claimSeedGrant, findDreamGoalTemplate, saveIntoDreamGoal, dreamGoalAllAmount, stashEmergencyBerries, withdrawEmergencyBerries } from './budget-ledger';
import { frame, bindFrame, art, icon, esc, commit, act, burst } from './forest-view';

export interface FinSocViewHooks {
  open:(html:string,cls?:string)=>void; persist:()=>void; refresh:()=>void; toast:(msg:string)=>void;
  back?:()=>void; goShop?:(target:'outfit'|'pet'|'room'|'potion'|'ride',itemId?:number)=>void;
  openGoal?:()=>void; openJuice?:()=>void;
  viewForest?:()=>void;
}
export function showSeedBooth(s:Save,h:FinSocViewHooks) { showBudgetLedger(s,h); }
export function showBudgetLedger(s:Save,h:FinSocViewHooks):void {
  const f=ensureFinanceSociology(s), g=f.dreamGoal, eligible=canClaimSeedGrant(s).eligible;
  const reached=!!g&&g.savedBerries>=g.targetBerries, pct=g?Math.min(10,Math.floor(g.savedBerries/g.targetBerries*10)):0;
  let body=eligible?`<div class="ff-quest"><div>베리가 조금 모자라네요. 시작 선물 300베리예요!</div><button class="primary" id="seed-claim-btn">씨앗 선물 받기</button></div>`:'';
  body+='<h3>내 꿈 저금통</h3>';
  if(!g) body+=`<div class="ff-piggy">${icon('piggy-empty')}</div><div class="ff-cards">${DREAM_GOALS.slice(0,3).map(t=>`<button class="ff-card" data-dream-goal="${t.id}"><img src="${import.meta.env.BASE_URL}${t.artPath}" alt=""><b>${esc(t.name)}</b><span>${t.targetBerries}</span></button>`).join('')}</div>`;
  else body+=`<div class="ff-piggy"><img src="${art(reached?'icon-piggy-full':'icon-piggy-empty')}" alt="${reached?'꽉 찬':'빈'} 저금통"><div><b>${esc(g.targetName)}</b><p>${reached?'다 모았어요! 저금통을 열어 봐요.':esc(g.targetName)+'까지 '+(g.targetBerries-g.savedBerries)+'베리 남았어요!'}</p></div></div><div class="ff-meter" role="progressbar" aria-label="꿈 저금통" aria-valuemin="0" aria-valuemax="${g.targetBerries}" aria-valuenow="${g.savedBerries}">${Array.from({length:10},(_,i)=>`<i class="${i<pct?'is-full':''}"></i>`).join('')}</div><div class="ff-actions">${reached?'<button class="primary" id="dream-claim">저금통 열기</button>':[10,50,100].map(n=>`<button class="primary" data-dream-save="${n}" ${s.berries<Math.min(n,g.targetBerries-g.savedBerries)?'disabled':''}>+${n}</button>`).join('')+`<button class="secondary" id="dream-all" ${dreamGoalAllAmount(s)===0?'disabled':''}>목표까지 한 번에 넣기 · ${dreamGoalAllAmount(s).toLocaleString('ko-KR')}베리</button>`}</div><button id="dream-cancel">목표 바꾸기 (모은 베리는 돌려받아요)</button>`;
  body+=`<details><summary>${icon('acorn-vault')} 도토리 금고 · ${f.emergencyBerries}베리</summary><div class="ff-actions"><button data-stash="100" ${s.berries<100?'disabled':''}>금고에 100베리 넣기</button><button id="seed-withdraw-all" ${f.emergencyBerries===0?'disabled':''}>꺼내기</button></div><p>비상금 — 갑자기 일이 생길 때 쓰려고 따로 둔 돈이에요.</p></details>`;
  h.open(frame(s,'밤톨 촌장의 도토리 금고','seed','squirrel','어서 와요! 갖고 싶은 걸 하나 골라 저금통에 모아 봐요.',body),'finsoc-modal'); bindFrame(s,h);
  const rerun=(fn:()=>void)=>act(h,()=>{fn();commit(s,h);showBudgetLedger(s,h);burst(document.querySelector('.ff-piggy'),'●');});
  document.querySelector('#seed-claim-btn')?.addEventListener('click',()=>rerun(()=>{claimSeedGrant(s);}));
  document.querySelectorAll<HTMLButtonElement>('[data-dream-goal]').forEach(b=>b.onclick=()=>rerun(()=>chooseDreamGoal(s,b.dataset.dreamGoal!)));
  document.querySelectorAll<HTMLButtonElement>('[data-dream-save]').forEach(b=>b.onclick=()=>rerun(()=>{saveIntoDreamGoal(s,Number(b.dataset.dreamSave));}));
  document.querySelector('#dream-all')?.addEventListener('click',()=>rerun(()=>{saveIntoDreamGoal(s,Math.max(10,dreamGoalAllAmount(s)));}));
  document.querySelector('[data-stash]')?.addEventListener('click',()=>rerun(()=>stashEmergencyBerries(s,100)));
  document.querySelector('#seed-withdraw-all')?.addEventListener('click',()=>rerun(()=>{withdrawEmergencyBerries(s);}));
  document.querySelector('#dream-cancel')?.addEventListener('click',()=>rerun(()=>{cancelDreamGoal(s);}));
  document.querySelector('#dream-claim')?.addEventListener('click',()=>act(h,()=>{
    const res=claimDreamGoal(s);commit(s,h);
    h.open(frame(s,'내 꿈 저금통','goal','squirrel','다 모았어요! 저금통을 열어 봐요.',`<div class="ff-piggy">${icon('piggy-full')}</div><strong class="ff-equation">원금 ${res.principal} + 응원 선물 ${res.bonus}</strong><button class="primary" id="dream-shop">상점으로 사러 가기</button>`,true),'finsoc-modal');bindFrame(s,h);
    document.querySelector('#dream-shop')?.addEventListener('click',()=>h.goShop?.(res.shopTarget,res.itemId??findDreamGoalTemplate(g!.goalId)?.itemId));
  }));
}
