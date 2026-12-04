import type { Save } from './rules';
import type { FinSocViewHooks } from './budget-ledger-view';
import { ensureFinanceSociology } from './finance-sociology';
import { currentJuiceMood, juiceRunsRemaining, runJuiceShopBatch } from './juice-shop';
import { frame, bindFrame, art, commit, act, burst, ding } from './forest-view';

export function showJuiceShop(s:Save,h:FinSocViewHooks):void {
  const mood=currentJuiceMood(s);
  let revealed=false, price:25|35|55|undefined, result:ReturnType<typeof runJuiceShopBatch>|undefined, served=0;
  const flavor={hot:'citrus',breezy:'berry',rainy:'blueberry'}[mood.id];
  function render() {
    const r=result?.receipt;
    const speech=r ? (r.profit>=0 ? `와! 5잔 중 ${r.sold}잔 팔았어요. ${r.profit}베리 남았어요!` : `앗, ${-r.profit}베리 손해예요. 다음엔 값을 바꿔 볼까요?`) : !revealed ? '음~ 오늘은 무슨 날씨일까? 카드를 뒤집어 봐요.' : mood.hint;
    let body='';
    if(!r) body=`<button class="ff-weather" id="juice-weather">${revealed?mood.icon+' '+mood.title:'날씨 카드 뒤집기'}</button>${revealed?`<div class="ff-cards">${([25,35,55] as const).map(p=>`<button class="ff-price ${p===price?'is-selected':''}" aria-pressed="${p===price}" data-juice-price="${p}">${p}<small> 베리</small></button>`).join('')}</div><div class="ff-actions"><button class="primary" id="juice-open" ${!price||juiceRunsRemaining(s)===0||s.berries<100?'disabled':''}>주스 5잔 만들기 (100베리)</button></div>`:''}<p>${juiceRunsRemaining(s)===0?'오늘 과일을 다 썼어요. 내일 또 와요!':s.berries<100?'재료값 100베리가 필요해요. 도토리 금고에 가 볼까요?':'재료값은 100베리. 잘 팔면 더 많이 돌아와요.'}</p>`;
    else body=`<div class="ff-customers">${Array.from({length:5},(_,i)=>`<div class="ff-customer ${i>=r.sold?'is-left':''}"><img src="${art(['squirrel','rabbit','fox','owl','bear'][i]+'-default')}" alt="손님 ${i+1}">${i<r.sold?`<button class="ff-cup" data-cup="${i}" aria-label="손님 ${i+1}에게 주스 건네기"><img src="${art('icon-juice-'+flavor)}" alt="주스"></button>`:'<span>너무 비싸요~</span>'}</div>`).join('')}</div><div id="juice-receipt" class="ff-receipt" ${served<r.sold?'hidden':''}><h3>영수증</h3><strong class="ff-equation">${r.revenue} − ${r.cost} = ${r.profit}</strong>${result!.leftoverBerries?'<p>이웃에게 나눠 10베리씩 받았어요</p>':''}${result!.isBestPrice?'<p>딱 맞는 값! 곰돌이가 별을 줬어요.</p>':''}<div class="ff-actions"><button class="primary" id="juice-return">오늘의 부탁 보러 가기</button>${juiceRunsRemaining(s)>0?'<button id="juice-again">한 번 더 팔기</button>':''}</div></div>`;
    body+='<details><summary>이익</summary><div>판 돈에서 쓴 돈을 빼고 남은 돈이에요.</div></details>';
    if(!ensureFinanceSociology(s).tutorialDone) body+='<button class="ff-skip" id="juice-skip">나중에 볼래요</button>';
    h.open(frame(s,'곰돌이 주스 가게','juice','bear',speech,body,!!r),'finsoc-modal');
    bindFrame(s,h);
    document.querySelector('#juice-skip')?.addEventListener('click',()=>{ensureFinanceSociology(s).tutorialDone=true;commit(s,h);h.back?.();});
    document.querySelector('#juice-weather')?.addEventListener('click',()=>{revealed=true;render();});
    document.querySelectorAll<HTMLButtonElement>('[data-juice-price]').forEach(b=>b.onclick=()=>{price=Number(b.dataset.juicePrice) as 25|35|55;render();});
    document.querySelector('#juice-open')?.addEventListener('click',()=>act(h,()=>{
      result=runJuiceShopBatch(s,price!); commit(s,h); render(); burst(document.querySelector('.ff-top'),'●');
    }));
    document.querySelectorAll<HTMLButtonElement>('[data-cup]').forEach(b=>b.onclick=()=>{
      if(b.disabled)return; b.disabled=true; b.querySelector('img')!.src=art('icon-berry-coin'); served++; burst(b,'●');ding(s);
      if(served>=result!.receipt.sold) { document.querySelector<HTMLElement>('#juice-receipt')!.hidden=false; document.querySelector('[data-resident] img')?.setAttribute('src',art('bear-happy')); }
    });
    document.querySelector('#juice-return')?.addEventListener('click',()=>h.back?.());
    document.querySelector('#juice-again')?.addEventListener('click',()=>showJuiceShop(s,h));
  }
  render();
}
