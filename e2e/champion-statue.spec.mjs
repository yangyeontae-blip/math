import { test, expect } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import { newSave } from '../src/rules.ts';

test('champion statue follows server ranking, caches failures, honours motion and quality, and opens ranking', async ({ page }, info) => {
  test.setTimeout(420000);
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.route('**/*', r => new URL(r.request().url()).hostname === '127.0.0.1' ? r.continue() : r.fulfill({ status: 503, body: 'isolated test' }));
  await page.routeWebSocket(/.*/, ws => ws.close());
  const appearance = { character: 2, outfit: 8, weapon: 1, hairstyle: 7, face: 5, outfitLevel: 1, weaponLevel: 1 };
  let fail = false, entries = [{ rank: 1, nickname: '융', level: 1200, berries: 900, updatedAt: 1, appearance }, { rank: 2, nickname: '꽃친구', level: 800, berries: 500, updatedAt: 1 }, { rank: 3, nickname: '별친구', level: 700, berries: 300, updatedAt: 1 }];
  let gets = 0;
  await page.route('**/hall*', r => {
    if (r.request().method() === 'POST') return r.fulfill({ json: { ok: true } });
    gets++; return fail ? r.fulfill({ status: 503, json: {} }) : r.fulfill({ json: { metric: 'level', entries, mine: null, updatedAt: Date.now() } });
  });
  const save = newSave('숲친구', 0, 3); save.settings.lowQuality = false; save.settings.music = save.settings.sound = false; save.tutorial = { collected: true, battle: true, shop: true };
  await page.goto('/');
  await page.evaluate(s => { localStorage.clear(); localStorage.setItem('berry-forest-save-v1', JSON.stringify(s)); localStorage.setItem('berry-forest-ambience-v1', 'off'); /* 12/18 그래픽 5단계: 화질은 저장의 옛 lowQuality가 아니라 기기 설정(berry-graphics-v1)이 정한다. 설정이 없으면 터치·4코어 기기(CI)는 '낮음'으로 추천돼 조명이 꺼지므로 '높음'을 직접 고른다 */ localStorage.setItem('berry-graphics-v1', '3'); localStorage.setItem('berry-display-v1', JSON.stringify({ clean: true, view: 'normal' })); }, save);
  await page.reload(); await page.locator('#continue').click(); await expect(page.locator('#hud')).toBeVisible({ timeout: 45000 });
  await expect.poll(() => page.evaluate(() => window.__berry.getWorld().championEntries[0]?.nickname), { timeout: 40000 }).toBe('융');
  await page.evaluate(() => { const w = window.__berry.getWorld(); w.placeAt(1, -3.9); });
  await expect(page.locator('.champion-board')).toBeVisible({ timeout: 30000 });
  await expect(page.locator('.champion-board')).toContainText('융'); await expect(page.locator('.champion-board li')).toHaveCount(3);
  expect(await page.locator('.champion-board li small').evaluateAll(nodes => nodes.every(node => { const r = node.getBoundingClientRect(); return !!document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)?.closest('.champion-board'); }))).toBe(true);
  const high = await page.evaluate(() => { const w = window.__berry.getWorld(), s = w.championStatue; return { triangles: s.avatar.geometry.attributes.position.count / 3, appearance: s.avatar.userData.appearance, light: s.light.visible, sparkles: s.sparkles.count }; });
  expect(high.appearance).toEqual(appearance); expect(high.light).toBe(true);
  await mkdir('동상_스샷', { recursive: true }); await page.screenshot({ path: `동상_스샷/${info.project.name}-융-동상.png` });
  await page.locator('.champion-board button').click(); await expect(page.locator('.hall-sheet')).toContainText('융');
  entries = [{ ...entries[1], nickname: '새빛친구', rank: 1, level: 1300, appearance: { ...appearance, character: 1, outfit: 4 } }, { ...entries[0], rank: 2 }, entries[2]];
  await page.locator('#hall-refresh').click(); await expect(page.locator('.hall-sheet')).toContainText('새빛친구');
  await expect.poll(() => page.evaluate(() => window.__berry.getWorld().championEntries[0]?.nickname)).toBe('새빛친구');
  await page.locator('#hall-close').click(); await expect(page.locator('.champion-board')).toContainText('새빛친구');
  // Actual mesh click, independently of the nearby HTML ranking button.
  const point = await page.evaluate(() => { const w = window.__berry.getWorld(), v = w.championStatue.avatar.position.clone(); w.championStatue.root.localToWorld(v); v.y += 1.3; v.project(w.camera); const rect = w.renderer.domElement.getBoundingClientRect(); return { x: rect.left + (v.x * .5 + .5) * rect.width, y: rect.top + (-v.y * .5 + .5) * rect.height }; });
  await page.mouse.click(point.x, point.y); await expect(page.locator('.hall-sheet')).toBeVisible(); await page.locator('#hall-close').click();
  const currentHighTriangles = await page.evaluate(() => window.__berry.getWorld().championStatue.avatar.geometry.attributes.position.count / 3);
  await page.emulateMedia({ reducedMotion: 'reduce' }); await page.evaluate(() => window.__berry.getWorld().quality(true));
  await expect.poll(() => page.evaluate(() => window.__berry.getWorld().championStatue.sparkles.visible)).toBe(false);
  const low = await page.evaluate(() => { const s = window.__berry.getWorld().championStatue; return { triangles: s.avatar.geometry.attributes.position.count / 3, light: s.light.visible, confetti: s.confetti.visible }; });
  expect(low.triangles).toBeLessThan(currentHighTriangles); expect(low.light).toBe(false); expect(low.confetti).toBe(false);
  await info.attach('statue-quality', { body: JSON.stringify({ highTriangles: currentHighTriangles, lowTriangles: low.triangles, lowLight: low.light, reducedMotionConfetti: low.confetti }), contentType: 'application/json' });
  await page.screenshot({ path: `동상_스샷/${info.project.name}-저사양-동작줄이기.png` });
  // Poll automatically with no ranking modal open.
  entries = [{ ...entries[0], nickname: '다음친구', appearance }];
  await page.clock.install(); await page.clock.fastForward(155000);
  await expect.poll(() => page.evaluate(() => window.__berry.getWorld().championEntries[0]?.nickname), { timeout: 30000 }).toBe('다음친구');
  fail = true; await page.reload(); await page.locator('#continue').click();
  await expect(page.locator('#hud')).toBeVisible({ timeout: 45000 });
  await page.evaluate(() => window.__berry.getWorld().placeAt(1, -3.9));
  await expect(page.locator('.champion-board')).toContainText('다음친구'); await expect(page.locator('.champion-board')).toContainText('마지막으로 받은 기록');
  expect(await page.evaluate(() => window.__berry.getState().version)).toBe(save.version);
  // Leaving and returning rebuilds the statue without losing the public cached champion.
  await page.evaluate(() => { const b = window.__berry; b.getWorld().enterMarket(b.getState()); });
  await expect(page.locator('.champion-board')).toHaveCount(0);
  await page.evaluate(() => { const b = window.__berry; b.getWorld().exitMarket(b.getState()); b.getWorld().placeAt(1, -3.9); });
  await expect(page.locator('.champion-board')).toContainText('다음친구');
  // Empty successful response clears the statue AND its cache, then failure keeps an empty pedestal.
  fail = false; entries = [];
  // 시장에서 돌아온 뒤 다음 그림 한 장이 그려져야 간판이 보여요. 느린 소프트웨어 그래픽에서는 몇 초 걸려 기다림을 늘려요(12/16 합치기).
  await page.locator('.champion-board button').click({ timeout: 45000 }); await expect(page.locator('.hall-empty')).toContainText('아직 모험 기록이 없어요'); await page.locator('#hall-close').click();
  await expect(page.locator('.champion-board')).toContainText('이번 주 주인공을 기다려요');
  expect(await page.evaluate(() => window.__berry.getWorld().championStatue.avatar)).toBe(null);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('berry-forest-champion-v1')).entries)).toEqual([]);
  await page.screenshot({ path: `동상_스샷/${info.project.name}-빈-받침대.png` });
  await page.evaluate(() => localStorage.removeItem('berry-forest-champion-v1')); fail = true;
  await page.reload(); await page.locator('#continue').click(); await expect(page.locator('#hud')).toBeVisible({ timeout: 45000 }); await page.evaluate(() => window.__berry.getWorld().placeAt(1, -3.9));
  await expect(page.locator('.champion-board')).toContainText('이번 주 주인공을 기다려요');
  expect(gets).toBeGreaterThan(3); expect(errors).toEqual([]);
});
