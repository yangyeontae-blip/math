import { launch, newPage, enterGame, buttons, giveBerries, goGuide } from './record_live2.mjs';
const b = await launch(); const { page: p } = await newPage(b, 1920, 1080, false);
await enterGame(p); await giveBerries(p);
await p.click('#stage-map'); await p.waitForTimeout(800);
await p.getByRole('button', { name: /^상점거리/ }).first().click(); await p.waitForTimeout(1500);
await goGuide(p, 120); await p.waitForTimeout(800); await p.keyboard.press('KeyE'); await p.waitForTimeout(3000);
const hold = async (k, ms) => { await p.keyboard.down(k); await p.waitForTimeout(ms); await p.keyboard.up(k); await p.waitForTimeout(150); };
const near = () => p.evaluate(()=>document.body.innerText.split('\n').map(t=>t.trim()).filter(t=>/ E$/.test(t)));
const log=[];
for (const [k,n] of [['KeyS',10],['KeyD',10],['KeyS',6],['KeyA',10],['KeyW',10]]) for(let i=0;i<n;i++){ await hold(k,300); const t=await near(); if(t.length){log.push(k+i+' '+t.join('|'));} }
console.log(log.join('\n'));
await b.close();
