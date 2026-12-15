// 우체통 화면 스크린샷(가짜 서버). 실제 서버에는 아무것도 쓰지 않아요. 사용: node scripts/shot-postbox.mjs <포트>
import { chromium } from '@playwright/test';
import { newSave } from '../src/rules.ts';
const port = process.argv[2] ?? '5200', out = 'screenshots/1216/우체통/';
const NOW = Date.now(), DAY = 86400000;
const fake = { boxes: { me: [
  { id: 'g1', fromNick: '별빛토끼', phrase: 'thanks', payload: { berries: 200, item: null }, sentAt: NOW - 3600e3, state: 'new', returned: false },
  { id: 'g2', fromNick: '구름곰', phrase: 'birthday', payload: { berries: 0, item: { kind: 'pet', id: 3, level: 0 } }, sentAt: NOW - 5 * 3600e3, state: 'new', returned: false },
  { id: 'g3', fromNick: '달빛여우', phrase: 'together', payload: { berries: 100, item: null }, sentAt: NOW - 2 * DAY, state: 'opened', returned: false } ] } };
let opened = new Set();
async function mock(page) {
  await page.route('**/mail', async route => {
    const body = JSON.parse(route.request().postData() ?? '{}'), json = o => route.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(o) });
    if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' } });
    if (body.action === 'inbox' || body.action === 'register') return json({ ok: true, code: 'K7M2QX', nickname: body.nickname, gifts: fake.boxes.me.map(g => opened.has(g.id) ? { ...g, state: 'opened' } : g),
      sent: [{ id: 's1', toNick: '별빛토끼', phrase: 'thanks', payload: { berries: 100, item: null }, sentAt: NOW - DAY, state: 'opened' }, { id: 's2', toNick: '구름곰', phrase: 'cheer', payload: { berries: 0, item: { kind: 'weapon', id: 2, level: 1 } }, sentAt: NOW - 2 * DAY, state: 'sent' }],
      limits: { sendsLeft: 4, valueLeft: 900, minLevel: 5, readyAt: NOW - DAY }, blocked: [] });
    if (body.action === 'lookup') return json({ ok: true, matches: [{ code: 'P4R8TW', nickname: '별빛토끼', level: 21 }, { code: 'H9D3NB', nickname: '별빛토끼', level: 7 }] });
    if (body.action === 'open') { opened.add(body.giftId); return json({ ok: true, payload: fake.boxes.me.find(g => g.id === body.giftId).payload, fromNick: 'x', phrase: null, returned: false }); }
    if (body.action === 'send') return json({ ok: true, giftId: 'new1', toNick: '별빛토끼' });
    return json({ ok: false, error: 'input' });
  });
}
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
for (const [name, viewport, mobile] of [['폰', { width: 390, height: 844 }, true], ['데스크톱', { width: 1280, height: 800 }, false]]) {
  const ctx = await browser.newContext({ viewport, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: 2 }), page = await ctx.newPage();
  await mock(page); opened = new Set();
  const s = newSave('우체통친구', 0, 3); s.level = 25; s.berries = 12345; s.weapons[2] = 3; s.weapons[4] = 0; s.outfits[1] = 1; s.outfits[2] = 0; s.pets[3] = true; s.pets[5] = true; s.rides[0] = true; s.potions.stock[0] = 4; s.potions.stock[2] = 1; s.weapon = 4; s.pet = 5;
  s.settings.lowQuality = true; s.settings.music = s.settings.sound = false; s.tutorial = { collected: true, battle: true, shop: true };
  await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: 'domcontentloaded' });
  await page.evaluate(s => { localStorage.clear(); localStorage.setItem('berry-forest-save-v1', JSON.stringify(s)); localStorage.setItem('berry-forest-ambience-v1', 'off'); }, s);
  await page.reload({ waitUntil: 'domcontentloaded' }); await page.locator('#continue').click(); await page.locator('#hud').waitFor({ timeout: 60000 });
  const shot = async f => { await page.waitForTimeout(500); await page.screenshot({ path: `${out}${name}_${f}.png` }); };
  await page.evaluate(() => window.__berry.openPostbox()); await page.waitForSelector('.hub-tiles'); await page.waitForTimeout(600); await shot('1_메인');
  await page.click('[data-hub=send]'); await page.fill('#hub-q', '별빛토끼'); await page.click('.hub-search button'); await page.waitForSelector('.hub-match'); await shot('2_보내기_친구찾기');
  await page.click('.hub-match >> nth=0'); await page.click('[data-berries="100"]'); await page.click('[data-phrase=thanks]'); await shot('3_보내기_선택');
  await page.click('[data-tab=item]'); await page.click('.hub-item >> nth=0'); await shot('3b_보내기_물건');
  await page.click('[data-hub=review]'); await shot('4_보내기_확인');
  await page.click('[data-hub=sendgo]'); await page.waitForSelector('.hub-history'); await shot('5_보낸기록');
  await page.click('[data-hub=home]'); await page.click('[data-hub=inbox]'); await page.waitForSelector('.hub-gift'); await shot('6_받은선물');
  await page.click('[data-open=g1]'); await page.waitForTimeout(700); await shot('7_받은선물_연뒤');
  await page.click('[data-report=g2]'); await shot('7b_신고확인'); await page.click('[data-hub=unreport]');
  await page.click('[data-hub=home]'); await page.click('[data-hub=resale]'); await page.waitForSelector('.hub-rows'); await shot('8_되팔기');
  await page.click('[data-sell="potion:0"]'); await page.click('[data-qty="1"]'); await shot('9_되팔기_확인'); await page.click('[data-hub=sellgo]'); await page.waitForTimeout(400); await shot('10_되팔기_뒤');
  await page.click('[data-hub=home]'); await page.click('[data-hub=safety]'); await shot('11_안전안내');
  console.log(name, '베리', await page.evaluate(() => window.__berry.getState().berries));
  await ctx.close();
}
await browser.close();
