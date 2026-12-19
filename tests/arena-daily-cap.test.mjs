// 2026-12-19 베리숲 의견 7단계: 시합장 하루 상한(100판 뒤 25%, 한국 날짜) + 이벤트 배수 최대 3배.
import test from 'node:test';import assert from 'node:assert/strict';
import {newSave,grantReward,rewardFor,ARENA_DAILY_FULL_REWARDS,ARENA_DAILY_OVER_MULTIPLIER,arenaDailyCount,kstDateKey,grantHuntingReward} from '../src/rules.ts';
import {burningBerryMultiplier,burningXpMultiplier,forceBurningForTests,EVENT_MULTIPLIER_MAX,BURNING_WINDOWS} from '../src/burning.ts';
import {applyReceipts,startCeiling} from '../realtime/hall-ceiling.mjs';
import {RECEIPT_BATCH_MAX} from '../src/answer-receipts.ts';
import {validCareer} from '../src/academy.ts';

const T0=Date.UTC(2026,11,18,3,0,0); // 한국 12/18 12:00
const fresh=()=>{const s=newSave('시합아이',0,3);s.level=50;return s;};
const play=(s,n,t=T0)=>{let last;for(let i=0;i<n;i++)last=grantReward(s,0,true,t+i,true);s.level=50;s.xp=0;return last;}; // 레벨이 오르면 보상도 커지니 비교하려고 되돌려요

test('시합장: 하루 100판까지는 온전한 보상, 101번째부터 25%예요',()=>{
 forceBurningForTests(false);
 const s=fresh(),full=rewardFor(s,0,true,T0);
 play(s,ARENA_DAILY_FULL_REWARDS);
 assert.equal(arenaDailyCount(s,T0),100);
 const after=rewardFor(s,0,true,T0);
 assert.equal(after.berries,Math.floor(full.berries*ARENA_DAILY_OVER_MULTIPLIER));
 assert.equal(after.xp,Math.floor(full.xp*ARENA_DAILY_OVER_MULTIPLIER));
 assert.ok(after.berries>0&&after.berries<full.berries);
});
test('시합장: 99판째까지는 온전하고, 연습(보상 없음) 판은 세지 않아요',()=>{
 forceBurningForTests(false);
 const s=fresh(),full=rewardFor(s,0,true,T0);
 for(let i=0;i<50;i++)grantReward(s,0,true,T0,false);
 assert.equal(arenaDailyCount(s,T0),0);
 play(s,99);assert.equal(rewardFor(s,0,true,T0).berries,full.berries);
});
test('시합장: 한국 날짜가 바뀌면(자정 KST) 다시 100판 온전해요',()=>{
 forceBurningForTests(false);
 const s=fresh();play(s,150);
 const kstMidnightMinus=Date.UTC(2026,11,18,14,59,59),kstMidnight=Date.UTC(2026,11,18,15,0,0);
 assert.equal(kstDateKey(kstMidnightMinus),'2026-12-18');assert.equal(kstDateKey(kstMidnight),'2026-12-19');
 assert.equal(arenaDailyCount(s,kstMidnightMinus),150);
 assert.equal(arenaDailyCount(s,kstMidnight),0);
 const clean=structuredClone(s);delete clean.career.daily.arena;delete clean.career.daily.arenaDate;
 assert.equal(rewardFor(s,0,true,kstMidnight).berries,rewardFor(clean,0,true,kstMidnight).berries);
 assert.ok(rewardFor(s,0,true,kstMidnightMinus).berries<rewardFor(s,0,true,kstMidnight).berries);
});
test('사냥 하루 기록이 새 날로 넘어가도 시합장 개수는 지워지지 않고, 저장 검사도 통과해요',()=>{
 forceBurningForTests(false);
 const s=fresh();play(s,10);
 grantHuntingReward(s,0,T0+Date.UTC(2026,0,3)-Date.UTC(2026,0,1)); // 다른 날짜의 사냥으로 사냥 기록만 새로 시작
 assert.equal(arenaDailyCount(s,T0),10);
 assert.equal(validCareer(s.career),true);
 const old=structuredClone(s.career);delete old.daily.arena;delete old.daily.arenaDate;assert.equal(validCareer(old),true,'옛 저장도 열려요');
 const bad=structuredClone(s.career);bad.daily.arena=-1;assert.equal(validCareer(bad),false);
});
test('서버 천장은 같은 grantReward를 써서 시합장 상한도 그대로 따라가요',()=>{
 forceBurningForTests(false);
 const base={...startCeiling(50,0,T0),earned:0};
 const mk=(n,from)=>({v:1,from,to:from+n-1,items:Array.from({length:n},(_,i)=>({k:'m',m:0,s:0,a:1,t:T0+(from+i)*3000}))});
 let a={cap:base,rejected:0};for(let from=1;from<=100;from+=RECEIPT_BATCH_MAX){const n=Math.min(RECEIPT_BATCH_MAX,101-from);a={...applyReceipts(a.cap,mk(n,from),T0+400*3000),rejected:a.rejected};assert.equal(a.reason,'ok');}
 assert.equal(a.rejected,0);assert.equal(a.cap.hd.arena,100);
 const over=applyReceipts({...a.cap,level:50,xp:0},mk(1,101),T0+400*3000);
 const fullCap={...a.cap,level:50,xp:0,hd:{...a.cap.hd,arena:0}};
 const full=applyReceipts(fullCap,mk(1,101),T0+400*3000);
 assert.equal(over.cap.hd.arena,101);
 const gOver=over.cap.earned-a.cap.earned,gFull=full.cap.earned-a.cap.earned;
 assert.ok(gFull>0&&gOver>0);
 assert.ok(Math.abs(gOver/gFull-.25)<.02,'101번째는 온전한 보상의 25%여야 해요: '+gOver+' / '+gFull);
});
test('이벤트 배수(버닝 등)는 최대 3배로 고정돼요',()=>{
 assert.equal(EVENT_MULTIPLIER_MAX,3);
 forceBurningForTests(undefined);
 try{
  for(let h=0;h<24*4;h++){const t=Date.UTC(2026,11,18,0,0,0)+h*15*60_000;assert.ok(burningBerryMultiplier(t)<=3&&burningXpMultiplier(t)<=3);}
  assert.ok(BURNING_WINDOWS.every(w=>w.kind==='berry'||w.kind==='xp'));
 }finally{forceBurningForTests(false);}
 forceBurningForTests(true);
 try{assert.ok(burningBerryMultiplier(T0)<=3&&burningXpMultiplier(T0)<=3);}finally{forceBurningForTests(false);}
});

