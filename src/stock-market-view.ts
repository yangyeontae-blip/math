import type {Save} from './rules';
import {STOCKS,tradeStock,type MarketQuote} from './stock-market';
import {fetchMarketQuote} from './market-client';
import {financeHero} from './finance-ui';
import './stock-market.css';

type Hooks={open:(html:string,cls?:string)=>void;persist:()=>void;refresh:()=>void;toast:(s:string)=>void};
const n=(v:number)=>v.toLocaleString('ko-KR');
const signed=(v:number)=>(v>0?'+':'')+n(v);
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
 h.open(`<section class="stock-paper finance-paper">${financeHero('market')}<div class="finance-content"><p class="finance-message" role="status">오늘의 시세를 읽고 있어요…</p><button class="finance-leave" data-close>돌아가기</button></div></section>`,'stock-modal');
 let q:MarketQuote;
 try{q=await quote();}catch(e){if(!current())return;h.open(`<section class="stock-paper finance-paper">${financeHero('market')}<div class="finance-content"><p class="finance-message" role="alert">${(e as Error).message}</p><div class="stock-offline">${STOCKS.map((v,i)=>`<p><b>${v.name}</b><span>${n(s.market.holdings[i].quantity)}주 · 구매 원금 ${n(s.market.holdings[i].cost)}베리</span></p>`).join('')}</div><button class="finance-leave" data-close>돌아가기</button></div></section>`,'stock-modal');return;}
 if(!current())return;
 const render=()=>{
 const total=s.market.holdings.reduce((a,v)=>a+v.cost,0);
 h.open(`<section class="stock-paper finance-paper">${financeHero('market')}<div class="finance-content">
 <div class="stock-balance finance-wallet"><div><span>지금 쓸 수 있는 베리</span><strong>${n(s.berries)}<small>베리</small></strong></div><div><span>주식을 살 때 쓴 베리</span><strong>${n(total)}<small>베리</small></strong><small>구매 원금 한도 1,000,000베리</small></div><div><span>지금까지 판 주식의 손익</span><strong>${signed(s.market.realized)}<small>베리</small></strong></div></div>
 <div class="stock-clock"><span>시세는 매일 <b>아침 9시 · 낮 1시</b></span><small>다음 변경: ${new Date(q.nextAt).toLocaleString('ko-KR',{timeZone:'Asia/Seoul'})}</small></div>
 <details class="stock-learning finance-fold"><summary>주식이 처음이라면? <span>작은 안내서 펼치기</span></summary><div><h3>주식이 뭐예요?</h3><p>주식은 회사의 작은 주인 자리를 나눈 조각이에요. 회사는 새 주식을 팔아 모은 돈으로 물건을 만들고 자랄 수 있어요. 주식을 가진 사람은 회사의 성장을 함께 응원해요.</p><p>가게의 꿈과 소식을 읽고, 산 값과 판 값을 비교해 봐요. 100베리에 사서 110베리에 팔면 10베리 이익, 90베리에 팔면 10베리 손해예요.</p><p>여기서는 게임 베리만 써요. 다음 가격은 오르거나 내릴 수 있어요. 주식은 기다려도 사라지지 않아요.</p></div></details>
 <div class="stock-grid">${STOCKS.map((v,i)=>{
 const own=s.market.holdings[i],p=q.prices[i],prev=q.history.at(-2)?.prices[i]??p,change=p-prev;
 return `<article data-shop="${i}"><figure class="stock-cover"><img class="stock-shop-art" src="${import.meta.env.BASE_URL}art/stock-market/${v.art}" alt="${v.name}의 숲속 가게" width="768" height="512" loading="lazy" decoding="async"><figcaption>숲속 가게 ${String(i+1).padStart(2,'0')}</figcaption></figure>
 <div class="stock-card-body"><h3>${v.name}</h3><p class="stock-character">${v.character}</p>
 <div class="stock-price"><strong>1주 ${n(p)}베리</strong><span data-direction="${change>0?'rise':change<0?'fall':'steady'}">직전보다 ${signed(change)}베리</span></div>
 <dl class="stock-holding"><div><dt>내 주식</dt><dd>${n(own.quantity)}<small>주</small></dd></div><div><dt>지금 가치</dt><dd>${n(own.quantity*p)}<small>베리</small></dd></div><div><dt>평균 구매가</dt><dd>${own.quantity?n(own.cost/own.quantity):'0'}<small>베리</small></dd></div><div><dt>모두 팔면 손익</dt><dd>${signed(own.quantity*p-own.cost)}<small>베리</small></dd></div></dl>
 <div class="stock-trade"><label for="stock-q-${i}">거래 수량 <span>몇 주를 거래할까요?</span></label><input type="number" id="stock-q-${i}" min="1" max="25000" step="1" value="1" inputmode="numeric"><div class="stock-actions"><button class="primary" data-stock="${i}" data-buy="1">사기</button><button class="secondary" data-stock="${i}" data-buy="0" ${own.quantity?'':'disabled'}>팔기</button></div></div>
 ${chart(q,i)}<p class="stock-range">이 가게의 가격 범위 ${v.min}~${v.max}베리</p>
 <div class="stock-vision"><small>우리 가게의 꿈</small><p>${v.vision}</p></div>
 ${q.news?.[i]?`<div class="stock-story"><small>가게에서 온 편지</small><b>${q.news[i].headline}</b><p>${q.news[i].body}</p></div>`:''}</div></article>`;
 }).join('')}</div><div id="stock-confirm" class="finance-confirm" role="status"></div><button class="finance-leave" data-close>거래소 떠나기</button></div></section>`,'stock-modal');
 document.querySelectorAll<SVGAElement>('.stock-grid svg a').forEach(link=>link.onclick=e=>{e.preventDefault();const target=document.querySelector(link.getAttribute('href')!);const detail=target?.closest('details');if(detail)detail.open=true;target?.scrollIntoView({block:'nearest'});});
 let busy=false;
 document.querySelectorAll<HTMLButtonElement>('[data-stock]').forEach(b=>b.onclick=()=>{
 if(busy)return;const id=Number(b.dataset.stock),buy=b.dataset.buy==='1',quantity=Number((document.getElementById('stock-q-'+id) as HTMLInputElement).value);
 if(!Number.isSafeInteger(quantity)||quantity<1){h.toast('수량을 1 이상의 정수로 적어 주세요.');return;}
 const amount=q.prices[id]*quantity,own=s.market.holdings[id],cost=own.quantity?Math.floor(own.cost*quantity/own.quantity):0;
 const box=document.getElementById('stock-confirm')!;box.innerHTML=`<span class="finance-caption">거래하기 전에 한 번 더</span><b>${STOCKS[id].name} ${n(quantity)}주 ${buy?'사기':'팔기'}</b><p>${buy?'낼':'받을'} 베리: ${n(amount)}${buy?'':' · 손익 '+signed(amount-cost)+'베리'}</p><div><button class="primary" id="stock-execute">확인하고 ${buy?'사기':'팔기'}</button><button id="stock-cancel">취소</button></div>`;
 document.getElementById('stock-cancel')!.onclick=()=>{box.innerHTML='';};
 document.getElementById('stock-execute')!.onclick=async()=>{if(busy)return;busy=true;document.querySelectorAll<HTMLButtonElement>('.stock-paper button').forEach(v=>v.disabled=true);try{const fresh=await quote();if(!current())return;if(fresh.slot!==q.slot){q=fresh;render();h.toast('가격이 바뀌었어요. 새 가격을 보고 다시 골라 주세요.');return;}tradeStock(s,id,quantity,buy,fresh);h.persist();h.refresh();render();h.toast('거래를 마쳤어요.');}catch(e){if(current())render();h.toast((e as Error).message);}finally{busy=false;}};
 box.scrollIntoView({block:'nearest'});
 });};render();
}
