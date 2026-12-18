import {test, expect} from '@playwright/test';
import {hallId} from '../src/hall.ts';
import {newSave} from '../src/rules.ts';
import {stageBerries} from '../src/stages.ts';

test('the real teacher opens level and berry rankings with an imported character shown once', async ({page}, info) => {
  test.setTimeout(150000);
  const s = newSave(info.project.name === 'mobile' ? '모바일별' : '화면별', 0);
  // 2026-12-18부터 서버는 처음 보는 캐릭터가 300레벨·500만 베리를 넘으면 선생님 확인 대기로 둬요(아래 시험).
  s.level = 250;
  s.berries = 3000000;
  s.tutorial = {collected: true, battle: true, shop: true};
  s.journey.maps[0].berries = stageBerries(0).map((_, i) => i);
  s.settings.lowQuality = true;
  s.settings.music = s.settings.sound = false;

  async function expectBoardRequest(metric, action) {
    // The village statue independently reads a public top-three board.
    // The personalized Hall modal supplies the imported character's ID.
    const [request] = await Promise.all([
      page.waitForRequest(request => {
        const url = new URL(request.url());
        return request.method() === 'GET' && url.pathname === '/hall'
          && url.searchParams.get('by') === metric
          && url.searchParams.get('me') === hallId(s.profileId);
      }, {timeout: 15000}),
      action(),
    ]);
    expect(new URL(request.url()).searchParams.get('limit')).toBe('200');
  }

  await page.goto('/');
  await page.evaluate(s => {
    localStorage.clear();
    localStorage.setItem('berry-forest-save-v1', JSON.stringify(s));
    localStorage.setItem('berry-plaza-enabled-v1', 'off');
    localStorage.setItem('berry-forest-ambience-v1', 'off');
  }, s);
  await page.reload();
  await page.locator('#continue').click();
  await expect(page.locator('#hud')).toBeVisible({timeout: 30000});
  await page.evaluate(() => {
    const w = window.__berry.getWorld();
    const e = w.entities.find(x => x.id === 'guide');
    w.player.position.set(e.x, 0, e.z + 1);
  });
  await expect(page.locator('#interact')).toContainText('마을 안내');
  if (info.project.name === 'mobile') await page.locator('#touch-talk').click();
  else await page.keyboard.press('e');
  await expect(page.locator('.talk-bubble')).toHaveClass(/finished/, {timeout: 6000});
  if (info.project.name === 'mobile') await page.locator('.talk-bubble').click();
  else await page.keyboard.press('e');

  await expectBoardRequest('level', () => page.locator('[data-nav=hall]').click());
  await expect(page.locator('.hall-sheet h2')).toContainText('명예의 전당');
  await expect(page.locator('.hall-list')).toContainText(s.nickname, {timeout: 15000});
  await expect(page.locator('.hall-mine')).toContainText('Lv. 250');

  await expectBoardRequest('berries', () => page.locator('[data-hall-tab=berries]').click());
  await expect(page.locator('.hall-mine')).toContainText('3,000,000베리');
  await page.screenshot({path: info.outputPath('teacher-hall-of-fame.png')});

  await expectBoardRequest('berries', () => page.locator('#hall-refresh').click());
  await expect(page.locator('.hall-list li').filter({hasText: s.nickname})).toHaveCount(1);
  await page.locator('#hall-close').click();
  await expect(page.locator('#modal')).not.toBeVisible();
});

test('a hand-edited save is warned once and a sudden 40,000-level record waits for the teacher instead of topping the board', async ({page}, info) => {
  test.setTimeout(150000);
  const s = newSave(info.project.name === 'mobile' ? '모바일점프' : '화면점프', 0);
  s.level = 74; s.tutorial = {collected: true, battle: true, shop: true};
  s.journey.maps[0].berries = stageBerries(0).map((_, i) => i);
  s.settings.lowQuality = true; s.settings.music = s.settings.sound = false;
  await page.goto('/');
  await page.evaluate(s => { localStorage.clear(); localStorage.setItem('berry-forest-save-v1', JSON.stringify(s)); localStorage.setItem('berry-plaza-enabled-v1', 'off'); localStorage.setItem('berry-forest-ambience-v1', 'off'); }, s);
  // 첫 실행: 봉인이 없던 옛 저장이라 경고 없이 봉인만 붙어요.
  await page.reload();
  await expect.poll(() => page.evaluate(() => !!localStorage.getItem('berry-forest-save-v1-seal'))).toBe(true);
  await expect(page.locator('#toast')).not.toContainText('게임 밖에서');
  // 아이가 저장을 직접 고친 상황(74 → 40000레벨).
  await page.evaluate(() => { const raw = JSON.parse(localStorage.getItem('berry-forest-save-v1')); raw.level = 40000; raw.xp = 0; localStorage.setItem('berry-forest-save-v1', JSON.stringify(raw)); });
  await page.reload();
  await expect(page.locator('#toast')).toContainText('게임 밖에서 크게 바뀐 흔적', {timeout: 10000});
  await page.locator('#continue').click();
  await expect(page.locator('#hud')).toBeVisible({timeout: 30000});
  await page.evaluate(() => { const w = window.__berry.getWorld(); const e = w.entities.find(x => x.id === 'guide'); w.player.position.set(e.x, 0, e.z + 1); });
  await expect(page.locator('#interact')).toContainText('마을 안내');
  if (info.project.name === 'mobile') await page.locator('#touch-talk').click(); else await page.keyboard.press('e');
  await expect(page.locator('.talk-bubble')).toHaveClass(/finished/, {timeout: 6000});
  if (info.project.name === 'mobile') await page.locator('.talk-bubble').click(); else await page.keyboard.press('e');
  const reported = page.waitForRequest(r => r.method() === 'POST' && new URL(r.url()).pathname === '/hall', {timeout: 15000});
  await page.locator('[data-nav=hall]').click();
  const body = JSON.parse((await reported).postData());
  expect(body.seal).toBe('edited'); expect(body.level).toBe(40000);
  await expect(page.locator('.hall-mine')).toContainText('선생님 확인을 기다리고 있어요', {timeout: 15000});
  await expect(page.locator('.hall-list')).not.toContainText(s.nickname);
  await page.screenshot({path: info.outputPath('hall-held-for-teacher.png')});
});
