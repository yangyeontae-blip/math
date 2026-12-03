import { test, expect } from '@playwright/test';
import { newSave } from '../src/rules.ts';
import { marketQuote } from '../worker/market.js';

test('3D Finance Forest entered from Shop Street runs all 5 real-Berry booths and organized map cleanly', async ({ page }, info) => {
  test.setTimeout(150000);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));

  const now = Date.parse('2026-12-04T09:00:00+09:00');
  await page.route('**/api/market', async r => r.fulfill({ json: await marketQuote(now, 'finsoc-3d-fixture') }));
  await page.route('**/api/donation', r => r.fulfill({ json: { total: 25_000_000, gifts: 300 } }));

  const s = newSave('숲속경제왕', 0, 4);
  s.berries = 50; // 300베리 미만 초보 상태로 시작해 새싹 지원금부터 테스트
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

  // 1. 정리된 전체 모험 지도 확인 (3개 구역 정리 + 상점거리 진입)
  await page.locator('#stage-map').click();
  await expect(page.locator('.map-group-box')).toHaveCount(3);
  await expect(page.locator('[data-nav="finSoc"]')).toHaveCount(0);
  await page.locator('.destination-card[data-nav="shops"]').click();
  await expect(page.locator('[data-nav="financeForest"]')).toBeVisible();
  await page.evaluate(() => {
    const b = window.__berry;
    b.closeModal();
    b.getWorld().enterMarket(b.getState());
    b.refresh();
  });
  await expect(page.locator('.location-pill')).toContainText('상점거리');

  // 2. 상점거리 3D 월드 안의 금융의 숲 입구 아치문 확인 및 입장
  const marketEntities = await page.evaluate(() => window.__berry.getWorld().entities.map(e => e.id));
  expect(marketEntities).toContain('financeForestGate');

  await page.evaluate(() => window.__berry.getWorld().player.position.set(18.4, 0, 4.4));
  await expect(page.locator('#interact')).toContainText('금융의 숲');
  if (info.project.name === 'mobile') await page.locator('#touch-talk').click();
  else await page.keyboard.press('e');

  await expect(page.locator('.location-pill')).toContainText('금융의 숲');
  const forestEntities = await page.evaluate(() => window.__berry.getWorld().entities.map(e => e.id));
  expect(forestEntities).toEqual(
    expect.arrayContaining(['finSeedBooth', 'finGoalBooth', 'finJuiceBooth', 'finDetectiveBooth', 'finCoopBooth', 'financeForestExit']),
  );
  await page.evaluate(() => window.__berry.getWorld().setPaused(true));
  try {
    await page.screenshot({ path: info.outputPath('finance-forest-3d.png') });
  } finally {
    await page.evaluate(() => window.__berry.getWorld().setPaused(false));
  }

  // 2-b. 중앙 안내판(간결 첫 화면 + 지금 할 일 하나) 확인
  await page.evaluate(() => window.__berry.getWorld().player.position.set(-3.2, 0, 4.4));
  await expect(page.locator('#interact')).toContainText('안내판');
  if (info.project.name === 'mobile') await page.locator('#touch-talk').click();
  else await page.keyboard.press('e');
  await expect(page.locator('.finsoc-lesson-banner.is-spotlight')).toBeVisible();
  expect(await page.locator('.finsoc-paper').evaluate(e => e.scrollWidth <= e.clientWidth + 1)).toBe(true);
  await page.screenshot({ path: info.outputPath('finance-hub.png') });
  await page.evaluate(() => window.__berry.closeModal());

  // 3. 부스 1: 새싹 지원소 (+300 실제 베리 수령 & 비상금 100베리 보관 + 돌발 소나기 +50베리)
  await page.evaluate(() => window.__berry.getWorld().player.position.set(0, 0, -2.5));
  await expect(page.locator('#interact')).toContainText('새싹 지원소');
  if (info.project.name === 'mobile') await page.locator('#touch-talk').click();
  else await page.keyboard.press('e');
  await page.locator('#seed-claim-btn').click();
  expect(await page.evaluate(() => window.__berry.getState().berries)).toBe(350);
  await page.locator('[data-stash="100"]').click();
  expect(await page.evaluate(() => window.__berry.getState().berries)).toBe(250);
  await page.locator('#seed-umbrella-test').click();
  await expect(page.locator('#seed-umbrella-msg')).toContainText('+50베리');
  expect(await page.evaluate(() => window.__berry.getState().berries)).toBe(300);
  await page.evaluate(() => window.__berry.closeModal());

  // 3-b. 부스 2: 내 꿈 저금통 (실제 상점 물건 반짝 킥보드 300베리 목표 선택 → 저금 → 달성 → 라이딩 상점 연결)
  await page.evaluate(() => window.__berry.getWorld().player.position.set(-8.3, 0, 3.4));
  await expect(page.locator('#interact')).toContainText('꿈 저금통');
  if (info.project.name === 'mobile') await page.locator('#touch-talk').click();
  else await page.keyboard.press('e');
  await page.locator('[data-dream-goal="goal-ride-scooter"]').click();
  await expect(page.locator('.finsoc-goal-hero')).toContainText('반짝 킥보드');
  await page.locator('[data-dream-save="300"]').click();
  await page.screenshot({ path: info.outputPath('finance-goal.png') });
  await page.locator('#dream-claim').click();
  await expect(page.locator('.collection-detail h3')).toContainText('반짝 킥보드');
  expect(await page.evaluate(() => window.__berry.getState().berries)).toBe(330);
  await page.evaluate(() => window.__berry.closeModal());

  // 4. 부스 3: 곰돌이 주스 가게 (실제 100베리 재료비로 5잔 판매 정산 & 영수증 확인)
  await page.evaluate(() => window.__berry.getWorld().player.position.set(-8.3, 0, -6.0));
  await expect(page.locator('#interact')).toContainText('주스 가게');
  if (info.project.name === 'mobile') await page.locator('#touch-talk').click();
  else await page.keyboard.press('e');
  await page.locator('[data-juice-price="35"]').click();
  await expect(page.locator('#juice-receipt')).toContainText('영수증');
  await expect(page.locator('#juice-receipt .finsoc-cup')).toHaveCount(5);
  await page.screenshot({ path: info.outputPath('finance-juice.png') });
  await page.evaluate(() => window.__berry.closeModal());

  // 5. 부스 4: 수상한 장터 탐정단 (4학년 맞춤 사건만 기본 노출 + 정답 시 실제 +80베리 수당)
  const berriesBeforeDetective = await page.evaluate(() => window.__berry.getState().berries);
  await page.evaluate(() => window.__berry.getWorld().player.position.set(8.3, 0, -6.0));
  await expect(page.locator('#interact')).toContainText('여우 탐정');
  if (info.project.name === 'mobile') await page.locator('#touch-talk').click();
  else await page.keyboard.press('e');
  await expect(page.locator('[data-grade-cases] [data-case-id]')).toHaveCount(3);
  await page.locator('[data-choice-id="a"]').click();
  await expect(page.locator('#detective-feedback')).toContainText('+80베리');
  expect(await page.evaluate(() => window.__berry.getState().berries)).toBe(berriesBeforeDetective + 80);
  await page.evaluate(() => window.__berry.closeModal());

  // 6. 부스 5: 내 숲 꾸미기 체험 (가상 14표 없음 + 꽃벤치 -> 가로등 변경 투표 시 이전 표 제거 & 3D 시설 교체)
  await page.evaluate(() => window.__berry.getWorld().player.position.set(8.3, 0, 3.4));
  await expect(page.locator('#interact')).toContainText('나무 협동조합');
  if (info.project.name === 'mobile') await page.locator('#touch-talk').click();
  else await page.keyboard.press('e');
  await expect(page.locator('.finsoc-equity-note')).toContainText('선택 0표');
  await page.locator('[data-coop-vote="flowers"]').click();
  await expect(page.locator('.finsoc-equity-note')).toContainText('선택 1표');
  await page.locator('[data-coop-vote="lanterns"]').click();
  await expect(page.locator('.finsoc-equity-note')).toContainText('선택 1표');
  await page.screenshot({ path: info.outputPath('finance-coop.png') });
  const decorState = await page.evaluate(() => {
    const out = { flowers: false, lanterns: false };
    window.__berry.getWorld().scene.traverse(o => {
      if (o.userData?.coopKind === 'flowers') out.flowers = o.visible;
      if (o.userData?.coopKind === 'lanterns') out.lanterns = o.visible;
    });
    return out;
  });
  expect(decorState).toEqual({ flowers: false, lanterns: true });
  await page.evaluate(() => window.__berry.closeModal());

  // 7. 상점거리로 복귀 + 새로고침 후 자산·선택 복원 확인
  const berriesBeforeReload = await page.evaluate(() => window.__berry.getState().berries);
  await page.locator('#plaza-return').click();
  await expect(page.locator('.location-pill')).toContainText('상점거리');
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.locator('#continue').click();
  await expect(page.locator('#hud')).toBeVisible({ timeout: 30000 });
  const restored = await page.evaluate(() => window.__berry.getState());
  expect(restored.berries).toBe(berriesBeforeReload);
  expect(restored.finSoc.emergencyBerries).toBe(100);
  expect(restored.finSoc.coopChoice).toBe('lanterns');
  expect(restored.finSoc.completedGoals).toContain('goal-ride-scooter');

  expect(errors).toEqual([]);
});
