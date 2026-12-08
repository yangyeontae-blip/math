// 배포 사이트 실제 플레이 녹화(2차). 사용: node capture/record_live2.mjs <클립이름...>
// 클립: battle-pc, walk-forest-pc, battle-mobile (setup은 녹화 밖, play만 녹화) → public/live/<이름>.mp4
import { chromium } from 'playwright-core';
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const SITE = 'https://yangyeontae-blip.github.io/math/';
const OUT = fileURLToPath(new URL('../public/live/', import.meta.url));
mkdirSync(OUT, { recursive: true });
export const CUR = `(()=>{const c=document.createElement('div');c.id='__cur';c.setAttribute('popover','manual');c.style.cssText='margin:0;border:0;padding:0;background:none;overflow:visible;inset:auto;position:fixed;left:0;top:0;width:34px;height:34px;z-index:2147483647;pointer-events:none;transform:translate(-100px,-100px);filter:drop-shadow(0 2px 3px rgba(0,0,0,.45))';
c.innerHTML='<svg width="34" height="34" viewBox="0 0 24 24"><path d="M3 2 L3 19 L8 14.5 L11.5 22 L14.5 20.6 L11.2 13.2 L18 13 Z" fill="#fff" stroke="#222" stroke-width="1.6" stroke-linejoin="round"/></svg>';
const add=()=>{if(document.body&&c.parentNode!==document.body)document.body.appendChild(c);const d=document.querySelector('dialog[open]');try{if(c.isConnected&&(d!==last||!c.matches(':popover-open'))){last=d;try{c.hidePopover()}catch(e){}c.showPopover()}}catch(e){}};let last=null;add();setInterval(add,300);document.addEventListener('DOMContentLoaded',add);
const mv=(x,y)=>{c.style.transform='translate('+x+'px,'+y+'px)'};
addEventListener('mousemove',e=>mv(e.clientX,e.clientY),true);
addEventListener('pointerdown',e=>{c.firstChild.style.transform='scale(.82)'},true);addEventListener('pointerup',e=>{c.firstChild.style.transform=''},true);
addEventListener('touchstart',e=>{const t=e.touches[0];mv(t.clientX,t.clientY)},true);})()`;
export const MASK = `(()=>{const st=document.createElement('style');st.textContent=".plaza-nameplate:not(.is-self) .nameplate-nickname{font-size:0!important}.plaza-nameplate:not(.is-self) .nameplate-nickname::after{content:'친구';font-size:14px}.plaza-speech{display:none!important}";
const go=()=>{if(document.head&&!st.isConnected)document.head.appendChild(st)};go();setInterval(go,500);})()`;
export async function launch() {
  return chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true,
    args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
}
export async function newPage(browser, vw, vh, mobile) {
  const ctx = await browser.newContext({ viewport: { width: vw, height: vh }, hasTouch: mobile, isMobile: mobile, deviceScaleFactor: 1 });
  await ctx.addInitScript(CUR); await ctx.addInitScript(MASK);
  const page = await ctx.newPage();
  await page.goto(SITE, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.waitForTimeout(3500);
  return { ctx, page };
}
export const buttons = (p) => p.$$eval('button,[role=button]', bs => bs.filter(b => b.offsetParent).map(b => (b.id ? '#' + b.id + ' ' : '') + b.innerText.trim().replace(/\s+/g, ' ').slice(0, 30)).filter(Boolean));
export async function giveBerries(p) {
  await p.click('#settings'); await p.waitForTimeout(800); await p.fill('#teacher-code', 'showmethemoney'); await p.click('#teacher-unlock'); await p.waitForTimeout(800);
  await p.keyboard.press('Escape'); await p.waitForTimeout(600);
}
export async function enterGame(p) {
  await p.click('#nickname-input'); await p.keyboard.type('베리');
  await p.getByRole('button', { name: /모험 시작|숲으로 출발/ }).first().click();
  await p.waitForTimeout(7000);
}
const dist = (p) => p.evaluate(() => { const m = document.body.innerText.match(/(\d+)m 앞/); return m ? +m[1] : null; });
export async function goGuide(p, maxSteps = 80) {
  const keys = ['KeyW', 'KeyA', 'KeyS', 'KeyD']; let ki = 0; let d = await dist(p);
  for (let i = 0; i < maxSteps; i++) {
    if (d === null || d <= 1) return d;
    await p.keyboard.down(keys[ki]); await p.waitForTimeout(350); await p.keyboard.up(keys[ki]); await p.waitForTimeout(120);
    const nd = await dist(p); if (nd === null) return null; if (nd >= d) ki = (ki + 1) % 4; d = nd;
  }
  return d;
}
export async function toForest(p) {
  await p.click('#stage-map'); await p.waitForTimeout(800);
  await p.getByRole('button', { name: /수학숲으로 모험하기/ }).first().click(); await p.waitForTimeout(1500);
  await goGuide(p); await p.waitForTimeout(800);
  await p.keyboard.press('KeyE'); await p.waitForTimeout(1500); await p.keyboard.press('KeyE'); await p.waitForTimeout(1500);
  await p.getByRole('button', { name: /덧셈의 숲/ }).first().click(); await p.waitForTimeout(2500);
  await p.getByRole('button', { name: /새싹 들판/ }).first().click(); await p.waitForTimeout(4000);
}
export async function toMonster(p) {
  await toForest(p);
  const found = async () => (await buttons(p)).some(x => x.includes('싸우기'));
  const tap = async (k, ms) => { await p.keyboard.down(k); await p.waitForTimeout(ms); await p.keyboard.up(k); await p.waitForTimeout(300); };
  await tap('KeyS', 1500);
  for (let r = 0; r < 6; r++) {
    for (let i = 0; i < 10; i++) { await tap('KeyD', 450); if (await found()) return true; }
    for (let i = 0; i < 10; i++) { await tap('KeyA', 450); if (await found()) return true; }
    await tap(r % 2 ? 'KeyS' : 'KeyW', 700); if (await found()) return true;
  }
  return false;
}
let mx = 960, my = 540;
export async function moveTo(p, x, y, steps = 12) { await p.mouse.move(x, y, { steps }); mx = x; my = y; await p.waitForTimeout(150); }
export async function humanClick(p, locator, mobile = false) {
  const box = await locator.boundingBox(); if (!box) throw new Error('버튼 없음');
  const x = box.x + box.width / 2, y = box.y + box.height / 2;
  if (mobile) { await p.touchscreen.tap(x, y); await p.waitForTimeout(450); return; }
  await moveTo(p, x, y); await p.mouse.down(); await p.waitForTimeout(90); await p.mouse.up(); await p.waitForTimeout(450);
}
export async function openFight(p) {
  for (let i = 0; i < 6; i++) {
    if (await p.locator('#answer').count()) return true;
    await p.keyboard.press('KeyE'); await p.waitForTimeout(1800);
  }
  return !!(await p.locator('#answer').count());
}
export async function solveOnce(p, mobile = false) {
  await p.waitForSelector('#answer', { timeout: 15000 }); await p.waitForTimeout(1200);
  const text = await p.evaluate(() => document.body.innerText);
  const m = text.match(/(\d+)\s*([+\-−×÷*])\s*(\d+)\s*=/);
  if (!m) throw new Error('문제 못 찾음');
  const a = +m[1], b = +m[3]; const op = m[2];
  const ans = op === '+' ? a + b : (op === '-' || op === '−') ? a - b : (op === '×' || op === '*') ? a * b : Math.floor(a / b);
  console.log('  문제', m[0], '정답', ans);
  for (const ch of String(ans)) await humanClick(p, p.getByRole('button', { name: ch, exact: true }).last(), mobile);
  await p.waitForTimeout(500);
  await humanClick(p, p.getByRole('button', { name: '확인' }).first(), mobile);
}
export async function take(browser, name, vw, vh, mobile, setup, play) {
  const { ctx, page } = await newPage(browser, vw, vh, mobile);
  await setup(page);
  const dir = OUT + '_frames_' + name + '/';
  rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
  const cdp = await ctx.newCDPSession(page); const frames = [];
  cdp.on('Page.screencastFrame', async (f) => {
    const file = dir + String(frames.length).padStart(5, '0') + '.jpg';
    writeFileSync(file, Buffer.from(f.data, 'base64')); frames.push({ file, t: f.metadata.timestamp });
    try { await cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }); } catch {}
  });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: vw, maxHeight: vh, everyNthFrame: 1 });
  await play(page);
  await cdp.send('Page.stopScreencast'); await ctx.close();
  const lines = [];
  frames.forEach((f, i) => { const d = i + 1 < frames.length ? frames[i + 1].t - f.t : 0.04; lines.push(`file '${f.file}'`, `duration ${Math.max(0.001, d).toFixed(4)}`); });
  lines.push(`file '${frames.at(-1).file}'`); writeFileSync(dir + 'list.txt', lines.join('\n'));
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', dir + 'list.txt', '-vf', `fps=30,scale=${vw}:${vh}:force_original_aspect_ratio=decrease,pad=${vw}:${vh}:(ow-iw)/2:(oh-ih)/2`, '-c:v', 'libx264', '-crf', '17', '-pix_fmt', 'yuv420p', OUT + name + '.mp4']);
  rmSync(dir, { recursive: true, force: true });
  console.log('녹화', name, frames.length, '프레임');
}
