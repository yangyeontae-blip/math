import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newSave, validateSave, OUTFITS, PETS, RIDES } from '../src/rules';
import { startBank, withdrawBank } from '../src/bank';
import { tradeStock } from '../src/stock-market';
import {
  emptyFinanceSociology,
  ensureFinanceSociology,
  MAX_PAPER_CHECKS,
  repairFinanceSociology,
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
  totalFinancialAssets,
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
  challengeCasesForGrade,
  dailyNewspaperCheck,
  submitCriticalCase,
  submitNewspaperCheck,
} from '../src/critical-finance';
import { COOP_PROPOSALS, castCoopVote, readCoopTally } from '../src/coop-budget';
import {
  SAMPLE_MARKET_HISTORY,
  describeDiversificationComparison,
  simulateDiversification,
} from '../src/finance-labs-view';
import {
  FIN_MATH_REWARD_BERRIES,
  FIN_SOC_MATH_ITEMS,
  challengeMathItemsForGrade,
  checkFinSocMathAnswer,
  mathItemsForGrade,
} from '../src/finance-sociology-math';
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

test('detective cases and newspaper checks grant one-time real berry rewards cleanly', t => {
  t.mock.method(Date, 'now', () => Date.parse('2026-12-02T10:00:00+09:00'));
  const s = newSave('탐정친구', 1, 6);
  s.berries = 100;
  const ordered = casesForGrade(6);
  assert.equal(ordered[0].band, 'high');
  assert.equal(CRITICAL_CASES.length, 12);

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

test('P1 regression: 59->60->61->62+ newspaper checks preserve emergency/dream assets and block pruned-date replays', t => {
  let now = Date.UTC(2026, 0, 1);
  t.mock.method(Date, 'now', () => now);
  const s = newSave('신문독자', 0, 3);
  s.berries = 2_600;
  stashEmergencyBerries(s, 100, '비상금');
  chooseDreamGoal(s, DREAM_GOALS[1].id); // 400베리 딸기 햄찌
  saveIntoDreamGoal(s, 300, '저금통');
  assert.equal(s.berries, 2_200);
  assert.equal(ensureFinanceSociology(s).emergencyBerries, 100);
  assert.equal(ensureFinanceSociology(s).dreamGoal?.savedBerries, 300);

  const dates: string[] = [];
  const start = Date.UTC(2026, 0, 1);
  for (let i = 0; i < 65; i++) {
    dates.push(new Date(start + i * 86_400_000).toISOString().slice(0, 10));
  }

  for (let i = 0; i < dates.length; i++) {
    now = start + i * 86_400_000;
    const dateKey = dates[i];
    const check = dailyNewspaperCheck(dateKey);
    const res = submitNewspaperCheck(s, dateKey, check.kind);
    assert.equal(res.correct, true);
    assert.equal(res.rewardBerries, PAPER_CHECK_REWARD_BERRIES, `day #${i + 1} (${dateKey}) should grant once`);
    // 경계 59->60->61->62 및 모든 단계에서 비상금·저금통 원금과 유효성 검증이 보존되어야 함
    const fin = ensureFinanceSociology(s);
    assert.equal(fin.emergencyBerries, 100, `emergency lost at day #${i + 1}`);
    assert.equal(fin.dreamGoal?.savedBerries, 300, `dreamGoal lost at day #${i + 1}`);
    assert.ok(fin.paperChecks.length <= MAX_PAPER_CHECKS);
    assert.equal(validFinanceSociology(fin), true);
  }

  assert.equal(s.berries, 2_200 + 65 * PAPER_CHECK_REWARD_BERRIES);

  // 같은 날짜 중복 보상 차단
  const latestKey = dates[dates.length - 1];
  const dupLatest = submitNewspaperCheck(s, latestKey, dailyNewspaperCheck(latestKey).kind);
  assert.equal(dupLatest.rewardBerries, 0);

  // 기록 정리로 빠진 오래된 날짜(dates[0], dates[1]) 재수령 차단
  for (const oldDate of [dates[0], dates[1], dates[4]]) {
    // 당시 시각으로 돌아가도 watermark가 정리된 기록의 중복 지급을 막아야 함.
    now = Date.parse(`${oldDate}T10:00:00+09:00`);
    const replay = submitNewspaperCheck(s, oldDate, dailyNewspaperCheck(oldDate).kind);
    assert.equal(replay.rewardBerries, 0, `pruned date ${oldDate} must not pay again`);
  }

  // 저장·새로고침·내보내기·불러오기(JSON round-trip) 후에도 원금과 기록 일관
  const roundTripped = validateSave(JSON.parse(JSON.stringify(s)));
  assert.equal(roundTripped.berries, s.berries);
  assert.equal(roundTripped.finSoc?.emergencyBerries, 100);
  assert.equal(roundTripped.finSoc?.dreamGoal?.savedBerries, 300);
  assert.ok((roundTripped.finSoc?.paperChecksTotal ?? 0) >= 65);
});

test('P1 regression: non-asset corruption repairs without wiping assets, and corrupted assets are never silently zeroed', () => {
  const s = newSave('안전보관', 0, 4);
  s.berries = 1_000;
  stashEmergencyBerries(s, 200);
  chooseDreamGoal(s, DREAM_GOALS[1].id);
  saveIntoDreamGoal(s, 350);

  // 정상 자산 + 손상된 비자산 필드(journal, lessonId, paperChecks 65개)
  const rawMixed = structuredClone(s.finSoc) as unknown as Record<string, unknown>;
  rawMixed.lessonId = 'broken-lesson-id';
  rawMixed.journal = [{ bad: true }];
  rawMixed.paperChecks = Array.from({ length: 65 }, (_, i) => `2026-01-${String((i % 28) + 1).padStart(2, '0')}:c${i}`);
  const repaired = repairFinanceSociology(rawMixed, 4);
  assert.equal(repaired.status, 'repaired-non-asset');
  assert.equal(repaired.state?.emergencyBerries, 200);
  assert.equal(repaired.state?.dreamGoal?.savedBerries, 350);
  assert.equal(validFinanceSociology(repaired.state), true);

  // 자산 필드(emergencyBerries)가 손상된 경우 절대 0으로 덮어쓰지 않고 원본 보존 + 오류 보고
  const brokenAssetTarget = {
    grade: 4 as const,
    finSoc: { ...(structuredClone(s.finSoc)!), emergencyBerries: -50 } as any,
  };
  assert.throws(() => ensureFinanceSociology(brokenAssetTarget));
  assert.equal(brokenAssetTarget.finSoc.emergencyBerries, -50);

  // 구형 실습 지갑 마이그레이션: 실습 코인은 실제 베리로 환전하지 않고 교육·성찰 기록만 승계
  const legacyMig = repairFinanceSociology(
    {
      wallet: { sessionId: 'old', startingCoins: 1000, balance: 999, emergencyReserve: 500 },
      lessonId: 'lesson2-critical',
      solvedCases: ['mid-unit-price'],
      mathSolved: ['math-mid-unit-price'],
      diversifyRuns: 2,
      bankSafetyChecked: true,
    },
    4,
  );
  assert.equal(legacyMig.status, 'migrated-legacy-wallet');
  assert.equal(legacyMig.state?.emergencyBerries, 0);
  assert.equal(legacyMig.state?.dreamGoal, null);
  assert.deepEqual(legacyMig.state?.solvedCases, ['mid-unit-price']);
  assert.deepEqual(legacyMig.state?.mathSolved, ['math-mid-unit-price']);
  assert.equal(legacyMig.state?.diversifyRuns, 2);
});

test('P1 regression: diversification explanation matches actual math across smaller, equal, and larger drawdowns', () => {
  // 실제 SAMPLE_MARKET_HISTORY 기준 3개 가게 모두 숫자·해석 일치 확인
  const shop0 = simulateDiversification(SAMPLE_MARKET_HISTORY, 0, 1_000); // 6% vs 26% -> 분산이 더 큼
  const desc0 = describeDiversificationComparison(shop0, '숲속 빵집');
  assert.equal(shop0.concentrated.maxDrawdownPct, 6);
  assert.equal(shop0.diversified.maxDrawdownPct, 26);
  assert.equal(desc0.direction, 'larger');
  assert.match(desc0.headline, /더 컸어요/);

  const shop1 = simulateDiversification(SAMPLE_MARKET_HISTORY, 1, 1_000); // 21% vs 26% -> 분산이 더 큼
  const desc1 = describeDiversificationComparison(shop1, '무지개 꽃가게');
  assert.equal(shop1.concentrated.maxDrawdownPct, 21);
  assert.equal(shop1.diversified.maxDrawdownPct, 26);
  assert.equal(desc1.direction, 'larger');
  assert.match(desc1.headline, /더 컸어요/);

  const shop2 = simulateDiversification(SAMPLE_MARKET_HISTORY, 2, 1_000); // 55% vs 26% -> 분산이 더 작음
  const desc2 = describeDiversificationComparison(shop2, '별빛 모험용품점');
  assert.equal(shop2.concentrated.maxDrawdownPct, 55);
  assert.equal(shop2.diversified.maxDrawdownPct, 26);
  assert.equal(desc2.direction, 'smaller');
  assert.match(desc2.headline, /더 작았어요/);

  // 같음(equal) 사례 검증 (3가게에 딱 나누어 떨어지는 900베리 예산 기준: 둘 다 -20%)
  const flatHistory = [
    { at: 1, prices: [100, 100, 100] },
    { at: 2, prices: [80, 80, 80] },
    { at: 3, prices: [90, 90, 90] },
  ];
  const equalSim = simulateDiversification(flatHistory, 0, 900);
  const descEq = describeDiversificationComparison(equalSim, '숲속 빵집');
  assert.equal(equalSim.concentrated.maxDrawdownPct, 20);
  assert.equal(equalSim.diversified.maxDrawdownPct, 20);
  assert.equal(descEq.direction, 'equal');
  assert.match(descEq.headline, /같았어요/);
});

test('P1/P2 regression: coop tally starts at zero, vote change moves previous vote, and storage failure never deducts berries', () => {
  const store = new Map<string, string>();
  const mockStorage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => { store.set(k, v); },
  };

  // 빈 저장소에서 가상 14표·1,200베리가 나오지 않음
  const empty = readCoopTally('FRESH', mockStorage);
  assert.equal(empty.totalVotes, 0);
  assert.equal(empty.berriesPooled, 0);
  assert.deepEqual(empty.votes, { flowers: 0, starter: 0, lanterns: 0 });

  const s = newSave('꾸미기친구', 0, 3);
  s.berries = 200;

  // 꽃벤치 선택 -> 1표
  const r1 = castCoopVote(s, 'flowers', 0, 'public-good', undefined, 'FRESH', mockStorage);
  assert.deepEqual(r1.tally.votes, { flowers: 1, starter: 0, lanterns: 0 });
  assert.equal(r1.tally.totalVotes, 1);

  // 가로등으로 변경 -> 이전 꽃벤치 표가 제거되고 가로등만 1표
  const r2 = castCoopVote(s, 'lanterns', 0, 'need', undefined, 'FRESH', mockStorage);
  assert.deepEqual(r2.tally.votes, { flowers: 0, starter: 0, lanterns: 1 });
  assert.equal(r2.tally.totalVotes, 1);

  // 같은 선택 반복 클릭/재접속에도 중복 표 없음
  const r3 = castCoopVote(s, 'lanterns', 0, 'need', undefined, 'FRESH', mockStorage);
  assert.deepEqual(r3.tally.votes, { flowers: 0, starter: 0, lanterns: 1 });
  assert.equal(r3.tally.totalVotes, 1);

  // 저장 실패 시 베리 차감·상태 변경 없이 오류 반환
  const failingStorage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: () => { throw new Error('QuotaExceededError'); },
  };
  const berriesBeforeFail = s.berries;
  assert.throws(() => castCoopVote(s, 'starter', 50, 'fairness', undefined, 'FRESH', failingStorage));
  assert.equal(s.berries, berriesBeforeFail);
  assert.equal(ensureFinanceSociology(s).coopChoice, 'lanterns');
});

