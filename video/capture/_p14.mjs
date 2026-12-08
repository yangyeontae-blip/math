import { launch, newPage, enterGame, giveBerries, goGuide } from './record_live2.mjs';
const b = await launch(); const { page: p } = await newPage(b, 1920, 1080, false);
await enterGame(p); await giveBerries(p);
await p.click('#stage-map'); await p.waitForTimeout(800);
await p.getByRole('button', { name: /^상점거리/ }).first().click(); await p.waitForTimeout(1500);
await goGuide(p, 120); await p.waitForTimeout(800); await p.keyboard.press('KeyE'); await p.waitForTimeout(3000);
const hold = async (k, ms) => { await p.keyboard.down(k); await p.waitForTimeout(ms); await p.keyboard.up(k); await p.waitForTimeout(150); };
const near = () => p.evaluate(()=>document.body.innerText.split('\n').map(t=>t.trim()).filter(t=>/ E$/.test(t)));
const out=[];
// 입구에서 아래로(S+A 번갈아) 가며 근처 표시 기록
for (let i=0;i<14;i++){ await hold(i%2?'KeyA':'KeyS',400); out.push((i%2?'A':'S')+i+': '+(await near()).join('|')); }
await p.screenshot({path:'/tmp/vchk/u1.jpg',type:'jpeg',quality:50});
for (let i=0;i<10;i++){ await hold('KeyD',400); out.push('D'+i+': '+(await near()).join('|')); }
await p.screenshot({path:'/tmp/vchk/u2.jpg',type:'jpeg',quality:50});
console.log(out.join('\n'));
await b.close();
