// 2026-12-18 서버 기준 순위 1단계(정답 영수증 + 서버 천장). 설계서 8절의 시험 6가지를 고정해요.
import test from 'node:test';import assert from 'node:assert/strict';
import {HallOfFame,HALL_LIMITS} from '../realtime/hall.mjs';
import {applyReceipts,startCeiling,ceilingLimit,CEILING_LIMITS,kstDay} from '../realtime/hall-ceiling.mjs';
import {hallId,HALL_CEILING_NOTICE} from '../src/hall.ts';
import {recordReceipt,receiptBatch,settleReceipts,battleReceipt,gradeBattleReceipt,validReceiptBatch,RECEIPTS_KEY,RECEIPT_BATCH_MAX} from '../src/answer-receipts.ts';
import {newSave,grantMathQuestionXp,grantHuntingReward,PPOJJAK_PET_ID} from '../src/rules.ts';
import {forceBurningForTests} from '../src/burning.ts';

function storage(){const map=new Map();let puts=0;const store={map,get puts(){return puts;},get:async k=>map.get(k),put:async(k,v)=>{puts++;map.set(k,structuredClone(v));},delete:async k=>{for(const x of [k].flat())map.delete(x);},list:async({prefix})=>new Map([...map].filter(([k])=>k.startsWith(prefix))),transaction:async fn=>fn(store)};return store;}
function local(){const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),map:m};}
const MIN=60_000,REPORT=150_000;
// 2026-12-18 09:00 KST 언저리에서 시작(날짜가 바뀌지 않게)
const START=Date.UTC(2026,11,18,0,0,0);
const report=(save,extra={})=>({id:save.profileId,nickname:'정직한친구',level:save.level,berries:save.berries,eligible:true,...extra});

/** 가장 센 정상 플레이: 경험치 물약 4배·베리 물약 3배를 늘 켜고, 풍차 3단계·뽀짝이, 버닝 2배, 2초마다 정답(사이사이 사냥). */
function strongestHonestSave(){const s=newSave('정직한친구',0,3);s.potions.xpMultiplier=4;s.potions.xpUntil=Number.MAX_SAFE_INTEGER;s.potions.berryMultiplier=3;s.potions.berryUntil=Number.MAX_SAFE_INTEGER;s.career.machine={level:3,charge:0,produced:0};s.pet=PPOJJAK_PET_ID;return s;}

test('① 정직한 최고 속도(물약 최대+버닝+풍차+뽀짝이, 2초마다 정답, 하루 상한까지)는 언제나 천장 안이라 순위가 그대로예요',async()=>{
 forceBurningForTests(true);
 try{
  let now=START;const st=storage(),hall=new HallOfFame(st,()=>now,{ceilingEnforce:true}),ls=local(),s=strongestHonestSave();
  await hall.report(report(s));
  let lastReport=now,answers=0;
  while(answers<CEILING_LIMITS.dailyAnswers){
   now+=2000;grantMathQuestionXp(s,12,now);recordReceipt(ls,s.profileId,{k:'u',u:'fraction',t:now});answers++;
   if(answers%5===0&&s.level>=1){const r=grantHuntingReward(s,0,now+500);if(r.eligible)recordReceipt(ls,s.profileId,{k:'h',z:0,t:now+500});}
   if(now-lastReport>=REPORT){lastReport=now;const res=await hall.report({...report(s),receipts:receiptBatch(ls,s.profileId)});assert.equal(res.ok,true);assert.equal(res.ceiling,undefined,'정직한 아이가 천장에 걸렸어요(레벨 '+s.level+')');settleReceipts(ls,s.profileId,res.receipts);}
  }
  now+=REPORT;const res=await hall.report({...report(s),receipts:receiptBatch(ls,s.profileId)});settleReceipts(ls,s.profileId,res.receipts);
  const row=st.map.get('hall:character:'+hallId(s.profileId)),limit=ceilingLimit(row.cap);
  assert.equal(row.cap.mode,'receipt');assert.ok(s.level<=limit.level,`레벨 ${s.level} > 천장 ${limit.level}`);assert.ok(s.berries<=limit.berries,`베리 ${s.berries} > 천장 ${limit.berries}`);
  assert.equal(row.ceilingOver,undefined);assert.equal(receiptBatch(ls,s.profileId),null,'보낸 영수증은 모두 지워져요');
 }finally{forceBurningForTests(false);}
});

