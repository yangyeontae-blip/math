import test from 'node:test';
import assert from 'node:assert/strict';
import {burningBerryMultiplier, burningXpMultiplier, forceBurningForTests, isBurningTime, newYearActive, NEW_YEAR_END, NEW_YEAR_START, resetBurningClock, syncBurningClock} from '../src/burning.ts';
import {burningHelpHtml, burningStartLine, burningX2Html, burningX2Text, newYearForestHtml} from '../src/burning-banner.ts';
import {collectBerry, grantHuntingReward, grantMathQuestionXp, grantReward, newSave, rewardFor} from '../src/rules.ts';
import {VILLAGE_NOTICES} from '../src/notices.ts';

const kst = (t: string) => Date.parse(t + '+09:00');
const DURING = kst('2026-12-27T15:00:00'), BEFORE = kst('2026-12-21T15:00:00'), AFTER = kst('2027-01-02T15:00:00');
const live = (name: string, fn: () => void | Promise<void>) => test(name, async () => { forceBurningForTests(undefined); resetBurningClock(); try { await fn(); } finally { forceBurningForTests(false); resetBurningClock(); } });

live('새해 이벤트: 시작과 끝 경계는 한국 시간으로 딱 갈려요', () => {
  assert.equal(newYearActive(NEW_YEAR_START - 1), false); assert.equal(newYearActive(NEW_YEAR_START), true);
  assert.equal(newYearActive(kst('2026-12-31T23:59:59.999')), true); assert.equal(newYearActive(kst('2027-01-01T00:00:00')), false);
  assert.equal(NEW_YEAR_END, Date.UTC(2026, 11, 31, 15)); assert.equal(newYearActive(NaN), false);
});
live('새해 이벤트: 수학숲은 경험치·베리 3배, 다른 곳은 경험치만 2배', () => {
  assert.deepEqual([burningXpMultiplier(DURING, true), burningBerryMultiplier(DURING, true)], [3, 3]);
  assert.deepEqual([burningXpMultiplier(DURING), burningBerryMultiplier(DURING)], [2, 1]);
  for (const t of [BEFORE, AFTER]) assert.deepEqual([burningXpMultiplier(t, true), burningBerryMultiplier(t, true), burningXpMultiplier(t), burningBerryMultiplier(t)], [1, 1, 1, 1]);
});
live('새해 이벤트 동안 버닝타임은 쉬고, 1월 1일부터 다시 켜져요', () => {
  for (const h of ['11', '19']) { const t = kst(`2026-12-27T${h}:00:00`); assert.equal(isBurningTime(t), false); assert.deepEqual([burningXpMultiplier(t), burningBerryMultiplier(t), burningXpMultiplier(t, true), burningBerryMultiplier(t, true)], [2, 1, 3, 3]); }
  assert.equal(burningBerryMultiplier(kst('2027-01-01T11:00:00')), 2); assert.equal(burningXpMultiplier(kst('2027-01-01T19:00:00'), true), 2);
});
live('새해 이벤트: 실제 보상 함수가 배수대로 줘요', () => {
  const fresh = () => { const s = newSave('탐험가', 0, 3); s.level = 50; return s; };
  const q = (t: number) => grantMathQuestionXp(fresh(), 12, t), q0 = q(BEFORE), q1 = q(DURING), q2 = q(AFTER);
  assert.deepEqual([q1.xp, q1.berries], [q0.xp * 3, q0.berries * 3]); assert.deepEqual([q2.xp, q2.berries], [q0.xp, q0.berries]);
  const forest = fresh(); forest.journey.stage = 1;
  const f0 = rewardFor(forest, 0, false, BEFORE), f1 = rewardFor(forest, 0, false, DURING);
  assert.deepEqual([f1.xp, f1.berries], [f0.xp * 3, f0.berries * 3]);
  const a0 = rewardFor(fresh(), 0, true, BEFORE), a1 = rewardFor(fresh(), 0, true, DURING);
  assert.deepEqual([a1.xp, a1.berries, a1.score], [a0.xp * 2, a0.berries, a0.score], '시합장은 경험치만 2배');
  const v0 = rewardFor(fresh(), 0, false, BEFORE), v1 = rewardFor(fresh(), 0, false, DURING);
  assert.deepEqual([v1.xp, v1.berries], [v0.xp * 2, v0.berries], '마을 연습 문제는 수학숲이 아니에요');
  const h0 = grantHuntingReward(fresh(), 0, BEFORE), h1 = grantHuntingReward(fresh(), 0, DURING);
  assert.deepEqual([h1.xp, h1.berries], [h0.xp * 2, h0.berries]);
  assert.equal(rewardFor(forest, 0, false, DURING, false).xp, 0, '힌트·쉬운 연습은 그대로 보상이 없어요');
});
live('새해 이벤트: 숲에서 주운 베리는 3배, 마을 베리는 그대로', () => {
  const pick = (stage: number, t: number) => { resetBurningClock(); syncBurningClock(t); const s = newSave('탐험가', 0, 3); s.journey.stage = stage; return collectBerry(s, 0); };
  assert.equal(pick(1, DURING), pick(1, BEFORE) * 3); assert.equal(pick(0, DURING), pick(0, BEFORE)); assert.ok(pick(0, DURING) > 0);
});
live('새해 이벤트: 보상을 받아도 저장 형식은 그대로예요', () => {
  const a = newSave('탐험가', 0, 3), b = newSave('탐험가', 0, 3); grantReward(a, 0, true, BEFORE); grantReward(b, 0, true, DURING);
  assert.deepEqual(Object.keys(b).sort(), Object.keys(a).sort()); assert.equal(b.version, newSave('탐험가', 0, 3).version);
});
live('새해 이벤트: 안내는 기간에만 보여요', () => {
  assert.match(burningStartLine(DURING), /새해 기원/); assert.match(burningHelpHtml(DURING), /3배/); assert.match(newYearForestHtml(DURING), /베리 3배/);
  assert.equal(burningX2Text('xp', true, DURING), ' ×3'); assert.equal(burningX2Text('xp', false, DURING), ' ×2'); assert.equal(burningX2Text('berry', false, DURING), ''); assert.match(burningX2Html('berry', true, DURING), /×3/);
  for (const t of [BEFORE, AFTER]) { assert.equal(newYearForestHtml(t), ''); assert.doesNotMatch(burningStartLine(t) + burningHelpHtml(t), /새해/); assert.equal(burningX2Text('xp', true, t), ''); }
  assert.equal(VILLAGE_NOTICES.filter(n => n.newYear).length, 1);
});
live('새해 이벤트: 물건을 팔거나 사고판 값에는 배수가 붙지 않아요(선생님 12/22)', async () => {
  const {resale, resaleUnit} = await import('../src/resale.ts'), {fishPrice, pondOf, sellFish, FISH} = await import('../src/pond.ts') as any;
  const at = (t: number, fn: () => number) => { resetBurningClock(); syncBurningClock(t); return fn(); };
  const sellPotion = () => { const s = newSave('탐험가', 0, 3); s.potions.stock[1] = 2; const before = s.berries, unit = resaleUnit(s, 'potion', 1); resale(s, 'potion', 1, 1); assert.equal(s.berries - before, unit); return unit; };
  assert.equal(at(DURING, sellPotion), at(BEFORE, sellPotion));
  const sellPond = () => { const s = newSave('탐험가', 0, 3), f = FISH[0], c = {id: f.id, cm: f.max ?? f.cm?.[1] ?? 10}; pondOf(s).bag.push(c); const b = s.berries; sellFish(s, 0, '2026-12-27'); assert.equal(s.berries - b, fishPrice(c, '2026-12-27')); return s.berries - b; };
  assert.equal(at(DURING, sellPond), at(BEFORE, sellPond));
  // 농장 열매(12/22): 이벤트·버닝타임(10~14시) 안이어도 값은 그대로, 오늘의 인기 1.2배만 붙어요.
  const {FARM_CROPS, featuredFruit, sellFruit} = await import('../src/farm.ts');
  for (const t of [DURING, BEFORE, AFTER, kst('2027-01-04T11:00:00'), kst('2027-01-04T19:00:00')]) at(t, () => { for (const [k, c] of FARM_CROPS.entries()) { const s = newSave('탐험가', 0, 3); s.farm = {land: 0, seeds: [0, 0, 0, 0], fruits: [9, 9, 9, 9], plots: [], picked: 0}; sellFruit(s, k, 9, t); assert.equal(s.berries, 9 * c.price * (featuredFruit(t) === k ? 1.2 : 1), c.fruit); } return 0; });
});
test('새해 이벤트: 판매·거래·은행·주식·선물 코드는 이벤트 배수를 아예 쓰지 않아요', async () => {
  const {readFileSync} = await import('node:fs');
  for (const f of ['resale', 'pond', 'fishing', 'trade', 'stock-market', 'bank', 'mail-gift', 'donation', 'berry-machine', 'fish-merchant-view', 'farm', 'farm-view', 'farm-shop-view']) assert.doesNotMatch(readFileSync(`src/${f}.ts`, 'utf8'), /burning(Berry|Xp)?Multiplier|newYearActive/, f);
});