import {saveIntoDreamGoal,chooseDreamGoal,dreamGoalAllAmount,DREAM_GOALS} from '../src/budget-ledger.ts';
test('꿈 저금통: 목표까지 한 번에 넣기는 남은 양과 지갑 중 작은 쪽만큼 넣어요',()=>{
 const s=newSave('저금아이',0,3);
 assert.equal(dreamGoalAllAmount(s),0,'목표가 없으면 0');
 const tpl=DREAM_GOALS[0];s.berries=tpl.targetBerries*3;chooseDreamGoal(s,tpl.id);
 s.berries=tpl.targetBerries*3;
 assert.equal(dreamGoalAllAmount(s),tpl.targetBerries);
 saveIntoDreamGoal(s,10);
 const left=tpl.targetBerries-10,before=s.berries;
 assert.equal(dreamGoalAllAmount(s),left);
 saveIntoDreamGoal(s,Math.max(10,dreamGoalAllAmount(s)));
 assert.equal(before-s.berries,left);assert.equal(dreamGoalAllAmount(s),0,'다 모으면 0');
 // 지갑이 모자라면 지갑만큼
 const t=newSave('저금아이2',0,3);t.berries=tpl.targetBerries*2;chooseDreamGoal(t,tpl.id);t.berries=37;
 assert.equal(dreamGoalAllAmount(t),37);
 saveIntoDreamGoal(t,dreamGoalAllAmount(t));assert.equal(t.berries,0);
 // 남은 양이 10 미만이어도 마지막 한 번에 끝나요
 const u=newSave('저금아이3',0,3);u.berries=tpl.targetBerries*2;chooseDreamGoal(u,tpl.id);u.berries=tpl.targetBerries*2;
 saveIntoDreamGoal(u,tpl.targetBerries-5);u.berries=100;
 assert.equal(dreamGoalAllAmount(u),5);saveIntoDreamGoal(u,Math.max(10,dreamGoalAllAmount(u)));assert.equal(u.berries,95);
});