test('② 메모장으로 저장을 고쳐도 순위는 실제로 푼 만큼에서 멈추고, 아이에게는 꾸짖지 않는 안내가 나가요',async()=>{
 let now=START;const st=storage(),hall=new HallOfFame(st,()=>now,{ceilingEnforce:true}),ls=local(),s=newSave('고친친구',0,3);
 await hall.report(report(s,{nickname:'고친친구'}));
 for(let i=0;i<30;i++){now+=3000;grantMathQuestionXp(s,12,now);recordReceipt(ls,s.profileId,{k:'u',u:'circle',t:now});}
 now+=REPORT;let res=await hall.report({...report(s,{nickname:'고친친구'}),receipts:receiptBatch(ls,s.profileId)});settleReceipts(ls,s.profileId,res.receipts);
 const honest=s.level;assert.equal(res.ceiling,undefined);
 // 저장 파일의 레벨·베리를 손으로 키움(문제는 더 풀지 않음). 양동이 검사로 격리되지 않을 만큼만.
 for(let i=0;i<6;i++){now+=REPORT;res=await hall.report({...report(s,{nickname:'고친친구'}),level:honest+400,berries:20_000_000,receipts:receiptBatch(ls,s.profileId)??undefined});assert.equal(res.ok,true);}
 assert.equal(res.ceiling,true);
 const row=st.map.get('hall:character:'+hallId(s.profileId)),limit=ceilingLimit(row.cap);
 assert.ok(row.level<=limit.level&&row.level<honest+400,String(row.level));assert.ok(row.berries<=limit.berries&&row.berries<20_000_000,String(row.berries));
 assert.equal(row.level,Math.max(honest,Math.min(honest+400,limit.level)));
 assert.ok(row.ceilingOver.level>0,'선생님 점검 목록에 차이가 남아요');
 assert.equal((await hall.board('level',hallId(s.profileId))).mine.level,row.level);
 assert.equal(HALL_CEILING_NOTICE,'순위에는 숲에서 실제로 푼 문제만큼 올라가요.');
 // 관찰 모드(기본값)에서는 같은 일이 있어도 표는 지금처럼, 차이만 점검 목록에 보여요.
 assert.equal(HALL_LIMITS.ceilingEnforce,false);
 const st2=storage(),watch=new HallOfFame(st2,()=>now);const t=newSave('관찰친구',0,3);await watch.report(report(t,{nickname:'관찰친구'}));
 recordReceipt(ls,t.profileId,{k:'u',u:'circle',t:now+1000});now+=REPORT;
 const r2=await watch.report({...report(t,{nickname:'관찰친구'}),level:250,receipts:receiptBatch(ls,t.profileId)});assert.equal(r2.ceiling,undefined);
 const row2=st2.map.get('hall:character:'+hallId(t.profileId));assert.ok(row2.level>ceilingLimit(row2.cap).level,'표는 지금처럼');assert.ok(row2.ceilingOver.level>0);
 const review=await watch.review();assert.equal(review.overCeiling.length,1);assert.equal(review.overCeiling[0].ceilingOver.sentLevel,250);assert.equal(review.limits.ceilingEnforce,false);
});

