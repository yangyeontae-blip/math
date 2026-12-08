// trade-before-after.mp4: 로컬 광장 서버(127.0.0.1:8787, Miniflare) + 로컬 개발 빌드(5301). 운영 서버 접속 없음.
import { launch, buttons } from './record_live2.mjs';
import { segment, OUT, NAMEMASK } from './v8lib.mjs';
import { copyFileSync } from 'node:fs';
const SEED = `(()=>{try{const k='berry-forest-save-v1',r=localStorage.getItem(k);if(!r||sessionStorage.__seeded)return;const s=JSON.parse(r),c=window.__SEED;if(!c)return;s.weapons[c.w]=2;s.outfits[c.o]=1;s.berries=3000;localStorage.setItem(k,JSON.stringify(s));sessionStorage.__seeded='1'}catch(e){}})()`;
const b = await launch();
let blocked = 0;
async function mk(nick, w, o) {
  const ctx = await b.newContext({ viewport: { width: 1920, height: 1080 } });
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => { const m = r.request().method(); if (m === 'GET' || m === 'HEAD' || m === 'OPTIONS') return r.continue(); blocked++; return r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: '{"ok":true}' }); });
  const p = await ctx.newPage();
  await p.goto('http://127.0.0.1:5301/', { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(3500);
  await p.click('#nickname-input'); await p.keyboard.type(nick);
  await p.getByRole('button', { name: /모험 시작|숲으로 출발/ }).first().click(); await p.waitForTimeout(5000);
  await ctx.addInitScript(`window.__SEED=${JSON.stringify({ w, o })};` + SEED);
  await p.reload({ waitUntil: 'domcontentloaded' }); await p.waitForTimeout(3000);
  await p.click('#continue'); await p.waitForTimeout(7000);
  return { ctx, p };
}
const A = await mk('가람', 3, 0), B = await mk('나무', 0, 2);
await A.p.waitForTimeout(2500);
const info = {};
const shot = async (p, n) => p.screenshot({ path: `/tmp/vchk/${n}.jpg`, type: 'jpeg', quality: 60 });
const tmp = await segment(A.ctx, A.p, 'trade', async (p) => {
  await p.mouse.move(1800, 1000);
  const bag = async (n) => { await p.getByRole('button', { name: /가방/ }).first().click(); await p.waitForTimeout(1800); info[n] = await p.evaluate(() => document.querySelector('dialog[open]')?.innerText.slice(0, 700)); await shot(p, n); await p.waitForTimeout(1500); await p.keyboard.press('Escape'); await p.waitForTimeout(800); };
  await p.waitForTimeout(1500);
  await bag('bag_before');
  await p.click('#plaza-status'); await p.waitForTimeout(1500);
  await p.getByRole('button', { name: '거래하기' }).first().click(); await p.waitForTimeout(1500);
  await B.p.waitForSelector('#trade-accept', { timeout: 8000 }); await B.p.waitForTimeout(800);
  await B.p.click('#trade-accept');
  await p.waitForSelector('#trade-mine', { timeout: 8000 }); await B.p.waitForSelector('#trade-mine', { timeout: 8000 }); await p.waitForTimeout(1500);
  await p.locator('[data-trade-item]').first().check(); await p.waitForTimeout(1200);
  await B.p.locator('[data-trade-item]').first().check(); await p.waitForTimeout(1800);
  info.theirsA = await p.evaluate(() => document.querySelector('#trade-theirs')?.innerText); info.mineA = await p.evaluate(() => document.querySelector('#trade-mine')?.innerText.slice(0, 300));
  await shot(p, 'trade_offer'); await p.waitForTimeout(1500);
  await p.click('#trade-lock'); await p.waitForTimeout(1500);
  await B.p.click('#trade-lock'); await p.waitForTimeout(2500);
  await shot(p, 'trade_done');
  await bag('bag_after');
});
console.log(JSON.stringify(info, null, 1)); console.log('blocked external writes', blocked);
copyFileSync(tmp, OUT + 'trade-before-after.mp4');
await b.close();
