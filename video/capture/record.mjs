// 배포 사이트를 실제로 플레이하며 녹화한다(트레일러·과정 영상의 실제 화면 재료).
// 사용: node capture/record.mjs  → public/live/*.webm
import { chromium } from 'playwright-core';
import { mkdirSync, readdirSync, renameSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const SITE = 'https://yangyeontae-blip.github.io/math/';
const OUT = fileURLToPath(new URL('../public/live/', import.meta.url));
mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'],
});
import { writeFileSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
// Chrome 화면 중계(CDP screencast)로 프레임을 받아 시스템 ffmpeg로 mp4를 만든다.
async function take(name, viewport, play) {
  const dir = OUT + '_frames_' + name + '/';
  rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  await page.goto(SITE, { waitUntil: 'load', timeout: 60000 });
  const cdp = await ctx.newCDPSession(page);
  const frames = [];
  cdp.on('Page.screencastFrame', async (f) => {
    const i = frames.length; const file = dir + String(i).padStart(5, '0') + '.jpg';
    writeFileSync(file, Buffer.from(f.data, 'base64'));
    frames.push({ file, t: f.metadata.timestamp });
    try { await cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }); } catch {}
  });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 90, maxWidth: viewport.width, maxHeight: viewport.height, everyNthFrame: 1 });
  await play(page);
  await cdp.send('Page.stopScreencast');
  await ctx.close();
  const lines = [];
  frames.forEach((f, i) => { const d = i + 1 < frames.length ? frames[i + 1].t - f.t : 0.04; lines.push(`file '${f.file}'`, `duration ${Math.max(0.001, d).toFixed(4)}`); });
  lines.push(`file '${frames.at(-1).file}'`);
  writeFileSync(dir + 'list.txt', lines.join('\n'));
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', dir + 'list.txt', '-vf', `fps=30,scale=${viewport.width}:${viewport.height}:force_original_aspect_ratio=decrease,pad=${viewport.width}:${viewport.height}:(ow-iw)/2:(oh-ih)/2`, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', OUT + name + '.mp4']);
  rmSync(dir, { recursive: true, force: true });
  console.log('녹화', name, frames.length, '프레임');
}
const hold = async (page, key, ms) => { await page.keyboard.down(key); await page.waitForTimeout(ms); await page.keyboard.up(key); };
// PC: 첫 화면 → 이름 → 출발 → 광장 걷기
await take('pc-play', { width: 1920, height: 1080 }, async (page) => {
  await page.waitForTimeout(3500);
  await page.click('#nickname-input'); await page.keyboard.type('베리', { delay: 180 });
  await page.waitForTimeout(800);
  await page.getByRole('button', { name: /모험 시작|숲으로 출발/ }).first().click({ timeout: 15000 }); console.log('  출발 누름');
  await page.waitForTimeout(7000);
  await hold(page, 'KeyW', 2500); await hold(page, 'KeyD', 1800); await hold(page, 'KeyW', 2200);
  await hold(page, 'KeyA', 2000); await hold(page, 'KeyS', 1500);
  await page.keyboard.press('Space'); await page.waitForTimeout(1200);
  await hold(page, 'KeyW', 2500);
  await page.waitForTimeout(1500);
});
// 휴대폰 화면
await take('mobile-start', { width: 390, height: 844 }, async (page) => {
  await page.waitForTimeout(4000);
  await page.mouse.wheel(0, 400); await page.waitForTimeout(1500);
  await page.mouse.wheel(0, -400); await page.waitForTimeout(1500);
});
await browser.close();
