// 초기(10/13 저장소 첫 기록) · 중기(11/9) · 지금(배포) — 같은 화면 두 장(첫 화면, 출발 뒤 광장)을 찍어 대조한다.
// 사용: 옛 판을 git worktree + vite로 띄운 뒤  node capture/stages.mjs
import { chromium } from 'playwright-core';
import { fileURLToPath } from 'node:url';
const OUT = fileURLToPath(new URL('../public/stages/', import.meta.url));
import { mkdirSync } from 'node:fs'; mkdirSync(OUT, { recursive: true });
const SITES = [['init', 'http://127.0.0.1:5311/'], ['mid', 'http://127.0.0.1:5312/'], ['now', 'https://yangyeontae-blip.github.io/math/']];
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true,
  args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
for (const [name, url] of SITES) {
  for (const [vw, vh, tag] of [[1920, 1080, ''], [390, 844, '_m']]) {
    const page = await (await browser.newContext({ viewport: { width: vw, height: vh } })).newPage();
    await page.goto(url, { waitUntil: 'load', timeout: 60000 });
    await page.waitForTimeout(4500);
    await page.screenshot({ path: `${OUT}${name}${tag}_start.png` });
    if (tag) { await page.context().close(); continue; }
    try {
      const nick = page.locator('#nickname-input');
      if (await nick.count()) { await nick.click(); await page.keyboard.type('베리', { delay: 40 }); }
      await page.getByRole('button', { name: /모험 시작|숲으로 출발|출발|시작/ }).first().click({ timeout: 15000 });
      await page.waitForTimeout(8000);
      await page.screenshot({ path: `${OUT}${name}_plaza.png` });
    } catch (e) { console.log(name, '출발 실패', String(e).slice(0, 120)); }
    console.log('찍음', name);
    await page.context().close();
  }
}
await browser.close();
