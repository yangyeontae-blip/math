import { test, expect } from '@playwright/test';
import { newSave } from '../src/rules.ts';

// 2026-12-16 물약 공방 개편: 첫 화면 → 재료 넣기 → 수학 계량(틀리면 힌트) → 박자 젓기 → 완성 연출 → 도감 → 공방 가게.
const OUT = 'screenshots/1216/potion-answer-hidden/';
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

test('물약 공방 수학 그림이 정답을 보여 주지 않아요', async ({ page }, info) => {
  test.setTimeout(150000);
  const tag = info.project.name === 'mobile' ? 'phone' : 'pc';
  const s = newSave('공방', 0, 3); s.level = 30; s.berries = 5000;
  s.workshop = { orbs: 40, date: '', bought: 0, brewed: 0, ingredients: { leaf: 8, berry: 8, pearl: 8, stardust: 8 } };
  await start(page, s);
  await page.evaluate(() => window.__berry.openPotionWorkshop());
  let seen = false;
  for (let i = 0; i < 14 && !seen; i++) {
    await page.locator('[data-brew="0"]').click();
    await page.locator('[data-pw-drop]').click();
    if (await page.locator('.decimal-visual').count()) seen = true; else await page.locator('[data-pw-home]').click();
  }
  expect(seen).toBe(true);
  const labels = await page.locator('.decimal-visual strong').allTextContents();
  const given = await page.locator('.pw-math h3').innerText();
  for (const l of labels) expect(l === '?' || given.includes(l)).toBe(true);
  await imagesReady(page); await page.screenshot({ path: OUT + tag + '-math-decimal.png' });
  expect(await noOverflow(page)).toBe(0);
});
