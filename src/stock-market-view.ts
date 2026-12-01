import type {Save} from './rules';
import {STOCKS,tradeStock,validQuote,type MarketQuote} from './stock-market';
import {DONATION_URL} from './donation';
import './stock-market.css';
type Hooks={open:(html:string,cls?:string)=>void;persist:()=>void;refresh:()=>void;toast:(s:string)=>void};
const n=(v:number)=>v.toLocaleString('ko-KR');
const signed=(v:number)=>(v>0?'+':'')+n(v);
let viewSerial=0;
async function quote():Promise<MarketQuote>{const r=await fetch(DONATION_URL.replace('/donation','/market'),{cache:'no-store'});if(!r.ok)throw Error('시세에 연결하지 못했어요. 잠시 뒤 다시 와 주세요.');const q=await r.json();if(!validQuote(q))throw Error('시세를 읽지 못했어요.');return q;}
function chart(q:MarketQuote,id:number){const points=q.history.map((h,i)=>`${12+i*276/13},${90-(h.prices[id]-40)*.55}`).join(' ');return `<svg viewBox="0 0 300 105" role="img" aria-label="최근 7일 가격, 왼쪽이 이전 가격이고 오른쪽이 현재 가격"><path d="M12 10V95H290" fill="none" stroke="#cbbf99"/><polyline points="${points}" fill="none" stroke="#487454" stroke-width="3"/></svg><details><summary>가격 기록 읽기</summary>${q.history.map(h=>`<p>${new Date(h.at).toLocaleString('ko-KR',{timeZone:'Asia/Seoul'})} · ${n(h.prices[id])}베리</p>`).join('')}</details>`;}
export async function showStockMarket(s:Save,h:Hooks){
 const serial=++viewSerial;const current=()=>serial===viewSerial&&!!document.querySelector('.stock-paper');
 h.open('<section class="stock-paper"><h2>🏡 숲속 주식 거래소</h2><p role="status">오늘의 시세를 읽고 있어요…</p><button data-close>돌아가기</button></section>','stock-modal');
 let q:MarketQuote;
 try{q=await quote();}catch(e){if(!current())return;h.open(`<section class="stock-paper"><h2>숲속 주식 거래소</h2><p role="alert">${(e as Error).message}</p>${STOCKS.map((v,i)=>`<p>${v.name} · ${n(s.market.holdings[i].quantity)}주 · 구매 원금 ${n(s.market.holdings[i].cost)}베리</p>`).join('')}<button data-close>돌아가기</button></section>`,'stock-modal');return;}
 if(!current())return;
 const render=()=>{
 const total=s.market.holdings.reduce((a,v)=>a+v.cost,0);
 h.open(`<section class="stock-paper"><h2>🏡 숲속 주식 거래소</h2><p>가게의 작은 조각인 주식을 베리로 사고팔아요. 가격이 내려가면 베리를 잃을 수도 있어요. 주식은 기다려도 사라지지 않아요.</p><p class="stock-balance">내 베리 <b>${n(s.berries)}</b> · 구매 원금 ${n(total)} / 1,000,000베리<br>지금까지 판 주식의 손익 ${signed(s.market.realized)}베리</p><p>가격은 한국 시간 아침 9시·낮 1시에 바뀌어요.<br>다음 변경: ${new Date(q.nextAt).toLocaleString('ko-KR',{timeZone:'Asia/Seoul'})}</p><div class="stock-grid">${STOCKS.map((v,i)=>{const own=s.market.holdings[i],p=q.prices[i],prev=q.history.at(-2)?.prices[i]??p;return `<article><h3>${v.icon} ${v.name}</h3><strong>1주 ${n(p)}베리</strong><p>직전보다 ${signed(p-prev)}베리 · 가격 범위 ${v.min}~${v.max}</p>${chart(q,i)}<p>내 주식 ${n(own.quantity)}주 · 평균 구매가 ${own.quantity?n(own.cost/own.quantity):'0'}베리<br>지금 가치 ${n(own.quantity*p)}베리 · 모두 팔면 손익 ${signed(own.quantity*p-own.cost)}베리</p><label>거래 수량 <input type="number" id="stock-q-${i}" min="1" max="25000" step="1" value="1" inputmode="numeric"></label><div class="stock-actions"><button class="primary" data-stock="${i}" data-buy="1">사기</button><button class="secondary" data-stock="${i}" data-buy="0" ${own.quantity?'':'disabled'}>팔기</button></div></article>`;}).join('')}</div><p id="stock-confirm" role="status"></p><button data-close>거래소 떠나기</button></section>`,'stock-modal');
 let busy=false;
 document.querySelectorAll<HTMLButtonElement>('[data-stock]').forEach(b=>b.onclick=()=>{
 if(busy)return;const id=Number(b.dataset.stock),buy=b.dataset.buy==='1',quantity=Number((document.getElementById('stock-q-'+id) as HTMLInputElement).value);
 if(!Number.isSafeInteger(quantity)||quantity<1){h.toast('수량을 1 이상의 정수로 적어 주세요.');return;}
 const amount=q.prices[id]*quantity,own=s.market.holdings[id],cost=own.quantity?Math.floor(own.cost*quantity/own.quantity):0;
 const box=document.getElementById('stock-confirm')!;box.innerHTML=`<b>${STOCKS[id].name} ${n(quantity)}주 ${buy?'사기':'팔기'}</b><p>${buy?'낼':'받을'} 베리: ${n(amount)}${buy?'':' · 손익 '+signed(amount-cost)+'베리'}</p><button class="primary" id="stock-execute">확인하고 ${buy?'사기':'팔기'}</button><button id="stock-cancel">취소</button>`;
 document.getElementById('stock-cancel')!.onclick=()=>{box.innerHTML='';};
 document.getElementById('stock-execute')!.onclick=async()=>{if(busy)return;busy=true;document.querySelectorAll<HTMLButtonElement>('.stock-paper button').forEach(v=>v.disabled=true);try{const fresh=await quote();if(!current())return;if(fresh.slot!==q.slot){q=fresh;render();h.toast('가격이 바뀌었어요. 새 가격을 보고 다시 골라 주세요.');return;}tradeStock(s,id,quantity,buy,fresh);h.persist();h.refresh();render();h.toast('거래를 마쳤어요.');}catch(e){if(current())render();h.toast((e as Error).message);}finally{busy=false;}};
 box.scrollIntoView({block:'nearest'});
 });};render();
}
