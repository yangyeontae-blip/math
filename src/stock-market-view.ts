import type {Save} from './rules';
import {STOCKS,tradeStock,type MarketQuote} from './stock-market';
import {fetchMarketQuote} from './market-client';
import {financeHero} from './finance-ui';
import {reasonText} from './market-news';
import {RANGES,dayBars,dayLabel,direction,FALLBACK_REASON,type DayBar} from './stock-days';
import './stock-market.css';

type Hooks={open:(html:string,cls?:string)=>void;persist:()=>void;refresh:()=>void;toast:(s:string)=>void};
const n=(v:number)=>v.toLocaleString('ko-KR');
const signed=(v:number)=>(v>0?'+':'')+n(v);
const profit=(v:number)=>v>0?`이익 ${n(v)}베리`:v<0?`손해 ${n(-v)}베리`:'이익·손해 없이 같아요';
const changeText=(v:number)=>v>0?`${n(v)}베리 올랐어요`:v<0?`${n(-v)}베리 내렸어요`:'같아요';
let viewSerial=0;
const quote=fetchMarketQuote;


const art=(name:string)=>`${import.meta.env.BASE_URL}finance-art/${name}.webp`;
const MARK={rise:'▲',fall:'▼',flat:'＝'} as const;
const DIR_WORD={rise:'올랐어요',fall:'내렸어요',flat:'그대로예요'} as const;
const dayDate=(at:number)=>new Date(at).toLocaleDateString('ko-KR',{timeZone:'Asia/Seoul',month:'long',day:'numeric'});
function yesterdayChange(q:MarketQuote,id:number){return dayBars(q,id,2).at(-1)?.change??null;}
function shopMascot(shop:typeof STOCKS[number]){return `${import.meta.env.BASE_URL}art/stock-market/${shop.mascot}`;}
/** Bars for one shop: price on top, ▲/▼ + change, day label below, dotted line for my average buying price. */
function barChart(q:MarketQuote,id:number,range:number,own:{quantity:number;cost:number},picked:number|null){
 const bars=dayBars(q,id,range),shop=STOCKS[id];
 /** 막대는 0베리부터 그려요(선생님 12/16): 바닥을 잘라 변화를 부풀리지 않게, 가게 최고가(max)를 막대 칸 꼭대기로 둬요. */
 const height=(p:number)=>Math.max(1,Math.round(Math.max(0,Math.min(shop.max,p))/shop.max*100));
 const avg=own.quantity?Math.round(own.cost/own.quantity):null;
 const cols=bars.map((b,i)=>{
  const dir=direction(b.change),ago=bars.length-1-i,label=dayLabel(ago);
  const delta=b.change===null?'<span>첫날</span>':`<span aria-hidden="true">${MARK[dir]}</span><span>${b.change>0?'+':''}${n(b.change)}</span>`;
  return `<button type="button" class="stock-bar" data-dir="${dir}" data-bar="${b.day}" aria-pressed="${picked===b.day}" aria-label="${label} ${n(b.price)}베리${b.change===null?', 첫날':', 전날보다 '+n(Math.abs(b.change))+'베리 '+DIR_WORD[dir]}. 눌러서 이유 보기"><span class="stock-bar-change">${delta}</span><b class="stock-bar-price">${n(b.price)}</b><span class="stock-bar-track"><i style="height:${height(b.price)}%"></i>${avg===null?'':`<u class="stock-avg" style="bottom:${height(avg)}%" aria-hidden="true"></u>`}</span><span class="stock-bar-day ${ago>=3?'is-ago':''}">${ago>=3?`<span>${ago}일</span><span>전</span>`:label}</span></button>`;
 }).join('');
 return `<div class="stock-graph" data-range="${range}"><div class="stock-graph-head"><div><span class="finance-caption">하루 마지막 값</span><h4>${shop.name} 가격 막대</h4></div><div class="stock-range-tabs" role="group" aria-label="보는 기간">${RANGES.map(r=>`<button type="button" data-stock-range="${r}" aria-pressed="${r===range}">${r}일</button>`).join('')}</div></div>
 <p class="stock-graph-help">막대를 누르면 그날 왜 바뀌었는지 알려 줘요. <span class="stock-key"><b data-dir="rise">▲ 오름</b><b data-dir="fall">▼ 내림</b><b data-dir="flat">＝ 같음</b></span></p>
 <div class="stock-graph-scroll" tabindex="-1"><div class="stock-graph-plot" style="--cols:${bars.length}">${cols}</div></div>
 <p class="stock-graph-note">${avg===null?'':`<span class="stock-avg-key">┈┈ 점선은 내가 산 값(평균 ${n(avg)}베리)이에요.</span><br>`}막대는 0베리부터 그려서 길이가 값과 똑같이 비례해요. 이 가게의 값은 ${shop.min}~${shop.max}베리 사이에서 움직여요.${bars.length<range?' 아직 기록이 쌓이는 중이에요.':bars.length>7?' 옆으로 밀면 옛날 막대가 나와요.':''}</p></div>`;
}
/** Speech-bubble card for the tapped bar: news, reason, calculation basis, change and lesson. */
function reasonCard(q:MarketQuote,id:number,range:number,day:number|null){
 const bars=dayBars(q,id,range),bar=day===null?undefined:bars.find(b=>b.day===day);
 if(!bar)return `<div class="stock-why is-hint" role="status"><p>막대 하나를 눌러 보세요. 그날 가격이 왜 오르고 내렸는지 알려 줄게요.</p></div>`;
 return reasonBody(bar,dayLabel(bars.length-1-bars.indexOf(bar)),id);
}
function reasonBody(bar:DayBar,label:string,id:number){
 const dir=direction(bar.change),shop=STOCKS[id];
 const head=bar.change===null?`${label} · ${n(bar.price)}베리 · 가게가 문을 연 첫날이에요`:`${label} · ${n(bar.price)}베리 · 전날보다 ${n(Math.abs(bar.change))}베리 ${DIR_WORD[dir]} ${MARK[dir]}`;
 const moves=bar.slots,opening=bar.change===null&&!moves.length,startReason=reasonText(id,'start',0);
 const blocks=moves.length?moves.map(v=>{const r=v.reason??FALLBACK_REASON,d=direction(v.change);return `<div class="stock-why-slot" data-dir="${d}"><span class="stock-why-when">${v.when} ${v.when==='아침'?'9':'1'}시 · ${v.change===0?'＝ 그대로':(v.change>0?'+':'')+n(v.change)+'베리 '+MARK[d]}</span><b>${v.news.headline}</b><p>${r.cause}</p></div>`;}).join(''):`<div class="stock-why-slot" data-dir="flat"><b>${(opening?startReason:FALLBACK_REASON).cause}</b></div>`;
 const known=moves.filter(v=>v.reason);
 const top=[...known].sort((a,b)=>Math.abs(b.change)-Math.abs(a.change))[0];
 const basis=[...new Set(known.map(v=>v.reason!.basis))].join(' ');
 return `<div class="stock-why" data-dir="${dir}" role="status" aria-live="polite"><header><img src="${shopMascot(shop)}" alt="" width="64" height="64"><h5>${head}</h5></header>${blocks}<dl><div><dt>계산한 까닭</dt><dd>${basis||(opening?startReason:FALLBACK_REASON).basis}</dd></div><div><dt>이렇게 해 봐요</dt><dd>${(top?.reason??(opening?startReason:FALLBACK_REASON)).lesson}</dd></div></dl></div>`;
}
function basket(s:Save,q:MarketQuote){
 return `<section class="stock-basket" aria-label="내 주식 바구니"><header><img src="${art('icon-acorn-vault')}" alt="" width="64" height="64"><h3>내 주식 바구니</h3></header><div>${STOCKS.map((shop,i)=>{
 const own=s.market.holdings[i],gain=own.quantity*q.prices[i]-own.cost;
 return `<article><span class="stock-basket-face" aria-hidden="true">${!own.quantity?'🧺':gain<0?'😢':gain>0?'😊':'😐'}</span><h4>${shop.name}</h4><b>${n(own.quantity)}주</b><p>${own.quantity?'지금 팔면 '+profit(gain):'아직 비어 있어요'}</p></article>`;
 }).join('')}</div></section>`;
}

