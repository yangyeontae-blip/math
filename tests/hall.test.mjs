import test from 'node:test';import assert from 'node:assert/strict';import {HallOfFame} from '../realtime/hall.mjs';import {hallId,hallResponseLimit,hallLoadErrorMessage} from '../src/hall.ts';
import {RANKING_ACTIVE_MS} from '../src/ranking-activity.ts';
import {parseChampionBoard} from '../src/champion.ts';
function storage(){const map=new Map();const store={get:async k=>map.get(k),put:async(k,v)=>{map.set(k,structuredClone(v));},delete:async k=>map.delete(k),list:async({prefix})=>new Map([...map].filter(([k])=>k.startsWith(prefix))),transaction:async fn=>fn(store)};return store;}

test('14-day inactivity hides both hall boards, personal rank and statue candidates without deleting; reconnect restores them',async()=>{
 let now=Date.parse('2026-12-04T03:00:00Z');const store=storage(),h=new HallOfFame(store,()=>now);
 const first={id:crypto.randomUUID(),nickname:'돌아올친구',level:100,berries:1000,eligible:true},next={id:crypto.randomUUID(),nickname:'활동친구',level:50,berries:500,eligible:true};
 await h.report({...first,updatedAt:0,lastSeenAt:0});const original=await store.get('hall:character:'+hallId(first.id));
 now+=RANKING_ACTIVE_MS-1;await h.report(next);
 for(const metric of ['level','berries'])assert.equal((await h.board(metric)).entries[0].nickname,first.nickname);
 now++; // Exactly fourteen days still qualifies.
 for(const metric of ['level','berries'])assert.equal((await h.board(metric,hallId(first.id))).mine.rank,1);
 now++;
 for(const metric of ['level','berries']){const board=await h.board(metric,hallId(first.id));assert.deepEqual(board.entries.map(e=>[e.nickname,e.rank]),[[next.nickname,1]]);assert.equal(board.mine,null);}
 assert.equal(parseChampionBoard(await h.board('level'))[0].nickname,next.nickname);
 assert.deepEqual(await store.get('hall:character:'+hallId(first.id)),original);assert.equal(await store.get('hall:count'),2);
 await h.report(first);
 for(const metric of ['level','berries'])assert.equal((await h.board(metric,hallId(first.id))).mine.rank,1);
 assert.equal(parseChampionBoard(await h.board('level'))[0].nickname,first.nickname);
 assert.equal((await store.get('hall:character:'+hallId(first.id))).updatedAt,now);assert.equal(await store.get('hall:count'),2);
});

test('hall retains optional public avatar appearance across legacy reports and changes it on new reports',async()=>{
 let now=10000;const h=new HallOfFame(storage(),()=>now),appearance={character:2,outfit:8,weapon:1,hairstyle:7,face:5,outfitLevel:2,weaponLevel:10},r={id:crypto.randomUUID(),nickname:'융',level:800,berries:100,eligible:true};
 await h.report({...r,appearance:{...appearance,secret:'discard'}});assert.deepEqual((await h.board('level')).entries[0].appearance,appearance);
 now+=2000;await h.report(r);assert.deepEqual((await h.board('level')).entries[0].appearance,appearance);
 now+=2000;await h.report({...r,appearance:{...appearance,outfit:4}});assert.equal((await h.board('level')).entries[0].appearance.outfit,4);
 now+=2000;assert.equal((await h.report({...r,appearance:{...appearance,character:99}})).ok,false);assert.equal((await h.board('level')).entries[0].appearance.outfit,4);
 await h.report({...r,eligible:false,appearance});assert.deepEqual((await h.board('level')).entries,[]);
});
test('level and berry boards use different metrics, share tied ranks and omit internal character identifiers',async()=>{let now=10000;const h=new HallOfFame(storage(),()=>now),a={id:crypto.randomUUID(),nickname:'잎새친구',level:500,berries:2000,eligible:true},b={id:crypto.randomUUID(),nickname:'별빛친구',level:100,berries:9000,eligible:true},c={id:crypto.randomUUID(),nickname:'꽃잎친구',level:500,berries:4000,eligible:true};for(const p of [a,b,c])assert.equal((await h.report(p)).ok,true);const levels=await h.board('level',hallId(b.id));assert.deepEqual(levels.entries.map(x=>x.rank),[1,1,3]);assert.equal(levels.mine.rank,3);assert.equal('id'in levels.entries[0],false);const berries=await h.board('berries');assert.equal(berries.entries[0].nickname,b.nickname);now+=2000;await h.report({...a,level:50,berries:100});const after=await h.board('level',hallId(a.id));assert.equal(after.mine.level,500);assert.equal(after.mine.berries,100);});
test('restored character IDs update one record while operator and classroom reports remove their rank',async()=>{let now=10000;const h=new HallOfFame(storage(),()=>now),r={id:crypto.randomUUID(),nickname:'모험친구',level:20,berries:123,eligible:true};await h.report(r);now+=2000;await h.report({...r,nickname:'새로운별명',level:21});assert.equal((await h.board('level')).entries.length,1);assert.equal((await h.board('level')).entries[0].nickname,'새로운별명');await h.report(r,true);assert.equal((await h.board('level')).entries.length,0);await h.report(r);await h.report({...r,eligible:false});assert.equal((await h.board('level')).entries.length,0);for(const bad of [{...r,level:-1},{...r,berries:1e10},{...r,nickname:'<script>'},{...r,id:'bad'}])assert.equal((await h.report(bad)).ok,false);});

