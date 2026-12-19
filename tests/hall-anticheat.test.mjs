// 2026-12-18 학생 제보: 저장을 고쳐 명예의 전당을 2천~9999레벨로 도배. 서버가 숫자를 그대로 믿지 않는지 고정해요.
import test from 'node:test';import assert from 'node:assert/strict';
import {HallOfFame,HALL_LIMITS,judgeHallReport} from '../realtime/hall.mjs';import {hallId,validHallReport,hallMissingReason} from '../src/hall.ts';
function storage(){const map=new Map();const store={map,get:async k=>map.get(k),put:async(k,v)=>{map.set(k,structuredClone(v));},delete:async k=>{for(const x of [k].flat())map.delete(x);},list:async({prefix})=>new Map([...map].filter(([k])=>k.startsWith(prefix))),transaction:async fn=>fn(store)};return store;}
const kid=(o={})=>({id:crypto.randomUUID(),nickname:'정직한친구',level:1,berries:0,eligible:true,...o});
const MIN=60_000;

test('honest play: steady growth is shown as reported, a fast burst is only delayed (never hidden)',async()=>{
 let now=1e12;const s=storage(),h=new HallOfFame(s,()=>now),r=kid();
 await h.report(r);
 // 2.5분마다 보고하며 1시간 동안 10레벨씩 오르는 아이(아주 열심히 하는 편)
 for(let i=1,level=1;i<=24;i++){now+=2.5*MIN;level+=10;assert.equal((await h.report({...r,level,berries:level*1000})).held,undefined);}
 const me=(await h.board('level',hallId(r.id))).mine;assert.equal(me.level,241);assert.equal(me.berries,241000);
 // 물약·버닝을 겹쳐 한 번에 200레벨을 올린 경우: 몫(분당 20레벨)만큼 반영되고 숨겨지지 않아요.
 now+=2.5*MIN;const burst=await h.report({...r,level:441,berries:300000});assert.equal(burst.held,undefined);
 const after=(await h.board('level',hallId(r.id))).mine;assert.ok(after.level>241&&after.level<=441,String(after.level));
 // 시간이 지나면 따라잡아요.
 for(let i=0;i<6&&(await h.board('level',hallId(r.id))).mine.level<441;i++){now+=2.5*MIN;await h.report({...r,level:441,berries:300000});}
 assert.equal((await h.board('level',hallId(r.id))).mine.level,441);
});

test('a sudden jump (74 → 5000, or the 9999 protest) is moved to quarantine, hidden from both boards, not deleted',async()=>{
 let now=1e12;const s=storage(),h=new HallOfFame(s,()=>now),r=kid({nickname:'클로버 냥이',level:60,berries:5000});
 await h.report(r);now+=10*MIN;await h.report({...r,level:74,berries:9000});
 now+=2.5*MIN;const res=await h.report({...r,level:5000,berries:999_999_999});assert.equal(res.ok,true);assert.equal(res.held,true);
 for(const metric of ['level','berries']){const b=await h.board(metric,hallId(r.id));assert.deepEqual(b.entries,[]);assert.equal(b.mine,null);}
 const held=s.map.get('hall:quarantine:'+hallId(r.id));assert.equal(held.level,74);assert.equal(held.claim.level,5000);assert.equal(held.reason,'level-jump');
 assert.equal(s.map.get('hall:count'),0);
 // 계속 보내도 다시 표에 나오지 않고, 마지막으로 보낸 값만 적혀요.
 now+=2.5*MIN;assert.equal((await h.report({...r,level:9999,berries:999_999_999})).held,true);assert.equal(s.map.get('hall:quarantine:'+hallId(r.id)).claim.level,9999);
 assert.deepEqual((await h.board('level')).entries,[]);
 assert.match(hallMissingReason(r.nickname,false,'held'),/선생님 확인/);
});

test('a brand-new character that already claims a huge level or berry pile is held, normal new characters are not',async()=>{
 let now=1e12;const h=new HallOfFame(storage(),()=>now);
 assert.equal((await h.report(kid({nickname:'모험',level:2000}))).held,true);
 assert.equal((await h.report(kid({nickname:'닉네임',level:5,berries:999_999_999}))).held,true);
 assert.equal((await h.report(kid({nickname:'새친구',level:3,berries:200}))).held,undefined);
 assert.deepEqual((await h.board('level')).entries.map(e=>e.nickname),['새친구']);
});

test('berry-only cheats (showmethemoney999999999 from a low level) are held; spending berries is always accepted',async()=>{
 let now=1e12;const h=new HallOfFame(storage(),()=>now),r=kid({level:100,berries:200_000});
 await h.report(r);now+=2.5*MIN;await h.report({...r,berries:10_000});assert.equal((await h.board('berries',hallId(r.id))).mine.berries,10_000);
 now+=2.5*MIN;assert.equal((await h.report({...r,berries:900_000_000})).held,true);
});

test('one nickname cannot fill the board with many characters; only its best row is shown and nothing is deleted',async()=>{
 let now=1e12;const s=storage(),h=new HallOfFame(s,()=>now),ids=[];
 for(let i=0;i<5;i++){const r=kid({nickname:'헌터',level:100+i});ids.push(r.id);await h.report(r);}
 await h.report(kid({nickname:'다른친구',level:50}));
 const b=await h.board('level',hallId(ids[0]));assert.deepEqual(b.entries.map(e=>[e.nickname,e.level]),[['헌터',104],['다른친구',50]]);
 assert.equal(b.mine.level,100);assert.equal(b.mine.rank,2);
 assert.equal([...s.map.keys()].filter(k=>k.startsWith('hall:character:')).length,6);
});

