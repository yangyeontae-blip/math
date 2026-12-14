import test from 'node:test';
import assert from 'node:assert/strict';
import {forceBurningForTests, burningBerryMultiplier, burningXpMultiplier, burningStatus, isBurningTime, syncBurningClock, resetBurningClock, burningNow, burningChipText} from '../src/burning.ts';
import {newSave, grantReward, grantMathQuestionXp, rewardFor} from '../src/rules.ts';
forceBurningForTests(undefined); // 이 파일만 실제 시각 규칙을 시험해요
const kst = (hms: string, day = '2026-12-14') => Date.parse(`${day}T${hms}+09:00`);
test('열매 2배 경계(10~14시): 시작 포함, 끝 제외, 경험치는 1배', () => {
  const cases: [string, 1 | 2][] = [['00:00:00', 1], ['09:59:59', 1], ['10:00:00', 2], ['13:59:59', 2], ['14:00:00', 1], ['17:59:59', 1], ['18:00:00', 1], ['19:59:59', 1], ['23:59:59', 1]];
  for (const [hms, m] of cases) assert.equal(burningBerryMultiplier(kst(hms)), m, hms);
  for (const hms of ['10:00:00', '12:00:00', '13:59:59']) assert.equal(burningXpMultiplier(kst(hms)), 1, hms);
});
test('경험치 2배 경계(18~20시): 시작 포함, 끝 제외, 열매는 1배', () => {
  const cases: [string, 1 | 2][] = [['09:59:59', 1], ['10:00:00', 1], ['14:00:00', 1], ['17:59:59', 1], ['18:00:00', 2], ['19:59:59', 2], ['20:00:00', 1], ['23:59:59', 1]];
  for (const [hms, m] of cases) assert.equal(burningXpMultiplier(kst(hms)), m, hms);
  for (const hms of ['18:00:00', '19:00:00', '19:59:59']) assert.equal(burningBerryMultiplier(kst(hms)), 1, hms);
});
test('한국 시간 기준이라 기기 시간대·날짜와 무관하고 자정을 넘기지 않는다', () => {
  assert.equal(isBurningTime(Date.parse('2026-12-14T01:00:00Z')), true); // KST 10:00
  assert.equal(isBurningTime(Date.parse('2026-12-14T05:00:00Z')), false); // KST 14:00
  assert.equal(isBurningTime(Date.parse('2026-12-14T09:00:00Z')), true); // KST 18:00
  assert.equal(isBurningTime(Date.parse('2026-12-14T11:00:00Z')), false); // KST 20:00
  assert.equal(isBurningTime(Date.parse('2026-06-14T01:00:00Z')), true); // 여름도 같은 시각(서머타임 없음)
  assert.equal(isBurningTime(NaN), false);
});
test('상태 문구: 진행 중이면 끝나는 시각, 아니면 다음 시작', () => {
  assert.deepEqual(burningStatus(kst('11:30:00')), {active: true, kind: 'berry', hour: 14});
  assert.deepEqual(burningStatus(kst('18:30:00')), {active: true, kind: 'xp', hour: 20});
  assert.deepEqual(burningStatus(kst('15:00:00')), {active: false, kind: 'xp', hour: 18});
  assert.deepEqual(burningStatus(kst('21:00:00')), {active: false, kind: 'berry', hour: 10});
  assert.deepEqual(burningStatus(kst('08:00:00')), {active: false, kind: 'berry', hour: 10});
  assert.match(burningChipText(kst('11:00:00')), /열매 2배 · 14:00까지/);
  assert.match(burningChipText(kst('19:00:00')), /경험치 2배 · 20:00까지/);
});
test('서버 시각을 받으면 기기 시계 차이를 보정한다', () => {
  const device = kst('09:59:00');
  syncBurningClock(kst('10:00:30'), device); // 기기 시계가 90초 느림
  const realNow = Date.now(); const n = burningNow();
  assert.ok(Math.abs(n - (realNow + (kst('10:00:30') - device))) < 50);
  syncBurningClock('bad'); syncBurningClock(-5); // 잘못된 값은 무시
  assert.ok(Math.abs(burningNow() - n) < 50);
  resetBurningClock();
});
test('10~14시엔 열매만, 18~20시엔 경험치만 2배(전투·수학 보상)', () => {
  const base = newSave('탐험가', 0, 3);
  const off = rewardFor(base, 0, false, kst('15:00:00')), berryTime = rewardFor(base, 0, false, kst('11:00:00')), xpTime = rewardFor(base, 0, false, kst('19:00:00'));
  assert.equal(berryTime.berries, off.berries * 2); assert.equal(berryTime.xp, off.xp);
  assert.equal(xpTime.xp, off.xp * 2); assert.equal(xpTime.berries, off.berries);
  const a = newSave('탐험가', 0, 3), b = newSave('탐험가', 0, 3), c = newSave('탐험가', 0, 3);
  grantReward(a, 0, false, kst('15:00:00')); grantReward(b, 0, false, kst('19:00:00')); grantReward(c, 0, false, kst('11:00:00'));
  assert.equal(a.xp, off.xp); assert.equal(b.level, 2); assert.equal(c.level, 1); assert.equal(a.level, 1);
  const m1 = grantMathQuestionXp(newSave('탐험가', 0, 3), 12, kst('15:00:00')), m2 = grantMathQuestionXp(newSave('탐험가', 0, 3), 12, kst('19:00:00')), m3 = grantMathQuestionXp(newSave('탐험가', 0, 3), 12, kst('11:00:00'));
  assert.equal(m2.xp, m1.xp * 2); assert.equal(m2.berries, m1.berries);
  assert.equal(m3.berries, m1.berries * 2); assert.equal(m3.xp, m1.xp);
});
