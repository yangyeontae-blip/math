import type {Save} from './rules';
import {SAVINGS_TOTAL,savingsTotal,isSchoolDay,BANK_DAY,BANK_LIMIT,bankDay,bankPrincipal,bankPayout,startBank,paySavings,withdrawBank} from './bank';
import {forestTime} from './market-client';
import {schoolDaysBetween,restReason,nextSchoolDay,dayLabel,DEPOSIT_SCHOOL_DAYS} from './school-days';
import {financeHero} from './finance-ui';
import './forest-finance.css';

type Hooks={open:(html:string,cls?:string)=>void;persist:()=>void;refresh:()=>void;toast:(s:string)=>void};
const n=(v:number)=>v.toLocaleString('ko-KR'),date=(v:number)=>new Date(v).toLocaleString('ko-KR',{timeZone:'Asia/Seoul'});
const maturity=(amount:number,rate:number)=>amount+Math.floor(amount*rate/100);

const art=(name:string)=>`${import.meta.env.BASE_URL}finance-art/${name}.webp`;
function bankPictures(s:Save,kind:'deposit'|'savings',now:number|undefined){
 const p=s.bank[kind],deposit=kind==='deposit',paid=s.bank.savings?.paid??0,total=s.bank.savings?savingsTotal(s.bank.savings):SAVINGS_TOTAL;
 const complete=!!p&&now!==undefined&&p.endsAt>0&&now>=p.endsAt;
 const days=p?.endsAt&&now!==undefined?(deposit?(now>=p.endsAt?0:Math.max(1,schoolDaysBetween(bankDay(now),bankDay(p.endsAt)))):Math.max(0,Math.ceil((p.endsAt-now)/BANK_DAY))):null;
 const progress=!p||now===undefined?0:complete?1:deposit?Math.max(0,Math.min(1,(now-p.startedAt)/(p.endsAt-p.startedAt))):paid<total?paid/total*.85:Math.max(0,Math.min(1,1-(p.endsAt-now)/(p.endsAt-p.startedAt)));
 const amount=deposit?s.bank.deposit?.amount??0:(s.bank.savings?.payment??0)*total,bonus=Math.floor(amount*(deposit?3:5)/100);
 return `<div class="bank-picture-row"><div class="bank-calendar"><span class="bank-calendar-top">${complete?'받는 날!':'기다림 달력'}</span><b>${!p?(deposit?String(DEPOSIT_SCHOOL_DAYS):String(SAVINGS_TOTAL)):now===undefined?'…':days===null?total-paid:days}</b><span>${!p?(deposit?'학교 가는 날 동안':'번 모아요'):now===undefined?'시간 확인 중':days===null?'번 더 모아요':complete?'오늘 받아요':deposit?'학교 가는 날 더 기다려요':'일 더 기다려요'}</span></div><div class="bank-bonus"><div class="bank-jar" role="img" aria-label="${complete?'덤 베리를 받을 수 있어요':'덤 베리는 다 기다린 뒤 받아요'}"><div class="bank-jar-fill" style="--fill:${Math.round(progress*100)}%"></div><img src="${art('icon-berry-coin')}" alt="" width="60" height="60"></div><b>덤 베리${p?' '+n(bonus):''}</b><span>${complete?'이제 받을 수 있어요':p?'다 기다리면 받아요':'다 기다리면 차올라요'}</span></div></div>`;
}