test('P2 regression: grades 1-6 see only grade-appropriate math/detective items by default and preserve progress on grade change', () => {
  const expectedBand = { 1: 'low', 2: 'low', 3: 'mid', 4: 'mid', 5: 'high', 6: 'high' } as const;
  for (const grade of [1, 2, 3, 4, 5, 6] as const) {
    const band = expectedBand[grade];
    const mathList = mathItemsForGrade(grade);
    const caseList = casesForGrade(grade);
    assert.ok(mathList.length >= 2);
    assert.ok(caseList.length >= 3);
    assert.ok(mathList.every(i => i.band === band), `grade ${grade} math should only include ${band}`);
    assert.ok(caseList.every(c => c.band === band), `grade ${grade} cases should only include ${band}`);
    if (grade <= 4) {
      assert.ok(challengeMathItemsForGrade(grade).length > 0);
      assert.ok(challengeCasesForGrade(grade).length > 0);
    } else {
      assert.equal(challengeMathItemsForGrade(grade).length, 0);
      assert.equal(challengeCasesForGrade(grade).length, 0);
    }
  }

  // 학년 변경 시 기존 성취 기록 보존 + 새 학년 기본 목록 전환
  const s = newSave('성장친구', 0, 1);
  checkFinSocMathAnswer(s, 'math-low-budget-add', '50');
  assert.ok(ensureFinanceSociology(s).mathSolved.includes('math-low-budget-add'));
  s.grade = 5;
  assert.ok(ensureFinanceSociology(s).mathSolved.includes('math-low-budget-add'));
  assert.ok(mathItemsForGrade(s.grade).every(i => i.band === 'high'));
});

