import { launch, newPage, enterGame, giveBerries, goGuide } from './record_live2.mjs';
const b = await launch(); const { page: p } = await newPage(b, 1920, 1080, false);
await enterGame(p); await giveBerries(p);
await p.click('#stage-map'); await p.waitForTimeout(800);
await p.getByRole('button', { name: /^상점거리/ }).first().click(); await p.waitForTimeout(1500);
await goGuide(p, 120); await p.waitForTimeout(800); await p.keyboard.press('KeyE'); await p.waitForTimeout(3000);
const me = () => p.evaluate(()=>{const e=document.querySelector('.plaza-nameplate.is-self');if(!e)return null;const r=e.getBoundingClientRect();return [Math.round(r.x+r.width/2),Math.round(r.y)]});
const hold = async (k, ms) => { await p.keyboard.down(k); await p.waitForTimeout(ms); await p.keyboard.up(k); await p.waitForTimeout(300); };
console.log('start', await me());
for (const k of ['KeyD','KeyS','KeyA','KeyW']) { const a=await me(); await hold(k,1000); const c=await me(); console.log(k,a,c); }
await b.close();
