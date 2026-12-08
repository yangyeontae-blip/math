import { launch, newPage, enterGame, buttons, giveBerries, goGuide } from './record_live2.mjs';
const b = await launch(); const { page: p } = await newPage(b, 1920, 1080, false);
await enterGame(p); await giveBerries(p);
await p.click('#stage-map'); await p.waitForTimeout(800);
await p.getByRole('button', { name: /^상점거리/ }).first().click(); await p.waitForTimeout(1500);
await goGuide(p, 120); await p.waitForTimeout(800); await p.keyboard.press('KeyE'); await p.waitForTimeout(3000);
const hold = async (k, ms) => { await p.keyboard.down(k); await p.waitForTimeout(ms); await p.keyboard.up(k); await p.waitForTimeout(300); };
const near = () => p.evaluate(()=>document.body.innerText.split('\n').map(t=>t.trim()).filter(t=>/ E$/.test(t)));
for (const k of ['KeyD','KeyS','KeyA','KeyW']) { await hold(k, 1500); await p.screenshot({ path: `/tmp/vchk/dir_${k}.jpg`, type:'jpeg', quality:55 }); console.log(k, JSON.stringify(await near())); }
await b.close();
