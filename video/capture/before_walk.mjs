// 전/후 비교 ③ '이동 방식' 녹화: 같은 순서(출발 → 🧭 지도 → 상점거리)를
//  전 = 7f3b908 이전 판(로컬: git worktree + vite), 후 = 배포 사이트 에서 똑같이 해 본다.
// 사용: node capture/before_walk.mjs <주소> <이름>
import { chromium } from 'playwright-core';
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const [url, name] = process.argv.slice(2);
import { fileURLToPath } from 'node:url';
const OUT = fileURLToPath(new URL('../public/live/', import.meta.url));
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true,
  args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
const page = await ctx.newPage();
await page.goto(url, { waitUntil: 'load', timeout: 60000 });
await page.waitForTimeout(4000);
const nick = page.locator('#nickname-input');
if (await nick.count()) { await nick.click(); await page.keyboard.type('베리', { delay: 60 }); }
await page.getByRole('button', { name: /모험 시작|숲으로 출발|출발/ }).first().click({ timeout: 15000 });
await page.waitForTimeout(8000);
// 녹화 시작
const dir = OUT + '_frames_' + name + '/'; rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
const cdp = await ctx.newCDPSession(page); const frames = [];
cdp.on('Page.screencastFrame', async (f) => { const file = dir + String(frames.length).padStart(5, '0') + '.jpg';
  writeFileSync(file, Buffer.from(f.data, 'base64')); frames.push({ file, t: f.metadata.timestamp });
  try { await cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }); } catch {} });
await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 90, maxWidth: 1920, maxHeight: 1080 });
await page.waitForTimeout(1500);
await page.getByRole('button', { name: /지도/ }).first().click();
await page.waitForTimeout(2500);
await page.screenshot({ path: OUT + name + '_map.png' });
await page.locator('.destination-card', { hasText: '상점' }).first().click();
await page.waitForTimeout(1200);
await page.screenshot({ path: OUT + name + '_after_click.png' });
await page.waitForTimeout(4000);
await page.screenshot({ path: OUT + name + '_end.png' });
await cdp.send('Page.stopScreencast');
const lines = []; frames.forEach((f, i) => lines.push(`file '${f.file}'`, `duration ${Math.max(0.001, (frames[i + 1]?.t ?? f.t + 0.04) - f.t).toFixed(4)}`));
lines.push(`file '${frames.at(-1).file}'`); writeFileSync(dir + 'list.txt', lines.join('\n'));
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', dir + 'list.txt', '-vf', 'fps=30,scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', OUT + name + '.mp4']);
rmSync(dir, { recursive: true, force: true });
console.log('녹화', name, frames.length);
await browser.close();
