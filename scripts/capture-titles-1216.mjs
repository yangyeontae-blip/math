import { chromium } from '@playwright/test';
import { spawn } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
process.chdir(resolve(import.meta.dirname, '..'));
const origin = 'http://127.0.0.1:4185', out = resolve('screenshots/1216/title');
await mkdir(out, { recursive: true });
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', '--host', '127.0.0.1', '--port', '4185', '--strictPort'], { stdio: 'pipe' });
let browser;
try {
  for (let i = 0; i < 200; i++) { try { if ((await fetch(origin)).ok) break; } catch {} await new Promise(r => setTimeout(r, 200)); }
  browser = await chromium.launch({ headless: true, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const [device, viewport] of Object.entries({ mobile: { width: 390, height: 844 }, pc: { width: 1280, height: 800 } })) {
    const ctx = await browser.newContext({ viewport, isMobile: device === 'mobile', hasTouch: device === 'mobile', serviceWorkers: 'block' });
    await ctx.routeWebSocket('**/*', s => s.close());
    await ctx.route('**/api/**', r => r.fulfill({ status: 503, json: {} }));
    const page = await ctx.newPage();
    page.on('pageerror', e => console.log('PAGEERROR', e.message));
    await page.addInitScript(() => { localStorage.setItem('berry-forest-ambience-v1', 'off'); });
    await page.goto(origin, { waitUntil: 'domcontentloaded' });
    await page.locator('#nickname-input').fill('베리');
    await page.locator('#start-avatar canvas').waitFor({ timeout: 60000 });
    await page.locator('#new-game').click();
    await page.waitForFunction(() => window.__berry?.getWorld()?.active, undefined, { timeout: 60000 });
    await page.evaluate(() => {
      const s = window.__berry.getState(); s.level = 600; s.berries = 2_000_000; s.pet = 20;
      s.tutorial = { collected: true, battle: true, shop: true }; s.settings.music = s.settings.sound = false;
      s.selectedTitleId = 'level-500'; s.expedition.completed = 12; s.donation = { ...(s.donation||{}), gifts: 2, given: 120000 };
      window.__berry.persist(); window.__berry.refresh(); window.__berry.closeModal();
    });
    const snap = async n => { await page.waitForTimeout(500); await page.screenshot({ path: `${out}/${device}-${n}.png`, animations: 'allow' }); console.log(device, n); };
    await snap('hud');
    await page.evaluate(() => { window.__berry.openInventory('title'); });
    await page.waitForTimeout(300);
    await snap('book-new');
    await page.locator('[data-title-reveal-close]').click().catch(() => {});
    await snap('book');
    await page.locator('[data-title-tab="adventure"]').click();
    await snap('book-adventure');
    await page.locator('[data-title-pick="level-2000"]').first().scrollIntoViewIfNeeded();
    await page.locator('[data-title-pick="level-2000"]').first().click();
    await snap('detail-legend');
    await page.locator('[data-title-tab="season"]').click();
    await page.locator('[data-title-pick="season-winter"]').click();
    await snap('detail-limited');
    await page.locator('[data-title-tab="all"]').click();
    await page.evaluate(() => document.querySelector('.title-book')?.closest('#modal,.modal,[role=dialog]')?.scrollTo?.(0, 0));
    await ctx.close();
  }
} finally { await browser?.close(); server.kill(); }