test('board size negotiation preserves legacy defaults and rejects oversized or ambiguous limits',()=>{assert.equal(hallResponseLimit(null),50);assert.equal(hallResponseLimit('200'),200);assert.equal(hallResponseLimit('50'),50);for(const value of ['0','201','-1','1.5','NaN','Infinity','',' 200','0200'])assert.equal(hallResponseLimit(value),null,value);});

test('hall rows untouched for a year are erased and stop counting toward the board limit',async()=>{const map=new Map(),store={get:async k=>map.get(k),put:async(k,v)=>{map.set(k,structuredClone(v));},delete:async k=>{for(const x of [k].flat())map.delete(x);},list:async({prefix})=>new Map([...map].filter(([k])=>k.startsWith(prefix))),transaction:async fn=>fn(store)};
 const year=365*24*60*60*1000;let now=1_000_000;const h=new HallOfFame(store,()=>now),old={id:crypto.randomUUID(),nickname:'옛친구',level:90,berries:9,eligible:true},fresh={id:crypto.randomUUID(),nickname:'새친구',level:10,berries:1,eligible:true};
 await h.report(old);now+=year-5000;await h.report(fresh);now+=10000;
 const board=await h.board('level');assert.deepEqual(board.entries.map(e=>e.nickname),['새친구']);assert.equal(await store.get('hall:count'),1);
 assert.equal([...map.keys()].some(k=>k.endsWith(hallId(old.id))),false);
});

test('hall board reads the whole table at most once a minute (Cloudflare free row-read limit) yet shows new reports at once',async()=>{
 let now=1e12,lists=0;const map=new Map();const store={get:async k=>map.get(k),put:async(k,v)=>{map.set(k,structuredClone(v));},delete:async k=>map.delete(k),list:async({prefix})=>{lists++;return new Map([...map].filter(([k])=>k.startsWith(prefix)));},transaction:async fn=>fn(store)};
 const h=new HallOfFame(store,()=>now),a={id:crypto.randomUUID(),nickname:'하나',level:5,berries:10,eligible:true};
 await h.report(a);for(let i=0;i<30;i++)await h.board('level');assert.equal(lists,1);
 now+=5000;await h.report({...a,id:crypto.randomUUID(),nickname:'둘',level:9});assert.equal((await h.board('level')).entries[0].nickname,'둘');assert.equal(lists,1);
 now+=60000;await h.board('berries');assert.equal(lists,2);
 now+=2000;await h.report({...a,eligible:false});assert.deepEqual((await h.board('level')).entries.map(e=>e.nickname),['둘']);assert.equal(lists,2);
});

test('hall load errors give a calm child-friendly message instead of a server error',()=>{
 assert.match(hallLoadErrorMessage(500),/랭킹을 준비하고 있어요/);assert.match(hallLoadErrorMessage(null),/인터넷/);assert.doesNotMatch(hallLoadErrorMessage(500),/500|CORS|서버/);
});
