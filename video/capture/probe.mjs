// 배포 사이트 첫 화면 구조 확인용 (읽기만)
import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
await p.goto('https://yangyeontae-blip.github.io/math/', { waitUntil: 'networkidle', timeout: 60000 });
await p.waitForTimeout(3000);
await p.screenshot({ path: '/tmp/vchk/live-start.png' });
const btns = await p.$$eval('button', bs => bs.map(b => b.innerText.trim()).filter(Boolean).slice(0, 30));
console.log(JSON.stringify(btns));
await b.close();
