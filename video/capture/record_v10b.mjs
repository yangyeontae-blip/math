// 과정 영상 v10 새 녹화(시연용 가짜 저장 · 로컬 빌드 · 쓰기 요청 차단). 사용: node capture/record_v10b.mjs <클립...>
import { launch, openDemo, btns, cont, walkGuide, walkPts, pos, record } from './v10_lib2.mjs';
import { moveTo, openFight } from './record_live2.mjs';
import { writeFileSync, readFileSync, existsSync } from 'node:fs';
const MEAS = '/tmp/v10shots/measured.json';
const meas = existsSync(MEAS) ? JSON.parse(readFileSync(MEAS, 'utf8')) : {};
const save = () => writeFileSync(MEAS, JSON.stringify(meas, null, 1));
const click = async (p, loc) => { await loc.scrollIntoViewIfNeeded(); await p.waitForTimeout(250); const bx = await loc.boundingBox(); const x = bx.x + bx.width / 2, y = bx.y + bx.height / 2; await moveTo(p, x, y, 18); await p.mouse.down(); await p.waitForTimeout(90); await p.mouse.up(); await p.waitForTimeout(500); };
const openForest = async (p, gap = 1500) => { for (let i = 0; i < 5; i++) { if (await p.getByText('오늘은 어느 숲으로').count()) return true; await p.keyboard.press('KeyE'); await p.waitForTimeout(gap); } return false; };
const berries = (p) => p.evaluate(() => window.__berry.getState().berries);
const want = process.argv.slice(2);
const browser = await launch();
const CLIPS = {
  // R1 상점거리 걷기 → 옷가게 → 입혀 보기 → 구매 → 베리 감소 → 새 옷으로 나옴
  async R1(name = 'now', out = 'v10-R1-shop') {
    const { ctx, page: p } = await openDemo(browser, name); await cont(p);
    await p.mouse.move(1500, 700); await p.waitForTimeout(500);
    let res = {};
    await record(ctx, p, out, 1920, 1080, async (p) => {
      await p.waitForTimeout(900);
      await click(p, p.locator('#stage-map')); await p.waitForTimeout(1100);
      await click(p, p.getByRole('button', { name: /상점거리/ }).first()); await p.waitForTimeout(600);
      const a = await walkGuide(p); res.walk1 = a; await p.waitForTimeout(500);
      await p.keyboard.press('KeyE'); await p.waitForTimeout(2600);
      const b = await walkPts(p, [[0, 4.2], [0, 3.0]]); res.walk2 = b; await p.waitForTimeout(400);
      await p.keyboard.press('KeyE'); await p.waitForTimeout(1600); await p.keyboard.press('KeyE'); await p.waitForTimeout(2000);
      await p.screenshot({ path: '/tmp/v10shots/f0.png' }); console.log(res, await pos(p), (await btns(p)).filter(x => x.startsWith('#interact')));
      const card = p.locator('button', { hasText: '토끼 귀 소풍복' }).first();
      await card.waitFor({ timeout: 5000 });
      await card.scrollIntoViewIfNeeded(); await p.waitForTimeout(700);
      res.before = await berries(p);
      await click(p, card); await p.waitForTimeout(2200);
      await click(p, p.locator('#buy-item')); await p.waitForTimeout(500); await p.waitForTimeout(700); res.after = await berries(p); await p.waitForTimeout(2000);
      res.err = await p.evaluate(() => document.querySelector('#shop-error')?.innerText || '');
      await p.keyboard.press('Escape'); await p.waitForTimeout(900);
      res.walk3 = await walkPts(p, [[-2, 4.6], [-4.5, 5.6], [-7, 6.2]]); await p.waitForTimeout(500);
    });
    meas.R1 = res; save(); console.log('R1', JSON.stringify(res)); await ctx.close();
  },

  // R2 수학숲 입장: 광장 간판 → 화살표 걷기 → 입구 창(보상 리본) → 숲 고르기 → 단계 → 숲 안
  async R2(name = 'now', out = 'v10-R2-forest-enter') {
    const { ctx, page: p } = await openDemo(browser, name); await cont(p);
    await p.mouse.move(1500, 700); await p.waitForTimeout(400);
    const res = {};
    await record(ctx, p, out, 1920, 1080, async (p) => {
      await p.waitForTimeout(700);
      await click(p, p.locator('#stage-map')); await p.waitForTimeout(900);
      await click(p, p.getByRole('button', { name: /수학숲으로 모험하기/ }).first()); await p.waitForTimeout(500);
      res.walk = await walkGuide(p); await p.waitForTimeout(500);
      res.open = await openForest(p); await p.waitForTimeout(2400);
      res.ribbon = await p.evaluate(() => (document.body.innerText.match(/한 판 \+[\d,]+/) || [''])[0]);
      await click(p, p.getByRole('button', { name: /나눗셈의 숲/ }).first()); await p.waitForTimeout(1500);
      await click(p, p.getByRole('button', { name: /도토리 숲/ }).first()); await p.waitForTimeout(3600);
    });
    meas.R2 = res; save(); console.log('R2', JSON.stringify(res)); await ctx.close();
  },
  // R3 숲 안에서 몬스터에게 걸어가 문제 풀기 → 보상
  async R3(name = 'now', out = 'v10-R3-forest-battle') {
    const { ctx, page: p } = await openDemo(browser, name, { seed: 1208 }); await cont(p);
    await p.click('#stage-map'); await p.waitForTimeout(700);
    await p.getByRole('button', { name: /수학숲으로 모험하기/ }).first().click(); await p.waitForTimeout(700);
    await walkGuide(p); await openForest(p);
    await p.getByRole('button', { name: /나눗셈의 숲/ }).first().click(); await p.waitForTimeout(1200);
    await p.getByRole('button', { name: /도토리 숲/ }).first().click(); await p.waitForTimeout(4500);
    await p.waitForTimeout(1200);
    await p.mouse.move(1500, 800);
    const res = { rounds: [] };
    await record(ctx, p, out, 1920, 1080, async (p) => {
      await p.evaluate(() => window.__berry.getWorld().guideTo('monster'));
      await p.waitForTimeout(800);
      res.walk = await walkGuide(p, { maxMs: 12000 }); await p.waitForTimeout(500);
      res.fight = await openFight(p); await p.waitForTimeout(2200);
      for (let r = 0; r < 2; r++) {
        await p.waitForSelector('#answer', { timeout: 8000 }).catch(async () => { await p.screenshot({ path: '/tmp/v10shots/j_fail.png' }); console.log('창 없음', JSON.stringify(res)); throw new Error('no answer'); });
        const q = await p.evaluate(() => (document.body.innerText.match(/\d+\s*÷\s*\d+\s*=/) || [''])[0]);
        res.rounds.push(q);
        const m = q.match(/(\d+)\s*([÷×+\-])\s*(\d+)/); const a = +m[1], bb = +m[3];
        const ans = m[2] === '÷' ? Math.floor(a / bb) : m[2] === '×' ? a * bb : m[2] === '+' ? a + bb : a - bb;
        console.log('문제', q, '정답', ans, (await btns(p)).filter(x => x.length < 4).join('|'));
        for (const ch of String(ans)) await click(p, p.locator('button').filter({ hasText: new RegExp('^\\s*' + ch + '\\s*$') }).last());
        await p.waitForTimeout(400); await click(p, p.getByRole('button', { name: '확인' }).first());
        await p.waitForTimeout(1800); await p.screenshot({ path: `/tmp/v10shots/k${r}a.png` });
        const nx = p.getByRole('button', { name: /다음 문제 풀기/ }); if (await nx.count()) { await p.waitForTimeout(700); await click(p, nx.first()); await p.waitForTimeout(1500); } else { await p.waitForTimeout(2500); await p.screenshot({ path: `/tmp/v10shots/k${r}b.png` }); }
        res['after' + r] = (await btns(p)).filter(x => !x.startsWith('#')).slice(0, 8);
      }
      await p.waitForTimeout(2200); const bk = p.getByRole('button', { name: /숲으로 돌아가기/ }); if (await bk.count()) { await click(p, bk.first()); } await p.waitForTimeout(2600);
      res.hud = await berries(p);
    });
    meas.R3 = res; save(); console.log('R3', JSON.stringify(res)); await ctx.close();
  },

  // R4 사냥터 스킬(전/후 같은 입력): 같은 시드·같은 스킬 순서
  async R4(name = 'now', out = 'v10-R4-skill-now') {
    const { ctx, page: p } = await openDemo(browser, name); await cont(p);
    await p.addStyleTag({ content: '#toast{display:none!important}' });
    await p.evaluate(() => { const w = window.__berry.getWorld(), s = window.__berry.getState(); const L = ['crescent', 'dawnCrown', 'solarOath', 'roots']; w.configureCombat({ job: 'knight', learned: L, loadout: L }); w.enterHunting(s, 0); w.quality(false); w.setPaused(false); });
    await p.waitForTimeout(900);
    await p.evaluate(() => { const w = window.__berry.getWorld(); const e = w.huntingStatus.enemies[0]; w.player.position.set(e.x, 0, e.z + 2.2); w.player.rotation.y = Math.PI; w.follow.copy(w.player.position); w.setViewScale?.(0.5); });
    await p.waitForTimeout(700); await p.mouse.move(1700, 900);
    const res = {};
    await record(ctx, p, out, 1920, 1080, async (p) => {
      await p.waitForTimeout(700);
      for (const sk of ['solarOath', 'crescent', 'dawnCrown']) { res[sk] = await p.evaluate((sk) => window.__berry.getWorld().useHuntSkill(sk), sk); await p.waitForTimeout(1700); }
    });
    meas[out] = res; save(); console.log(out, JSON.stringify(res)); await ctx.close();
  },
};
for (const arg of want) { const [n, bn, on] = arg.split(':'); for (let t = 1; t <= 4; t++) { try { await CLIPS[n](bn, on); break; } catch (e) { console.log(n, '시도', t, '실패:', String(e.message).split('\n')[0].slice(0, 100)); } } }
await browser.close();
