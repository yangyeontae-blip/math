import { test, expect } from '@playwright/test';
import { newSave } from '../src/rules.ts';

// 2026-12-16 물약 공방 개편: 첫 화면 → 재료 넣기 → 수학 계량(틀리면 힌트) → 박자 젓기 → 완성 연출 → 도감 → 공방 가게.
const OUT = 'screenshots/1216/potion-workshop/';
async function start(page, s) {
  s.settings.lowQuality = true; s.settings.music = s.settings.sound = false; s.tutorial = { collected: true, battle: true, shop: true };
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.evaluate(s => { localStorage.clear(); localStorage.setItem('berry-forest-save-v1', JSON.stringify(s)); localStorage.setItem('berry-forest-ambience-v1', 'off'); }, s);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.locator('#continue').click();
  await expect(page.locator('#hud')).toBeVisible({ timeout: 30000 });
}
const imagesReady = page => page.waitForFunction(() => [...document.querySelectorAll('#modal img')].every(i => i.complete));
const noOverflow = page => page.evaluate(() => { const m = document.querySelector('#modal'); return Math.max(0, m.scrollWidth - m.clientWidth); });

test('potion workshop: brew, stir, finish, book and shop screens', async ({ page }, info) => {
  test.setTimeout(150000);
  const tag = info.project.name === 'mobile' ? 'phone' : 'pc';
  const s = newSave('공방', 0, 3); s.level = 30; s.berries = 5000;
  s.workshop = { orbs: 40, date: '', bought: 0, brewed: 0, ingredients: { leaf: 8, berry: 8, pearl: 8, stardust: 8 } };
  await start(page, s);
  await page.evaluate(() => window.__berry.openPotionWorkshop());
  await expect(page.locator('.pw-recipe')).toHaveCount(6);
  await page.evaluate(() => document.getAnimations().forEach(a => { try { a.finish(); } catch {} }));
  await imagesReady(page); await page.screenshot({ path: OUT + tag + '-1-home.png' });
  expect(await noOverflow(page)).toBe(0);
  await page.locator('[data-pouch]').click();
  await expect(page.locator('[data-pouch]')).toBeDisabled();
  // 수학이 숫자 입력형이면 다시 열어 보기 선택형이 나오게 해요(화면 확인용).
  let tries = 0;
  for (;;) {
    await page.locator('[data-brew="5"]').click();
    await page.locator('[data-pw-drop]').click();
    if (await page.locator('.pw-choices').count() || tries++ > 12) break;
    await page.locator('[data-pw-home]').click();
  }
  await imagesReady(page); await page.screenshot({ path: OUT + tag + '-2-math.png' });
  expect(await noOverflow(page)).toBe(0);
  const before = await page.evaluate(() => window.__berry.getState().workshop.orbs);
  expect(before).toBe(40); // 아직 아무것도 쓰지 않았어요.
  const choices = page.locator('.pw-choices button');
  const n = await choices.count(); let hinted = false;
  for (let i = 0; i < n; i++) {
    await page.locator('.pw-choices button').nth(i).click();
    if (await page.locator('.pw-stir').count()) break;
    await expect(page.locator('.pw-hint')).toBeVisible(); if (!hinted) { hinted = true; await page.screenshot({ path: OUT + tag + '-3-hint.png' }); }
  }
  await expect(page.locator('.pw-stir')).toBeVisible();
  expect(await page.evaluate(() => window.__berry.getState().workshop.orbs)).toBe(40);
  await page.screenshot({ path: OUT + tag + '-4-stir.png' });
  for (let i = 0; i < 3; i++) { await page.locator('[data-stir]').click(); await page.waitForTimeout(150); }
  await expect(page.locator('.pw-done')).toBeVisible({ timeout: 5000 });
  await page.evaluate(() => document.getAnimations().forEach(a => { try { a.finish(); } catch {} }));
  await imagesReady(page); await page.screenshot({ path: OUT + tag + '-5-done.png' });
  expect(await noOverflow(page)).toBe(0);
  const st = await page.evaluate(() => window.__berry.getState());
  expect(st.potions.stock[5]).toBe(1); expect(st.workshop.book[5].count).toBe(1); expect(st.workshop.orbs).toBeLessThan(40);
  await page.locator('.pw-done [data-pw-tab="book"]').click();
  await expect(page.locator('.pw-entry')).toHaveCount(6);
  await imagesReady(page); await page.screenshot({ path: OUT + tag + '-6-book.png' });
  expect(await noOverflow(page)).toBe(0);
  await page.locator('[data-pw-tab="shop"]').click();
  await expect(page.locator('.pw-sale').first()).toBeVisible();
  await imagesReady(page); await page.screenshot({ path: OUT + tag + '-7-shop.png' });
  expect(await noOverflow(page)).toBe(0);
  const b0 = await page.evaluate(() => window.__berry.getState().berries);
  await page.locator('[data-buy]').first().click();
  expect(await page.evaluate(() => window.__berry.getState().berries)).toBeLessThan(b0);
  await page.locator('[data-grp="boost"]').click();
  await expect(page.locator('.pw-sale [data-pw-tab="brew"]').first()).toBeVisible(); // 강한 물약은 가마솥에서만
});
