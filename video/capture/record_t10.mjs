// 트레일러 v10(「풀면, 열린다」) 새 녹화. 사용: (math-제출에서) node --import tsx video/capture/record_t10.mjs <클립...>
// 전제: /tmp/berry_test_dist 를 127.0.0.1:4271 에 서빙(시험 빌드). 운영 서버·외부 요청은 모두 막는다. 결과: public/live2/t10_<이름>.mp4
import { open, run, place, segment, OUT } from './t10lib.mjs';
import { execFileSync } from 'node:child_process';
import { writeFileSync, existsSync, readFileSync, mkdirSync } from 'node:fs';
mkdirSync(OUT + '_tmp/', { recursive: true });
const LOG = OUT + '_tmp/t10_log.json';
const log = existsSync(LOG) ? JSON.parse(readFileSync(LOG, 'utf8')) : {};
const hide = (page) => page.addStyleTag({ content: '#toast{display:none!important}' });
const scale = (page, s) => page.evaluate(s => window.__berry.getWorld().setViewScale(s), s);
async function arena(page, zone = 0, job = 'knight', at) {
  await page.evaluate(({ zone, job }) => { const w = window.__berry.getWorld(), s = window.__berry.getState(); w.configureCombat({ job, learned: s.career.learned, loadout: s.career.learned }); w.enterHunting(s, zone); w.quality(false); w.setPaused(false); }, { zone, job });
  await page.waitForTimeout(500);
  if (at) await place(page, at[0], at[1], 0); else await page.evaluate(() => { const w = window.__berry.getWorld(); const e = w.huntingStatus.enemies[0]; w.player.position.set(e.x, 0, e.z + 2); w.player.rotation.y = Math.PI; w.follow.copy(w.player.position); });
  await page.waitForTimeout(400);
}
const lane = (x, z0, z1, n = 7) => Array.from({ length: n }, (_, i) => [x, z0 + (z1 - z0) * i / (n - 1)]);
const circle = (cx, cz, r, a0, a1, st = 20) => { const o = []; for (let a = a0; a <= a1; a += st) o.push([cx + r * Math.cos(a * Math.PI / 180), cz + r * Math.sin(a * Math.PI / 180)]); return o; };
const CLIPS = {
  RUNA: { dur: 6.4, view: 0.32, async setup(p) { await arena(p, 0, 'knight', [-3, 15]); }, async play(p) { return run(p, lane(-3, 15, -15, 9), { maxMs: 6400 }); } },
  RUNB: { dur: 6.4, view: 0.32, async setup(p) { const a = circle(-3, 0, 5.4, 200, 460)[0]; await place(p, a[0], a[1], 0); }, async play(p) { return run(p, circle(-3, 0, 5.4, 200, 480), { maxMs: 6400, jumpAt: [7] }); } },
  RUNC: { dur: 5.6, view: 0.32, async setup(p) { await p.evaluate(() => { const w = window.__berry.getWorld(), s = window.__berry.getState(); w.enterMarket(s); }); await p.waitForTimeout(600); await place(p, 6, 10, 0); }, async play(p) { return run(p, lane(6, 10, -16, 8), { maxMs: 5600 }); } },
  RUND: { dur: 9.4, view: 0.32, async setup(p) { await place(p, 8, 14, 0); }, async play(p) {
      const widen = (async () => { await p.waitForTimeout(6500); for (let i = 0; i <= 30; i++) { await scale(p, 0.32 + (1.15 - 0.32) * (1 - Math.pow(1 - i / 30, 3))); await p.waitForTimeout(40); } })();
      const r = await run(p, [[8, 14], [6, 8], [6, 3], [2, -1.5], [0, -7.2]], { maxMs: 9400, tol: 0.5 }); await widen; return r; } },
  HUNT: { dur: 4.2, view: 0.38, async setup(p) { await arena(p, 0, 'knight'); }, async play(p) { for (let i = 0; i < 4; i++) { await p.evaluate(() => window.__berry.getWorld().huntAttack()); await p.waitForTimeout(900); } return { blocked: 0 }; } },
  SKILL: { dur: 4.4, view: 0.38, async setup(p) { await arena(p, 0, 'knight'); }, async play(p) {
      await p.waitForTimeout(500); await p.evaluate(() => window.__berry.getWorld().useHuntSkill('solarOath')); await p.waitForTimeout(1600);
      await arena(p, 0, 'mage'); await p.waitForTimeout(300); await p.evaluate(() => window.__berry.getWorld().useHuntSkill('cosmicGenesis')); await p.waitForTimeout(1800); return { blocked: 0 }; } },
};
for (const z of [0, 1, 2]) CLIPS['ZONE' + z] = { dur: 3.0, view: 0.34, async setup(p) { await arena(p, z, 'knight', [-3, 1]); }, async play(p) { return run(p, lane(-3, 1, -14, 7), { maxMs: 4200 }); } };
const want = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(CLIPS);
for (const name of want) {
  const c = CLIPS[name]; let ok = false;
  for (let take = 1; take <= 5 && !ok; take++) {
    const { browser, ctx, page, errors } = await open('near');
    try {
      await hide(page); await scale(page, c.view); await c.setup(page); await page.waitForTimeout(300);
      let res;
      const tmp = await segment(ctx, page, 't10_' + name, async () => { res = await c.play(page); await page.waitForTimeout(200); });
      execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', '0.8', '-i', tmp, '-t', String(c.dur), '-c:v', 'libx264', '-crf', '17', '-pix_fmt', 'yuv420p', OUT + 't10_' + name + '.mp4']);
      log[name] = { take, blocked: res.blocked, reached: res.reached, total: res.total, errors };
      console.log(name, 'take', take, '막힘', res.blocked, '도달', res.reached + '/' + res.total);
      if (res.blocked === 0) ok = true;
    } finally { await browser.close(); }
  }
  if (!ok) console.log(name, '5번 모두 막힘 → 경로 수정 필요');
  writeFileSync(LOG, JSON.stringify(log, null, 1));
}
