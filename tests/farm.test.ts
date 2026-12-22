import test from 'node:test';
import assert from 'node:assert/strict';
import { FARM_CROPS, FARM_HARVESTS, FARM_LANDS, buyLand, buySeeds, emptyFarm, farmBadge, farmField, farmReadyHour, farmStatus, featuredFruit, fruitPrice, harvestFarm, plantSeeds, readFarm, sellAllFruit, sellFruit, settleFarm, validFarm, type FarmRun } from '../src/farm.ts';
import { farmQuestion, farmUnits } from '../src/farm-question.ts';
import { answerCurriculumQuestion } from '../src/curriculum.ts';
import { forestClock, resetBurningClock, syncBurningClock } from '../src/burning.ts';
import { newSave, validateSave, type Save, type SchoolGrade } from '../src/rules.ts';

const kst = (t: string) => Date.parse(t + '+09:00'), HOUR = 3_600_000;
const farmer = (berries = 5_000_000, level = 60) => { const s = newSave('농부', 0, 3); s.berries = berries; s.level = level; return s; };
const NOON = kst('2026-12-22T12:00:00');
/** 잘 익은 나무를 모두 거두고 몇 문제를 풀었는지 돌려줘요. */
const harvestAll = (s: Save, now: number) => { let n = 0; while (farmStatus(s, now).ripe) { harvestFarm(s, now); n++; } return n; };

