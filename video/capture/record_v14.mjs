// 과정 영상 v14 다시 녹화: 수학 보상 전/후를 '같은 문제'로. 전투 창을 열기 직전에 두 빌드 모두 같은 씨앗으로 난수를 다시 맞춘다.
// 사용: node capture/record_v14.mjs MATH:2aff548:v14-math-2aff548 MATH:now:v14-math-now   (PROBE:<빌드> = 녹화 없이 문제만 확인)
import { launch, openDemo, btns, cont, walkGuide, record, SEEDJS } from './v14lib.mjs';
import { moveTo } from './record_live2.mjs';
import { writeFileSync, readFileSync, existsSync, mkdirSync } from 'node:fs';
mkdirSync('/tmp/v14shots', { recursive: true });
const MEAS = '/tmp/v14shots/measured.json';
const meas = existsSync(MEAS) ? JSON.parse(readFileSync(MEAS, 'utf8')) : {};
const save = () => writeFileSync(MEAS, JSON.stringify(meas, null, 1));
const click = async (p, loc) => { await loc.scrollIntoViewIfNeeded(); await p.waitForTimeout(250); const bx = await loc.boundingBox(); const x = bx.x + bx.width / 2, y = bx.y + bx.height / 2; await moveTo(p, x, y, 18); await p.mouse.down(); await p.waitForTimeout(90); await p.mouse.up(); await p.waitForTimeout(500); };
const openForest = async (p, gap = 1500) => { for (let i = 0; i < 5; i++) { if (await p.getByText('오늘은 어느 숲으로').count()) return true; await p.keyboard.press('KeyE'); await p.waitForTimeout(gap); } return false; };
const berries = (p) => p.evaluate(() => window.__berry.getState().berries);
const FSEED = +(process.env.FSEED || 777);
const want = process.argv.slice(2);
const browser = await launch();
async function prep(name) {
  const { ctx, page: p } = await openDemo(browser, name, { seed: 1208 }); await cont(p);
  await p.click('#stage-map'); await p.waitForTimeout(700);
  await p.getByRole('button', { name: /수학숲으로 모험하기/ }).first().click(); await p.waitForTimeout(700);
  await walkGuide(p); await openForest(p);
  await p.getByRole('button', { name: /나눗셈의 숲/ }).first().click(); await p.waitForTimeout(1200);
  await p.getByRole('button', { name: /도토리 숲/ }).first().click(); await p.waitForTimeout(5700);
  await p.mouse.move(1500, 800);
  return { ctx, p };
}
const readQ = (p) => p.evaluate(() => (document.body.innerText.match(/\d+\s*[÷×+\-]\s*\d+\s*=/) || [''])[0].replace(/\s+/g, ''));
async function fight(p, res) {
  await p.evaluate(() => window.__berry.getWorld().guideTo('monster')); await p.waitForTimeout(800);
  res.walk = await walkGuide(p, { maxMs: 12000 }); await p.waitForTimeout(500);
  await p.evaluate(SEEDJS(FSEED));
  for (let i = 0; i < 6 && !(await p.locator('#answer').count()); i++) { await p.keyboard.press('KeyE'); await p.waitForTimeout(1800); }
  await p.waitForTimeout(1500);
}
const CLIPS = {
  async PROBE(name) {
    const { ctx, p } = await prep(name); const res = {}; await fight(p, res);
    console.log(name, '씨앗', FSEED, '첫 문제', await readQ(p), JSON.stringify(res)); await p.screenshot({ path: `/tmp/v14shots/probe_${name}.png` }); await ctx.close();
  },
  async MATH(name, out) {
    const { ctx, p } = await prep(name); const res = { rounds: [], b0: await berries(p) };
    await record(ctx, p, out, 1920, 1080, async (p) => {
      await fight(p, res); res.tQ = Date.now();
      for (let r = 0; r < 2; r++) {
        await p.waitForSelector('#answer', { timeout: 8000 });
        const q = await readQ(p); res.rounds.push(q);
        const m = q.match(/(\d+)([÷×+\-])(\d+)/); const a = +m[1], bb = +m[3];
        const ans = m[2] === '÷' ? Math.floor(a / bb) : m[2] === '×' ? a * bb : m[2] === '+' ? a + bb : a - bb;
        for (const ch of String(ans)) await click(p, p.locator('button').filter({ hasText: new RegExp('^\\s*' + ch + '\\s*$') }).last());
        await p.waitForTimeout(400); await click(p, p.getByRole('button', { name: '확인' }).first());
        await p.waitForTimeout(1800);
        const nx = p.getByRole('button', { name: /다음 문제 풀기/ }); if (await nx.count()) { await p.waitForTimeout(700); await click(p, nx.first()); await p.waitForTimeout(1500); } else { await p.waitForTimeout(2500); }
      }
      await p.waitForTimeout(3500); await p.screenshot({ path: `/tmp/v14shots/${out}_end.png` });
      res.reward = await p.evaluate(() => (document.body.innerText.match(/\+[\d,]+\s*베리/g) || []).slice(0, 4));
      const bk = p.getByRole('button', { name: /숲으로 돌아가기/ }); if (await bk.count()) { await click(p, bk.first()); } await p.waitForTimeout(2200);
      res.b1 = await berries(p);
    });
    meas[out] = res; save(); console.log(out, JSON.stringify(res)); await ctx.close();
  },
};
for (const arg of want) { const [n, bn, on] = arg.split(':'); for (let t = 1; t <= 3; t++) { try { await CLIPS[n](bn, on); break; } catch (e) { console.log(n, bn, '시도', t, '실패:', String(e.message).split('\n')[0].slice(0, 160)); } } }
await browser.close();
