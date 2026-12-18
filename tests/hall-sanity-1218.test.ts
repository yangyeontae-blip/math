import test from 'node:test';import assert from 'node:assert/strict';
import {HALL_LEVEL_SANE,HALL_BERRIES_SANE} from '../src/hall';
// 2026-12-18 저장 파일 조작: 9,999레벨·베리 999,999,999가 명예의 전당 1등에 올랐어요. 표 숨기기 기준이 정직한 최고 기록(융 2,121레벨·베리 9천8백만)보다 충분히 높은지 지켜요.
test('hall display caps sit above honest top records and below the tampered one',()=>{
 assert.ok(HALL_LEVEL_SANE>2121*2&&HALL_LEVEL_SANE<9999);
 assert.ok(HALL_BERRIES_SANE>98_534_060*4&&HALL_BERRIES_SANE<999_999_999);
});
import {hallNameHidden} from '../src/hall';
test('teacher-hidden nicknames are matched ignoring spaces and symbols, honest names are not',()=>{
 assert.equal(hallNameHidden('이븐하게익은 꼬냥'),true);
 assert.equal(hallNameHidden('파일뜯기 고쳐라!'),true);
 assert.equal(hallNameHidden('융'),false);
});
