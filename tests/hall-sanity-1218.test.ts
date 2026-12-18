import test from 'node:test';import assert from 'node:assert/strict';
import {validHallReport,HALL_LEVEL_SANE,HALL_BERRIES_SANE} from '../src/hall';
const base={id:'00000000-0000-4000-8000-000000000000',nickname:'융',level:2121,berries:98_534_060,eligible:true};
// 2026-12-18 저장 파일 조작: 9,999레벨·베리 999,999,999가 명예의 전당 1등에 올랐어요.
test('hall report accepts honest high records and rejects tampered ones',()=>{
 assert.equal(validHallReport(base),true);
 assert.equal(validHallReport({...base,level:HALL_LEVEL_SANE}),true);
 assert.equal(validHallReport({...base,level:9999,berries:999_999_999}),false);
 assert.equal(validHallReport({...base,level:HALL_LEVEL_SANE+1}),false);
 assert.equal(validHallReport({...base,berries:HALL_BERRIES_SANE+1}),false);
});
