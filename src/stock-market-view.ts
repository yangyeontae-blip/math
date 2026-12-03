import type {Save} from './rules';
import {STOCKS,tradeStock,type MarketQuote} from './stock-market';
import {fetchMarketQuote} from './market-client';
import {financeHero} from './finance-ui';
import './stock-market.css';

type Hooks={open:(html:string,cls?:string)=>void;persist:()=>void;refresh:()=>void;toast:(s:string)=>void};
const n=(v:number)=>v.toLocaleString('ko-KR');
const signed=(v:number)=>(v>0?'+':'')+n(v);
const profit=(v:number)=>v>0?`이익 ${n(v)}베리`:v<0?`손해 ${n(-v)}베리`:'이익·손해 없이 같아요';
const changeText=(v:number)=>v>0?`${n(v)}베리 올랐어요`:v<0?`${n(-v)}베리 내렸어요`:'직전과 같아요';
let viewSerial=0;
const quote=fetchMarketQuote;

function chart(q:MarketQuote,id:number){
 const x=(i:number)=>12+i*276/Math.max(1,q.history.length-1),y=(p:number)=>90-(p-40)*.55;
 const points=q.history.map((h,i)=>`${x(i)},${y(h.prices[id])}`).join(' ');
 return `<div class="stock-chart"><span class="finance-caption">가격의 발자국 · 최근 7일</span><svg viewBox="0 0 300 105" role="img" aria-label="최근 7일 가격, 왼쪽이 이전 가격이고 오른쪽이 현재 가격">
 <path d="M12 24H288M12 57H288M12 90H288" fill="none" stroke="#dedfc9" stroke-dasharray="3 5"/><polyline points="${points}" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5"/>
 ${q.history.map((h,i)=>`<a href="#stock-history-${id}-${i}" aria-label="${n(h.prices[id])}베리 가격 기록 읽기"><circle cx="${x(i)}" cy="${y(h.prices[id])}" r="4" fill="currentColor"><title>${n(h.prices[id])}베리 · ${h.news?.[id]?.headline??'가격 기록'}</title></circle></a>`).join('')}</svg>
 <div class="stock-chart-axis" aria-hidden="true"><span>이전</span><span>지금</span></div><details><summary>가격 기록 읽기</summary>${q.history.map((h,i)=>`<p id="stock-history-${id}-${i}">${new Date(h.at).toLocaleString('ko-KR',{timeZone:'Asia/Seoul'})} · ${n(h.prices[id])}베리${h.news?.[id]?' · '+h.news[id].headline:''}</p>`).join('')}</details></div>`;
}

