import { giveBerries, goGuide, openFight, launch, take, enterGame, toMonster, toForest, solveOnce, humanClick, moveTo, buttons } from './record_live2.mjs';
const want = process.argv.slice(2);
const browser = await launch();
const clips = {
  'battle-pc': () => take(browser, 'battle-pc', 1920, 1080, false,
    async (p) => { await enterGame(p); const ok = await toMonster(p); console.log('몬스터', ok); if (!ok) { await p.screenshot({ path: '/tmp/vchk/fail.png', timeout: 60000 }); console.log(JSON.stringify(await buttons(p))); } },
    async (p) => {
      await moveTo(p, 1300, 700); await p.waitForTimeout(600);
      await p.keyboard.press('KeyE'); await openFight(p); await p.waitForTimeout(900);
      await solveOnce(p); await p.waitForTimeout(1200);
      await humanClick(p, p.getByRole('button', { name: /숲으로 돌아가기/ }).first()); await p.waitForTimeout(2200);
    }),
  'walk-start-pc': () => take(browser, 'walk-start-pc', 1920, 1080, false, async () => {},
    async (p) => {
      await p.waitForTimeout(1200);
      await humanClick(p, p.locator('#nickname-input')); await p.keyboard.type('베리', { delay: 260 }); await p.waitForTimeout(500);
      await humanClick(p, p.getByRole('button', { name: /모험 시작|숲으로 출발/ }).first());
      await p.waitForTimeout(4500);
      const hold = async (k, ms) => { await p.keyboard.down(k); await p.waitForTimeout(ms); await p.keyboard.up(k); await p.waitForTimeout(250); };
      await hold('KeyS', 1300); await hold('KeyD', 1500); await hold('KeyW', 1500); await hold('KeyA', 1500);
    }),
  'plaza-pc': () => take(browser, 'plaza-pc', 1920, 1080, false, async (p) => { await enterGame(p); },
    async (p) => {
      const hold = async (k, ms) => { await p.keyboard.down(k); await p.waitForTimeout(ms); await p.keyboard.up(k); await p.waitForTimeout(300); };
      await p.waitForTimeout(1500); await hold('KeyD', 1500); await hold('KeyW', 1300); await hold('KeyA', 1800); await hold('KeyS', 1500); await hold('KeyD', 1200); await p.waitForTimeout(1200);
    }),
  'shop-pc': () => take(browser, 'shop-pc', 1920, 1080, false,
    async (p) => {
      await enterGame(p); await giveBerries(p);
      await p.click('#stage-map'); await p.waitForTimeout(800);
      await p.getByRole('button', { name: /^상점거리/ }).first().click(); await p.waitForTimeout(1500);
      await goGuide(p, 120); await p.waitForTimeout(1500); await p.keyboard.press('KeyE'); await p.waitForTimeout(1800);
    },
    async (p) => {
      await p.waitForTimeout(1500);
      await humanClick(p, p.locator('#stage-map'));
      await humanClick(p, p.getByRole('button', { name: /^상점거리/ }).first()); await p.waitForTimeout(800);
      await humanClick(p, p.getByRole('button', { name: /물약 가게/ }).first()); await p.waitForTimeout(1200);
      await humanClick(p, p.getByRole('button', { name: /베리·경험치/ }).first()); await p.waitForTimeout(1000);
      await humanClick(p, p.getByRole('button', { name: /🍓\s*140/ }).first()); await p.waitForTimeout(2200);
    }),
  'battle-mobile': () => take(browser, 'battle-mobile', 390, 844, true,
    async (p) => { await enterGame(p); const ok = await toMonster(p); console.log('몬스터', ok); if (!ok) console.log(JSON.stringify(await buttons(p))); },
    async (p) => {
      await p.waitForTimeout(800);
      for (let i = 0; i < 6 && !(await p.locator('#answer').count()); i++) {
        const btn = p.locator('#touch-talk'); if (await btn.isVisible()) { await humanClick(p, btn, true); } else await p.keyboard.press('KeyE');
        await p.waitForTimeout(1500);
      }
      await p.waitForTimeout(900);
      await solveOnce(p, true); await p.waitForTimeout(1200);
      await humanClick(p, p.getByRole('button', { name: /숲으로 돌아가기/ }).first(), true); await p.waitForTimeout(1200);
      const cdp = await p.context().newCDPSession(p); const tp = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
      await tp('touchStart', 63, 775); for (let i = 1; i <= 6; i++) { await tp('touchMove', 63 + i * 6, 775 - i * 4); await p.waitForTimeout(60); }
      await p.waitForTimeout(1800); await tp('touchEnd'); await p.waitForTimeout(800);
    }),
  'offline-pc': () => take(browser, 'offline-pc', 1920, 1080, false, async (p) => { await enterGame(p); },
    async (p) => {
      await p.waitForTimeout(1500);
      await p.context().setOffline(true); await p.waitForTimeout(4000);
      await humanClick(p, p.locator('#stage-map'));
      await humanClick(p, p.getByRole('button', { name: /명예의 전당/ }).first()); await p.waitForTimeout(3500);
    }),
};
for (const n of want) await clips[n]();
await browser.close();
