import { test, expect } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { newSave } from '../src/rules.ts';
import { MATH_CARDS } from '../src/fishing.ts';

// 2026-12-16 수학자 카드: 도감 이점 · 장착 칸 · 카드 상세 · 획득 연출을 실제 화면에서 확인하고 스크린샷을 남겨요.
const OUT = 'screenshots/1216/수학자카드';
async function start(page, s) {
  s.settings.lowQuality = true; s.settings.music = s.settings.sound = false; s.tutorial = { collected: true, battle: true, shop: true };
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.evaluate(s => { localStorage.clear(); localStorage.setItem('berry-forest-save-v1', JSON.stringify(s)); localStorage.setItem('berry-forest-ambience-v1', 'off'); }, s);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.locator('#continue').click();
  await expect(page.locator('#hud')).toBeVisible({ timeout: 30000 });
}

test('card book shows perks, equips a card, and a legend catch plays the reveal', async ({ page }, info) => {
  test.setTimeout(150000);
  mkdirSync(OUT, { recursive: true });
  const tag = info.project.name;
  const s = newSave('베리', 0, 3); s.level = 300; s.berries = 5000;
  const owned = Object.fromEntries(MATH_CARDS.slice(0, 12).map(c => [c.id, 1]));
  owned.pythagoras = 2;
  s.fishing = { day: '', casts: 0, cards: owned, pieces: 20, completed: false, pityLegend: 79, pityHero: 3, heroToday: 0, equipped: ['thales'] };
  await start(page, s);
  await page.evaluate(() => window.__berry.openFishing());
  await page.locator('[data-fish-view="dock"]').click(); // 합치기 뒤 낚시터는 연못 탭부터 열려요
  await expect(page.locator('#fish-cast')).toBeVisible();
  await page.screenshot({ path: `${OUT}/${tag}-1-낚시터.png` });
  await page.locator('[data-fish-view="book"]').click();
  await expect(page.locator('.mc-steps li.is-open')).toHaveCount(2);
  await page.locator('.mc-perks').scrollIntoViewIfNeeded();
  await page.evaluate(() => document.getAnimations().forEach(a => a.finish()));
  await page.screenshot({ path: `${OUT}/${tag}-2-도감.png` });
  await page.locator('[data-fish-card="euclid"]').first().click();
  await expect(page.locator('.mc-effect')).toContainText('경험치');
  await page.locator('[data-fish-equip]').click();
  await expect(page.locator('[data-fish-equip]')).toContainText('장착 풀기');
  await expect.poll(() => page.evaluate(() => window.__berry.getState().fishing.equipped)).toEqual(['thales', 'euclid']);
  await page.evaluate(() => document.getAnimations().forEach(a => a.finish()));
  await page.screenshot({ path: `${OUT}/${tag}-3-카드상세.png` });
  await page.locator('#fish-back').click();
  await page.locator('[data-fish-view="dock"]').click();
  await page.locator('#fish-cast').click();
  await expect(page.locator('.card-reveal.tier-legend')).toBeVisible();
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${OUT}/${tag}-4-획득연출-중간.png` });
  await page.waitForTimeout(2800);
  await page.screenshot({ path: `${OUT}/${tag}-5-획득연출-완성.png` });
  const st = await page.evaluate(() => window.__berry.getState().fishing);
  expect(st.pityLegend).toBe(0);
  expect(Object.keys(st.cards).length).toBe(14);
});
