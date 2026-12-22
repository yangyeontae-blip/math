import { test, expect } from '@playwright/test';
import { newSave } from '../src/rules.ts';

// 2026-12-22 내 농장: 씨앗 사기 → 빈 자리 모두 심기 → 새싹 → 다음 날 열매 → 수확 문제 → 팔기, 땅 넓히기, 300그루, 시계 돌리기.
const OUT = process.env.BERRY_SHOTS || 'screenshots/1222/farm/';
const NOON = Date.UTC(2026, 11, 22, 3), DAY = 86_400_000; // 한국 낮 12시
const quote = at => ({ slot: 1, nextAt: at + 60_000, prices: [100, 100, 100], history: [], serverTime: at });
async function start(page, s, { low = true, at = NOON } = {}) {
  const clock = { at, down: false };
  await page.route(url => !['127.0.0.1', 'localhost'].includes(url.hostname), r => r.abort());
  const { STOCKS } = await import('../src/stock-market.ts');
  await page.route('**/api/**', r => r.request().url().endsWith('/api/market') && !clock.down ? r.fulfill({ json: { ...quote(clock.at), prices: STOCKS.map(x => x.min) } }) : r.abort());
  s.settings.lowQuality = low; s.settings.music = s.settings.sound = false; s.tutorial = { collected: true, battle: true, shop: true };
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.evaluate(s => { localStorage.clear(); localStorage.setItem('berry-forest-save-v1', JSON.stringify(s)); localStorage.setItem('berry-forest-ambience-v1', 'off'); }, s);
  await page.reload({ waitUntil: 'domcontentloaded' });
  return clock;
}
const enter = async page => { await page.locator('#continue').click(); await expect(page.locator('#hud')).toBeVisible({ timeout: 60000 }); };
const shot = async (page, info, name) => { await page.waitForTimeout(900); await page.screenshot({ path: `${OUT}${info.project.name === 'mobile' ? 'phone' : 'pc'}-${name}.png` }); };
const farm = page => page.evaluate(() => window.__berry.getState().farm);
const fits = page => page.evaluate(() => { const m = document.querySelector('#modal'); return m.scrollWidth - m.clientWidth <= 0 && [...m.querySelectorAll('button')].filter(b => b.offsetParent).every(b => { const r = b.getBoundingClientRect(); return r.left >= -1 && r.right <= innerWidth + 1; }); });
const solve = async page => { const a = await page.evaluate(() => window.__farm.answer()); const pick = page.locator(`.farm-question [data-answer=${JSON.stringify(String(a))}]`); if (await pick.count()) await pick.click(); else { await page.locator('#farm-answer').fill(String(a)); await page.locator('#farm-form button').click(); } };
const grown = (land, trees, hour) => ({ land, seeds: [0, 0, 0, 0], fruits: [0, 0, 0, 0], plots: trees.map(([n, kind, left, ready = hour]) => [n, kind, left, ready]), picked: 0 });

