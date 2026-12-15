// 날짜 달력 스크린샷 (개발 서버 http://127.0.0.1:5311 필요): node --import tsx scripts/capture-calendar.mjs [장면...]
import {chromium} from '@playwright/test';
import {mkdirSync} from 'node:fs';
import {newSave} from '../src/rules.ts';
import {emptyDaily} from '../src/daily.ts';
import {marketQuote} from '../worker/market.js';
const BASE=process.env.BASE||'http://127.0.0.1:5311',OUT='screenshots/1216/날짜달력';mkdirSync(OUT,{recursive:true});
const scenes={
 // 이름: [시계, 뷰포트, 저장 고치기, 동작]
 '폰-hud':['2026-12-15T09:00:00+09:00','phone',null,'hud'],
 '폰-더보기':['2026-12-15T09:00:00+09:00','phone',null,'more'],
 '폰-평일5일':['2026-12-16T09:00:00+09:00','phone',null,'calendar'],
 '폰-평일4일-성탄절주':['2026-12-23T09:00:00+09:00','phone',null,'calendar'],
 '폰-성탄절주-스크롤':['2026-12-23T09:00:00+09:00','phone',null,'calendar-scroll'],
 '폰-주말':['2026-12-26T10:00:00+09:00','phone',null,'calendar'],
 '폰-퀴즈맞힘':['2026-12-16T09:00:00+09:00','phone',null,'quiz'],
 '폰-은행도장':['2026-12-23T09:00:00+09:00','phone','bank','calendar-scroll'],
 '데스크톱-성탄절주':['2026-12-23T09:00:00+09:00','desktop',null,'calendar'],
 '데스크톱-hud':['2026-12-23T09:00:00+09:00','desktop',null,'hud'],
};
const want=process.argv.slice(2),browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
for(const [name,[clock,vp,mod,act]] of Object.entries(scenes)){
 if(want.length&&!want.includes(name))continue;
 const phone=vp==='phone',ctx=await browser.newContext({viewport:phone?{width:390,height:844}:{width:1280,height:800},isMobile:phone,hasTouch:phone,deviceScaleFactor:2}),page=await ctx.newPage();
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const now=Date.parse(clock);
 await page.route('**/api/market',async r=>r.fulfill({json:await marketQuote(now,'browser-fixture')}));await page.route('**/api/donation',r=>r.fulfill({json:{total:25000000,gifts:300}}));
 const s=newSave('달력친구',0,3);s.berries=5000;s.settings.lowQuality=true;s.settings.music=s.settings.sound=false;s.tutorial={collected:true,battle:true,shop:true};
 if(mod==='bank'){const d=Math.floor((now+9*3600000)/86400000);s.bank.savings={payment:1000,paid:2,startedAt:now-2*86400000,lastPaidAt:now-86400000,endsAt:0,days:[d-2,d-1]};s.bank.deposit={amount:2000,startedAt:now-86400000,endsAt:now-86400000+8*86400000};s.berries=3000;}
 s.daily={...emptyDaily(),streak:3,lastStamp:new Date(now).toLocaleDateString('sv-SE',{timeZone:'Asia/Seoul'})};
 await page.clock.setFixedTime(new Date(now));
 await page.goto(BASE+'/',{waitUntil:'domcontentloaded'});
 await page.evaluate(s=>{localStorage.clear();localStorage.setItem('berry-forest-save-v1',JSON.stringify(s));localStorage.setItem('berry-forest-ambience-v1','off');},s);
 await page.reload();await page.locator('#continue').click();await page.locator('#hud').waitFor({state:'visible',timeout:60000});await page.waitForTimeout(1500);
 if(act==='more'){await page.evaluate(()=>window.__berry.getWorld().setPaused(true));await page.locator('#phone-more').click();await page.waitForTimeout(500);await page.screenshot({path:`${OUT}/${name}.png`});await page.locator('#date-chip').click();await page.waitForSelector('.calendar-paper');console.log('칩으로 열림');}
 else if(act==='hud'){await page.evaluate(()=>window.__berry.getWorld().setPaused(true));await page.screenshot({path:`${OUT}/${name}.png`});}
 else{
  await page.evaluate(()=>window.__berry.openCalendar());await page.waitForSelector('.calendar-paper',{timeout:15000});await page.waitForTimeout(600);
  if(act==='quiz'){const btns=page.locator('.calendar-quiz [data-cal-choice]');const count=await btns.count();for(let i=0;i<count;i++){await btns.nth(i).click();await page.waitForTimeout(300);const st=await page.locator('.calendar-quiz').getAttribute('data-state');if(i===0&&st==='wrong')await page.screenshot({path:`${OUT}/폰-퀴즈틀림.png`});if(st==='right'||st==='done')break;}await page.locator('.calendar-quiz').scrollIntoViewIfNeeded();console.log('퀴즈 상태',await page.locator('.calendar-quiz').getAttribute('data-state'),'베리',await page.evaluate(()=>window.__berry.getState().berries));}
  if(act==='calendar-scroll')await page.locator('.calendar-month').scrollIntoViewIfNeeded();
  await page.screenshot({path:`${OUT}/${name}.png`,fullPage:false});
  if(act==='calendar'){const h=await page.evaluate(()=>{const e=document.querySelector('.calendar-paper');return [e.scrollWidth,e.clientWidth];});console.log(name,'가로폭',h.join('/'));}
 }
 if(errors.length)console.log(name,'오류',errors);
 await ctx.close();console.log('찍음',name);
}
await browser.close();
