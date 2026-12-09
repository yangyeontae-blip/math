// 트레일러 v11 녹화 공용: 로컬 시험 빌드(127.0.0.1:5181, VITE_BROWSER_TEST=1)에서 레벨 오른 시험용 캐릭터 '베리'로 연다.
// 실제 아이 데이터·선생님 계정은 쓰지 않는다. 외부 요청·웹소켓은 모두 막는다.
import { chromium } from 'playwright-core';
import { newSave, OUTFITS, WEAPONS } from '../../src/rules.ts';
import { stageMonsters } from '../../src/stages.ts';
import { ACADEMY_SKILLS } from '../../src/academy.ts';
export const BASE = 'http://127.0.0.1:5181/';
export async function open({ view = "near", mutate, vw = 1920, vh = 1080, clearTo = 3 } = {}) {
  const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
  const ctx = await browser.newContext({ viewport: { width: vw, height: vh }, deviceScaleFactor: 1 });
  await ctx.route(/https?:\/\/(?!127\.0\.0\.1|localhost)/, r => r.abort());
  await ctx.routeWebSocket(/.*/, () => {});
  const page = await ctx.newPage();
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  const save = newSave('베리', 0, 3);
  save.level = 42; save.tutorial = { collected: true, battle: true, shop: true };
  save.settings.music = save.settings.sound = false; save.settings.lowQuality = false;
  save.forest = 'addition';
  const oi = Math.min(OUTFITS.length - 1, 6), wi = Math.min(WEAPONS.length - 1, 5);
  save.outfit = oi; save.outfits[oi] = 1; save.weapon = wi; save.weapons[wi] = 1;
  save.career.job = 'knight';
  for (const job of ['knight', 'mage', 'ranger', 'druid', 'alchemist', 'bard']) save.career.ranks[job] = save.career.trials[job] = 5;
  save.career.learned = ACADEMY_SKILLS.map(s => s.id);
  save.career.loadouts.knight = ['crescent', 'dawnCrown', 'solarOath', 'roots'];
  // 덧셈숲 1~(clearTo)단계는 이미 지나온 길로(몬스터를 모두 만남), 그 다음 단계는 새 몬스터가 그대로 있다.
  for (let i = 1; i <= clearTo; i++) { const m = save.additionJourney.maps[i]; m.monsters = stageMonsters(i).map((_, k) => k); m.cleared = true; }
  if (mutate) mutate(save);
  await page.goto(BASE);
  await page.evaluate(({ s, view }) => { localStorage.clear(); localStorage.setItem('berry-forest-save-v1', JSON.stringify(s)); localStorage.setItem('berry-forest-ambience-v1', 'off'); localStorage.setItem('berry-display-v1', JSON.stringify({ clean: true, view })); }, { s: save, view });
  await page.reload(); await page.locator('#continue').click();
  await page.waitForFunction(() => window.__berry?.getWorld()?.active, null, { timeout: 60000 });
  await page.waitForTimeout(1500);
  return { browser, ctx, page, errors, save };
}
export const pos = (p) => p.evaluate(() => { const w = window.__berry.getWorld(); return { x: w.player.position.x, z: w.player.position.z, ry: w.player.rotation.y }; });
export const place = (page, x, z, ry) => page.evaluate(([x, z, ry]) => { const w = window.__berry.getWorld(); w.player.position.set(x, 0, z); if (ry !== undefined) w.player.rotation.y = ry; w.follow.copy(w.player.position); }, [x, z, ry]);
export const monsters = (page) => page.evaluate(() => window.__berry.getWorld().entities.filter(e => e.id.startsWith('monster')).map(e => ({ id: e.id, name: e.name, x: +e.mesh.position.x.toFixed(2), z: +e.mesh.position.z.toFixed(2), vis: e.mesh.visible })));
