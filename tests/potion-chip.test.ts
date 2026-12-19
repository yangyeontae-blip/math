import test from 'node:test';
import assert from 'node:assert/strict';
import {newSave} from '../src/rules';
import {potionChipParts, clock} from '../src/potion-chip';
import {recordCareerMathAnswer} from '../src/academy';

test('물약이 없으면 칩에 보여 줄 것이 없어요', () => {
  assert.deepEqual(potionChipParts(null), []);
  assert.deepEqual(potionChipParts(newSave('가짜아이', 3)), []);
});

test('경험치·베리 물약이 켜져 있는 것만 남은 시간과 함께 나와요', () => {
  const now = 1_700_000_000_000, s = newSave('가짜아이', 3);
  s.potions.xpUntil = now + 252_000; s.potions.xpMultiplier = 3;
  assert.deepEqual(potionChipParts(s, now), [{label: '경험치', times: 3, seconds: 252}]);
  s.potions.berryUntil = now + 61_000; s.potions.berryMultiplier = 2;
  assert.deepEqual(potionChipParts(s, now).map(p => p.label), ['경험치', '베리']);
  assert.deepEqual(potionChipParts(s, now + 300_000), []);
});

test('남은 시간은 분:초로 써요', () => { assert.equal(clock(252), '4:12'); assert.equal(clock(59), '0:59'); assert.equal(clock(3600), '60:00'); });

test('전직 수련을 시작하지 않았으면 세지 않아요', () => {
  const s = newSave('가짜아이', 3);
  assert.equal(recordCareerMathAnswer(s.career, s.level, 'arena'), null);
});
