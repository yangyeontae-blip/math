// hall-of-fame.mp4: 광장 → 명예의 전당 뽀짝이 → 목록 스크롤 (읽기만. 쓰기 POST는 가짜 성공, 이름은 블러)
import { launch, newPage, enterGame, near, hold, segment, OUT } from './v8lib.mjs';
import { execFileSync } from 'node:child_process';
const b = await launch(); const { ctx, page: p } = await newPage(b, 1920, 1080, false);
let blocked = 0;
await ctx.route(/workers\.dev/, r => { const m = r.request().method(); if (m === 'GET' || m === 'HEAD') return r.continue(); blocked++; return r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: '{"ok":true}' }); });
await ctx.addInitScript(`(()=>{const st=document.createElement('style');st.textContent=".champion-board,.champion-kicker,.hall-sheet [class*=nick],.hall-sheet [class*=name],.hall-sheet .hall-mine{filter:blur(9px)!important}";const go=()=>{if(document.head&&!st.isConnected)document.head.appendChild(st)};setInterval(go,300)})()`);
await enterGame(p);
await p.addStyleTag({ content: '.champion-board,.champion-kicker,.hall-sheet .hall-name,.hall-sheet .hall-mine,.hall-sheet .hall-name small{filter:blur(10px)!important}' });
let info = {};
const tmp = await segment(ctx, p, 'hall', async (p) => {
  await p.mouse.move(1800, 1000);
  for (let i = 0; i < 15; i++) await hold(p, ['KeyW', 'KeyA'], 150);
  const M={A:['KeyA'],D:['KeyD'],SA:['KeyS','KeyA'],WA:['KeyW','KeyA'],W:['KeyW']};
  for (const k of 'A,D,SA,A,D,D,SA,WA,W,SA,A'.split(',')) await hold(p, M[k], 90);
  let hit = (await near(p)).some(t => /명예의 전당/.test(t));
  const ks = Object.values(M);
  for (let i = 0; i < 120 && !hit; i++) { await hold(p, ks[Math.floor(Math.random() * ks.length)], 90); hit = (await near(p)).some(t => /명예의 전당/.test(t)); }
  console.log('도착', hit); await p.waitForTimeout(1200);
  await p.keyboard.press('KeyE'); await p.waitForTimeout(1800); await p.keyboard.press('KeyE'); await p.waitForTimeout(3500);
  info.text = await p.evaluate(() => document.querySelector('.hall-sheet')?.innerText || 'NOHALL');
  info.count = await p.evaluate(() => document.querySelectorAll('.hall-list li').length);
  info.last = await p.evaluate(() => { const l = [...document.querySelectorAll('.hall-list li')].at(-1); return l?.querySelector('.hall-rank')?.getAttribute('aria-label') + ' ' + l?.querySelector('.hall-value')?.textContent; });
  info.notice = await p.evaluate(() => [...document.querySelectorAll('.hall-notice')].map(e => e.innerText));
  info.head = await p.evaluate(() => document.body.innerText.match(/광장[^\n]*명[^\n]*|접속[^\n]*/g));
  await p.screenshot({ path: '/tmp/vchk/hall_open.jpg', type: 'jpeg', quality: 70 });
  await p.waitForTimeout(1500);
  const sc = await p.evaluate(() => { let e = document.querySelector('.hall-list'); while (e && e.scrollHeight <= e.clientHeight + 5) e = e.parentElement; if (!e) return 0; e.id = '__sc'; return e.scrollHeight - e.clientHeight; });
  info.scrollMax = sc;
  const total = Math.min(sc, 3200), steps = 70;
  for (let i = 1; i <= steps; i++) { await p.evaluate(y => { const e = document.getElementById('__sc'); if (e) e.scrollTop = y; }, total * i / steps); await p.waitForTimeout(90); }
  await p.waitForTimeout(1200);
  await p.screenshot({ path: '/tmp/vchk/hall_scrolled.jpg', type: 'jpeg', quality: 70 });
});
console.log('blocked writes', blocked); console.log(JSON.stringify({count:info.count,last:info.last,notice:info.notice,head:info.head,scrollMax:info.scrollMax}));
await b.close(); import('node:fs').then(fs=>{fs.copyFileSync(tmp, OUT+'hall-of-fame.mp4')});
