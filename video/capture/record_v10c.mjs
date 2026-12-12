// 과정 영상 v10 전(前) 판 녹화: 예전 커밋 빌드에서 같은 동작. 사용: node capture/record_v10c.mjs <클립...>
import { launch, openDemo, btns, cont, walkGuide, walkPts, pos, record } from './v10_lib2.mjs';
import { moveTo } from './record_live2.mjs';
import { writeFileSync, readFileSync, existsSync } from 'node:fs';
const MEAS = '/tmp/v10shots/measured_c.json';
const meas = existsSync(MEAS) ? JSON.parse(readFileSync(MEAS, 'utf8')) : {};
const save = () => writeFileSync(MEAS, JSON.stringify(meas, null, 1));
const click = async (p, loc) => { await loc.scrollIntoViewIfNeeded(); await p.waitForTimeout(250); const bx = await loc.boundingBox(); const x = bx.x + bx.width / 2, y = bx.y + bx.height / 2; await moveTo(p, x, y, 18); await p.mouse.down(); await p.waitForTimeout(90); await p.mouse.up(); await p.waitForTimeout(500); };
const want = process.argv.slice(2);
const browser = await launch();
const CLIPS = {
  // R0' 이동 전: 지도 → 상점거리 누르면 바로 도착
  async R0(name = 'bc26f3b', out = 'v10-R0-bc26f3b') {
    const { ctx, page: p } = await openDemo(browser, name); await cont(p);
    await p.mouse.move(1500, 700); await p.waitForTimeout(500);
    const res = {};
    await record(ctx, p, out, 1920, 1080, async (p) => {
      await p.waitForTimeout(900); res.p0 = await pos(p);
      await click(p, p.locator('#stage-map')); await p.waitForTimeout(1400);
      res.btn = (await btns(p)).slice(0, 25);
      await p.screenshot({ path: '/tmp/v10shots/r0_map.png' });
      await click(p, p.getByRole('button', { name: /상점거리|상점/ }).first()); await p.waitForTimeout(1400);
      await p.waitForTimeout(1500);
      await click(p, p.getByRole('button', { name: /상점거리로 이동/ }).first()); await p.waitForTimeout(500);
      res.p1 = await pos(p); await p.screenshot({ path: '/tmp/v10shots/r0_tp.png' }); await p.waitForTimeout(3200);
      await p.screenshot({ path: '/tmp/v10shots/r0_end.png' });
    });
    meas[out] = res; save(); console.log(out, JSON.stringify(res)); await ctx.close();
  },

  // R1' 상점 전(11/19 아침 빌드): R1과 같은 길·같은 클릭
  async R1(name = 'f2bcb2e', out = 'v10-R1-f2bcb2e') {
    const { ctx, page: p } = await openDemo(browser, name); await cont(p);
    await p.mouse.move(1500, 700); await p.waitForTimeout(500);
    const res = {};
    await record(ctx, p, out, 1920, 1080, async (p) => {
      await p.waitForTimeout(900);
      await click(p, p.locator('#stage-map')); await p.waitForTimeout(1100);
      await click(p, p.getByRole('button', { name: /상점거리/ }).first()); await p.waitForTimeout(600);
      res.walk1 = await walkGuide(p); await p.waitForTimeout(500);
      await p.keyboard.press('KeyE'); await p.waitForTimeout(2600);
      res.walk2 = await walkPts(p, [[0, 4.2], [0, 3.0]]); await p.waitForTimeout(400);
      await p.keyboard.press('KeyE'); await p.waitForTimeout(1600); await p.keyboard.press('KeyE'); await p.waitForTimeout(2000);
      await p.screenshot({ path: '/tmp/v10shots/r1c_a.png' });
      res.btn = (await btns(p)).filter(x => !x.startsWith('#')).slice(0, 40);
    });
    meas[out] = res; save(); console.log(out, JSON.stringify(res)); await ctx.close();
  },
};
for (const arg of want) { const [n, bn, on] = arg.split(':'); for (let t = 1; t <= 3; t++) { try { await CLIPS[n](bn, on); break; } catch (e) { console.log(n, '시도', t, '실패:', String(e.message).split('\n')[0].slice(0, 160)); } } }
await browser.close();
