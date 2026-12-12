// 트레일러 v12 추가 녹화(record_t11 복사본 + KILL). 트레일러 v11 새 녹화 방식 그대로. 사용: (math-제출에서) node --import tsx video/capture/record_t11.mjs <클립...>
// 전제: VITE_BROWSER_TEST=1 로 만든 시험 빌드를 127.0.0.1:5181 에 서빙. 시험용 캐릭터 '베리'(Lv.42)만 쓰고 외부 요청은 모두 막는다.
// 결과: public/live3/t11_<이름>.mp4 와 사건 시각 기록 public/live3/t11_events.json (녹화 시작부터 ms)
import { open, place, monsters, pos } from './t11lib.mjs';
import { segment } from './t10lib.mjs';
import { CUR } from './record_live2.mjs';
import { run } from './t10lib.mjs';
import { copyFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const OUT = fileURLToPath(new URL('../public/live3/', import.meta.url));
const EV = OUT + 't12_events.json';
const events = existsSync(EV) ? JSON.parse(readFileSync(EV, 'utf8')) : {};
const tidy = (page) => page.evaluate(() => {
  const st = document.createElement('style'); st.textContent = '#toast{display:none!important}'; document.head.append(st);
  const hideTip = () => document.querySelectorAll('body *').forEach(e => { if (e.children.length < 4 && /저장 파일을 내려받아|기기를 바꿔도/.test(e.textContent || '') && !e.closest('dialog')) e.style.visibility = 'hidden'; });
  hideTip(); setInterval(hideTip, 200);
});
let mx = 960, my = 540;
async function click(page, loc, steps = 6) {
  const b = await loc.boundingBox(); if (!b) throw new Error('버튼 없음');
  const x = b.x + b.width / 2, y = b.y + b.height / 2;
  await page.mouse.move(x, y, { steps }); mx = x; my = y; await page.waitForTimeout(60);
  await page.mouse.down(); await page.waitForTimeout(70); await page.mouse.up(); await page.waitForTimeout(110);
}
async function answer(page, mark, key) {
  const q = await page.evaluate(() => window.__berry.testBattleQuestion());
  for (const ch of String(q.answer)) await click(page, page.locator('[data-number="' + ch + '"]').first());
  mark(key + '_confirm_down');
  await click(page, page.locator('[data-number="확인"]').first());
  mark(key);
  return q.answer;
}
async function fight(page, mark, rounds, { pauseNext = 650, showLast = 1800 } = {}) {
  await page.keyboard.press('KeyE'); mark('e');
  await page.waitForSelector('#answer'); await page.waitForTimeout(700); mark('modal');
  for (let r = 1; r <= rounds; r++) {
    await answer(page, mark, 'hit' + r);
    if (r < rounds) { await page.waitForTimeout(pauseNext); await click(page, page.locator('#next-battle')); mark('next' + r); await page.waitForTimeout(350); }
  }
  await page.waitForTimeout(showLast);
}
const near = (m, d = 2.6) => [m.x, m.z + d];
// 가게 주인 이름(실제 아이 이름일 수 있음)은 녹화 브라우저 안에서만 지운다. 사이트 코드는 건드리지 않는다.
const maskNames = (page) => page.evaluate(() => {
  const w = window.__berry.getWorld();
  for (const e of w.entities) if (/가게|상인|공방/.test(e.name)) { const parts = e.name.split(' · '); if (parts.length >= 3) { e.name = parts.slice(0, 2).join(' · '); e.label.textContent = e.name; } }
  const fix = () => document.querySelectorAll('dialog *').forEach(el => { if (el.children.length === 0 && /^\S+의 (의상|무기|탈것|펫|물약|살롱)/.test(el.textContent || '')) el.textContent = el.textContent.replace(/^\S+의 /, ''); });
  fix(); new MutationObserver(fix).observe(document.body, { childList: true, subtree: true, characterData: true });
});
const CLIPS = {
  // 수학숲 들어가기: 광장 남쪽 입구까지 걸어가 → 덧셈의 숲 → 첫 길 → 숲 도착, 몇 걸음
  ENTER: { stage: 0, async go(page, mark) {
      await place(page, 0, 10.2, 0); await page.waitForTimeout(600);
      return async () => {
        mark('start'); await run(page, [[0, 14.3]], { maxMs: 3000, tol: 0.45 }); mark('arrive'); await page.waitForTimeout(200);
        for (let k = 0; k < 4 && !(await page.locator('button:has-text("덧셈의 숲")').count()); k++) { await page.keyboard.press('KeyE'); mark('e' + k); await page.waitForTimeout(900); }
        await click(page, page.locator('button:has-text("덧셈의 숲")').first(), 10); mark('forest'); await page.waitForTimeout(1300);
        await click(page, page.locator('button:has-text("새싹 들판")').first(), 10); mark('stage'); await page.waitForTimeout(2600);
        const p0 = await pos(page); mark('inside');
        await run(page, [[p0.x, p0.z - 3.5], [p0.x + 1.5, p0.z - 6]], { maxMs: 2600, tol: 0.5 }); mark('walk'); await page.waitForTimeout(300);
      };
    } },
  // 상점거리: 옷 가게까지 걸어가 → 들어가 → 두 벌 입혀 보고 → 베리로 사서 입기 → 거리로 나와 새 옷
  SHOP: { stage: 0, mutate: s => { s.berries = 6400; }, async go(page, mark) {
      await page.evaluate(() => { const w = window.__berry.getWorld(), s = window.__berry.getState(); w.enterMarket(s); }); await page.waitForTimeout(1500);
      await maskNames(page);
      await place(page, -3.2, 8.5, Math.PI); await page.waitForTimeout(600);
      return async () => {
        mark('start'); await run(page, [[-1.2, 5.6], [0, 3.4]], { maxMs: 4000, tol: 0.45 }); mark('arrive'); await page.waitForTimeout(200);
        await page.keyboard.press('KeyE'); mark('e'); await page.waitForTimeout(900);
        for (let k = 0; k < 4 && !(await page.locator('[data-item="3"]').count()); k++) { await page.keyboard.press('KeyE'); mark('e' + (k + 2)); await page.waitForTimeout(900); }
        await page.evaluate(() => { const d = document.querySelector('#modal'); d.scrollTo({ top: 560, behavior: 'smooth' }); }); await page.waitForTimeout(800); mark('scrolled');
        for (const i of [3, 10]) { const it = page.locator(`[data-item="${i}"]`); await it.scrollIntoViewIfNeeded(); await page.waitForTimeout(200); await click(page, it, 8); mark('try' + i); await page.waitForTimeout(1000); }
        const buy = page.locator('#buy-item'); await buy.scrollIntoViewIfNeeded(); await page.waitForTimeout(250); await click(page, buy, 8); mark('buy'); await page.waitForTimeout(1300);
        await click(page, page.locator('#modal [data-close]').first(), 8); mark('close'); await page.waitForTimeout(300);
        await run(page, [[0, 6.5], [-2, 8.5]], { maxMs: 2500, tol: 0.5 }); mark('walkout'); await page.waitForTimeout(400);
      };
    } },
  // 한 판: 고양이(2문제)에게 걸어가 → 싸우기 → 두 번 정답 → 쓰러짐·보상
  HUNT1: { async go(page, mark) {
      const cat = (await monsters(page)).find(m => m.id === 'monster2');
      await place(page, cat.x + 0.2, cat.z + 7.5, Math.PI);
      await page.waitForTimeout(500);
      return async () => { mark('start'); await run(page, [[cat.x + 0.1, cat.z + 4.5], near(cat)], { maxMs: 4000, tol: 0.4 }); mark('arrive'); await page.waitForTimeout(250); await fight(page, mark, 2); };
    } },
  // v12: 고양이 한 판 → 마지막 정답 → 바로 '숲으로 돌아가기' → 고양이가 사라진 들판(게임의 world.defeat 효과 그대로)
  KILL: { async go(page, mark) {
      const cat = (await monsters(page)).find(m => m.id === 'monster2');
      await place(page, cat.x + 0.2, cat.z + 4.0, Math.PI);
      await page.waitForTimeout(500);
      return async () => { mark('start'); await run(page, [near(cat)], { maxMs: 3000, tol: 0.4 }); mark('arrive'); await page.waitForTimeout(250); await fight(page, mark, 2, { showLast: 900 });
        await click(page, page.locator('#modal button:has-text("숲으로 돌아가기")').first(), 8); mark('back');
        const vis = await monsters(page); mark('cat_visible_' + vis.find(m => m.id === 'monster2').vis);
        await page.waitForTimeout(2600); mark('end'); };
    } },
  // v12 첫 장면: 덧셈의 숲에서 고양이 옆을 지나 도토리 정령 쪽으로 천천히 걸어감(몬스터 두 마리가 화면에 보임)
  HOOK: { async go(page, mark) {
      await place(page, -6.5, 29.0, Math.PI * 0.85);
      await page.waitForTimeout(600);
      return async () => { mark('start'); await run(page, [[-4.5, 26.5], [-1.5, 23.0], [2.8, 19.4], [6.4, 16.8]], { maxMs: 6000, tol: 0.5 }); mark("arrive"); await page.waitForTimeout(700); mark("end"); };
    } },
  // 두 번째 판: 더 센 양(3문제), 마지막 정답에 레벨 업
  HUNT2: { mutate: s => { s.xp = s.level * 40 - 60; }, async go(page, mark) {
      const sheep = (await monsters(page)).find(m => m.id === 'monster4');
      await place(page, sheep.x + 0.1, sheep.z + 6.5, Math.PI);
      await page.waitForTimeout(500);
      return async () => { mark('start'); await run(page, [near(sheep)], { maxMs: 4000, tol: 0.4 }); mark('arrive'); await page.waitForTimeout(250); await fight(page, mark, 3, { pauseNext: 450, showLast: 2200 }); };
    } },
  // 꾸미기: 가방 → 옷 → 세 벌 미리 입어 보기 → 이 옷 입기 → 광장에 새 옷
  DRESS: { stage: 0, mutate: s => { for (let i = 0; i < 12; i++) s.outfits[i] = 1; s.outfit = 2; }, async go(page, mark) {
      return async () => {
        mark('start'); await page.waitForTimeout(300);
        await click(page, page.locator('#inventory-open, [aria-label*="가방"], button:has-text("가방")').first(), 10); mark('bag');
        await page.waitForTimeout(700);
        await click(page, page.locator('[data-inventory-tab="outfit"]'), 8); mark('tab'); await page.waitForTimeout(700);
        for (const i of [1, 3, 10]) { const it = page.locator(`[data-collection-item="${i}"]`); await it.scrollIntoViewIfNeeded(); await page.waitForTimeout(150); await click(page, it, 8); mark('try' + i); await page.waitForTimeout(900); }
        await click(page, page.locator('#modal button:has-text("이 옷 입기")'), 8); mark('wear'); await page.waitForTimeout(900);
        await click(page, page.locator('#modal [data-close]').first(), 8); mark('close'); await page.waitForTimeout(1600);
      };
    } },
};
const want = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(CLIPS);
for (const name of want) {
  const c = CLIPS[name];
  const { browser, ctx, page, errors } = await open({ view: 'near', mutate: c.mutate });
  try {
    await page.addInitScript(CUR); await page.evaluate(CUR); await tidy(page);
    if (c.stage !== 0) { await page.evaluate(() => window.__berry.switchStage(4, 'addition')); await page.waitForTimeout(2500); }
    const ev = {}; let t0 = 0; const mark = (k) => { ev[k] = Date.now() - t0; };
    const play = await c.go(page, mark);
    const tmp = await segment(ctx, page, 't12_' + name, async () => { t0 = Date.now(); await play(); });
    copyFileSync(tmp, OUT + 't12_' + name + '.mp4');
    events[name] = { ...ev, errors };
    console.log(name, JSON.stringify(ev), '오류', errors.length);
  } catch (e) { console.log(name, '실패', e.message); await page.screenshot({ path: '/tmp/t11chk/fail_' + name + '.jpg', type: 'jpeg', quality: 60 }); }
  finally { await browser.close(); }
  writeFileSync(EV, JSON.stringify(events, null, 1));
}
