import type { Save } from './rules';
import { ensureFinanceSociology, BUILD_COST, type CoopBuildKind } from './finance-sociology';
import { buildProp, plantFlower } from './forest-progress';
import { frame, bindFrame, icon, commit, burst } from './forest-view';
import type { FinSocViewHooks } from './budget-ledger-view';

export function showCoopBudget(s:Save,h:FinSocViewHooks & {onCoopChanged?:(choice:CoopBuildKind)=>void},_selectedDonate=0):void {
  const f=ensureFinanceSociology(s); f.builtProps??=[];
  const built=f.builtProps;
  let selected:CoopBuildKind|undefined, message='';
  const names={flowers:'꽃길 벤치',lanterns:'숲 가로등',starter:'새싹 선물 상자'};
  const icons={flowers:'bench',lanterns:'street-lamp',starter:'gift-box'};
  function render() {
    const body=`<div class="ff-cards">${(['flowers','lanterns','starter'] as const).map(k=>`<button class="ff-card ${selected===k?'is-selected':''}" data-build="${k}" aria-pressed="${selected===k}" ${built.includes(k)?'disabled':''}>${icon(icons[k])}<b>${names[k]}</b><span>${built.includes(k)?'완성 ✓':'⭐'+BUILD_COST[k]}</span></button>`).join('')}</div><div class="ff-actions">${selected&&!built.includes(selected)?'<button class="primary" id="coop-build">지어 주세요!</button>':''}${built.length?'<button id="coop-view">숲에서 보기</button>':''}${built.length===3?`<button id="coop-plant" ${(f.flowerBeds??0)>=5?'disabled':''}>꽃 심기 ⭐1 · ${f.flowerBeds??0}/5</button>`:''}</div><p role="status" id="coop-feedback">${message}</p><details><summary>모두의 것</summary><div>누구나 함께 쓰는 물건이에요. 아껴 쓰면 모두 좋아요.</div></details>`;
    h.open(frame(s,'톱톱이 목수 공방','goal','rabbit',message==='짠! 이제 친구들도 여기서 쉴 수 있어요.'?message:'톡톡! 별을 모아 오면 숲에 뭐든 지어 줄게요!',body,!!message),'finsoc-modal');bindFrame(s,h);
    document.querySelectorAll<HTMLButtonElement>('[data-build]').forEach(b=>b.onclick=()=>{
      selected=b.dataset.build as CoopBuildKind;
      const left=BUILD_COST[selected]-(f.forestStars??0);message=left>0?`별이 ${left}개 더 필요해요. 오늘의 부탁을 해 볼까요?`:'';render();
    });
    document.querySelector('#coop-build')?.addEventListener('click',()=>{
      if(!selected)return;
      if(!buildProp(s,selected)){message=`별이 ${Math.max(0,BUILD_COST[selected]-(f.forestStars??0))}개 더 필요해요. 오늘의 부탁을 해 볼까요?`;render();return;}
      commit(s,h);h.onCoopChanged?.(selected);message='짠! 이제 친구들도 여기서 쉴 수 있어요.';render();
      document.querySelector('[data-resident]')?.classList.add('ff-hammer');burst(document.querySelector('#coop-feedback'));
    });
    document.querySelector('#coop-view')?.addEventListener('click',()=>{
      if(h.viewForest)h.viewForest();else document.querySelector<HTMLButtonElement>('[data-close]')?.click();
    });
    document.querySelector('#coop-plant')?.addEventListener('click',()=>{
      if(plantFlower(s)){commit(s,h);h.onCoopChanged?.(f.coopChoice??'flowers');render();burst(document.querySelector('.ff-scene'));}else{message='별이 1개 더 필요해요. 오늘의 부탁을 해 볼까요?';render();}
    });
  } render();
}