test('③ 영수증 되돌리기·건너뛰기·틀린 답·1초 간격·미래 시각은 0으로 인정해요',()=>{
 const now=START,base=startCeiling(10,0,now);
 const answer=(t,a='56')=>({k:'b',q:[2,7,8,0],a,t});
 const ok=applyReceipts(base,{v:1,from:1,to:2,items:[answer(now-10_000),answer(now-7_000)]},now);
 assert.equal(ok.credited,2);assert.deepEqual(ok.reply,{ack:2});assert.ok(ok.cap.level>10);
 // 되돌리기: 같은 번호를 다시 보내면 다시 세지 않아요.
 const again=applyReceipts(ok.cap,{v:1,from:1,to:2,items:[answer(now-5_000),answer(now-2_000)]},now);assert.equal(again.credited,0);assert.equal(again.cap.level,ok.cap.level);assert.equal(again.cap.xp,ok.cap.xp);assert.deepEqual(again.reply,{ack:2});
 // 건너뛰기: 번호가 이어지지 않으면 묶음 전체 0, 서버 번호를 알려 줘요.
 const gap=applyReceipts(ok.cap,{v:1,from:5,to:5,items:[answer(now-1_000)]},now);assert.equal(gap.credited,0);assert.deepEqual(gap.reply,{seq:2});assert.equal(gap.cap,ok.cap);
 // 틀린 답·없는 계산: 서버가 다시 채점해요.
 const wrong=applyReceipts(ok.cap,{v:1,from:3,to:4,items:[answer(now-4_000,'55'),{k:'b',q:[3,50,7,0],a:'7R2',t:now-1_000}]},now);
 assert.equal(wrong.credited,0);assert.equal(wrong.rejected,2);assert.equal(wrong.cap.level,ok.cap.level);assert.equal(wrong.cap.xp,ok.cap.xp);assert.equal(wrong.cap.seq,4,'번호는 넘어가요(같은 걸 다시 못 씀)');
 assert.equal(gradeBattleReceipt({k:'b',q:[3,50,7,0],a:'7R1',t:0}),true);
 // 1초 간격·시각 되돌리기·미래 시각
 const fast=applyReceipts(ok.cap,{v:1,from:3,to:6,items:[answer(now-6_500),answer(now-6_000),answer(now-9_000),answer(now+10*MIN)]},now);
 assert.equal(fast.credited,0);assert.equal(fast.rejected,4);assert.equal(fast.cap.level,ok.cap.level);assert.equal(fast.cap.xp,ok.cap.xp);
 // 가짜 영수증을 수천 개 넣어도 한 묶음은 200개까지만 받아요.
 assert.equal(validReceiptBatch({v:1,from:3,to:3+RECEIPT_BATCH_MAX,items:Array.from({length:RECEIPT_BATCH_MAX+1},(_,i)=>answer(now-1e6+i*3000))}),false);
 // 하루 상한
 let cap={...ok.cap,dayAnswers:CEILING_LIMITS.dailyAnswers,day:kstDay(now)};const over=applyReceipts(cap,{v:1,from:3,to:3,items:[answer(now-1_000)]},now);assert.equal(over.credited,0);
});

test('④ 융(2121레벨)처럼 이미 있는 정상 기록은 전환 뒤에도 그대로, 그다음 성장만 영수증으로 따져요',async()=>{
 let now=START;const st=storage(),hall=new HallOfFame(st,()=>now,{ceilingEnforce:true}),ls=local(),s=newSave('융',0,3);s.level=2121;s.berries=80_000_000;
 const id=hallId(s.profileId);
 // 배포 전(천장 칸 없는) 줄
 st.map.set('hall:character:'+id,{nickname:'융',level:2121,berries:80_000_000,updatedAt:now-MIN,seenAt:now-MIN,levelBudget:300,berryBudget:1e8});st.map.set('hall:count',1);
 // 새 판 게임으로 처음 보고(영수증 몇 개)
 for(let i=0;i<10;i++){now+=3000;grantMathQuestionXp(s,12,now);recordReceipt(ls,s.profileId,{k:'u',u:'measurement',t:now});}
 now+=REPORT;const res=await hall.report({...report(s,{nickname:'융'}),receipts:receiptBatch(ls,s.profileId)});
 assert.equal(res.ok,true);assert.equal(res.ceiling,undefined);assert.equal(res.held,undefined);
 const mine=(await hall.board('level',id)).mine;assert.ok(mine.level>=2121);assert.equal(mine.level,s.level);assert.equal(mine.berries,s.berries);
 assert.equal(st.map.get('hall:character:'+id).cap.mode,'receipt');
 // 옛 판으로 지내던 동안 오른 만큼도 출발점이 따라가서 내려가지 않아요.
 const old=storage(),h2=new HallOfFame(old,()=>now,{ceilingEnforce:true}),k=newSave('클로버',0,3);k.level=150;await h2.report(report(k,{nickname:'클로버'}));
 now+=10*MIN;k.level=200;await h2.report(report(k,{nickname:'클로버'}));
 now+=REPORT;recordReceipt(ls,k.profileId,{k:'u',u:'circle',t:now-1000});const r=await h2.report({...report(k,{nickname:'클로버'}),receipts:receiptBatch(ls,k.profileId)});
 assert.equal(r.ceiling,undefined);assert.equal((await h2.board('level',hallId(k.profileId))).mine.level,200);
});

