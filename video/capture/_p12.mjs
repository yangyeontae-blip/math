import { launch, newPage, enterGame, giveBerries, goGuide } from './record_live2.mjs';
const b = await launch(); const { page: p } = await newPage(b, 1920, 1080, false);
await enterGame(p); await giveBerries(p);
await p.click('#stage-map'); await p.waitForTimeout(800);
await p.getByRole('button', { name: /^상점거리/ }).first().click(); await p.waitForTimeout(1500);
await goGuide(p, 120); await p.waitForTimeout(800); await p.keyboard.press('KeyE'); await p.waitForTimeout(3000);
const hold = async (k, ms) => { await p.keyboard.down(k); await p.waitForTimeout(ms); await p.keyboard.up(k); await p.waitForTimeout(300); };
let i=0; const shot=async()=>p.screenshot({path:`/tmp/vchk/s${i++}.jpg`,type:'jpeg',quality:50});
await shot();
for (const [k,ms] of [['KeyD',1200],['KeyD',1200],['KeyS',1200],['KeyS',1200],['KeyS',1200],['KeyD',1200]]) { await hold(k,ms); await shot(); }
await b.close();
