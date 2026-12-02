import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newSave, validateSave } from '../src/rules';
import {
  emptyFinanceSociology,
  ensureFinanceSociology,
  summarizeCompetencies,
  validFinanceSociology,
} from '../src/finance-sociology';
import {
  DREAM_GOALS,
  canClaimSeedGrant,
  cancelDreamGoal,
  chooseDreamGoal,
  claimDreamGoal,
  claimSeedGrant,
  saveIntoDreamGoal,
  stashEmergencyBerries,
  testUmbrellaEmergency,
  withdrawEmergencyBerries,
} from '../src/budget-ledger';
import {
  JUICE_INGREDIENT_COST,
  juiceRunsRemaining,
  runJuiceShopBatch,
} from '../src/juice-shop';
import {
  CRITICAL_CASES,
  DETECTIVE_REWARD_BERRIES,
  PAPER_CHECK_REWARD_BERRIES,
  casesForGrade,
  dailyNewspaperCheck,
  submitCriticalCase,
  submitNewspaperCheck,
} from '../src/critical-finance';
import { COOP_PROPOSALS, castCoopVote, readCoopTally } from '../src/coop-budget';
import { SAMPLE_MARKET_HISTORY, simulateDiversification } from '../src/finance-labs-view';
import { FIN_MATH_REWARD_BERRIES, FIN_SOC_MATH_ITEMS, checkFinSocMathAnswer, mathItemsForGrade } from '../src/finance-sociology-math';
import { TEACHER_FINANCE_LESSONS, lessonById } from '../src/teacher-finance';
import { financeSociologyReportHtml } from '../src/finance-sociology-report';
import { guardLeak } from '../src/leak-guard';

test('save v28 backward-compatibly normalizes legacy finSoc and validates real-berry state', () => {
  const legacy = structuredClone(newSave('민수', 1, 5)) as unknown as Record<string, unknown>;
  delete legacy.finSoc;
  const restored = validateSave(legacy);
  assert.equal(restored.version, 28);
  assert.ok(restored.finSoc);
  assert.equal(restored.finSoc.emergencyBerries, 0);
  assert.equal(validFinanceSociology(restored.finSoc), true);

  // Old wallet-shaped finSoc migrates cleanly without losing solved cases
  const oldWalletSave = structuredClone(newSave('하늘', 0, 4)) as unknown as Record<string, unknown>;
  oldWalletSave.finSoc = { wallet: { sessionId: 'old', startingCoins: 1000, balance: 800, emergencyReserve: 200 }, solvedCases: ['mid-unit-price'] };
  const migrated = validateSave(oldWalletSave);
  assert.deepEqual(migrated.finSoc?.solvedCases, ['mid-unit-price']);

  const broken = structuredClone(restored);
  broken.finSoc!.emergencyBerries = -10;
  assert.throws(() => validateSave(broken));
});

test('seed grant helps newcomers under 300 berries once per day and emergency pocket uses real berries', () => {
  const starter = newSave('새친구', 0, 3);
  starter.berries = 50;
  const now = Date.parse('2026-12-05T10:00:00+09:00');
  assert.equal(canClaimSeedGrant(starter, now).eligible, true);
  const got = claimSeedGrant(starter, now);
  assert.equal(got, 300);
  assert.equal(starter.berries, 350);
  assert.equal(canClaimSeedGrant(starter, now).eligible, false);

  const rich = newSave('든든모험가', 1, 3);
  rich.berries = 2_000;
  assert.equal(canClaimSeedGrant(rich, now).eligible, false);

  stashEmergencyBerries(starter, 100, '우산 대비');
  assert.equal(starter.berries, 250);
  assert.equal(ensureFinanceSociology(starter).emergencyBerries, 100);

  const umbrella = testUmbrellaEmergency(starter);
  assert.equal(umbrella.prepared, true);
  assert.equal(starter.berries, 300); // +50 first-time preparedness reward

  const withdrawn = withdrawEmergencyBerries(starter);
  assert.equal(withdrawn, 100);
  assert.equal(starter.berries, 400);
});

test('dream goal bank saves real berries, pays first-time 10% scholarship bonus, and refunds on cancel', () => {
  const s = newSave('목표왕', 2, 3);
  s.berries = 1_000;

  chooseDreamGoal(s, DREAM_GOALS[0].id); // 300 berries target
  saveIntoDreamGoal(s, 100, '수학 문제 보상');
  saveIntoDreamGoal(s, 200, '나무 흔들기');
  assert.equal(s.berries, 700);

  const claimed = claimDreamGoal(s);
  assert.equal(claimed.principal, 300);
  assert.equal(claimed.bonus, 30);
  assert.equal(s.berries, 1_030);

  // Second time on same goal returns principal without duplicate bonus
  chooseDreamGoal(s, DREAM_GOALS[0].id);
  saveIntoDreamGoal(s, 300);
  const second = claimDreamGoal(s);
  assert.equal(second.bonus, 0);

  // Cancelling refunds saved berries immediately
  chooseDreamGoal(s, DREAM_GOALS[1].id);
  saveIntoDreamGoal(s, 150);
  const beforeCancel = s.berries;
  const refunded = cancelDreamGoal(s);
  assert.equal(refunded, 150);
  assert.equal(s.berries, beforeCancel + 150);
});