test('⑤ 옛 판 게임(영수증 없음)은 지금과 똑같이 동작하고, 옛 서버 답(receipts 없음)에도 영수증은 기기에 남아요',async()=>{
 let now=START;const st=storage(),hall=new HallOfFame(st,()=>now,{ceilingEnforce:true}),kid={id:crypto.randomUUID(),nickname:'옛판',level:5,berries:100,eligible:true};
 assert.deepEqual(await hall.report(kid),{ok:true});
 for(let i=1;i<=6;i++){now+=REPORT;const res=await hall.report({...kid,level:5+i*10,berries:100+i*1000});assert.deepEqual(res,{ok:true});}
 const row=st.map.get('hall:character:'+hallId(kid.id));assert.equal(row.level,65);assert.equal(row.berries,6100);assert.equal(row.cap.mode,'legacy');assert.equal(row.cap.level,65);
 // 기기 쪽: 서버가 답에 receipts를 안 주면 아무것도 지우지 않아요.
 const ls=local();recordReceipt(ls,kid.id,{k:'h',z:0,t:now});settleReceipts(ls,kid.id,undefined);assert.equal(receiptBatch(ls,kid.id).items.length,1);
 // 다른 캐릭터로 바뀌면 영수증은 새로 시작해요(남의 영수증이 섞이지 않게).
 recordReceipt(ls,crypto.randomUUID(),{k:'h',z:0,t:now});assert.equal(receiptBatch(ls,kid.id),null);
 // 망가진 영수증 키도 게임을 멈추지 않아요.
 ls.setItem(RECEIPTS_KEY,'{망가짐');assert.equal(receiptBatch(ls,kid.id),null);
 // 대결 문제 영수증 모양(문제 숫자만)
 assert.deepEqual(battleReceipt({dividend:7,divisor:8,answer:56,operation:'multiplication'},'56',1),{k:'b',q:[2,7,8,0],a:'56',t:1});
 assert.equal(gradeBattleReceipt(battleReceipt({dividend:7,divisor:8,answer:56,operation:'multiplication'},'56',1)),true);
 assert.equal(gradeBattleReceipt(battleReceipt({dividend:23,divisor:6,answer:138,operation:'multiplication',places:[1,1,2]},'1.38',1)),true);
});

