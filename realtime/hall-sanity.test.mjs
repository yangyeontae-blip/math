import test from 'node:test';import assert from 'node:assert/strict';
import {hideTamperedBoard} from './hall.mjs';
// 2026-12-18 저장 파일 조작: 9,999레벨이 1등에 올랐어요. 조작 값은 숨기고 순위를 다시 매겨요(기록은 지우지 않음).
test('tampered hall rows are hidden and ranks renumbered',()=>{
 const board={metric:'level',updatedAt:1,mine:null,entries:[{nickname:'x',level:9999,berries:999999999,rank:1},{nickname:'융',level:2121,berries:98534060,rank:2},{nickname:'a',level:1374,berries:5,rank:3},{nickname:'b',level:1374,berries:6,rank:3}]};
 const out=hideTamperedBoard(board);
 assert.deepEqual(out.entries.map(e=>[e.nickname,e.rank]),[['융',1],['a',2],['b',2]]);
 const clean={metric:'level',entries:[{level:10,berries:1,rank:1}],mine:null};
 assert.equal(hideTamperedBoard(clean),clean);
});
test('hidden nicknames disappear from the board and ranks are renumbered',()=>{
 const board={metric:'level',mine:null,entries:[{nickname:'융',level:2121,berries:1,rank:1},{nickname:'이븐하게익은 꼬냥',level:1006,berries:1,rank:2},{nickname:'a',level:900,berries:1,rank:3}]};
 const out=hideTamperedBoard(board);
 assert.deepEqual(out.entries.map(e=>[e.nickname,e.rank]),[['융',1],['a',2]]);
});
