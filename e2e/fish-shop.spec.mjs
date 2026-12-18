import { test, expect } from '@playwright/test';
import { newSave } from '../src/rules.ts';

// 2026-12-16 연못 진짜 물고기 낚시 + 수산물 상점: 던지기 → 입질 → 당기기 → 낚은 카드 → 도감 → 상인 판매 → 상점거리.
const OUT = 'screenshots/1216/fish-shop/';
async function start(page, s) {
  s.settings.lowQuality = true; s.settings.music = s.settings.sound = false; s.tutorial = { collected: true, battle: true, shop: true };
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.evaluate(s => { localStorage.clear(); localStorage.setItem('berry-forest-save-v1', JSON.stringify(s)); localStorage.setItem('berry-forest-ambience-v1', 'off'); }, s);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.locator('#continue').click();
  await expect(page.locator('#hud')).toBeVisible({ timeout: 30000 });
}
// 도감이 24칸이라 화면 밖 아래 칸은 lazy 로딩이다: 화면에 보이는 그림만 기다린다(12/18)
const imagesReady = page => page.waitForFunction(() => [...document.querySelectorAll('#modal img')].filter(i => i.getBoundingClientRect().top < innerHeight + 40).every(i => i.complete));
const noOverflow = page => page.evaluate(() => { const m = document.querySelector('#modal'); return Math.max(0, m.scrollWidth - m.clientWidth); });
const settle = page => page.evaluate(() => document.getAnimations().forEach(a => { try { if (a.effect?.getTiming().iterations !== Infinity) a.finish(); } catch {} }));

test('pond fishing and fish merchant screens', async ({ page }, info) => {
  test.setTimeout(150000);
  const tag = info.project.name === 'mobile' ? 'phone' : 'pc';
  const s = newSave('낚시왕', 0, 3); s.level = 30; s.berries = 300;
  s.fishing.pond = { day: '', casts: 0, sold: 0, earned: 0, quiz: false, total: 6, bag: [{ id: 'carp', cm: 62.4 }, { id: 'crucian', cm: 18.5 }, { id: 'koi', cm: 71 }, { id: 'minnow', cm: 5.2 }], book: { carp: { n: 2, maxCm: 62.4 }, crucian: { n: 3, maxCm: 21 }, koi: { n: 1, maxCm: 71 }, minnow: { n: 2, maxCm: 6 } } };
  await start(page, s);
  await page.evaluate(() => { window.__pondTest = { random: () => 0.5, now: new Date(2026, 5, 15, 7).getTime(), waitMs: 1500, windowMs: 60000 }; });
  await page.evaluate(() => window.__berry.openFishing());
  await expect(page.locator('#pond-act')).toBeEnabled();
  await imagesReady(page); await settle(page); await page.screenshot({ path: OUT + tag + '-1-pond.png' });
  expect(await noOverflow(page)).toBe(0);
  await page.locator('#pond-act').click();
  await expect(page.locator('#pond-scene')).toHaveAttribute('data-phase', 'wait');
  await page.waitForTimeout(500); await page.screenshot({ path: OUT + tag + '-2-wait.png' });
  await expect(page.locator('#pond-scene')).toHaveAttribute('data-phase', 'bite', { timeout: 5000 });
  await page.waitForTimeout(350); await page.screenshot({ path: OUT + tag + '-3-bite.png' });
  await page.locator('#pond-act').click();
  await expect(page.locator('.pond-catch')).toBeVisible();
  await settle(page); await imagesReady(page); await page.screenshot({ path: OUT + tag + '-4-catch.png' });
  const st = await page.evaluate(() => window.__berry.getState().fishing.pond);
  expect(st.total).toBe(7); expect(st.bag.length).toBe(5); expect(st.casts).toBe(1);
  await page.locator('[data-fish-view="fishbook"]').click();
  await expect(page.locator('.pond-slot')).toHaveCount(24);
  await imagesReady(page); await page.screenshot({ path: OUT + tag + '-5-book.png', fullPage: false });
  expect(await noOverflow(page)).toBe(0);
  await page.locator('[data-fish-view="pond"]').click();
  await page.locator('#pond-merchant').click();
  await expect(page.locator('.merchant-row')).toHaveCount(5);
  await imagesReady(page); await settle(page); await page.screenshot({ path: OUT + tag + '-6-merchant.png' });
  expect(await noOverflow(page)).toBe(0);
  const before = await page.evaluate(() => window.__berry.getState().berries);
  await page.locator('[data-fish-sell]').first().click();
  await expect(page.locator('.merchant-deal')).toContainText('받았어요');
  await expect(page.locator('.merchant-quiz')).toBeVisible();
  const after = await page.evaluate(() => window.__berry.getState().berries);
  expect(after).toBeGreaterThan(before);
  await imagesReady(page); await settle(page); await page.screenshot({ path: OUT + tag + '-7-sold-quiz.png' });
  await page.locator('#fish-sell-all').click();
  await expect(page.locator('.merchant-row')).toHaveCount(0);
  expect(await page.evaluate(() => window.__berry.getState().fishing.pond.sold)).toBe(5);
  await page.keyboard.press('Escape');
  await page.evaluate(() => window.__berry.openShopStreet());
  await expect(page.locator('.street-shop[data-nav="fish"]')).toBeVisible();
  await expect(page.locator('.street-shop[data-nav="potion"]')).toHaveCount(0);
  await imagesReady(page); await settle(page); await page.screenshot({ path: OUT + tag + '-8-street.png' });
});
