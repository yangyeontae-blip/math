import { test, expect } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { newSave } from '../src/rules.ts';
import { marketQuote } from '../worker/market.js';

// 12/16 합치기 확인 스크린샷: 시작화면·첫 공지·HUD·캐릭터·물약·주식(0부터)·낚시 상점·펫 상점·우체통·수학자 카드.
// 저장 위치는 BERRY_SHOTS_DIR(없으면 screenshots/1216/합치기).
const OUT = (process.env.BERRY_SHOTS_DIR || 'screenshots/1216/합치기') + '/';
mkdirSync(OUT, { recursive: true });
const settle = page => page.evaluate(() => document.getAnimations().forEach(a => { try { if (a.effect?.getTiming().iterations !== Infinity) a.finish(); } catch {} }));
const imagesReady = page => page.waitForFunction(() => [...document.querySelectorAll('#modal img, #start-screen img')].every(i => i.complete), null, { timeout: 15000 }).catch(() => {});
const overflow = page => page.evaluate(() => Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth));

function saveFor() {
  const s = newSave('합치기친구', 1, 3);
  s.level = 42; s.berries = 120000; s.settings.lowQuality = true; s.settings.music = s.settings.sound = false;
  s.tutorial = { collected: true, battle: true, shop: true };
  s.fishing.cards = { pythagoras: 2, euclid: 1, archimedes: 1, gauss: 1, thales: 1 }; s.fishing.pieces = 12;
  s.fishing.pond = { day: '', casts: 0, sold: 0, earned: 0, quiz: false, total: 3, bag: [{ id: 'carp', cm: 62.4 }, { id: 'crucian', cm: 18.5 }, { id: 'koi', cm: 71 }], book: { carp: { n: 1, maxCm: 62.4 }, crucian: { n: 1, maxCm: 18.5 }, koi: { n: 1, maxCm: 71 } } };
  return s;
}

test('합치기 화면 확인', async ({ page }, info) => {
  test.setTimeout(300000);
  const tag = info.project.name === 'mobile' ? 'phone' : 'pc';
  if (tag === 'pc') await page.setViewportSize({ width: 1440, height: 900 }); // 선생님 PC 기준 크기
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  const notes = [];
  await page.route('**/api/market', async r => r.fulfill({ json: await marketQuote(Date.now(), 'browser-fixture') }));
  await page.route('**/api/donation', r => r.fulfill({ json: { total: 25000000, gifts: 300 } }));
  await page.routeWebSocket(/.*/, ws => ws.close());
  const shot = async name => { await settle(page); await imagesReady(page); await page.waitForTimeout(400); await page.screenshot({ path: `${OUT}${tag}-${name}.png` }); notes.push(`${name}: 가로 넘침 ${await overflow(page)}px`); };

  await page.goto('/?noticeposter=1', { waitUntil: 'domcontentloaded' });
  await page.evaluate(s => { localStorage.clear(); localStorage.setItem('berry-forest-save-v1', JSON.stringify(s)); localStorage.setItem('berry-forest-ambience-v1', 'off'); localStorage.setItem('berry-plaza-enabled-v1', 'off'); }, saveFor());
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(page.locator('#continue')).toBeVisible({ timeout: 30000 });
  await expect(page.locator('#start-notice-unread')).toBeVisible();
  await page.waitForTimeout(2500);
  await shot('01-시작화면');

  await page.locator('#continue').click();
  await expect(page.locator('#hud')).toBeVisible({ timeout: 45000 });
  const pop = page.locator('#modal.notice-poster-modal');
  await expect(pop).toBeVisible({ timeout: 15000 });
  await expect(page.locator('#notice-prompt')).toHaveCount(0); // 첫 접속 안내는 하나만
  await shot('02-첫공지');
  await page.locator('#poster-cta').click(); await expect(pop).toBeHidden();

  await page.waitForTimeout(1500);
  await page.evaluate(() => window.__berry.getWorld().setPaused(true));
  await shot('03-HUD');
  await page.evaluate(() => window.__berry.getWorld().setPaused(false));

  await page.evaluate(() => window.__berry.openBeauty());
  await expect(page.locator('#modal')).toBeVisible();
  await page.waitForTimeout(2500);
  await shot('04-캐릭터');

  await page.evaluate(() => window.__berry.openPotionWorkshop());
  await expect(page.locator('#modal')).toBeVisible();
  await shot('05-물약');

  await page.evaluate(() => window.__berry.openStockMarket());
  await expect(page.locator('.stock-bar').first()).toBeVisible({ timeout: 15000 });
  // 0부터: 막대 높이 비율 = 값/최고가
  const ratio = await page.evaluate(() => { const i = document.querySelector('.stock-bar-track i'); return i ? parseFloat(i.style.height) : 0; });
  expect(ratio).toBeGreaterThan(50);
  await page.locator('.stock-graph').scrollIntoViewIfNeeded();
  await shot('06-주식');

  await page.evaluate(() => window.__berry.openFishMerchant());
  await expect(page.locator('.merchant-paper')).toBeVisible();
  await expect(page.locator('.merchant-paper')).toContainText('쑥이');
  await shot('07-낚시상점');

  await page.evaluate(() => window.__berry.openPetShop());
  await expect(page.locator('#modal')).toBeVisible();
  await shot('08-펫상점');

  await page.evaluate(() => window.__berry.openPostbox());
  await expect(page.locator('#modal')).toBeVisible();
  await shot('09-우체통');

  await page.evaluate(() => window.__berry.openFishing());
  await page.locator('[data-fish-view="book"]').click();
  await expect(page.locator('.math-card-grid')).toBeVisible();
  await shot('10-수학자카드');

  console.log(tag, notes.join(' / '));
  expect(errors).toEqual([]);
});