test('씨앗을 사서 심고 다음 날 문제로 거두어 판다', async ({ page }, info) => {
  const s = newSave('농부', 0, 3); s.level = 20; s.berries = 60_000;
  const clock = await start(page, s); await enter(page);
  await page.evaluate(() => window.__berry.openFarm());
  await expect(page.locator('#farm-status')).toHaveText('씨앗을 심어 볼까요?'); expect(await fits(page)).toBe(true); await shot(page, info, '1-empty');
  await page.locator('#farm-shop').click(); await expect(page.locator('.agri-paper h2')).toHaveText('농수산물 가게');
  await page.locator('[data-seed-buy="1:10"]').click(); await page.locator('[data-seed-buy="2:1"]').click(); await page.locator('[data-seed-buy="2:1"]').first().click();
  expect((await farm(page)).seeds).toEqual([0, 10, 2, 0]); expect(await page.evaluate(() => window.__berry.getState().berries)).toBe(60_000 - 8000 - 2000);
  expect(await fits(page)).toBe(true); await shot(page, info, '2-shop-seeds');
  await page.locator('#agri-to-farm').click(); await page.locator('#farm-plant').click();
  await expect(page.locator('#farm-message')).toContainText('사과 10그루를 심었어요. 내일 열매가 열려요!');
  await page.locator('#farm-plant').click(); await shot(page, info, '3-sprouts');
  await expect(page.locator('#farm-pick')).toHaveCount(0);
  // 저장했다 다시 켜고, 하루가 지나요. 시작 화면에 작은 표시가 떠요.
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('berry-forest-save-v1')).farm?.plots.length)).toBe(2);
  clock.at = NOON + DAY; await page.clock.setSystemTime(new Date(NOON + DAY)); await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(page.locator('.returning-farm')).toHaveText('열매 12바구니가 익었어요'); await shot(page, info, '4-start');
  await enter(page); await page.evaluate(() => window.__berry.openFarm());
  await expect(page.locator('#farm-status')).toHaveText('열매 12바구니가 익었어요'); await shot(page, info, '5-ripe');
  await page.locator('#farm-pick').click(); await expect(page.locator('.farm-question')).toBeVisible(); expect(await fits(page)).toBe(true); await shot(page, info, '6-question');
  const prompt = await page.locator('.farm-question h3').textContent();
  await page.locator('#farm-later').click(); await page.locator('#farm-pick').click(); expect(await page.locator('.farm-question h3').textContent()).toBe(prompt); // 닫아도 같은 문제
  const right = String(await page.evaluate(() => window.__farm.answer())), wrong = page.locator('.farm-question [data-answer]');
  if (await wrong.count()) for (const b of await wrong.all()) { if (await b.getAttribute('data-answer') !== right) { await b.click(); break; } } else { await page.locator('#farm-answer').fill('98765'); await page.locator('#farm-form button').click(); }
  await expect(page.locator('.farm-note')).toContainText('괜찮아요'); expect((await farm(page)).fruits).toEqual([0, 0, 0, 0]); await shot(page, info, '7-wrong');
  await solve(page); await expect(page.locator('.farm-result h3')).toHaveText('정답! 사과 10바구니를 거뒀어요'); await shot(page, info, '8-picked');
  await page.locator('#farm-more').click(); await solve(page); expect((await farm(page)).fruits).toEqual([0, 10, 2, 0]);
  await page.locator('#farm-sell').click(); await shot(page, info, '9-shop-fruit');
  const before = await page.evaluate(() => window.__berry.getState().berries); await page.locator('#fruit-sell-all').click();
  const got = await page.evaluate(() => window.__berry.getState().berries) - before; expect([6000 + 1400, 7200 + 1400, 6000 + 1680]).toContain(got);
  await page.locator('[data-agri-tab="fish"]').click(); await expect(page.locator('#fish-sell-all')).toBeVisible(); await shot(page, info, '10-shop-fish');
});

test('기기 날짜를 돌리거나 인터넷이 끊겨도 열매를 더 거둘 수 없다', async ({ page }) => {
  const s = newSave('농부', 1, 4); s.farm = { land: 0, seeds: [3, 0, 0, 0], fruits: [0, 0, 0, 0], plots: [[12, 0, 5, Math.ceil((NOON + 12 * 3_600_000) / 3_600_000)]], picked: 0 };
  const clock = await start(page, s); await page.clock.setSystemTime(new Date(NOON + 5 * DAY)); await enter(page);
  await page.evaluate(() => window.__berry.openFarm()); await expect(page.locator('#farm-status')).toContainText('내일'); await expect(page.locator('#farm-pick')).toHaveCount(0);
  clock.down = true; await page.reload({ waitUntil: 'domcontentloaded' }); await enter(page); await page.evaluate(() => window.__berry.openFarm());
  await expect(page.locator('#farm-status')).toContainText('인터넷'); if (await page.locator('#farm-pick').count()) await page.locator('#farm-pick').click(); await expect(page.locator('#farm-message')).toContainText('기다려요'); expect((await farm(page)).fruits[0]).toBe(0);
});