test('teacher review lists held and suspicious rows, can quarantine an existing fake record and restore either value',async()=>{
 let now=1e12;const s=storage(),h=new HallOfFame(s,()=>now);
 // 이미 서버에 들어가 있던 조작 기록(이번 검사 전)을 흉내 내요.
 const fakeId=hallId(crypto.randomUUID());s.map.set('hall:character:'+fakeId,{nickname:'파일뜯기 고쳐라!',level:9999,berries:999_999_999,updatedAt:now});s.map.set('hall:count',1);
 const victim=kid({nickname:'돌려줘',level:74,berries:3000});await h.report(victim);now+=2.5*MIN;
 let review=await h.review();assert.deepEqual(review.suspicious.map(r=>r.nickname),['파일뜯기 고쳐라!']);assert.deepEqual(review.held,[]);
 assert.equal((await h.quarantine(fakeId)).ok,true);assert.deepEqual((await h.board('level')).entries.map(e=>e.nickname),['돌려줘']);
 review=await h.review();assert.equal(review.held[0].id,fakeId);assert.equal(review.held[0].claim.level,9999);
 // 이름으로 찾기(복구용): 74레벨 기록이 남아 있어요.
 assert.equal((await h.review({nickname:'돌려줘'})).suspicious[0].level,74);
 // 선생님이 되돌리면 표에 다시 나와요(보낸 값 그대로).
 assert.equal((await h.restore(fakeId,'claim')).ok,true);
 // 응급 표시 상한(레벨 5000·베리 5억)을 넘는 기록은 되돌려도 표에서 계속 숨겨요(2026-12-18 파일 뜯기).
 assert.deepEqual((await h.board('level')).entries.map(e=>e.nickname),['돌려줘']);
 // 처음부터 높았던 새 캐릭터는 이전 기록이 없어 'previous'로는 못 되돌리고 'claim'으로만 돼요.
 const big=kid({nickname:'전학생',level:900});await h.report(big);const bigId=hallId(big.id);
 assert.equal((await h.restore(bigId,'previous')).error,'no_previous');assert.equal((await h.restore(bigId,'claim')).level,900);
 assert.equal(s.map.get('hall:count'),3);
 for(const bad of ['', 'x', '../hall'])assert.equal((await h.restore(bad)).ok,false);
});

test('reports may carry an optional save seal; the server stores edit marks for the teacher without hiding the child',async()=>{
 let now=1e12;const s=storage(),h=new HallOfFame(s,()=>now),r=kid({level:10});
 assert.equal(validHallReport({...r,seal:'edited'}),true);assert.equal(validHallReport({...r,seal:'hacked'}),false);assert.equal(validHallReport(r),true);
 await h.report({...r,seal:'ok'});now+=2.5*MIN;await h.report({...r,level:12,seal:'edited'});
 assert.equal((await h.board('level')).entries.length,1);
 const review=await h.review();assert.equal(review.suspicious[0].sealEdited,1);
});

test('judge limits are generous enough for the fastest honest pace measured from game rules',()=>{
 // 정답 하나 = 다음 레벨의 20% × (경험치 물약 최대 4배 × 버닝 2배) ≈ 1.6레벨. 30초에 6문제를 계속 맞히는 아이 ≈ 분당 19레벨.
 assert.ok(HALL_LIMITS.levelPerMinute>=48);
 const old={nickname:'a',level:500,berries:0,updatedAt:0,seenAt:0,levelBudget:0,berryBudget:0};
 const j=judgeHallReport(old,{level:550,berries:0},2.5*MIN);assert.equal(j.verdict,'accept');assert.equal(j.level,550);
});

test('물약 4배+버닝 2배로 30분 쉬지 않고 푼 정직한 아이는 격리되지 않고 늦어지지도 않는다',async()=>{
 let now=1e12;const s=storage(),h=new HallOfFame(s,()=>now),r=kid({nickname:'빠른친구',level:1});
 await h.report(r);
 // 분당 약 48레벨(2.5분마다 120레벨)을 30분 동안 쉬지 않고 올린다.
 let level=1;
 for(let i=1;i<=12;i++){now+=2.5*MIN;level+=120;const res=await h.report({...r,level,berries:level*1000});assert.equal(res.held,undefined,'격리되면 안 돼요: '+i);assert.equal((await h.board('level',hallId(r.id))).mine.level,level,'보고한 값 그대로 보여야 해요: '+i);}
 assert.equal(s.map.get('hall:quarantine:'+hallId(r.id)),undefined);
 // 같은 보고를 5분 간격(분당 48레벨)으로 해도 마찬가지.
 for(let i=1;i<=6;i++){now+=5*MIN;level+=240;assert.equal((await h.report({...r,level,berries:level*1000})).held,undefined);assert.equal((await h.board('level',hallId(r.id))).mine.level,level);}
});

test('9999레벨 같은 비정상 기록은 분당 60 몫에서도 여전히 격리된다',async()=>{
 let now=1e12;const s=storage(),h=new HallOfFame(s,()=>now),r=kid({nickname:'장난꾸러기',level:80,berries:5000});
 await h.report(r);now+=5*MIN;
 const res=await h.report({...r,level:9999,berries:5000});assert.equal(res.held,true);
 assert.equal(judgeHallReport({nickname:'a',level:80,berries:0,updatedAt:0,seenAt:0,levelBudget:300,berryBudget:0},{level:9999,berries:0},60*MIN).verdict,'quarantine');
 assert.deepEqual((await h.board('level')).entries,[]);
});
