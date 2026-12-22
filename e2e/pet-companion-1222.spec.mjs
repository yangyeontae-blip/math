import {test,expect} from '@playwright/test';
import {newSave,PETS} from '../src/rules.ts';
// 12/22 제보: 2.0 펫(26~31번)을 데리고 저장한 친구만 숲이 납작하게 보이고 움직일 수 없었어요.
const KEY='berry-forest-save-v1';
test.describe.configure({timeout:process.env.CI?600000:240000});
test.use({serviceWorkers:'block'});
for(const pet of [-1,26,29,PETS.length-1])test('저장된 펫 '+pet+'번과 이어하기 · 숲이 보이고 움직여요',async({page,context},info)=>{
 await context.routeWebSocket('**',s=>s.close());
 await context.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:')?r.continue():r.abort());
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const s=newSave('시험',0,3);s.settings.lowQuality=true;s.settings.music=s.settings.sound=false;s.tutorial={collected:true,battle:true,shop:true};
 if(pet>=0){s.pets[pet]=true;s.pet=pet;}
 await page.goto('/',{waitUntil:'domcontentloaded'});
 await page.evaluate(({KEY,raw})=>{localStorage.clear();localStorage.setItem('berry-plaza-enabled-v1','off');localStorage.setItem('berry-forest-ambience-v1','off');localStorage.setItem(KEY,raw);},{KEY,raw:JSON.stringify(s)});
 await page.reload({waitUntil:'domcontentloaded'});
 await page.locator('#continue').click();await expect(page.locator('#hud')).toBeVisible({timeout:120000});
 await page.waitForTimeout(1800);
 await page.evaluate(()=>document.querySelector('dialog[open] [data-close]')?.click());
 const at=()=>page.evaluate(k=>{window.dispatchEvent(new Event('pagehide'));return JSON.parse(localStorage.getItem(k));},KEY);
 const before=await at();
 // 느린 검사 기기에서는 한 장면이 오래 걸려서, 시간이 아니라 걸어간 거리로 기다려요.
 await page.keyboard.down('d');
 await expect.poll(async()=>{const now=await at();return Math.hypot(now.position.x-before.position.x,now.position.z-before.position.z);},{timeout:90000}).toBeGreaterThan(1);
 await page.keyboard.up('d');
 const after=await at();
 expect(after.pet).toBe(pet);expect(after.level).toBe(s.level);
 expect(errors).toEqual([]);
});