let serial=0;
export async function showBank(s:Save,h:Hooks){
 const request=++serial;let now:number|undefined,busy=false;
 const active=()=>{const panel=document.querySelector('.bank-paper');return serial===request&&!!panel&&(panel.closest('dialog')?.open??true);};
 const run=async(fn:(time:number)=>void)=>{if(busy)return;busy=true;document.querySelectorAll<HTMLButtonElement>('.bank-paper button').forEach(b=>b.disabled=true);try{const time=await forestTime();if(!active())return;fn(time);now=time;h.persist();h.refresh();h.toast('은행 기록을 저장했어요.');}catch(e){h.toast((e as Error).message);}finally{busy=false;if(active())render();}};
 const render=()=>{
 const startTotal=SAVINGS_TOTAL;
 h.open(`<section class="bank-paper finance-paper">${financeHero('bank')}<div class="finance-content">
 <div class="finance-note finance-wallet"><div><span>지금 쓸 수 있는 베리</span><strong>${n(s.berries)}<small>베리</small></strong></div><div><span>은행에 맡긴 베리</span><strong>${n(bankPrincipal(s.bank))}<small>베리</small></strong><small>은행 보관 한도 ${n(BANK_LIMIT)}베리</small></div></div>
 <p class="bank-intro">예금은 <b>한 번에</b>, 적금은 <b>조금씩</b>.<br class="bank-mobile-break"> 나에게 맞는 모으기를 골라 보세요.</p>
 <div class="bank-grid">${(['deposit','savings'] as const).map(kind=>{
 const p=s.bank[kind],deposit=kind==='deposit',rate=deposit?3:5,payout=now===undefined?null:bankPayout(s.bank,kind,now);
 return `<article data-bank-kind="${kind}"><header class="bank-product-head"><img class="finance-product-icon" src="${art(deposit?'icon-acorn-vault':'icon-piggy-full')}" alt="" width="84" height="84"><div><span class="finance-caption">${deposit?'한 번에 맡기는 통장':`${SAVINGS_TOTAL}번 도장 모으는 통장`}</span><h3>${deposit?'5일 예금':'차곡차곡 적금'}</h3></div><span class="bank-rate"><small>덤 베리</small><b>${rate}<span>%</span></b></span></header>
 ${bankPictures(s,kind,now)}
 <p class="bank-product-intro">${deposit?'한 번 맡기고 학교 가는 날 5일을 기다려요. 공휴일이 끼면 그만큼 늘어나요.':'학교 가는 날에 같은 금액을 하루 한 번, 5번 모아요. 공휴일이 낀 주는 다음 학교 가는 날부터 이어서 넣어요.'}<small>다 기다리면 붙는 이자(덤 베리)예요.</small></p>
 ${p?`<div class="bank-passbook"><span class="bank-account-state">${payout?.mature?'다 기다렸어요! 받을 수 있어요':deposit?'차곡차곡 자라는 중':'오늘도 한 칸씩'}</span><dl><div><dt>맡긴 베리</dt><dd>${n(payout?.principal??(deposit?s.bank.deposit!.amount:s.bank.savings!.payment*s.bank.savings!.paid))}<small>베리</small></dd></div></dl>
 ${deposit?'':`<p class="bank-stamp-label">${savingsTotal(s.bank.savings!)}번 중 <b>${s.bank.savings!.paid}번</b> 모았어요 · 한 번에 ${n(s.bank.savings!.payment)}베리</p><div class="bank-stamps" role="img" aria-label="${savingsTotal(s.bank.savings!)}번 중 ${s.bank.savings!.paid}번 넣었어요">${Array.from({length:savingsTotal(s.bank.savings!)},(_,i)=>`<span class="${i<s.bank.savings!.paid?'is-filled':''}" aria-hidden="true">${i<s.bank.savings!.paid?'<img src="'+art('icon-star-sticker')+'" alt="" width="48" height="48">':i+1}</span>`).join('')}</div>`}
 <p class="bank-maturity">${p.endsAt?'받는 날: '+date(p.endsAt):'학교 가는 평일을 다 넣으면 바로 받을 수 있어요.'}</p></div>
 <p class="bank-estimate"><span>${deposit?'5일을 기다리면':savingsTotal(s.bank.savings!)+'번 모두 모았을 때'} 받을 베리</span><strong>${n(maturity(deposit?s.bank.deposit!.amount:s.bank.savings!.payment*savingsTotal(s.bank.savings!),rate))}<small>베리</small></strong></p>
 <p class="bank-payout-note">${payout?.mature?`덤 베리(이자) ${n(payout.interest)}베리 · 받을 베리 <b>${n(payout.principal+payout.interest)}</b>베리`:'중간에 찾으면 맡긴 베리만 돌려받아요(덤 베리 없음).'}</p>
 <div class="bank-actions">${!deposit&&s.bank.savings!.paid<savingsTotal(s.bank.savings!)?`<button class="primary" data-bank-pay ${now===undefined||bankDay(now)<=bankDay(s.bank.savings!.lastPaidAt)||!isSchoolDay(now)?'disabled':''}>${now!==undefined&&!isSchoolDay(now)?(restReason(bankDay(now))==='주말'?'주말은 쉬어요':restReason(bankDay(now))+'은 쉬어요'):'오늘의 적금 넣기'}</button>`:''}<button class="secondary" data-bank-withdraw="${kind}" ${now===undefined?'disabled':''}>${payout?.mature?'다 기다렸어요! 받기':'지금 찾기 (덤 베리 없음)'}</button></div>`
 :`${deposit?'':'<p class="bank-stamp-label">평일 하루 1번 · 별 도장 '+startTotal+'개를 모아요</p><div class="bank-stamps" role="img" aria-label="'+startTotal+'번 중 0번 넣었어요">'+Array.from({length:startTotal},(_,i)=>'<span aria-hidden="true">'+(i+1)+'</span>').join('')+'</div>'}<div class="bank-start-form"><label for="bank-${kind}">${deposit?'한 번에 맡길 베리':'하루에 모을 베리'}</label><div class="bank-input-wrap"><input id="bank-${kind}" type="number" min="1" max="${deposit?1000000:142857}" step="1" value="1000" inputmode="numeric"><span aria-hidden="true">베리</span></div>
 <p class="bank-estimate" data-bank-estimate="${kind}">${deposit?'1,000베리 → 학교 가는 날 5일 뒤 1,030베리':`1,000베리씩 ${startTotal}번 → 다 모으면 ${n(maturity(1000*startTotal,5))}베리`}</p><button class="primary" data-bank-start="${kind}" ${now===undefined?'disabled':''}>${deposit?'예금 맡기기':'적금 시작하기'}</button></div>`}</article>`;
 }).join('')}</div>
 <aside class="bank-footnote"><span class="finance-caption">다람쥐 은행의 약속</span><p>적금은 학교 가는 평일에만 넣어요. 못 낸 날에도 벌금은 없어요. 남은 번수만큼 모으는 기간만 늘어나요.<br>맡긴 베리는 줄지 않아요.</p></aside><p class="bank-status" role="status">${now===undefined?'은행 시간을 확인하고 있어요. 연결 전에는 거래하지 않아요.':'한국 시간 확인: '+date(now)+(s.bank.savings&&s.bank.savings.paid<savingsTotal(s.bank.savings)&&!isSchoolDay(now)?' · 다음 적금 날: '+dayLabel(nextSchoolDay(bankDay(now))):'')}</p><div id="bank-confirm" class="finance-confirm" role="status"></div><button class="finance-leave" data-close>은행 떠나기</button></div></section>`,'bank-modal');
 document.querySelectorAll<HTMLInputElement>('.bank-grid input').forEach(input=>input.oninput=()=>{const kind=input.id==='bank-deposit'?'deposit':'savings',amount=Number(input.value),estimate=document.querySelector('[data-bank-estimate='+kind+']');if(estimate)estimate.textContent=Number.isSafeInteger(amount)&&amount>0?`${n(amount)}베리${kind==='deposit'?'를 맡기면': '씩 '+startTotal+'번 모으면'} 다 기다리면 ${n(maturity(kind==='deposit'?amount:amount*startTotal,kind==='deposit'?3:5))}베리`:'1, 2, 3처럼 1보다 큰 수로 적어 주세요.';});
 const confirm=(text:string,fn:(time:number)=>void)=>{const box=document.querySelector('#bank-confirm')!;box.innerHTML=`<span class="finance-caption">통장에 적기 전에 한 번 더</span><p>${text}</p><div><button class="primary" id="bank-yes">확인</button><button id="bank-no">취소</button></div>`;document.querySelector<HTMLButtonElement>('#bank-yes')!.onclick=()=>void run(fn);document.querySelector<HTMLButtonElement>('#bank-no')!.onclick=()=>{box.innerHTML='';};box.scrollIntoView({block:'nearest'});};
 document.querySelectorAll<HTMLButtonElement>('[data-bank-start]').forEach(b=>b.onclick=()=>{const kind=b.dataset.bankStart as 'deposit'|'savings',amount=Number((document.querySelector('#bank-'+kind) as HTMLInputElement).value);if(!Number.isSafeInteger(amount)||amount<1){h.toast('1, 2, 3처럼 1보다 큰 수로 적어 주세요.');return;}confirm(`${kind==='deposit'?'예금에':'적금에 처음 넣는 베리로'} ${n(amount)}베리를 맡길까요?`,time=>startBank(s,kind,amount,time));});
 const pay=document.querySelector<HTMLButtonElement>('[data-bank-pay]');if(pay)pay.onclick=()=>confirm(`${n(s.bank.savings!.payment)}베리를 오늘 적금에 넣을까요?`,time=>paySavings(s,time));
 document.querySelectorAll<HTMLButtonElement>('[data-bank-withdraw]').forEach(b=>b.onclick=()=>{const kind=b.dataset.bankWithdraw as 'deposit'|'savings',p=bankPayout(s.bank,kind,now!)!;confirm(p.mature?`맡긴 베리와 덤 베리 ${n(p.principal+p.interest)}베리를 받을까요?`:'지금 찾으면 덤 베리 없이 맡긴 베리만 받아요. 찾을까요?',time=>withdrawBank(s,kind,time,!p.mature));});
 };
 render();try{now=await forestTime();if(active())render();}catch(e){if(active()){const status=document.querySelector('.bank-status');if(status)status.textContent=(e as Error).message;}}
}
