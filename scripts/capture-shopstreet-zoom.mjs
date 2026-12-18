// 상점거리 두 건물 확대 캡처(디바이스 배율 3, 건물 주변만 잘라 저장).
import { chromium } from 'playwright-core';
import { newSave } from '../src/rules.ts';
const OUT = process.argv[2], PREFIX = process.argv[3] || 'zoom';
const browser = await chromium.launch({ channel: 'chromium' });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 3 });
await page.route('**/api/**', r => r.fulfill({ contentType: 'application/json', body: '{}' }));
const s = newSave('베리', 0, 3); s.settings.music = s.settings.sound = false; s.tutorial = { collected: true, battle: true, shop: true };
await page.goto('http://127.0.0.1:4210/', { waitUntil: 'domcontentloaded' });
await page.evaluate(s => { localStorage.clear(); localStorage.setItem('berry-forest-save-v1', JSON.stringify(s)); localStorage.setItem('berry-forest-ambience-v1', 'off'); }, s);
await page.reload({ waitUntil: 'domcontentloaded' }); await page.locator('#continue').click(); await page.locator('#hud').waitFor({ state: 'visible', timeout: 60000 });
await page.waitForTimeout(1200); await page.evaluate(() => { const b = window.__berry; b.getWorld().enterMarket(b.getState()); });
for (const [name, x, z] of [['fish', -11.5, 14.5], ['potion', 15, -6.5]]) {
  await page.evaluate(([x, z]) => { const w = window.__berry.getWorld(); w.player.position.set(x, 0, z); }, [x, z]);
  await page.waitForTimeout(2200);
  await page.screenshot({ path: `${OUT}/${PREFIX}-${name}.png`, clip: { x: 390, y: 60, width: 500, height: 340 } });
}
await browser.close();
