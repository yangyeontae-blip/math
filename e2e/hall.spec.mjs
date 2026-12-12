import {test, expect} from '@playwright/test';
import {hallId} from '../src/hall.ts';
import {newSave} from '../src/rules.ts';
import {stageBerries} from '../src/stages.ts';

test('the real teacher opens level and berry rankings with an imported character shown once', async ({page}, info) => {
  test.setTimeout(150000);
  const s = newSave(info.project.name === 'mobile' ? '모바일별' : '화면별', 0);
  s.level = 40000;
  s.berries = 500000000;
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
  await expect(page.locator('.hall-mine')).toContainText('Lv. 40,000');

  await expectBoardRequest('berries', () => page.locator('[data-hall-tab=berries]').click());
  await expect(page.locator('.hall-mine')).toContainText('500,000,000베리');
  await page.screenshot({path: info.outputPath('teacher-hall-of-fame.png')});

  await expectBoardRequest('berries', () => page.locator('#hall-refresh').click());
  await expect(page.locator('.hall-list li').filter({hasText: s.nickname})).toHaveCount(1);
  await page.locator('#hall-close').click();
  await expect(page.locator('#modal')).not.toBeVisible();
});
