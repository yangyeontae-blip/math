// 전투 타격·치명타·처치 순간, 스킬 버튼 줄, 몬스터 9종 모아 보기를 찍어요(개선 전후 비교용).
//   COMBAT_URL=http://127.0.0.1:4192 node scripts/capture-berry-improve.mjs 후 <저장 폴더> [--video]
// 바깥 서버 연결은 막고, 저장은 이 브라우저 안 localStorage만 써요.
import { chromium } from '@playwright/test';
import { mkdirSync, writeFileSync, readdirSync, renameSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { newSave } from '../src/rules.ts';
import { ACADEMY_SKILLS } from '../src/academy.ts';

const phase = process.argv[2] || '후', out = process.argv[3] || `screenshots/berry-improve`, video = process.argv.includes('--video');
const base = process.env.COMBAT_URL || 'http://127.0.0.1:4192';
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const videoDir = join(out, '_video_tmp');
const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: video ? 1 : 2, ...(video ? { recordVideo: { dir: videoDir, size: { width: 1280, height: 800 } } } : {}) });
const page = await context.newPage();
const errors = [];
page.on('pageerror', e => errors.push(e.message));
await page.route(/https?:\/\/(?!127\.0\.0\.1|localhost)/, route => route.abort());
const save = newSave('숲모험가', 0, 3);
save.level = 200; save.tutorial = { collected: true, battle: true, shop: true };
save.settings.music = save.settings.sound = false; save.settings.lowQuality = false;
save.career.job = 'knight';
for (const job of ['knight', 'mage', 'ranger', 'druid', 'alchemist', 'bard']) save.career.ranks[job] = save.career.trials[job] = 5;
save.career.learned = ACADEMY_SKILLS.map(s => s.id);
save.career.loadouts.knight = ['crescent', 'dawnCrown', 'solarOath', 'roots'];
await page.goto(base);
await page.evaluate(s => { localStorage.clear(); localStorage.setItem('berry-forest-save-v1', JSON.stringify(s)); localStorage.setItem('berry-forest-ambience-v1', 'off'); localStorage.setItem('berry-display-v1', JSON.stringify({ clean: false, view: 'near' })); }, save);
await page.reload(); await page.locator('#continue').click();
await page.waitForFunction(() => window.__berry?.getWorld()?.active);
// 그림(PNG 효과)이 먼저 올라오게 한 번 데워 둬요.
async function arena(zone = 0) {
  await page.evaluate(({ zone }) => {
    const w = window.__berry.getWorld(), s = window.__berry.getState();
    w.configureCombat({ job: 'knight', learned: s.career.learned, loadout: s.career.loadouts.knight });
    w.enterHunting(s, zone); w.quality(false); w.setPaused(false);
    const e = w.huntingStatus.enemies[0]; w.player.position.set(e.x, 0, e.z + 2.4); w.player.rotation.y = Math.PI; w.follow.copy(w.player.position);
  }, { zone });
  await page.waitForTimeout(400);
}
// 화면에 몬스터 하나를 두고 이벤트를 직접 보내요(게임 규칙·저장은 건드리지 않고 그림만).
const TARGET = 1; // 오른쪽 몬스터(안내 창에 가리지 않는 쪽)
const fire = (type, critical = false) => page.evaluate(({ type, critical, TARGET }) => {
  const w = window.__berry.getWorld(), snap = w.huntingStatus, e = snap.enemies[TARGET], origin = { x: w.player.position.x, z: w.player.position.z };
  if (type === 'defeat') w.combatWorld.onEvent({ type: 'defeat', enemyId: e.id }, snap, origin);
  else w.combatWorld.onEvent({ type: 'hit', enemyId: e.id, skill: 'basic', damage: critical ? 321 : 87, critical }, snap, origin);
}, { type, critical, TARGET });
// 몬스터 둘레를 크게 잘라 한 장 더(효과가 잘 보이게).
async function shot(name, ms = 0) {
  // 캡처가 느려 효과가 지나가지 않게, 그 순간에 게임을 멈추고 찍은 뒤 다시 풀어요.
  if (ms) { await page.waitForTimeout(ms); await page.evaluate(() => window.__berry.getWorld().setPaused(true)); await page.waitForTimeout(120); }
  await page.screenshot({ path: join(out, `${phase}_${name}.png`) });
  const at = await page.evaluate(() => {
    const w = window.__berry.getWorld(), e = w.huntingStatus.enemies[1], c = w.camera; c.updateMatrixWorld();
    const mul = (m, v) => [0, 1, 2, 3].map(r => m[r] * v[0] + m[4 + r] * v[1] + m[8 + r] * v[2] + m[12 + r] * v[3]);
    const p = mul(c.projectionMatrix.elements, mul(c.matrixWorldInverse.elements, [e.x, 1, e.z, 1])), rect = w.renderer.domElement.getBoundingClientRect();
    return { x: rect.left + (p[0] / p[3] + 1) / 2 * rect.width, y: rect.top + (1 - p[1] / p[3]) / 2 * rect.height };
  });
  const W = 460, H = 360, x = Math.max(0, Math.min(1280 - W, at.x - W / 2)), y = Math.max(0, Math.min(800 - H, at.y - H / 2 - 30));
  await page.screenshot({ path: join(out, `${phase}_${name}_확대.png`), clip: { x, y, width: W, height: H } });
  if (ms) await page.evaluate(() => window.__berry.getWorld().setPaused(false));
}

await arena(0); await fire('hit'); await page.waitForTimeout(400);
await arena(0); await fire('hit'); await shot('1_타격', 70);
await arena(1); await fire('hit', true); await shot('2_치명타', 110);
await arena(2); await fire('defeat'); await shot('3_처치', 230);
// 스킬 버튼 줄: 전투 화면 아래 버튼만 크게.
await arena(0);
const bar = page.locator('.career-combat-skill').first().locator('xpath=..');
if (await bar.count()) await bar.screenshot({ path: join(out, `${phase}_4_스킬아이콘줄.png`), scale: 'device' });
else errors.push('스킬 버튼 줄을 못 찾음');
if (video) {
  // 처치 효과 영상: 5초 동안 몬스터 셋을 번갈아 처치·타격.
  const start = Date.now();
  for (let i = 0; Date.now() - start < 5200; i++) { await fire(i % 3 === 2 ? 'defeat' : 'hit', i % 3 === 1); await page.waitForTimeout(i % 3 === 2 ? 900 : 380); }
}
// 몬스터 9종 모아 보기.
const lineup = await context.newPage();
await lineup.setViewportSize({ width: 1600, height: 520 });
await lineup.goto(`${base}/scripts/preview/monster-lineup.html?t=0.6`); await lineup.waitForFunction(() => window.__lineupReady); await lineup.waitForTimeout(600);
await lineup.screenshot({ path: join(out, `${phase}_5_몬스터9종.png`) });
await lineup.close();
await context.close(); await browser.close();
if (video) {
  const webm = readdirSync(videoDir).find(f => f.endsWith('.webm'));
  // 앞쪽 준비 장면은 빼고 마지막 5초만 mp4로.
  const dur = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', join(videoDir, webm)]).toString());
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-ss', String(Math.max(0, dur - 6.2)), '-i', join(videoDir, webm), '-t', '5', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', join(out, `${phase}_처치효과_5초.mp4`)]);
  rmSync(videoDir, { recursive: true, force: true });
}
writeFileSync(join(out, `${phase}_capture.json`), JSON.stringify({ base, errors }, null, 2));
if (errors.length) { console.error(errors.join('\n')); process.exitCode = 1; }