test('농장: 선생님이 정한 값과 땅 넓이', () => {
  assert.deepEqual(FARM_CROPS.map(c => [c.fruit, c.seed, c.price]), [['호두', 700, 500], ['사과', 800, 600], ['체리', 1000, 700], ['황금 배', 1500, 900]]);
  assert.deepEqual(FARM_LANDS.map(l => [l.plots, l.price]), [[12, 0], [24, 30000], [48, 100000], [96, 300000], [160, 800000], [300, 2000000]]);
  for (const c of FARM_CROPS) assert.ok(c.price * FARM_HARVESTS > c.seed * 2, '한 그루는 늘 이득이에요');
});
test('농장: 다음 날 0시부터 열리고, 심은 지 6시간은 지나야 해요', () => {
  const at = (t: string) => farmReadyHour(kst(t)) * HOUR;
  assert.equal(at('2026-12-22T00:00:00'), kst('2026-12-23T00:00:00'));
  assert.equal(at('2026-12-22T12:00:00'), kst('2026-12-23T00:00:00'));
  assert.equal(at('2026-12-22T18:00:00'), kst('2026-12-23T00:00:00'));
  assert.equal(at('2026-12-22T18:00:01'), kst('2026-12-23T01:00:00'), '시간 단위로 올려요');
  assert.equal(at('2026-12-22T23:50:00'), kst('2026-12-23T06:00:00'));
  assert.equal(at('2026-12-31T23:59:59'), kst('2027-01-01T06:00:00'));
  const s = farmer(); buySeeds(s, 0, 1); plantSeeds(s, 0, 1, kst('2026-12-22T23:50:00'));
  for (const early of ['2026-12-23T00:00:00', '2026-12-23T05:59:59']) { assert.equal(farmStatus(s, kst(early)).ripe, 0); assert.throws(() => harvestFarm(s, kst(early))); }
  assert.equal(harvestFarm(s, kst('2026-12-23T06:00:00')).count, 1);
});
test('농장: 하루 한 바구니, 다섯 번 거두면 자리가 비어요', () => {
  const s = farmer(); buySeeds(s, 1, 1); plantSeeds(s, 1, 1, NOON);
  for (let day = 1; day <= FARM_HARVESTS; day++) {
    const now = NOON + day * 24 * HOUR, r = harvestFarm(s, now);
    assert.equal(r.count, 1); assert.equal(r.rested, day === FARM_HARVESTS ? 1 : 0); assert.throws(() => harvestFarm(s, now + HOUR), /내일/);
  }
  assert.equal(farmStatus(s, NOON).trees, 0); assert.deepEqual(s.farm!.plots, []); assert.equal(s.farm!.fruits[1], 5);
});
test('농장: 며칠 안 와도 사라지지 않고, 한 바구니만 기다려요', () => {
  const s = farmer(); buySeeds(s, 0, 3); plantSeeds(s, 0, 3, NOON);
  const later = NOON + 40 * 24 * HOUR;
  assert.equal(farmStatus(s, later).trees, 3); assert.equal(harvestFarm(s, later).count, 3); assert.throws(() => harvestFarm(s, later));
  assert.equal(farmField(s.farm!)[0]!.left, FARM_HARVESTS - 1);
});
test('농장: 기기 날짜를 앞뒤로 돌려도 숲 시계는 그대로예요', () => {
  const real = Date.now; resetBurningClock();
  try {
    assert.equal(forestClock(), null);
    const s = farmer(); buySeeds(s, 0, 2); assert.throws(() => plantSeeds(s, 0, 1, forestClock()), /숲 시계/); assert.equal(s.farm!.seeds[0], 2, '씨앗은 그대로');
    syncBurningClock(NOON); plantSeeds(s, 0, 2, forestClock());
    for (const days of [1, 30, -30, 3650]) { Date.now = () => real() + days * 24 * HOUR; assert.ok(Math.abs(forestClock()! - NOON) < 5000); assert.throws(() => harvestFarm(s, forestClock())); }
    Date.now = real; syncBurningClock(NOON + 24 * HOUR); assert.equal(harvestFarm(s, forestClock()).count, 2);
    Date.now = () => real() + 24 * HOUR; assert.throws(() => harvestFarm(s, forestClock()));
  } finally { Date.now = real; resetBurningClock(); }
});
test('농장: 한 문제에 10그루, 넓은 땅은 하루 12문제로 다 거둬요', () => {
  for (const [land, { plots }] of FARM_LANDS.entries()) {
    const s = farmer(); s.farm = { ...emptyFarm(), land }; s.farm.seeds[0] = plots; assert.equal(plantSeeds(s, 0, 999, NOON), plots);
    const first = structuredClone(s), questions = harvestAll(s, NOON + 24 * HOUR);
    assert.equal(s.farm.fruits[0], plots); assert.ok(questions <= 12, `${plots}칸 ${questions}문제`); assert.equal(questions, farmStatus(first, NOON + 24 * HOUR).questions);
    if (plots <= 96) assert.equal(farmStatus(first, NOON).batch, 10);
  }
  const s = farmer(); s.farm = { ...emptyFarm(), land: 5, plots: [[300, 0, 1, 0]] };
  assert.equal(harvestAll(s, NOON), 12, '마지막 수확 날 나무가 줄어도 묶음은 그대로'); assert.equal(farmStatus(s, NOON).trees, 0);
});
test('농장: 빈 자리 모두 심기, 칸 골라 심기, 씨앗이 모자랄 때', () => {
  const s = farmer(); buySeeds(s, 0, 5); buySeeds(s, 2, 20);
  assert.equal(plantSeeds(s, 0, 1, NOON, 7), 1); assert.equal(farmField(s.farm!)[7]!.kind, 0); assert.throws(() => plantSeeds(s, 0, 1, NOON, 7), /이미/); assert.throws(() => plantSeeds(s, 0, 1, NOON, 12));
  assert.equal(plantSeeds(s, 2, 999, NOON), 11); assert.equal(s.farm!.seeds[2], 9); assert.throws(() => plantSeeds(s, 2, 1, NOON), /빈 자리/); assert.equal(s.farm!.seeds[2], 9);
  assert.throws(() => plantSeeds(s, 3, 1, NOON), /씨앗이 없어요/);
});
test('농장: 땅은 차례로 사고, 베리가 모자라면 그대로예요', () => {
  const s = farmer(3_230_000); for (const plots of [24, 48, 96, 160, 300]) { buyLand(s); assert.equal(farmStatus(s, NOON).plots, plots); }
  assert.equal(s.berries, 0); assert.throws(() => buyLand(s), /가장 넓은/);
  const poor = farmer(29_999); assert.throws(() => buyLand(poor), /1베리가 더/); assert.equal(poor.berries, 29_999); assert.deepEqual(poor.farm, emptyFarm());
});
test('농장: 황금 배 씨앗은 레벨 50부터', () => { const s = farmer(9999, 49); assert.throws(() => buySeeds(s, 3, 1), /레벨 50/); s.level = 50; buySeeds(s, 3, 1); assert.equal(s.berries, 8499); });
test('농장: 사고팔기만 해서는 베리가 늘지 않아요', () => {
  const s = farmer(100_000); buySeeds(s, 0, 10); assert.equal(s.berries, 93_000);
  assert.throws(() => sellAllFruit(s, NOON)); for (let k = 0; k < 4; k++) assert.throws(() => sellFruit(s, k, 1, NOON)); assert.equal(s.berries, 93_000);
  for (const n of [0, -1, 1.5, NaN, Infinity]) { assert.throws(() => buySeeds(s, 0, n)); assert.throws(() => sellFruit(s, 0, n, NOON)); assert.throws(() => plantSeeds(s, 0, n, NOON)); }
  assert.equal(s.berries, 93_000); assert.equal(s.farm!.seeds[0], 10);
  plantSeeds(s, 0, 10, NOON); assert.throws(() => harvestFarm(s, NOON)); assert.equal(s.berries, 93_000);
  assert.throws(() => buySeeds(s, 0, 1000));
});
test('농장: 인기 열매는 날마다 바뀌고 1.2배, 다른 배수는 없어요', () => {
  const kinds = Array.from({ length: 8 }, (_, i) => featuredFruit(NOON + i * 24 * HOUR));
  assert.equal(new Set(kinds.slice(0, 4)).size, 4); for (let i = 1; i < 8; i++) assert.notEqual(kinds[i], kinds[i - 1]);
  assert.equal(featuredFruit(kst('2026-12-22T00:00:00')), featuredFruit(kst('2026-12-22T23:59:59')));
  for (let k = 0; k < 4; k++) { const now = NOON + ((k - kinds[0] + 4) % 4) * 24 * HOUR; assert.equal(fruitPrice(k, now), FARM_CROPS[k].price * 1.2); assert.equal(fruitPrice(k, now + 24 * HOUR), FARM_CROPS[k].price); assert.equal(fruitPrice(k, null), FARM_CROPS[k].price); }
  const s = farmer(0); s.farm = { ...emptyFarm(), fruits: [300, 1, 0, 2] }; s.potions.berryMultiplier = 3; s.potions.berryUntil = Number.MAX_SAFE_INTEGER;
  const expected = 300 * fruitPrice(0, NOON) + fruitPrice(1, NOON) + 2 * fruitPrice(3, NOON); assert.deepEqual(sellAllFruit(s, NOON), { count: 303, total: expected }); assert.equal(s.berries, expected);
});
test('농장: 베리 주머니가 가득하면 열매를 잃지 않고 알려 줘요', () => { const s = farmer(999_999_900); s.farm = { ...emptyFarm(), fruits: [1, 0, 0, 0] }; assert.throws(() => sellAllFruit(s, NOON), /가득/); assert.equal(s.farm.fruits[0], 1); });
test('농장 저장: 없으면 빈 농장으로 읽고, 버전과 저장 모양을 바꾸지 않아요', () => {
  const s = farmer(); delete s.farm; assert.equal(validateSave(JSON.parse(JSON.stringify(s))).farm, undefined); assert.deepEqual(readFarm(s), emptyFarm()); assert.equal(farmBadge(s, NOON), ''); assert.equal(s.farm, undefined, '보기만 해서는 저장이 안 바뀌어요'); assert.equal(farmBadge(null, NOON), '');
});
test('농장 저장: 300그루를 심어도 작고, 왕복해도 같아요', () => {
  const s = farmer(); s.farm = { land: 5, seeds: [75, 75, 75, 75], fruits: [1, 2, 3, 4], plots: [], picked: 9 };
  for (let k = 0; k < 4; k++) plantSeeds(s, k, 75, NOON);
  assert.ok(JSON.stringify(s.farm).length < 250); assert.deepEqual(validateSave(JSON.parse(JSON.stringify(s))), validateSave(s)); assert.deepEqual(validateSave(JSON.parse(JSON.stringify(s))).farm, s.farm);
  // 가장 나쁜 경우: 이웃 칸이 모두 다른 나무
  s.farm.plots = Array.from({ length: 300 }, (_, i): FarmRun => [1, i % 4, 1 + i % 5, 494_000 + i % 7]); assert.ok(validFarm(s.farm)); assert.ok(JSON.stringify(s.farm).length < 5000);
});
test('농장 저장: 잘못된 값은 걸러요', () => {
  const good = { land: 0, seeds: [0, 0, 0, 0], fruits: [0, 0, 0, 0], plots: [[2, 0, 5, 494000], [1], [3, 3, 1, 494000]], picked: 0 }; assert.ok(validFarm(good));
  const bad: unknown[] = [null, [], 'x', { ...good, land: 6 }, { ...good, land: -1 }, { ...good, seeds: [0, 0, 0] }, { ...good, seeds: [1000, 0, 0, 0] }, { ...good, fruits: [-1, 0, 0, 0] }, { ...good, fruits: [1.5, 0, 0, 0] }, { ...good, picked: -1 }, { ...good, plots: {} },
    ...[[13, 0, 5, 1], [1, 4, 5, 1], [1, 0, 6, 1], [1, 0, 0, 1], [1, 0, 5, -1], [1, 0, 5], [0], ['1'], [1, 0, 5, 1, 1]].map(run => ({ ...good, plots: [run] })), { ...good, plots: [[7, 0, 5, 1], [7, 1, 5, 1]] }];
  for (const farm of bad) { assert.equal(validFarm(farm), false, JSON.stringify(farm)); assert.throws(() => validateSave({ ...farmer(), farm })); }
});
test('농장: 너무 먼 날짜가 적힌 나무는 내일로 되돌려요', () => {
  const s = farmer(); s.farm = { ...emptyFarm(), plots: [[2, 0, 5, 9_000_000]] }; assert.equal(settleFarm(s, null), false); assert.equal(settleFarm(s, NOON), true); assert.equal(settleFarm(s, NOON), false); assert.equal(harvestFarm(s, NOON + 24 * HOUR).count, 2);
});
test('농장: 익은 열매 표시', () => { const s = farmer(); buySeeds(s, 0, 12); plantSeeds(s, 0, 12, NOON); assert.equal(farmBadge(s, NOON), ''); assert.equal(farmBadge(s, NOON + 24 * HOUR), '열매 12바구니가 익었어요'); });
test('수확 문제: 여섯 학년 모두 그 학년 문제이고 풀 수 있어요', () => {
  let seed = 7; const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (const grade of [1, 2, 3, 4, 5, 6] as SchoolGrade[]) {
    const units = farmUnits(grade); assert.ok(units.length >= 5); let last = '';
    for (let i = 0; i < 400; i++) { const q = farmQuestion(grade, 'all', last, random); assert.ok(units.includes(q.unit)); assert.ok(q.prompt && q.hints.length === 3); assert.ok(answerCurriculumQuestion(q, q.answer)); if (q.kind === 'choice') assert.ok(q.choices!.some(c => c.value === q.answer)); last = q.prompt; }
    if (grade < 3) assert.ok(!units.includes('division'));
  }
});
