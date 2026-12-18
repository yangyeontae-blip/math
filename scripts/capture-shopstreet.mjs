// 상점 거리(수산물 가게·물약 공방) 확인 캡처. 실행: pnpm run build:browser → vite preview --port 4210 → node --import tsx scripts/capture-shopstreet.mjs <저장폴더> [접두어]
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';
import { newSave } from '../src/rules.ts';
const OUT = process.argv[2] || 'screenshots/shopstreet', PREFIX = process.argv[3] || 'after';
const BASE = process.env.BASE_URL || 'http://127.0.0.1:4210/';
mkdirSync(OUT, { recursive: true });
const views = [['overview', 0, 4.5], ['fish', -9.5, 13.5], ['potion', 8.5, -5.5]];
const browser = await chromium.launch({ channel: 'chromium' });
for (const [device, vp] of [['pc', { width: 1280, height: 720 }], ['phone', { width: 390, height: 844 }]]) {
  const page = await browser.newPage({ viewport: vp, deviceScaleFactor: device === 'phone' ? 2 : 1 });
  const errors = []; page.on('pageerror', e => errors.push(String(e)));
  await page.route('**/api/**', r => r.fulfill({ contentType: 'application/json', body: '{}' }));
  const s = newSave('베리', 0, 3); s.settings.music = s.settings.sound = false; s.tutorial = { collected: true, battle: true, shop: true };
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await page.evaluate(s => { localStorage.clear(); localStorage.setItem('berry-forest-save-v1', JSON.stringify(s)); localStorage.setItem('berry-forest-ambience-v1', 'off'); }, s);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.locator('#continue').click();
  await page.locator('#hud').waitFor({ state: 'visible', timeout: 60000 });
  await page.waitForTimeout(1500);
  await page.evaluate(() => { const b = window.__berry; b.getWorld().enterMarket(b.getState()); document.querySelector('.modal-close, #modal-close')?.click(); });
  await page.waitForTimeout(1500);
  for (const [name, x, z] of views) {
    await page.evaluate(([x, z]) => { const w = window.__berry.getWorld(); w.player.position.set(x, 0, z); w.follow?.copy?.(w.player.position); }, [x, z]);
    await page.waitForTimeout(2200);
    await page.screenshot({ path: `${OUT}/${PREFIX}-${device}-${name}.png` });
  }
  if (errors.length) console.log(device, 'pageerror:', errors.join(' | '));
  await page.close();
}
await browser.close();
console.log('saved to', OUT);