export async function showStockMarket(s:Save,h:Hooks){
 const serial=++viewSerial;const current=()=>{const panel=document.querySelector('.stock-paper');return serial===viewSerial&&!!panel&&(panel.closest('dialog')?.open??true);};
 h.open(`<section class="stock-paper finance-paper">${financeHero('market')}<div class="finance-content"><p class="finance-message" role="status">오늘 주식 값을 보고 있어요…</p><button class="finance-leave" data-close>돌아가기</button></div></section>`,'stock-modal');
 let q:MarketQuote;
 try{q=await quote();}catch(e){if(!current())return;h.open(`<section class="stock-paper finance-paper">${financeHero('market')}<div class="finance-content"><p class="finance-message" role="alert">${(e as Error).message}</p><div class="stock-offline">${STOCKS.map((v,i)=>`<p><b>${v.name}</b><span>${n(s.market.holdings[i].quantity)}주 · 살 때 쓴 베리 ${n(s.market.holdings[i].cost)}</span></p>`).join('')}</div><button class="finance-leave" data-close>돌아가기</button></div></section>`,'stock-modal');return;}
 if(!current())return;
 let selected=0;
 const render=()=>{
 const total=s.market.holdings.reduce((a,v)=>a+v.cost,0),value=s.market.holdings.reduce((a,v,i)=>a+v.quantity*q.prices[i],0);
 const own=s.market.holdings[selected],shop=STOCKS[selected],price=q.prices[selected];
 h.open(`<section class="stock-paper finance-paper">${financeHero('market')}<div class="finance-content">
 <div class="stock-balance finance-wallet"><div><span>지금 쓸 수 있는 베리</span><strong>${n(s.berries)}<small>베리</small></strong></div><div><span>가진 주식을 지금 모두 팔면</span><strong>${n(value)}<small>베리</small></strong><small>${total?profit(value-total):'아직 가진 주식이 없어요'}</small></div></div>
 <p class="stock-howto"><b>① 가게 고르기</b><span>→</span><b>② 수량 적기</b><span>→</span><b>③ 확인하기</b></p>
 <div class="stock-board-title"><h3>가게별 1주 가격</h3><button type="button" data-stock-refresh>새 값 보기</button></div>
 <div class="stock-grid" aria-label="가게별 1주 가격 비교">${STOCKS.map((v,i)=>{const change=q.prices[i]-(q.history.at(-2)?.prices[i]??q.prices[i]);return `<article data-shop="${i}" class="${i===selected?'is-selected':''}"><button type="button" class="stock-select" data-stock-select="${i}" aria-pressed="${i===selected}" aria-controls="stock-detail"><img class="stock-shop-art" src="${import.meta.env.BASE_URL}art/stock-market/${v.art}" alt="" width="768" height="512" decoding="async"><span class="stock-pick-name">${v.name}</span><strong aria-label="1주 ${n(q.prices[i])}베리">${n(q.prices[i])}<small>베리</small></strong><span class="stock-change" data-direction="${change>0?'rise':change<0?'fall':'steady'}">${changeText(change)}</span><span class="stock-pick-own">${n(s.market.holdings[i].quantity)}주 보유${i===selected?' · 선택':''}</span></button></article>`;}).join('')}</div>
 <section class="stock-detail" id="stock-detail" aria-label="선택한 가게 거래"><header class="stock-detail-head"><div><span class="finance-caption">이 가게와 거래해요</span><h3 tabindex="-1">${shop.name}</h3></div><strong>1주 ${n(price)}베리</strong></header>
 <div class="stock-detail-layout"><div class="stock-position"><h4>내 주식 살펴보기</h4><dl class="stock-holding"><div><dt>가지고 있는 주식</dt><dd>${n(own.quantity)}<small>주</small></dd></div><div><dt>살 때 쓴 베리</dt><dd>${n(own.cost)}<small>베리</small></dd></div></dl><p class="stock-profit"><span>지금 전부 팔면 ${n(own.quantity*price)}베리</span><b>${own.quantity?profit(own.quantity*price-own.cost):'아직 이 가게 주식이 없어요'}</b></p></div>
 <div class="stock-trade"><span class="stock-order-title">나의 거래 주문서</span><label for="stock-q-${selected}">몇 주를 거래할까요?</label><div class="stock-quantity"><input type="number" id="stock-q-${selected}" min="1" max="25000" step="1" value="1" inputmode="numeric"><span aria-hidden="true">주</span></div><div class="stock-quick" aria-label="거래 수량 빠르게 고르기">${[1,5,10].map(v=>`<button type="button" data-stock-quantity="${v}">${v}주</button>`).join('')}</div><p class="stock-order-preview" aria-live="polite"></p><div class="stock-actions"><button class="primary" data-stock="${selected}" data-buy="1">사기</button><button class="secondary" data-stock="${selected}" data-buy="0">팔기</button></div><p class="stock-trade-help"></p></div></div>
 <div id="stock-confirm" class="finance-confirm" role="status"></div>
 <details class="stock-more" data-stock-more><summary>가격 그래프와 가게 이야기 펼치기</summary>${chart(q,selected)}<p class="stock-range">1주를 평균 ${own.quantity?n(own.cost/own.quantity):'0'}베리 · 이 가게의 가격 범위 ${shop.min}~${shop.max}베리</p><div class="stock-vision"><small>우리 가게의 꿈</small><p>${shop.vision}</p></div>${q.news?.[selected]?`<div class="stock-story"><small>가게에서 온 편지</small><b>${q.news[selected].headline}</b><p>${q.news[selected].body}</p></div>`:''}</details>
 </section>
 <div class="stock-clock"><span>주식 값은 매일 <b>아침 9시 · 낮 1시</b></span><small>다음 변경: ${new Date(q.nextAt).toLocaleString('ko-KR',{timeZone:'Asia/Seoul',month:'long',day:'numeric',hour:'numeric',minute:'2-digit'})}</small></div>
 <details class="stock-learning finance-fold"><summary>주식이 처음이라면? <span>작은 안내서 펼치기</span></summary><div><h3>주식이 뭐예요?</h3><p>주식은 회사의 작은 주인 자리를 나눈 조각이에요. 회사는 새 주식을 팔아 모은 돈으로 물건을 만들고 자랄 수 있어요. 주식을 가진 사람은 회사의 성장을 함께 응원해요.</p><p>100베리에 사서 110베리에 팔면 10베리 이익, 90베리에 팔면 10베리 손해예요. 여기서는 게임 베리만 써요. 다음 가격은 오르거나 내릴 수 있어요. 주식은 기다려도 사라지지 않아요.</p><p>지금까지 팔아서: ${profit(s.market.realized)}<br>주식 사는 데 쓴 베리: ${n(total)} / 1,000,000</p></div></details><button class="finance-leave" data-close>거래소 떠나기</button></div></section>`,'stock-modal');
 document.querySelectorAll<HTMLButtonElement>('[data-stock-select]').forEach(b=>b.onclick=()=>{selected=Number(b.dataset.stockSelect);render();document.querySelector('.stock-detail h3')?.scrollIntoView({block:'nearest'});document.querySelector<HTMLElement>('.stock-detail h3')?.focus({preventScroll:true});});
 const input=document.querySelector<HTMLInputElement>('#stock-q-'+selected)!;
 const updateOrder=()=>{const quantity=Number(input.value),valid=Number.isSafeInteger(quantity)&&quantity>=1&&quantity<=25000,amount=price*quantity;
 const buy=document.querySelector<HTMLButtonElement>('[data-buy="1"]')!,sell=document.querySelector<HTMLButtonElement>('[data-buy="0"]')!;
 buy.disabled=!valid||amount>s.berries||amount+total>1000000;sell.disabled=!valid||quantity>own.quantity;
 document.querySelector('.stock-order-preview')!.textContent=valid?`${n(quantity)}주 × ${n(price)}베리 = ${n(amount)}베리`:'1부터 25,000까지 숫자로 적어 주세요.';
 buy.textContent='사기';sell.textContent='팔기';
 document.querySelector('.stock-trade-help')!.textContent=!valid?'':amount>s.berries?`사려면 ${n(amount-s.berries)}베리가 더 필요해요.`:amount+total>1000000?'주식 사는 데는 모두 합쳐 100만 베리까지 쓸 수 있어요.':own.quantity===0?'주식을 사면 여기에서 팔 수도 있어요.':quantity>own.quantity?`팔 수 있는 주식은 ${n(own.quantity)}주예요.`:'거래하기 전에 금액을 한 번 더 확인해요.';
 };
 input.oninput=updateOrder;document.querySelectorAll<HTMLButtonElement>('[data-stock-quantity]').forEach(b=>b.onclick=()=>{input.value=b.dataset.stockQuantity!;updateOrder();});updateOrder();
 document.querySelectorAll<SVGAElement>('.stock-detail svg a').forEach(link=>link.onclick=e=>{e.preventDefault();const target=document.querySelector(link.getAttribute('href')!);const detail=target?.closest('details');if(detail)detail.open=true;target?.scrollIntoView({block:'nearest'});});
 let busy=false;
 const refreshButton=document.querySelector<HTMLButtonElement>('[data-stock-refresh]')!;
 refreshButton.onclick=async()=>{if(busy)return;busy=true;refreshButton.disabled=true;try{const fresh=await quote();if(!current())return;q=fresh;render();h.toast('새 값을 확인했어요.');}catch(e){if(current())h.toast((e as Error).message);}finally{busy=false;refreshButton.disabled=false;}};
 document.querySelectorAll<HTMLButtonElement>('[data-stock]').forEach(b=>b.onclick=()=>{
 if(busy)return;const id=Number(b.dataset.stock),buy=b.dataset.buy==='1',quantity=Number((document.getElementById('stock-q-'+id) as HTMLInputElement).value);
 if(!Number.isSafeInteger(quantity)||quantity<1){h.toast('1, 2, 3처럼 1보다 큰 수로 적어 주세요.');return;}
 const amount=q.prices[id]*quantity,own=s.market.holdings[id],cost=own.quantity?Math.floor(own.cost*quantity/own.quantity):0;
 const box=document.getElementById('stock-confirm')!;box.innerHTML=`<span class="finance-caption">거래하기 전에 한 번 더</span><b>${STOCKS[id].name} ${n(quantity)}주 ${buy?'사기':'팔기'}</b><p>${buy?'낼':'받을'} 베리: ${n(amount)}${buy?'':' · 손익 '+signed(amount-cost)+'베리'}</p><div><button class="primary" id="stock-execute">확인하고 ${buy?'사기':'팔기'}</button><button id="stock-cancel">취소</button></div>`;
 document.getElementById('stock-cancel')!.onclick=()=>{box.innerHTML='';};
 document.getElementById('stock-execute')!.onclick=async()=>{if(busy)return;busy=true;document.querySelectorAll<HTMLButtonElement>('.stock-paper button').forEach(v=>v.disabled=true);try{const fresh=await quote();if(!current())return;if(fresh.slot!==q.slot){q=fresh;render();h.toast('가격이 바뀌었어요. 새 가격을 보고 다시 골라 주세요.');return;}tradeStock(s,id,quantity,buy,fresh);h.persist();h.refresh();render();document.querySelector('.stock-detail')?.scrollIntoView({block:'nearest'});h.toast('거래를 마쳤어요.');}catch(e){if(current())render();h.toast((e as Error).message);}finally{busy=false;}};
 box.scrollIntoView({block:'nearest'});
 });};render();
}
