// L2,L5,L7,L9~L12 녹화 공용 (record_live2.mjs 방식 + 확대(dsf)·POST 차단 지원)
import { chromium } from 'playwright-core';
import { mkdirSync, writeFileSync, rmSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { CUR, MASK } from './record_live2.mjs';
const NAMEMASK = `(()=>{const re=/(강지후|오지후|나현이|윤준|박준우|가영이|송하나)(의\\s*)?/g;const fix=n=>{if(n.nodeType===3){if(re.test(n.nodeValue)){re.lastIndex=0;n.nodeValue=n.nodeValue.replace(re,'')}re.lastIndex=0}else if(n.childNodes)n.childNodes.forEach(fix)};setInterval(()=>{if(document.body)fix(document.body)},120)})()`;
export const OUT = fileURLToPath(new URL('../public/live2/', import.meta.url));
export async function launch() {
  return chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true,
    args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
}
// zoom: 1.5 이면 뷰포트를 (vw/zoom)로 줄이고 dsf=zoom → 브라우저 확대와 같은 모습
export async function newPage(browser, site, vw, vh, { zoom = 1, mobile = false, mask = true, noWS = false, init = null } = {}) {
  const ctx = await browser.newContext({ viewport: { width: Math.round(vw / zoom), height: Math.round(vh / zoom) }, deviceScaleFactor: zoom, hasTouch: mobile, isMobile: mobile });
  if (noWS) await ctx.routeWebSocket(/.*/, () => {});
  if (init) await ctx.addInitScript(init);
  await ctx.addInitScript(CUR); if (mask) { await ctx.addInitScript(MASK); await ctx.addInitScript(NAMEMASK); }
  // 안전장치: 쓰기 요청(POST 등)은 전부 가짜 성공으로 돌려 보냄
  await ctx.route(/\/api\//, (r) => {
    const m = r.request().method();
    if (m === 'GET' || m === 'HEAD') return r.continue();
    return r.fulfill({ status: m === 'OPTIONS' ? 204 : 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*', 'access-control-allow-methods': '*', 'access-control-allow-headers': '*' }, body: m === 'OPTIONS' ? '' : '{"ok":true,"stored":true,"id":"demo"}' });
  });
  const page = await ctx.newPage();
  await page.goto(site, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.waitForTimeout(3500);
  return { ctx, page };
}
export async function record(ctx, page, name, vw, vh, play) {
  const dir = OUT + '_frames_' + name + '/'; rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
  const cdp = await ctx.newCDPSession(page); const frames = []; let done = false;
  cdp.on('Page.screencastFrame', async (f) => {
    const file = dir + String(frames.length).padStart(5, '0') + '.jpg';
    if (done) return; writeFileSync(file, Buffer.from(f.data, 'base64')); frames.push({ file, t: f.metadata.timestamp });
    try { await cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }); } catch {}
  });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: vw, maxHeight: vh, everyNthFrame: 1 });
  await page.waitForTimeout(1000);
  await play(page);
  await page.waitForTimeout(1000);
  await cdp.send('Page.stopScreencast'); done = true; const tStop = Date.now() / 1000; await page.waitForTimeout(300);
  const lines = [];
  frames.forEach((f, i) => { const d = i + 1 < frames.length ? frames[i + 1].t - f.t : Math.max(0.04, Math.min(12, tStop - f.t)); lines.push(`file '${f.file}'`, `duration ${Math.max(0.001, d).toFixed(4)}`); });
  lines.push(`file '${frames.at(-1).file}'`); writeFileSync(dir + 'list.txt', lines.join('\n'));
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', dir + 'list.txt', '-vf', `fps=30,scale=${vw}:${vh}:force_original_aspect_ratio=decrease,pad=${vw}:${vh}:(ow-iw)/2:(oh-ih)/2`, '-c:v', 'libx264', '-crf', '17', '-pix_fmt', 'yuv420p', OUT + name + '.mp4']);
  rmSync(dir, { recursive: true, force: true });
  console.log('녹화', name, frames.length, '프레임');
}
export async function zoomTo(ctx, page, vw, vh, z) {
  const c = await ctx.newCDPSession(page);
  await c.send('Emulation.setDeviceMetricsOverride', { width: Math.round(vw / z), height: Math.round(vh / z), deviceScaleFactor: z, mobile: false });
  await page.waitForTimeout(1500);
}