test('juice shop deducts 100-berry ingredient cost, settles revenue into real berries, and enforces daily 3-run cap', () => {
  const s = newSave('주스사장', 1, 4);
  s.berries = 300;
  const now = Date.parse('2026-12-06T12:00:00+09:00');
  assert.equal(juiceRunsRemaining(s, now), 3);

  const run1 = runJuiceShopBatch(s, 35, 'evidence', '날씨에 맞춘 적정가', now);
  assert.equal(run1.receipt.cost, JUICE_INGREDIENT_COST);
  assert.equal(s.berries, 300 + run1.receipt.profit);
  assert.equal(run1.remainingRuns, 2);

  runJuiceShopBatch(s, 25, 'need', undefined, now);
  runJuiceShopBatch(s, 25, 'need', undefined, now);
  assert.equal(juiceRunsRemaining(s, now), 0);
  assert.throws(() => runJuiceShopBatch(s, 25, 'need', undefined, now));
});

test('detective cases and newspaper checks grant one-time real berry rewards cleanly', () => {
  const s = newSave('탐정친구', 1, 6);
  s.berries = 100;
  const ordered = casesForGrade(6);
  assert.equal(ordered[0].band, 'high');
  assert.equal(CRITICAL_CASES.length, 9);

  const first = submitCriticalCase(s, ordered[0].id, ordered[0].answerId);
  assert.equal(first.correct, true);
  assert.equal(first.rewardBerries, DETECTIVE_REWARD_BERRIES);
  assert.equal(s.berries, 180);

  const repeat = submitCriticalCase(s, ordered[0].id, ordered[0].answerId);
  assert.equal(repeat.rewardBerries, 0);
  assert.equal(s.berries, 180);

  const dateKey = '2026-12-02';
  const check = dailyNewspaperCheck(dateKey);
  const paperRes = submitNewspaperCheck(s, dateKey, check.kind);
  assert.equal(paperRes.correct, true);
  assert.equal(paperRes.rewardBerries, PAPER_CHECK_REWARD_BERRIES);
  assert.equal(s.berries, 200);
});

test('coop voting works with 0 berries or small berry contribution and stores zero PII', () => {
  const s = newSave('숲지기', 3, 4);
  s.berries = 80;
  const store = new Map<string, string>();
  const mockStorage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => { store.set(k, v); },
  };
  const before = readCoopTally('TEST-123', mockStorage);
  assert.equal(COOP_PROPOSALS.length, 3);

  const res = castCoopVote(s, 'flowers', 50, 'public-good', '꽃벤치 좋아요', 'TEST-123', mockStorage);
  assert.equal(s.berries, 30);
  assert.equal(ensureFinanceSociology(s).coopChoice, 'flowers');
  assert.equal(res.tally.votes.flowers, before.votes.flowers + 1);
  assert.ok(!(store.get('berry-forest-coop-v2:TEST-123') ?? '').includes('숲지기'));
});

test('math items pass leak-guard and grant real berry bonus once, and report renders cleanly', () => {
  const s = newSave('수학친구', 0, 4);
  s.berries = 0;
  assert.equal(mathItemsForGrade(4)[0].band, 'mid');
  for (const item of FIN_SOC_MATH_ITEMS) {
    assert.doesNotThrow(() => guardLeak(item.question));
  }
  const ok = checkFinSocMathAnswer(s, 'math-mid-unit-price', '300');
  assert.equal(ok.correct, true);
  assert.equal(ok.rewardBerries, FIN_MATH_REWARD_BERRIES);
  assert.equal(s.berries, FIN_MATH_REWARD_BERRIES);

  const sim = simulateDiversification(SAMPLE_MARKET_HISTORY, 2, 1_000);
  assert.ok(sim.concentrated.maxDrawdownPct > sim.diversified.maxDrawdownPct);

  assert.equal(TEACHER_FINANCE_LESSONS.length, 4);
  assert.equal(lessonById('lesson4-coop')?.order, 4);

  const summary = summarizeCompetencies(ensureFinanceSociology(s));
  assert.ok(summary.badges.length === 6);
  const html = financeSociologyReportHtml(s);
  assert.match(html, /금융의 숲/);
  assert.equal(validFinanceSociology(emptyFinanceSociology(2)), true);
});
