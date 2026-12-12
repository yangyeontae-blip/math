// 과정 영상 v10 녹화 공용: 시연 저장 주입 + 시드 난수 + 쓰기 요청 차단
import { readFileSync } from 'node:fs';
import { newPage as np, launch, record } from './live2b_lib.mjs';
export { launch, record };
export const PORT = { bc26f3b: 5301, '7ab0e51': 5302, f2bcb2e: 5303, '2aff548': 5304, ce00b21: 5305, now: 5306 };
const SEEDJS = (seed) => `(()=>{let a=${seed}>>>0;Math.random=function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}})()`;
export async function openDemo(browser, name, { seed = 1208, zoom = 1, vw = 1920, vh = 1080 } = {}) {
  const save = readFileSync(`/tmp/v10save/${name}.json`, 'utf8');
  const init = `(()=>{try{if(!sessionStorage.getItem('__v10')){localStorage.clear();localStorage.setItem('berry-forest-save-v1',${JSON.stringify(save)});localStorage.setItem('berry-forest-ambience-v1','off');sessionStorage.setItem('__v10','1')}}catch(e){}})();` + SEEDJS(seed);
  const { ctx, page } = await np(browser, `http://127.0.0.1:${PORT[name]}/`, vw, vh, { zoom, noWS: true, init });
  // 쓰기 요청 전부 가짜 성공 + 바깥 주소 차단
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{}' }));
  return { ctx, page };
}
export const btns = (p) => p.$$eval('button,[role=button],dialog[open]', bs => bs.filter(b => b.offsetParent || b.tagName==='DIALOG').map(b => (b.id ? '#' + b.id + ' ' : '') + b.innerText.trim().replace(/\s+/g, ' ').slice(0, 40)).filter(Boolean));
export async function cont(p) {
  const c = p.locator('#continue'); await c.waitFor({ timeout: 20000 }); await c.click(); await p.waitForTimeout(6000);
}
export const pos = (p) => p.evaluate(() => { const w = window.__berry.getWorld(); return { x: +w.player.position.x.toFixed(2), z: +w.player.position.z.toFixed(2) }; });
// 안내 화살표가 가리키는 곳으로 아날로그 입력으로 걸어간다. 막힘(0.25초 이상 위치 그대로)을 세어 돌려준다.
export async function walkGuide(p, { maxMs = 30000, shot } = {}) {
  let blocked = 0, last = await pos(p), still = null, t0 = Date.now(), steps = 0;
  while (Date.now() - t0 < maxMs) {
    const r = await p.evaluate(() => { const w = window.__berry.getWorld(), g = w.guideTarget; if (!g) return null; const v = g.object.getWorldPosition(w.tempWorld); const q = w.player.position; const vx = v.x - q.x, vz = v.z - q.z, d = Math.hypot(vx, vz); const nx = vx / d, nz = vz / d; w.stick = { x: nx * .8 - nz * .6, z: nx * .6 + nz * .8 }; return { x: q.x, z: q.z, d }; });
    if (!r) break;
    if (Math.hypot(r.x - last.x, r.z - last.z) < 0.03) { if (still === null) still = Date.now(); else if (Date.now() - still > 400) { blocked++; still = null; } } else still = null;
    last = { x: r.x, z: r.z }; steps++;
    if (shot && steps % 40 === 0) await p.screenshot({ path: `${shot}_${steps}.png` });
    await p.waitForTimeout(50);
  }
  await p.evaluate(() => { window.__berry.getWorld().stick = { x: 0, z: 0 }; });
  return { blocked, ms: Date.now() - t0 };
}
// 웨이포인트로 걷기(아날로그 입력). 막힘 수를 돌려준다.
export async function walkPts(p, pts, { tol = 0.6, maxMs = 20000 } = {}) {
  let blocked = 0, idx = 0, t0 = Date.now(), still = null, last = await pos(p);
  while (idx < pts.length && Date.now() - t0 < maxMs) {
    const [tx, tz] = pts[idx];
    const r = await p.evaluate(([tx, tz]) => { const w = window.__berry.getWorld(), q = w.player.position; const vx = tx - q.x, vz = tz - q.z, d = Math.hypot(vx, vz); if (d > 0.001) { const nx = vx / d, nz = vz / d; w.stick = { x: nx * .8 - nz * .6, z: nx * .6 + nz * .8 }; } return { x: q.x, z: q.z, d }; }, [tx, tz]);
    if (r.d < tol) { idx++; still = null; continue; }
    if (Math.hypot(r.x - last.x, r.z - last.z) < 0.03) { if (still === null) still = Date.now(); else if (Date.now() - still > 400) { blocked++; still = null; } } else still = null;
    last = { x: r.x, z: r.z };
    await p.waitForTimeout(50);
  }
  await p.evaluate(() => { window.__berry.getWorld().stick = { x: 0, z: 0 }; });
  return { blocked, reached: idx, total: pts.length };
}
