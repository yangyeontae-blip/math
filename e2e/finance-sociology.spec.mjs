import { test, expect } from '@playwright/test';
import { newSave } from '../src/rules.ts';
import { marketQuote } from '../worker/market.js';

test('financial education sociology hub, ledger, detective, diversify lab, coop, teacher guide and reflection report work end-to-end', async ({ page }) => {
  test.setTimeout(120000);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));

  const now = Date.parse('2026-12-04T09:00:00+09:00');
  await page.route('**/api/market', async r => r.fulfill({ json: await marketQuote(now, 'finsoc-fixture') }));
  await page.route('**/api/donation', r => r.fulfill({ json: { total: 25_000_000, gifts: 300 } }));

  const s = newSave('금융탐험가', 0, 5);
  s.berries = 50_000;
  s.teacherMode = true;
  s.settings.lowQuality = true;
  s.settings.music = false;
  s.settings.sound = false;
  s.tutorial = { collected: true, battle: true, shop: true };

  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.evaluate(save => {
    localStorage.clear();
    localStorage.setItem('berry-forest-save-v1', JSON.stringify(save));
    localStorage.setItem('berry-forest-ambience-v1', 'off');
    localStorage.setItem('berry-display-v1', JSON.stringify({ clean: false, view: 'normal' }));
  }, s);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.locator('#continue').click();
  await expect(page.locator('#hud')).toBeVisible({ timeout: 30000 });

  // 1. 교사 모드 설정에서 4차시 프리셋 지정 및 발문 카드 확인
  await page.locator('#settings').click();
  await expect(page.locator('#finsoc-lesson')).toBeVisible();
  await page.locator('#finsoc-lesson').selectOption('lesson1-budget');
  await page.locator('#finsoc-teacher-guide').click();
  await expect(page.locator('.finsoc-paper h2')).toContainText('교사용 4차시 수업 가이드');

  // 2. 금융교육 배움터 허브 → 1차시 내 목표 장부
  await page.locator('[data-finsoc-back]').click();
  await expect(page.locator('.finsoc-hub h2')).toContainText('금융교육 배움터');
  await expect(page.locator('.finsoc-lesson-banner')).toContainText('1차시');
  await page.locator('[data-hub-go="ledger"]').click();
  await page.locator('[data-ledger-goal="wood-desk"]').click();
  await page.locator('#ledger-note').fill('비상금을 먼저 챙겨요');
  await page.locator('[data-preset-id="emergency-pocket"]').click();
  await page.locator('[data-event-mode="emergency"]').click();
  // 사냥 베리(50,000)는 전혀 건드리지 않고 동일 실습 지갑만 사용됨
  expect(await page.evaluate(() => window.__berry.getState().berries)).toBe(50_000);

  // 3. 2차시 비판적 경제 탐정
  await page.locator('[data-finsoc-back]').click();
  await page.locator('[data-hub-go="detective"]').click();
  await page.locator('[data-choice-id="b"]').click();
  await expect(page.locator('#detective-feedback')).toContainText('근거를 정확히 찾아냈어요');

  // 4. 3차시 동일 예산 분산투자 실험실
  await page.locator('[data-finsoc-back]').click();
  await page.locator('[data-hub-go="diversify"]').click();
  await page.locator('#div-note').fill('분산하면 흔들림이 줄어들어요');
  await page.locator('#div-record').click();
  await expect(page.locator('#div-record')).toContainText('완료 1회');

  // 5. 4차시 마을 협동조합 숙의 투표
  await page.locator('[data-finsoc-back]').click();
  await page.locator('[data-hub-go="coop"]').click();
  await page.locator('#coop-note').fill('처음 온 친구도 함께해요');
  await page.locator('[data-coop-vote="equity"]').click();
  await expect(page.locator('[data-coop-vote="equity"]')).toContainText('내가 고른 안건');

  // 6. 수학 교과 연계 금융수학
  await page.locator('[data-finsoc-back]').click();
  await page.locator('[data-hub-go="math"]').click();
  await page.locator('#fsmath-answer').fill('3000');
  await page.locator('#fsmath-submit').click();
  await expect(page.locator('#fsmath-feedback')).toContainText('정답이에요');

  // 7. 아침신문 1분 비판적 읽기 & 은행 안전망 비교
  await page.locator('[data-finsoc-back]').click();
  await page.locator('[data-hub-go="notices"]').click();
  await expect(page.locator('#forest-newspaper-critical')).toContainText('소문일까, 근거일까?');
  await page.evaluate(() => window.__berry.openBank());
  await expect(page.locator('.finsoc-bank-safety')).toBeVisible();
  expect(await page.locator('.bank-paper').evaluate(e => e.scrollWidth <= e.clientWidth + 1)).toBe(true);

  // 8. 비서열 금융역량·성찰 리포트 확인
  await page.evaluate(() => window.__berry.openReport());
  await expect(page.locator('.finsoc-report-sheet')).toBeVisible();
  await expect(page.locator('.finsoc-report-sheet')).toContainText('비상금을 먼저 챙겨요');
  await expect(page.locator('.finsoc-report-sheet')).toContainText('등수 없이 성장 과정만 살펴봐요');

  expect(errors).toEqual([]);
});
