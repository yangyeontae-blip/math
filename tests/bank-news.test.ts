import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newSave,validateSave} from '../src/rules';
import {isSchoolDay,SAVINGS_TOTAL,BANK_DAY,startBank,paySavings,withdrawBank,bankPayout,validBank,emptyBank} from '../src/bank';
import {marketQuote,marketSlot,slotTime} from '../worker/market.js';
import {newspaperHtml,mountNewspaper} from '../src/forest-newspaper';
const savingsTotalOf=(s:any)=>s.bank.savings.total??5;
const start=Date.parse('2026-12-02T09:00:00+09:00');
test('deposit pays 3% once after seven actual days, cancellation only returns principal',()=>{
 const s=newSave('저축',0);s.berries=20000;startBank(s,'deposit',10000,start);assert.equal(s.berries,10000);assert.throws(()=>withdrawBank(s,'deposit',start+7*BANK_DAY-1));assert.equal(bankPayout(s.bank,'deposit',start+7*BANK_DAY)!.interest,300);assert.equal(withdrawBank(s,'deposit',start+7*BANK_DAY),10300);assert.equal(s.berries,20300);assert.throws(()=>withdrawBank(s,'deposit',start+8*BANK_DAY));
 startBank(s,'deposit',10000,start);assert.equal(withdrawBank(s,'deposit',start+1,true),10000);assert.equal(s.berries,20300);
});
test('savings: weekdays only, five payments, paid out right after the fifth',()=>{
 let s=newSave('꾸준',0);s.berries=20000;startBank(s,'savings',1000,start);assert.throws(()=>paySavings(s,start+1000));
 for(const d of [1,2,5,6]){paySavings(s,start+d*BANK_DAY);s=validateSave(JSON.parse(JSON.stringify(s)));}
 assert.equal(s.bank.savings!.paid,5);assert.equal(bankPayout(s.bank,'savings',start+6*BANK_DAY)!.interest,250);assert.equal(withdrawBank(s,'savings',start+6*BANK_DAY),5250);
 startBank(s,'savings',1000,start);paySavings(s,start+BANK_DAY);assert.equal(withdrawBank(s,'savings',start+BANK_DAY,true),2000);
});
test('savings refuses weekends and weekend start; missing days has no fee',()=>{
 const sat=start+3*BANK_DAY,s=newSave('쉬는날',0);s.berries=20000;assert.throws(()=>startBank(s,'savings',1000,sat));
 startBank(s,'savings',1000,start);assert.throws(()=>paySavings(s,sat));assert.throws(()=>paySavings(s,sat+BANK_DAY));
 paySavings(s,start+5*BANK_DAY);assert.equal(s.bank.savings!.paid,2);assert.equal(s.berries,18000);
});
test('bank rejects invalid money, insufficient balance, malformed saves and preserves v27 progress',()=>{
 const s=newSave('검사',0);s.berries=2000000;for(const n of [-1,0,NaN,1.5,1000001])assert.throws(()=>startBank(s,'deposit',n,start));startBank(s,'deposit',950000,start);assert.throws(()=>startBank(s,'savings',11000,start));assert.deepEqual(validateSave(s),s);
 const old:any=structuredClone(s);old.version=27;delete old.bank;const restored=validateSave(old);assert.deepEqual(restored.bank,emptyBank());assert.equal(restored.berries,1050000);assert.equal(restored.version,28);
 assert.equal(validBank({deposit:{amount:1,startedAt:start,endsAt:start+1},savings:null}),false);assert.throws(()=>validateSave({...s,bank:{deposit:null,savings:{payment:1000,paid:7,startedAt:start,lastPaidAt:start,endsAt:start}}}));
});
test('news-driven series has gentle bakery, growing flowers and sustained volatile expedition runs',async()=>{
 const q=await marketQuote(start+30*BANK_DAY,'test-secret'),again=await marketQuote(start+30*BANK_DAY+1000,'test-secret');assert.deepEqual(q.prices,again.prices);assert.deepEqual(q.history,again.history);
 for(let i=1;i<q.history.length;i++)for(let shop=0;shop<3;shop++){const current=q.history[i],prev=q.history[i-1];assert.equal(current.news![shop].change,current.prices[shop]-prev.prices[shop]);assert.equal(current.news![shop].price,current.prices[shop]);assert.ok(current.news![shop].headline.length>3);if(shop===0)assert.ok(Math.abs(current.news![shop].change)<=2);}
 assert.ok(q.history.some(h=>h.news![2].change>=6));assert.ok(q.history.some(h=>h.news![2].change<=-6));const grown=await marketQuote(start+10*BANK_DAY,'test-secret');assert.ok(grown.prices[1]>100);
});
test('paper is issued daily at 9 Korea, stays the same in afternoon, never leaks future news',async()=>{
 const morning=await marketQuote(start,'paper'),afternoon=await marketQuote(start+6*3600000,'paper'),before=await marketQuote(start-1,'paper');assert.equal(morning.paper!.issuedAt,start);assert.deepEqual(morning.paper,afternoon.paper);assert.equal(before.paper!.issuedAt,start-BANK_DAY);assert.equal(slotTime(marketSlot(start)),start);
 const html=newspaperHtml(morning);for(const word of ['베리숲 아침신문','베리의 숲에서는','함께 가꾸는 숲','어제 소식'])assert.ok(html.includes(word));assert.equal(morning.history.length,14);assert.ok(morning.history.every(h=>h.at<=start));
});
test('an open newspaper refreshes at the next server issue and stops when its screen is closed',async()=>{
 const oldFetch=globalThis.fetch;let open=true;let now=start,calls=0,scheduled:(()=>void)|undefined,delay=0;
 const container={innerHTML:'',isConnected:true,closest:()=>({open}),querySelector:()=>({textContent:''})};
 const schedule=(fn:()=>void,ms:number)=>{scheduled=fn;delay=ms;};
 const wait=async(condition:()=>boolean)=>{for(let i=0;i<100&&!condition();i++)await new Promise(r=>setTimeout(r,10));assert.ok(condition());};
 try{
  globalThis.fetch=(async(url)=>{calls++;return new Response(JSON.stringify(String(url).endsWith('/donation')?{total:20000000,gifts:20}:await marketQuote(now,'refresh')));}) as typeof fetch;
  // ICU 버전에 따라 한국 날짜 구분자가 '.' 또는 '/'여도 발행일·갱신 횟수 검증은 같아요.
  const date=(time:number)=>new Date(time).toLocaleDateString('ko-KR',{timeZone:'Asia/Seoul'});
  mountNewspaper(container as unknown as HTMLElement,schedule);await wait(()=>container.innerHTML.includes(date(start))&&calls===2);assert.equal(delay,BANK_DAY+100);
  now+=BANK_DAY;scheduled!();await wait(()=>container.innerHTML.includes(date(now))&&calls===4);const before=calls;open=false;scheduled!();await new Promise(r=>setTimeout(r,10));assert.equal(calls,before);
 }finally{globalThis.fetch=oldFetch;}
});
test('savings: holiday week keeps five payments and continues on the next school day; old saves still open',()=>{
 const xmas=Date.parse('2026-12-21T09:00:00+09:00'),s=newSave('공휴일',0);s.berries=20000;
 assert.equal(isSchoolDay(Date.parse('2026-12-25T09:00:00+09:00')),false);assert.equal(SAVINGS_TOTAL,5);
 startBank(s,'savings',1000,xmas);assert.equal(savingsTotalOf(s),5);
 for(const d of [1,2,3])paySavings(s,xmas+d*BANK_DAY);assert.equal(s.bank.savings!.paid,4);
 assert.throws(()=>paySavings(s,xmas+4*BANK_DAY),/학교 가는/);assert.throws(()=>paySavings(s,xmas+5*BANK_DAY));assert.equal(s.bank.savings!.endsAt,0);
 paySavings(s,xmas+7*BANK_DAY);assert.equal(s.bank.savings!.paid,5);assert.equal(withdrawBank(s,'savings',xmas+7*BANK_DAY),5250);
 const old4:any=structuredClone(newSave('옛4번',0));old4.bank.savings={payment:1000,paid:2,startedAt:xmas,lastPaidAt:xmas+BANK_DAY,endsAt:0,total:4};assert.equal(validateSave(old4).bank.savings!.total,4);
 const legacy:any=structuredClone(newSave('옛적금',0));legacy.berries=5000;legacy.bank.savings={payment:1000,paid:6,startedAt:start,lastPaidAt:start+8*BANK_DAY,endsAt:0};
 const fixed=validateSave(legacy);assert.equal(fixed.bank.savings!.endsAt,start+8*BANK_DAY);
 const mid:any=structuredClone(newSave('옛적금2',0));mid.bank.savings={payment:1000,paid:3,startedAt:start,lastPaidAt:start+3*BANK_DAY,endsAt:0};assert.equal(validateSave(mid).bank.savings!.paid,3);
});
test('deposit counts five school days: holiday weeks make it longer, old seven-day deposits are accepted',()=>{
 const wed=start,mon=Date.parse('2026-12-21T09:00:00+09:00'),sat=Date.parse('2026-12-05T09:00:00+09:00');
 const s=newSave('예금',0);s.berries=50000;
 startBank(s,'deposit',1000,wed);assert.equal(s.bank.deposit!.endsAt,wed+7*BANK_DAY);withdrawBank(s,'deposit',wed+1,true);
 startBank(s,'deposit',1000,mon);assert.equal(s.bank.deposit!.endsAt,mon+8*BANK_DAY);// 12/22 23 24 (28 29 빼고) 25 쉼 → 12/29 화요일
 assert.throws(()=>withdrawBank(s,'deposit',mon+8*BANK_DAY-1));assert.equal(bankPayout(s.bank,'deposit',mon+8*BANK_DAY)!.mature,true);withdrawBank(s,'deposit',mon+8*BANK_DAY,true);
 startBank(s,'deposit',1000,sat);assert.equal(s.bank.deposit!.endsAt,sat+6*BANK_DAY);withdrawBank(s,'deposit',sat+1,true);
 const old:any=structuredClone(newSave('옛예금',0));old.bank.deposit={amount:1000,startedAt:mon,endsAt:mon+7*BANK_DAY};assert.equal(validateSave(old).bank.deposit!.endsAt,mon+7*BANK_DAY);
 old.bank.deposit.endsAt=mon+5*BANK_DAY;assert.throws(()=>validateSave(old));
});
