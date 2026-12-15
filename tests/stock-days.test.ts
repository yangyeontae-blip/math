import test from 'node:test';
import assert from 'node:assert/strict';
import {marketQuote,marketSlot,slotTime} from '../worker/market.js';
import {validQuote,STOCKS,type MarketQuote} from '../src/stock-market';
import {dayBars,dayLabel,direction,quoteSlots,FALLBACK_REASON} from '../src/stock-days';
import {reasonText,REASON_CODES} from '../src/market-news';

const DAY=86400000,start=Date.parse('2026-12-01T13:00:00+09:00');
const at=(d:number)=>start+d*DAY;

test('worker records a reason code and news variant for every kept slot, without changing prices',async()=>{
 const q=await marketQuote(at(40),'stock-secret'),again=await marketQuote(at(40)+1000,'stock-secret');
 assert.ok(validQuote(q));assert.deepEqual(q.slots,again.slots);
 assert.equal(q.slots!.length,63);
 assert.deepEqual(q.slots!.at(-1)!.prices,q.prices);
 for(const s of q.slots!){assert.equal(s.why!.length,3);assert.ok(s.why!.every(c=>REASON_CODES.includes(c)));assert.ok(s.v!.every(v=>v>=0&&v<100));}
 // History and slots agree on the shared slots.
 for(const h of q.history){const s=q.slots!.find(v=>v.at===h.at)!;assert.deepEqual(s.prices,h.prices);}
});
test('recorded reasons match the model rules (no false causes)',async()=>{
 const q=await marketQuote(at(28),'stock-secret'),slots=q.slots!;
 for(let i=1;i<slots.length;i++){
  const prev=slots[i-1].prices,cur=slots[i];
  assert.ok(Math.abs(cur.prices[0]-prev[0])<=2);
  if(cur.why![1]==='rest')assert.ok(prev[1]>=128&&cur.prices[1]<prev[1]);
  if(cur.why![1]==='grow')assert.ok(cur.prices[1]>prev[1]&&prev[1]<128);
  if(cur.why![1]==='dip')assert.ok(cur.prices[1]<prev[1]&&prev[1]<128);
  if(cur.why![2]==='turn')assert.ok(prev[2]>=148?cur.prices[2]<prev[2]:cur.prices[2]>prev[2]&&prev[2]<=52);
  if(cur.why![2]==='trend')assert.ok(Math.abs(cur.prices[2]-prev[2])>=6);
  for(let k=0;k<3;k++)if(cur.why![k]==='limit')assert.ok(cur.prices[k]===STOCKS[k].min||cur.prices[k]===STOCKS[k].max);
 }
 const codes=new Set(slots.flatMap(s=>s.why!));assert.ok(codes.has('grow')&&codes.has('trend'));
});
test('day bars: one bar per day, today last, labels and direction',async()=>{
 const q=await marketQuote(at(40),'stock-secret');
 for(const id of [0,1,2]){
  const seven=dayBars(q,id,7),fourteen=dayBars(q,id,14),thirty=dayBars(q,id,30);
  assert.equal(seven.length,7);assert.equal(fourteen.length,14);assert.equal(thirty.length,30);
  assert.equal(seven.at(-1)!.price,q.prices[id]);
  seven.forEach((b,i)=>{if(i>0)assert.equal(b.day,seven[i-1].day+1);assert.equal(b.change,i>0?b.price-seven[i-1].price:b.change);});
  assert.ok(seven.at(-1)!.slots.length>=1&&seven.at(-1)!.slots.length<=2);
 }
 assert.deepEqual([0,1,2,3,10].map(dayLabel),['오늘','어제','그제','3일 전','10일 전']);
 assert.deepEqual([1,-1,0,null].map(direction),['rise','fall','flat','flat']);
});
test('first day: a single bar with no change and no earlier day',async()=>{
 const q=await marketQuote(start+1000,'stock-secret'),bars=dayBars(q,0,7);
 assert.ok(bars.length<=1);assert.equal(bars[0].change,null);assert.equal(bars[0].price,100);
});
test('old answers without slots still draw bars, with the safe fallback text',async()=>{
 const q=await marketQuote(at(10),'stock-secret');const old:MarketQuote={...q};delete old.slots;
 assert.ok(validQuote(old));
 const bars=dayBars(old,1,14);assert.ok(bars.length>=7&&bars.length<=8);
 assert.ok(bars.every(b=>b.slots.every(s=>s.reason===null)));
 assert.ok(FALLBACK_REASON.cause.includes('소식이 없었어요')&&FALLBACK_REASON.cause.includes('보통 움직임'));
 assert.equal(quoteSlots(old).length,14);
});
test('slots validation rejects bad reasons and prices',async()=>{
 const q=await marketQuote(at(5),'stock-secret');
 assert.equal(validQuote({...q,slots:[{at:1,prices:[100,100,100],why:['nope','steady','steady']}]} as any),false);
 assert.equal(validQuote({...q,slots:[{at:1,prices:[500,100,100]}]} as any),false);
 assert.equal(validQuote({...q,slots:Array(65).fill(q.slots![0])} as any),false);
});
test('reason text is short, child-friendly and tells up from down',()=>{
 for(const shop of [0,1,2])for(const code of REASON_CODES)for(const change of [-5,0,5]){
  const r=reasonText(shop,code,change);assert.ok(r.cause&&r.basis&&r.lesson);assert.ok(r.cause.length<=60);
 }
 assert.notEqual(reasonText(2,'trend',9).cause,reasonText(2,'trend',-9).cause);
 assert.match(reasonText(1,'rest',-2).basis,/128/);
 assert.deepEqual(reasonText(0,undefined,1).basis,'처음 값은 모두 100베리로 시작해요.');
 assert.equal(slotTime(marketSlot(start)),start);
});
