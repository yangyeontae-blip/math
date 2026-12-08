import { launch, newPage, enterGame, giveBerries, goGuide } from './record_live2.mjs';
const b = await launch(); const { page: p } = await newPage(b, 1920, 1080, false);
await enterGame(p); await giveBerries(p);
await p.click('#stage-map'); await p.waitForTimeout(800);
await p.getByRole('button', { name: /^상점거리/ }).first().click(); await p.waitForTimeout(1500);
await goGuide(p, 120); await p.waitForTimeout(800); await p.keyboard.press('KeyE'); await p.waitForTimeout(3000);
const hold = async (k, ms) => { await p.keyboard.down(k); await p.waitForTimeout(ms); await p.keyboard.up(k); await p.waitForTimeout(150); };
const near = () => p.evaluate(()=>document.body.innerText.split('\n').map(t=>t.trim()).filter(t=>/ E$/.test(t)).join('|'));
for (const [k,ms] of [['KeyD',1200],['KeyD',1200],['KeyS',1200],['KeyS',1200],['KeyD',1000]]) await hold(k,ms);
for (let i=0;i<8;i++){ await hold('KeyS',250); console.log('S',i, await near()); }
await p.screenshot({path:'/tmp/vchk/w1.jpg',type:'jpeg',quality:55});
for (let i=0;i<10;i++){ await hold('KeyA',250); const n=await near(); console.log('A',i,n); }
await p.screenshot({path:'/tmp/vchk/w2.jpg',type:'jpeg',quality:55});
await b.close();