test('⑥ 보고 1번 = 저장 쓰기 1행 이하(영수증 200개를 실어도)',async()=>{
 let now=START;const st=storage(),hall=new HallOfFame(st,()=>now,{ceilingEnforce:true}),ls=local(),s=newSave('쓰기',0,3);
 await hall.report(report(s,{nickname:'쓰기'}));
 for(let i=0;i<250;i++)recordReceipt(ls,s.profileId,{k:'b',q:[0,12,30,0],a:'42',t:now+2000*(i+1)});
 now+=600_000;const before=st.puts;const batch=receiptBatch(ls,s.profileId);assert.equal(batch.items.length,RECEIPT_BATCH_MAX);
 assert.ok(JSON.stringify({...report(s),receipts:batch}).length<16384,'서버 크기 제한 안');
 const res=await hall.report({...report(s,{nickname:'쓰기'}),receipts:batch});assert.equal(res.ok,true);assert.deepEqual(res.receipts,{ack:200});
 assert.ok(st.puts-before<=1,'쓰기 '+(st.puts-before)+'행');
 settleReceipts(ls,s.profileId,res.receipts);const rest=receiptBatch(ls,s.profileId);assert.equal(rest.from,201);assert.equal(rest.items.length,50);
 now+=REPORT;const p2=st.puts;await hall.report({...report(s,{nickname:'쓰기'}),receipts:rest});assert.ok(st.puts-p2<=1);
 // 같은 묶음이 다시 와도(응답을 못 받은 경우) 쓰기는 1행, 두 번 세지 않아요.
 const capBefore=st.map.get('hall:character:'+hallId(s.profileId)).cap;now+=REPORT;const p3=st.puts;const dup=await hall.report({...report(s,{nickname:'쓰기'}),receipts:rest});
 assert.deepEqual(dup.receipts,{ack:250});assert.ok(st.puts-p3<=1);assert.equal(st.map.get('hall:character:'+hallId(s.profileId)).cap.level,capBefore.level);
});

test('처치 영수증(숲 몬스터·시합장·사냥터·제2세계 보스 첫 승리)도 게임 보상 함수 그대로, 천장은 정직한 값 이상이에요',async()=>{
 const {grantReward,journeyFor,MONSTERS}=await import('../src/rules.ts');const {WORLD_TWO_REGIONS,worldTwoBoss}=await import('../src/world-two.ts');
 const now=START,level=400,honest=newSave('처치',0,3);honest.level=level;journeyFor(honest).stage=10;
 const m=MONSTERS.length-1,got=grantReward(honest,m,false,now-60_000,true);
 const base=startCeiling(level,0,now);let t=now-60_000;
 const r=applyReceipts(base,{v:1,from:1,to:3,items:[{k:'m',m,s:10,a:0,t},{k:'m',m:0,s:0,a:1,t:t+2000},{k:'h',z:0,t:t+4000}]},now);
 assert.equal(r.credited,3);assert.ok(r.cap.earned-base.earned>=got.berries);
 const one=applyReceipts(base,{v:1,from:1,to:1,items:[{k:'m',m,s:10,a:0,t}]},now);assert.ok(one.cap.level>honest.level||one.cap.level===honest.level&&one.cap.xp>=honest.xp,'천장 레벨·경험치가 정직한 값 이상');
 // 제2세계 보스 첫 승리 보너스는 한 번만
 const region=WORLD_TWO_REGIONS.findIndex((_,i)=>worldTwoBoss(i));assert.ok(region>=0);
 const w=startCeiling(Math.max(level,worldTwoBoss(region).level,WORLD_TWO_REGIONS[region].level),0,now);
 const first=applyReceipts(w,{v:1,from:1,to:2,items:[{k:'w',r:region,b:1,f:1,t},{k:'w',r:region,b:1,f:1,t:t+2000}]},now);
 assert.equal(first.credited,2);assert.equal(first.cap.w2f.length,1);
 const firstGain=first.cap.earned-w.earned,plain=applyReceipts(w,{v:1,from:1,to:2,items:[{k:'w',r:region,b:1,f:0,t},{k:'w',r:region,b:1,f:0,t:t+2000}]},now);
 assert.ok(firstGain-(plain.cap.earned-w.earned)>=worldTwoBoss(region).firstBerries*.99,'첫 승리 보너스가 한 번 더해져요');
 // 없는 몬스터·구역은 0
 assert.equal(applyReceipts(base,{v:1,from:1,to:2,items:[{k:'m',m:999,s:0,a:0,t},{k:'h',z:15,t:t+2000}]},now).credited,0);
});
