// v10 녹화 공용: 로컬 시험 빌드(127.0.0.1:4271)에서 베리를 열고, 위치를 읽어 웨이포인트로 달리게 한다.
import { chromium } from 'playwright-core';
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { newSave } from '../../src/rules.ts';
import { ACADEMY_SKILLS } from '../../src/academy.ts';
export const BASE = 'http://127.0.0.1:4271/';
export async function open(view = 'near', stage) {
  const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
  const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  await ctx.route(/https?:\/\/(?!127\.0\.0\.1|localhost)/, r => r.abort());
  await ctx.routeWebSocket(/.*/, () => {});
  const page = await ctx.newPage();
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  const save = newSave('베리', 0, 3);
  save.level = 200; save.tutorial = { collected: true, battle: true, shop: true };
  save.settings.music = save.settings.sound = false; save.settings.lowQuality = false;
  save.career.job = 'knight';
  for (const job of ['knight', 'mage', 'ranger', 'druid', 'alchemist', 'bard']) save.career.ranks[job] = save.career.trials[job] = 5;
  save.career.learned = ACADEMY_SKILLS.map(s => s.id);
  save.career.loadouts.knight = ['crescent', 'dawnCrown', 'solarOath', 'roots'];
  if (stage) save.stage = stage;
  await page.goto(BASE);
  await page.evaluate(({ s, view }) => { localStorage.clear(); localStorage.setItem('berry-forest-save-v1', JSON.stringify(s)); localStorage.setItem('berry-forest-ambience-v1', 'off'); localStorage.setItem('berry-display-v1', JSON.stringify({ clean: true, view })); }, { s: save, view });
  await page.reload(); await page.locator('#continue').click();
  await page.waitForFunction(() => window.__berry?.getWorld()?.active, null, { timeout: 60000 });
  await page.waitForTimeout(1500);
  return { browser, ctx, page, errors, save };
}
export const pos = (p) => p.evaluate(() => { const w = window.__berry.getWorld(); return { x: w.player.position.x, z: w.player.position.z, ry: w.player.rotation.y }; });

export const OUT = fileURLToPath(new URL('../public/live2/', import.meta.url));
// 이미 열린 페이지에서 fn 동안만 화면을 녹화해 임시 mp4 경로를 돌려준다(조각 녹화용).
export async function segment(ctx, page, name, fn, vw = 1920, vh = 1080) {
  const tmp = OUT + '_tmp/'; mkdirSync(tmp, { recursive: true });
  const dir = tmp + name + '_f/'; rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
  const cdp = await ctx.newCDPSession(page); const frames = []; let closed = false;
  cdp.on('Page.screencastFrame', async (f) => {
    const file = dir + String(frames.length).padStart(5, '0') + '.jpg';
    if (closed) return; try { writeFileSync(file, Buffer.from(f.data, 'base64')); frames.push({ file, t: f.metadata.timestamp }); } catch { return; }
    try { await cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }); } catch {}
  });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: vw, maxHeight: vh, everyNthFrame: 1 });
  try { await fn(page); } finally { await cdp.send('Page.stopScreencast').catch(() => {}); await page.waitForTimeout(500); closed = true; await cdp.detach().catch(() => {}); }
  const lines = [];
  frames.forEach((f, i) => { const d = i + 1 < frames.length ? frames[i + 1].t - f.t : 0.04; lines.push(`file '${f.file}'`, `duration ${Math.max(0.001, d).toFixed(4)}`); });
  lines.push(`file '${frames.at(-1).file}'`); writeFileSync(dir + 'list.txt', lines.join('\n'));
  const out = tmp + name + '.mp4';
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', dir + 'list.txt', '-vf', `fps=30,scale=${vw}:${vh}:force_original_aspect_ratio=decrease,pad=${vw}:${vh}:(ow-iw)/2:(oh-ih)/2`, '-c:v', 'libx264', '-crf', '17', '-pix_fmt', 'yuv420p', out]);
  rmSync(dir, { recursive: true, force: true });
  console.log('조각', name, frames.length, '프레임');
  return out;
}

// 웨이포인트 달리기: stick(아날로그 입력)으로 정확한 방향. 막힘(키 누름 중 정지)을 세어 돌려준다.
export async function run(page, pts, { tol = 0.7, maxMs = 20000, jumpAt = [] } = {}) {
  const track = []; let blocked = 0, idx = 0, t0 = Date.now(), stuckSince = null, last = await pos(page), jumped = new Set();
  while (idx < pts.length && Date.now() - t0 < maxMs) {
    const [tx, tz] = pts[idx];
    const r = await page.evaluate(([tx, tz]) => { const w = window.__berry.getWorld(), p = w.player.position; const vx = tx - p.x, vz = tz - p.z, d = Math.hypot(vx, vz); if (d > 0.001) { const nx = vx / d, nz = vz / d; w.stick = { x: nx * .8 - nz * .6, z: nx * .6 + nz * .8 }; } return { x: p.x, z: p.z, d }; }, [tx, tz]);
    track.push([Date.now() - t0, +r.x.toFixed(2), +r.z.toFixed(2)]);
    if (r.d < tol) { idx++; stuckSince = null; continue; }
    if (jumpAt.includes(idx) && !jumped.has(idx)) { jumped.add(idx); await page.keyboard.press('Space'); }
    if (Math.hypot(r.x - last.x, r.z - last.z) < 0.04) { if (stuckSince === null) stuckSince = Date.now(); else if (Date.now() - stuckSince > 250) { blocked++; stuckSince = null; } } else stuckSince = null;
    last = { x: r.x, z: r.z };
    await page.waitForTimeout(50);
  }
  await page.evaluate(() => { window.__berry.getWorld().stick = { x: 0, z: 0 }; });
  return { blocked, reached: idx, total: pts.length, track };
}
export const place = (page, x, z, ry) => page.evaluate(([x, z, ry]) => { const w = window.__berry.getWorld(); w.player.position.set(x, 0, z); if (ry !== undefined) w.player.rotation.y = ry; w.follow.copy(w.player.position); }, [x, z, ry]);
