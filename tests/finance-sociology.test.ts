import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newSave, validateSave } from '../src/rules';
import {
  emptyFinanceSociology,
  ensureFinanceSociology,
  resetPracticeWallet,
  summarizeCompetencies,
  validFinanceSociology,
} from '../src/finance-sociology';
import {
  BUDGET_GOALS,
  LIFE_EVENTS,
  budgetBreakdown,
  recordLedgerAction,
  resolveLifeEvent,
  selectBudgetGoal,
} from '../src/budget-ledger';
import {
  CRITICAL_CASES,
  casesForGrade,
  dailyNewspaperCheck,
  submitCriticalCase,
  submitNewspaperCheck,
} from '../src/critical-finance';
import { COOP_PROPOSALS, castCoopVote, readCoopTally } from '../src/coop-budget';
import { SAMPLE_MARKET_HISTORY, simulateDiversification } from '../src/finance-labs-view';
import { FIN_SOC_MATH_ITEMS, checkFinSocMathAnswer, mathItemsForGrade } from '../src/finance-sociology-math';
import { TEACHER_FINANCE_LESSONS, lessonById } from '../src/teacher-finance';
import { financeSociologyReportHtml } from '../src/finance-sociology-report';
import { guardLeak } from '../src/leak-guard';

test('save v28 stays backward-compatible when finSoc is omitted and validates finSoc cleanly', () => {
  const legacy = structuredClone(newSave('민수', 1, 5)) as unknown as Record<string, unknown>;
  delete legacy.finSoc;
  const restored = validateSave(legacy);
  assert.equal(restored.version, 28);
  assert.ok(restored.finSoc);
  assert.equal(restored.finSoc.wallet.startingCoins, 10_000);
  assert.equal(validFinanceSociology(restored.finSoc), true);

  const broken = structuredClone(restored);
  broken.finSoc!.wallet.balance = -50;
  assert.throws(() => validateSave(broken));
});

test('practice wallet is completely decoupled from game berries and resets to equal starting coins', () => {
  const rich = newSave('부자친구', 0, 3);
  const starter = newSave('새친구', 2, 3);
  rich.berries = 500_000;
  starter.berries = 0;

  assert.equal(ensureFinanceSociology(rich).wallet.startingCoins, 1_000);
  assert.equal(ensureFinanceSociology(starter).wallet.startingCoins, 1_000);

  selectBudgetGoal(rich, BUDGET_GOALS[0].id);
  recordLedgerAction(rich, 'emergency', '비상금 남기기', 200, 'safety-net', '갑작스러운 일 대비');
  recordLedgerAction(rich, 'save', '책상 저축', 400, 'future-goal');
  assert.equal(rich.berries, 500_000);

  const bd = budgetBreakdown(rich);
  assert.equal(bd.emergency, 200);
  assert.equal(bd.saved, 400);
  assert.equal(bd.balance, 400);

  const eventMsg = resolveLifeEvent(rich, LIFE_EVENTS[0].id, 'emergency', 'safety-net', '비상금으로 해결');
  assert.match(eventMsg, /비상금/);
  assert.equal(ensureFinanceSociology(rich).wallet.emergencyReserve, 50);

  resetPracticeWallet(rich, 'class-session-2');
  assert.equal(ensureFinanceSociology(rich).wallet.balance, 1_000);
  assert.equal(ensureFinanceSociology(rich).goal, null);
  assert.equal(rich.berries, 500_000);
});

test('critical detective cases and newspaper checks record evidence reasoning across grade bands', () => {
  const s = newSave('탐정친구', 1, 6);
  const ordered = casesForGrade(6);
  assert.equal(ordered[0].band, 'high');
  assert.equal(CRITICAL_CASES.length, 12);

  const wrong = submitCriticalCase(s, ordered[0].id, 'a');
  assert.equal(wrong.correct, false);
  assert.equal(ensureFinanceSociology(s).solvedCases.length, 0);

  const right = submitCriticalCase(s, ordered[0].id, ordered[0].answerId, 'evidence', '조건을 미리 확인해요');
  assert.equal(right.correct, true);
  assert.deepEqual(ensureFinanceSociology(s).solvedCases, [ordered[0].id]);

  const dateKey = '2026-12-02';
  const check = dailyNewspaperCheck(dateKey);
  const paperRes = submitNewspaperCheck(s, dateKey, check.kind);
  assert.equal(paperRes.correct, true);
  assert.equal(ensureFinanceSociology(s).paperChecks.length, 1);
});

test('diversification simulator compares single-shop drawdown vs 3-shop diversification fairly', () => {
  const sim = simulateDiversification(SAMPLE_MARKET_HISTORY, 2, 1_000);
  assert.equal(sim.concentrated.startValue, 1_000);
  assert.equal(sim.diversified.startValue, 1_000);
  assert.ok(sim.concentrated.maxDrawdownPct > sim.diversified.maxDrawdownPct);
});

test('coop budget voting aggregates without PII and reflects civic values', () => {
  const s = newSave('시민친구', 3, 4);
  const store = new Map<string, string>();
  const mockStorage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => { store.set(k, v); },
  };
  const before = readCoopTally('TEST-123', mockStorage);
  assert.equal(COOP_PROPOSALS.length, 3);

  const res = castCoopVote(s, 'equity', 'fairness', '처음 온 친구도 함께해요', 'TEST-123', mockStorage);
  assert.equal(res.tally.votes.equity, before.votes.equity + 1);
  assert.equal(res.tally.totalVotes, before.totalVotes + 1);
  const rawSaved = store.get('berry-forest-coop-tally-v1:TEST-123') ?? '';
  assert.ok(!rawSaved.includes('시민친구'));
});

test('financial sociology math questions pass leak-guard and check answers accurately', () => {
  const s = newSave('수학친구', 0, 4);
  const items = mathItemsForGrade(4);
  assert.equal(items[0].band, 'mid');
  for (const item of FIN_SOC_MATH_ITEMS) {
    assert.doesNotThrow(() => guardLeak(item.question));
  }
  const ok = checkFinSocMathAnswer(s, 'math-mid-unit-price', '300');
  assert.equal(ok.correct, true);
  assert.ok(ensureFinanceSociology(s).mathSolved.includes('math-mid-unit-price'));

  const bad = checkFinSocMathAnswer(s, 'math-mid-unit-price', '400');
  assert.equal(bad.correct, false);
});

test('teacher lessons and non-ranking reflection report render safely without profit ranking', () => {
  assert.equal(TEACHER_FINANCE_LESSONS.length, 4);
  assert.equal(lessonById('lesson4-coop')?.order, 4);

  const s = newSave('성찰친구', 2, 5);
  selectBudgetGoal(s, BUDGET_GOALS[1].id);
  recordLedgerAction(s, 'emergency', '비상금', 2_000, 'safety-net', '안전을 먼저 생각했어요');
  submitCriticalCase(s, 'high-asymmetry', 'b', 'evidence');
  castCoopVote(s, 'equity', 'fairness');

  const summary = summarizeCompetencies(ensureFinanceSociology(s));
  assert.ok(summary.earnedCount >= 3);

  const html = financeSociologyReportHtml(s);
  assert.match(html, /학교기반 금융교육사회학/);
  assert.match(html, /안전을 먼저 생각했어요/);
  assert.match(html, /등수 없이 성장 과정만 살펴봐요/);
  assert.equal(validFinanceSociology(emptyFinanceSociology(1)), true);
});