test('P2 regression: seed grant counts bank principal and stock holdings across asset transfers', () => {
  const now = Date.parse('2026-12-05T10:00:00+09:00');
  const s = newSave('은행부자', 0, 3);
  s.berries = 100_000;

  // 은행에 10만 베리 전액 예금해 지갑이 0이 되어도 새싹 지원금 불가
  startBank(s, 'deposit', 100_000, now);
  assert.equal(s.berries, 0);
  assert.equal(totalFinancialAssets(s).bank, 100_000);
  assert.equal(canClaimSeedGrant(s, now).eligible, false);
  assert.throws(() => claimSeedGrant(s, now));
  assert.doesNotThrow(() => validateSave(structuredClone(s)));

  // 은행 해지 후 주식 500베리 매수 + 나머지 소비로 지갑 0이 되어도 주식 매수 원금 때문에 지원금 불가
  withdrawBank(s, 'deposit', now, true);
  s.berries = 500;
  const quote = { slot: 1, nextAt: now + 3_600_000, prices: [100, 100, 100], history: [{ at: now, prices: [100, 100, 100] }] };
  tradeStock(s, 0, 5, true, quote);
  assert.equal(s.berries, 0);
  assert.equal(totalFinancialAssets(s).stocksCost, 500);
  assert.equal(canClaimSeedGrant(s, now).eligible, false);

  // 주식 매도 후 지갑 200베리 -> 비상금 100베리 이동해도 합계 200이므로 지원금 가능, 수령 후 같은 날 중복 불가
  tradeStock(s, 0, 5, false, quote);
  s.berries = 200;
  stashEmergencyBerries(s, 100);
  assert.equal(totalFinancialAssets(s).total, 200);
  assert.equal(canClaimSeedGrant(s, now).eligible, true);
  assert.equal(claimSeedGrant(s, now), 300);
  assert.equal(canClaimSeedGrant(s, now).eligible, false);
});

test('dream goals match real shop catalog prices and return itemId for direct purchase', () => {
  for (const g of DREAM_GOALS) {
    assert.ok(g.itemId !== undefined);
    if (g.shopTarget === 'ride') assert.equal(g.targetBerries, RIDES[g.itemId!].price);
    else if (g.shopTarget === 'pet') assert.equal(g.targetBerries, PETS[g.itemId!].price);
    else if (g.shopTarget === 'outfit') assert.equal(g.targetBerries, OUTFITS[g.itemId!].price);
  }
  const s = newSave('구매왕', 0, 3);
  s.berries = 500;
  chooseDreamGoal(s, DREAM_GOALS[1].id); // 딸기 햄찌 400베리
  saveIntoDreamGoal(s, 400);
  const res = claimDreamGoal(s);
  assert.equal(res.shopTarget, 'pet');
  assert.equal(res.itemId, 0);
  assert.equal(res.principal, 400);
});
