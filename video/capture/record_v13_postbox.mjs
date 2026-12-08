// 과정 영상 v13: 광장 '베리숲 우체통'으로 걸어가 편지 쓰기 (배포 사이트 실제 플레이, 쓰기 요청은 가짜 성공으로 막음)
import { launch, newPage, enterGame, near, hold, segment, OUT, humanClick } from './v8lib.mjs';
import { copyFileSync } from 'node:fs';
const b = await launch(); const { ctx, page: p } = await newPage(b, 1920, 1080, false);
let blocked = 0;
await ctx.route(/workers\.dev/, r => { const m = r.request().method(); if (m === 'GET' || m === 'HEAD') return r.continue(); blocked++; return r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: '{"ok":true}' }); });
await enterGame(p);
const info = {};
const tmp = await segment(ctx, p, 'postbox', async (p) => {
  await p.mouse.move(1500, 700); await p.waitForTimeout(900);
  let hit = false;
  for (let i = 0; i < 40 && !hit; i++) { await hold(p, ['KeyW', 'KeyA'], 120); hit = (await near(p)).some(t => /우체통/.test(t)); if ((await near(p)).some(t => /명예의 전당/.test(t))) { info.pastHall = true; break; } }
  const M = [['KeyW'], ['KeyA'], ['KeyS'], ['KeyD'], ['KeyW', 'KeyD'], ['KeyS', 'KeyD'], ['KeyS', 'KeyA'], ['KeyW', 'KeyA']];
  for (let i = 0; i < 150 && !hit; i++) { await hold(p, M[Math.floor(Math.random() * 4)], 90); hit = (await near(p)).some(t => /우체통/.test(t)); }
  info.hit = hit; console.log('도착', hit, JSON.stringify(info));
  await p.waitForTimeout(900);
  await p.keyboard.press('KeyE'); await p.waitForTimeout(2200);
  info.opened = await p.evaluate(() => !!document.querySelector('.postbox-letter'));
  if (!info.opened) { await p.keyboard.press('KeyE'); await p.waitForTimeout(2000); info.opened = await p.evaluate(() => !!document.querySelector('.postbox-letter')); }
  await p.screenshot({ path: '/tmp/v13/pb_open.png' });
  await p.locator('[data-kind="idea"]').click(); await p.waitForTimeout(700);
  await p.locator('#postbox-message').click(); await p.keyboard.type('베리를 쓸 곳이 더 많았으면 좋겠어요.', { delay: 90 }); await p.waitForTimeout(700);
  await p.locator('#postbox-consent').check(); await p.waitForTimeout(800);
  await p.screenshot({ path: '/tmp/v13/pb_filled.png' });
  await p.locator('#postbox-send').click(); await p.waitForTimeout(3500);
  await p.screenshot({ path: '/tmp/v13/pb_sent.png' });
});
console.log('blocked writes', blocked, JSON.stringify(info));
await b.close(); copyFileSync(tmp, OUT + 'postbox-letter.mp4');
