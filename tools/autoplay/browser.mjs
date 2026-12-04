import { build, preview } from 'vite';
import { chromium } from '@playwright/test';
import { join } from 'node:path';

// Local full-game smoke. No user profile, no .env loading, and no external requests.
export async function browserCheck(root, output) {
  const result = { mode:'full-game-build-preview', checked:false, errors:[], consoleErrors:[], expectedOfflineConsole:[], blockedExternal:0, checks:[], limitation:'30일 경제와 리플레이는 규칙 모듈에서 실행. 화면 검사는 새 브라우저에서 튜토리얼·연타·재접속만 확인.' };
  let server, browser;
  try {
    await build({ configFile:false, envFile:false, envDir:false, root, logLevel:'error', base:'./',
      define:{'import.meta.env.VITE_BROWSER_TEST':'"1"'},
      resolve:{alias:[{find:/^onnxruntime-web\/wasm$/,replacement:join(root,'node_modules/onnxruntime-web/dist/ort.wasm.min.mjs')}]},
      worker:{format:'es'}, build:{outDir:join(output,'browser'),emptyOutDir:false,target:'es2020',sourcemap:false,rollupOptions:{output:{manualChunks:id=>id.includes('node_modules/three')?'three':undefined}}} });
    server = await preview({ configFile:false, envFile:false, envDir:false, root, logLevel:'error',base:'./',build:{outDir:join(output,'browser')},preview:{host:'127.0.0.1',port:0,strictPort:false} });
    const address = server.httpServer.address(), url=`http://127.0.0.1:${address.port}/`;
    try { browser = await chromium.launch({headless:true}); }
    catch { browser = await chromium.launch({headless:true,channel:'chrome'}); }
    const context = await browser.newContext({ viewport:{width:1280,height:800},serviceWorkers:'block',timezoneId:'Asia/Seoul' });
    await context.routeWebSocket('**/*',socket=>{result.blockedExternal++;socket.close();});
    await context.route('**/*',route=>{
      const u=new URL(route.request().url());
      if (u.origin===new URL(url).origin || ['data:','blob:'].includes(u.protocol)) return route.continue();
      result.blockedExternal++; return route.fulfill({status:503,contentType:'application/json',body:'{"offline":true}'});
    });
    const page=await context.newPage();
    page.on('pageerror',e=>result.errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error') {
      const msg=m.text(),url=m.location().url;
      if(msg.includes('503 (Service Unavailable)')&&/^https?:/.test(url)&&new URL(url).hostname!=='127.0.0.1')result.expectedOfflineConsole.push(msg);
      else result.consoleErrors.push(msg);
    }});
    await page.addInitScript(()=>{
      const NativeDate=Date, epoch=Date.parse('2026-12-01T10:00:00+09:00');
      window.Date=class extends NativeDate {constructor(...a){super(...(a.length?a:[epoch]));}static now(){return epoch;}};
      let x=314159; Math.random=()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)/4294967296;};
    });
    await page.goto(url,{waitUntil:'domcontentloaded',timeout:30000});
    await page.waitForFunction(()=>!!window.__berry,{timeout:30000});
    // A fresh valid save is created through the existing start UI, never a user's storage.
    await page.locator('#nickname-input').fill('시험단');
    await page.locator('#new-game').click();
    await page.waitForFunction(()=>!!window.__berry.getState(),{timeout:15000});
    await page.evaluate(()=>window.__berry.openFinanceHub());
    async function click(selector) { await page.locator(selector).click({timeout:5000}); }
    await click('#tutorial-next'); await click('#tutorial-next'); await click('#tutorial-next');
    await click('#juice-weather'); await click('[data-juice-price="35"]');
    const moneyBefore=await page.evaluate(()=>window.__berry.getState().berries);
    await page.evaluate(()=>{const b=document.querySelector('#juice-open');for(let i=0;i<20;i++)b.click();});
    const rapid=await page.evaluate(()=>({berries:window.__berry.getState().berries,runs:window.__berry.getState().finSoc.juiceRunsToday}));
    result.checks.push({name:'juice-stale-button-20-clicks',runs:rapid.runs,walletDelta:rapid.berries-moneyBefore,passed:rapid.runs<=3});
    // Reopen the hub to resume the actual tutorial after the juice transaction.
    await page.evaluate(()=>window.__berry.openFinanceHub()); await click('#tutorial-next'); await click('#tutorial-next');
    result.checks.push({name:'novice-visible-tutorial',passed:await page.evaluate(()=>window.__berry.getState().finSoc.tutorialDone&&window.__berry.getState().finSoc.forestQuestsDone===1)});
    const before=await page.evaluate(()=>{window.__berry.persist();return JSON.stringify(window.__berry.getState());});
    await page.reload({waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>!!window.__berry,{timeout:30000});
    await page.locator('#continue').click({timeout:5000});
    await page.waitForFunction(()=>!!window.__berry.getState(),{timeout:15000});
    const after=await page.evaluate(()=>JSON.stringify(window.__berry.getState()));
    const old=JSON.parse(before), restored=JSON.parse(after);
    result.checks.push({name:'browser-save-reload',passed:old.berries===restored.berries&&old.finSoc.forestQuestsDone===restored.finSoc.forestQuestsDone&&restored.finSoc.tutorialDone});
    await page.screenshot({path:join(output,'tutorial.png')});
    result.checked=true;
    await context.close();
  } catch(e) { result.errors.push(e.message); }
  finally { if(browser)await browser.close();if(server)await new Promise(resolve=>server.httpServer.close(resolve)); }
  result.passed=result.checked&&result.errors.length===0&&result.consoleErrors.length===0&&result.checks.every(c=>c.passed);
  return result;
}
