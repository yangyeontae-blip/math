import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {PARTY_REWARD_TTL} from '../src/forest-party';
import {partyCleanupPlan,PARTY_IDLE_RECHECK_MS} from '../realtime/party-cleanup.mjs';
// 2026-12-18 광장 비용 사고: 친구 모험 방이 1분마다 알람으로 깨어나 청구 요청의 대부분을 차지했어요.
test('party cleanup wakes at most once per hour and removes an empty room after 24 idle hours',()=>{
 const updated=1_800_000_000_000;
 assert.deepEqual(partyCleanupPlan(updated+60_000,updated,0),{remove:false,at:updated+PARTY_REWARD_TTL});
 assert.deepEqual(partyCleanupPlan(updated+PARTY_REWARD_TTL,updated,0),{remove:true});
 const busy=partyCleanupPlan(updated+PARTY_REWARD_TTL+5,updated,2);
 assert.equal(busy.remove,false);if(!busy.remove)assert.equal(busy.at,updated+PARTY_REWARD_TTL+5+PARTY_IDLE_RECHECK_MS);
 // 하루에 깨어나는 횟수: 예전 1,440번 → 이제 많아야 24번(누가 하루 종일 붙어 있을 때)
 let now=updated+PARTY_REWARD_TTL,wakes=0;while(now<updated+2*PARTY_REWARD_TTL){const p=partyCleanupPlan(now,updated,1);if(p.remove)break;now=p.at;wakes++;}
 assert.ok(wakes<=24,'wakes '+wakes);
});
test('party server code no longer re-arms a one-minute alarm',()=>{
 const src=readFileSync(new URL('../realtime/party.mjs',import.meta.url),'utf8');
 assert.doesNotMatch(src,/setAlarm\((Date\.)?now(\(\))?\+60000\)/);
 assert.match(src,/partyCleanupPlan\(/);
});