export async function showStockMarket(s:Save,h:Hooks){
 const serial=++viewSerial;const current=()=>{const panel=document.querySelector('.stock-paper');return serial===viewSerial&&!!panel&&(panel.closest('dialog')?.open??true);};
 h.open(`<section class="stock-paper finance-paper">${financeHero('market')}<div class="finance-content"><p class="finance-message" role="status">오늘 주식 값을 보고 있어요…</p><button class="finance-leave" data-close>돌아가기</button></div></section>`,'stock-modal');
 let q:MarketQuote;
 try{q=await quote();}catch(e){if(!current())return;h.open(`<section class="stock-paper finance-paper">${financeHero('market')}<div class="finance-content"><p class="finance-message" role="alert">${(e as Error).message}</p><div class="stock-offline">${STOCKS.map((v,i)=>`<p><b>${v.name}</b><span>${n(s.market.holdings[i].quantity)}주 · 살 때 쓴 베리 ${n(s.market.holdings[i].cost)}</span></p>`).join('')}</div><button class="finance-leave" data-close>돌아가기</button></div></section>`,'stock-modal');return;}
 if(!current())return;
 let selected=0,range:number=7,picked:number|null=null;
 const graphHtml=()=>{const o=s.market.holdings[selected];return barChart(q,selected,range,o,picked)+`<div id="stock-why">${reasonCard(q,selected,range,picked)}</div>`;};
 const render=()=>{
 const total=s.market.holdings.reduce((a,v)=>a+v.cost,0),value=s.market.holdings.reduce((a,v,i)=>a+v.quantity*q.prices[i],0);
 const own=s.market.holdings[selected],shop=STOCKS[selected],price=q.prices[selected];
 h.open(`<section class="stock-paper finance-paper">${financeHero('market')}<div class="finance-content">
 <div class="stock-balance finance-wallet"><div><span>지금 쓸 수 있는 베리</span><strong>${n(s.berries)}<small>베리</small></strong></div><div><span>가진 주식을 지금 모두 팔면</span><strong>${n(value)}<small>베리</small></strong><small>${total?profit(value-total):'아직 가진 주식이 없어요'}</small></div></div>
 <p class="stock-howto"><b>① 가게 고르기</b><span>→</span><b>② 몇 주 살까?</b><span>→</span><b>③ 확인하기</b></p>
 <div class="stock-board-title"><h3>가게별 1주 가격</h3><button type="button" data-stock-refresh>새 값 보기</button></div>
 <div class="stock-grid" aria-label="가게별 1주 가격 비교">${STOCKS.map((v,i)=>{const change=yesterdayChange(q,i);return `<article data-shop="${i}" class="${i===selected?'is-selected':''}"><button type="button" class="stock-select" data-stock-select="${i}" aria-pressed="${i===selected}" aria-controls="stock-detail"><span class="stock-art-frame"><img class="stock-shop-art" src="${shopMascot(v)}" alt="" width="512" height="512" decoding="async"></span><span class="stock-pick-name">${v.name}</span><span class="stock-today">오늘 1주 값</span><strong aria-label="1주 ${n(q.prices[i])}베리">${n(q.prices[i])}<small>베리</small></strong><span class="stock-change" data-direction="${change!==null&&change>0?'rise':change!==null&&change<0?'fall':'steady'}"><span aria-hidden="true">${change===null?'·':change>0?'▲':change<0?'▼':'＝'}</span> ${change===null?'어제 값은 준비 중':(change===0?'어제와 같아요':'어제보다 '+changeText(change))}</span><span class="stock-pick-own">${n(s.market.holdings[i].quantity)}주 담았어요${i===selected?' · ✓ 선택':' · 가게 고르기'}</span></button></article>`;}).join('')}</div>
 <section class="stock-detail" id="stock-detail" aria-label="선택한 가게 거래"><header class="stock-detail-head"><div><span class="finance-caption">이 가게와 거래해요</span><h3 tabindex="-1">${shop.name}</h3></div><strong>1주 ${n(price)}베리</strong></header>
 <div id="stock-graph-slot">${graphHtml()}</div>
 <div class="stock-detail-layout"><div class="stock-position"><h4>내 주식 살펴보기</h4><dl class="stock-holding"><div><dt>가지고 있는 주식</dt><dd>${n(own.quantity)}<small>주</small></dd></div><div><dt>살 때 쓴 베리</dt><dd>${n(own.cost)}<small>베리</small></dd></div></dl><p class="stock-profit"><span>지금 전부 팔면 ${n(own.quantity*price)}베리</span><b>${own.quantity?profit(own.quantity*price-own.cost):'아직 이 가게 주식이 없어요'}</b></p></div>
 <div class="stock-trade"><span class="stock-order-title">가게를 응원하는 작은 한 조각</span><label for="stock-q-${selected}">몇 주 살까?</label><div class="stock-stepper"><button type="button" data-stock-step="-1" aria-label="1주 줄이기">−</button><div class="stock-quantity"><input type="number" id="stock-q-${selected}" min="1" max="25000" step="1" value="1" inputmode="numeric"><span aria-hidden="true">주</span></div><button type="button" data-stock-step="1" aria-label="1주 늘리기">＋</button></div><div class="stock-quick" aria-label="거래 수량 빠르게 고르기">${[1,5,10].map(v=>`<button type="button" data-stock-quantity="${v}">${v}주</button>`).join('')}</div><p class="stock-order-preview" aria-live="polite"></p><p class="stock-order-gain" aria-live="polite"></p><div class="stock-actions"><button class="primary" data-stock="${selected}" data-buy="1">사기</button><button class="secondary" data-stock="${selected}" data-buy="0">팔기</button></div><p class="stock-trade-help"></p></div></div>
 <div id="stock-confirm" class="finance-confirm" role="status"></div>
 <details class="stock-more" data-stock-more><summary>가게 이야기 펼치기</summary><div class="stock-vision"><small>우리 가게의 꿈</small><p>${shop.vision}</p></div>${q.news?.[selected]?`<div class="stock-story"><small>가게에서 온 편지</small><b>${q.news[selected].headline}</b><p>${q.news[selected].body}</p></div>`:''}</details>
 </section>
 ${basket(s,q)}
 <div class="stock-clock"><span>주식 값은 매일 <b>아침 9시 · 낮 1시</b></span><small>다음 변경: ${new Date(q.nextAt).toLocaleString('ko-KR',{timeZone:'Asia/Seoul',month:'long',day:'numeric',hour:'numeric',minute:'2-digit'})}</small></div>
 <details class="stock-learning finance-fold"><summary>주식이 처음이라면? <span>작은 안내서 펼치기</span></summary><div><h3>주식이 뭐예요?</h3><p>주식은 회사의 작은 주인 자리를 나눈 조각이에요. 회사는 새 주식을 팔아 모은 돈으로 물건을 만들고 자랄 수 있어요. 주식을 가진 사람은 회사의 성장을 함께 응원해요.</p><p>100베리에 사서 110베리에 팔면 10베리 이익, 90베리에 팔면 10베리 손해예요. 여기서는 게임 베리만 써요. 다음 가격은 오르거나 내릴 수 있어요. 주식은 기다려도 사라지지 않아요.</p><p>지금까지 팔아서: ${profit(s.market.realized)}<br>주식 사는 데 쓴 베리: ${n(total)} / 1,000,000</p></div></details><button class="finance-leave" data-close>거래소 떠나기</button></div></section>`,'stock-modal');
 document.querySelectorAll<HTMLButtonElement>('[data-stock-select]').forEach(b=>b.onclick=()=>{selected=Number(b.dataset.stockSelect);render();document.querySelector('.stock-detail h3')?.scrollIntoView({block:'nearest'});document.querySelector<HTMLElement>('.stock-detail h3')?.focus({preventScroll:true});});
 const input=document.querySelector<HTMLInputElement>('#stock-q-'+selected)!;
 const updateOrder=()=>{const quantity=Number(input.value),valid=Number.isSafeInteger(quantity)&&quantity>=1&&quantity<=25000,amount=price*quantity;
 const buy=document.querySelector<HTMLButtonElement>('[data-buy="1"]')!,sell=document.querySelector<HTMLButtonElement>('[data-buy="0"]')!;
 buy.disabled=!valid||amount>s.berries||amount+total>1000000;sell.disabled=!valid||quantity>own.quantity;
 document.querySelector('.stock-order-preview')!.textContent=valid?`모두 ${n(amount)}베리 · ${n(quantity)}주 × ${n(price)}베리`:'1부터 25,000까지 숫자로 적어 주세요.';
 buy.textContent='사기';sell.textContent='팔기';
 const maxBuy=Math.max(0,Math.min(25000,Math.floor(s.berries/price),Math.floor((1000000-total)/price)));
 const gainBox=document.querySelector('.stock-order-gain')!,sellCost=valid&&own.quantity>0&&quantity<=own.quantity?(quantity===own.quantity?own.cost:Math.floor(own.cost*quantity/own.quantity)):null;
 gainBox.textContent=!valid?'':`지금 내 베리로 최대 ${n(maxBuy)}주까지 살 수 있어요.${sellCost===null?'':' 이만큼 팔면 '+(amount-sellCost>0?'이익 '+n(amount-sellCost)+'베리예요.':amount-sellCost<0?'손해 '+n(sellCost-amount)+'베리예요.':'이익·손해 없이 같아요.')}`;
 document.querySelector('.stock-trade-help')!.textContent=!valid?'':amount>s.berries?`사려면 ${n(amount-s.berries)}베리가 더 필요해요.`:amount+total>1000000?'주식 사는 데는 모두 합쳐 100만 베리까지 쓸 수 있어요.':own.quantity===0?'주식을 사면 여기에서 팔 수도 있어요.':quantity>own.quantity?`팔 수 있는 주식은 ${n(own.quantity)}주예요.`:'거래하기 전에 금액을 한 번 더 확인해요.';
 };
 input.oninput=updateOrder;document.querySelectorAll<HTMLButtonElement>('[data-stock-step]').forEach(b=>b.onclick=()=>{input.value=String(Math.max(1,Math.min(25000,(Number(input.value)||1)+Number(b.dataset.stockStep))));updateOrder();});document.querySelectorAll<HTMLButtonElement>('[data-stock-quantity]').forEach(b=>b.onclick=()=>{input.value=b.dataset.stockQuantity!;updateOrder();});updateOrder();
 const bindGraph=()=>{
  document.querySelectorAll<HTMLButtonElement>('[data-stock-range]').forEach(b=>b.onclick=()=>{range=Number(b.dataset.stockRange);picked=null;paintGraph(true);});
  document.querySelectorAll<HTMLButtonElement>('[data-bar]').forEach(b=>b.onclick=()=>{picked=Number(b.dataset.bar);paintGraph(false);document.getElementById('stock-why')?.scrollIntoView({block:'nearest',behavior:'smooth'});});
 };
 const paintGraph=(toToday:boolean)=>{const slot=document.getElementById('stock-graph-slot');if(!slot)return;const before=slot.querySelector('.stock-graph-scroll')?.scrollLeft??0;slot.innerHTML=graphHtml();bindGraph();const sc=slot.querySelector<HTMLElement>('.stock-graph-scroll');if(sc)sc.scrollLeft=toToday?sc.scrollWidth:before;};
 bindGraph();{const sc=document.querySelector<HTMLElement>('.stock-graph-scroll');if(sc)sc.scrollLeft=sc.scrollWidth;}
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