test('땅을 넓히고 300그루를 가볍게 그린다', async ({ page }, info) => {
  const hour = Math.floor(NOON / 3_600_000), s = newSave('큰 농부', 1, 5); s.level = 60; s.berries = 2_345_678;
  s.farm = grown(4, [[40, 0, 5], [40, 1, 4], [30, 2, 3, hour + 20], [30, 3, 2], [20, 1, 5, hour + 20]], hour - 1);
  await start(page, s, { low: false }); await enter(page); await page.evaluate(() => window.__berry.openFarm()); await expect(page.locator('#farm-status')).toContainText('110바구니'); await shot(page, info, '11-farm160');
  await page.locator('#farm-land').click(); await expect(page.locator('.farm-bill')).toContainText('345,678'); await shot(page, info, '12-land');
  await page.locator('#farm-no').click(); expect(await page.evaluate(() => window.__berry.getState().berries)).toBe(2_345_678);
  await page.locator('#farm-land').click(); await page.locator('#farm-buy').click(); expect((await farm(page)).land).toBe(5);
  await page.evaluate(h => { const st = window.__berry.getState(); st.farm.plots = [[80, 0, 5, h], [80, 1, 4, h], [70, 2, 3, h], [70, 3, 2, h]]; window.__berry.openFarm(); }, hour - 1);
  await expect(page.locator('#farm-status')).toContainText('300바구니'); await shot(page, info, '13-farm300');
  const m = await page.evaluate(() => { const t = Array.from({ length: 20 }, () => window.__farm.frame()).sort((a, b) => a - b); return { calls: window.__farm.calls(), triangles: window.__farm.triangles(), median: t[10], worst: t[19] }; });
  console.log(info.project.name, '300그루', JSON.stringify(m)); expect(m.calls).toBeLessThan(80); expect(m.triangles).toBeLessThan(600_000);
  // 깃허브 검사 기기는 그래픽 장치가 없어 한 장에 0.2~0.5초가 걸려요. 속도는 그래픽 장치가 있을 때만 재고, 그리는 양은 어디서나 봐요.
  const software = await page.evaluate(() => { const gl = document.createElement('canvas').getContext('webgl'), x = gl?.getExtension('WEBGL_debug_renderer_info'); return /swiftshader|llvmpipe|software/i.test(x ? gl.getParameter(x.UNMASKED_RENDERER_WEBGL) : 'software'); });
  if (!software) expect(m.median).toBeLessThan(33);
  await page.locator('#farm-in').click(); await page.locator('#farm-in').click(); await shot(page, info, '14-zoom');
  await page.locator('#farm-pick').click(); await solve(page); await expect(page.locator('.farm-result h3')).toContainText('호두 25바구니');
});

test('나의 집 메뉴와 정원에서 농장으로 간다', async ({ page }, info) => {
  const s = newSave('산책꾼', 1, 3); s.farm = grown(0, [[12, 1, 3]], Math.floor(NOON / 3_600_000) - 1); await start(page, s, { low: false }); await enter(page);
  await page.locator('#stage-map').click(); await expect(page.locator('[data-nav="home"]').first()).toContainText('열매 12바구니'); await page.locator('[data-nav="home"]').first().click(); await expect(page.locator('[data-nav="farm"]')).toContainText('열매 12바구니'); await shot(page, info, '15-home');
  await page.locator('[data-nav="farm"]').click(); await expect(page.locator('#farm-status')).toContainText('12바구니'); await page.locator('#farm-back').click(); await page.locator('[data-nav="garden"]').click(); await page.locator('[data-nav="walk"]').click();
  await page.evaluate(() => { const w = window.__berry.getWorld(); w.player.position.set(8.6, 0, 21.9); }); await page.waitForTimeout(1200); await shot(page, info, '16-gate');
  await expect(page.locator('#touch-talk')).toHaveText('농장 가기'); await page.evaluate(() => window.__berry.getWorld().interact()); await expect(page.locator('.farm')).toBeVisible();
  await page.evaluate(() => window.__berry.openShopStreet()); await expect(page.locator('.street-list')).toContainText('농수산물 가게'); await page.locator('[data-nav="walk"]').click();
  await page.waitForFunction(() => window.__berry.getWorld().inMarket); await page.evaluate(() => { const w = window.__berry.getWorld(); w.player.position.set(-11.5, 0, 14); w.follow.copy(w.player.position); }); await page.waitForTimeout(1500); await shot(page, info, '17-market');
});
