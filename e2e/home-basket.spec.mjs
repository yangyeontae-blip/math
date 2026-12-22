import {test,expect} from '@playwright/test';
import {newSave} from '../src/rules.ts';
const KEY='berry-forest-save-v1';
async function open(page,context,change=()=>{}){
 await context.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
 await context.routeWebSocket('**',s=>s.close());
 const s=newSave('바구니',1,3);s.berries=0;s.settings.lowQuality=true;s.settings.music=s.settings.sound=false;s.tutorial={collected:true,battle:true,shop:true};change(s);
 await page.addInitScript(([k,s])=>{if(!localStorage.getItem(k))localStorage.setItem(k,JSON.stringify(s));},[KEY,s]);
 await page.goto('/');await page.locator('#continue').click();await expect(page.locator('#hud')).toBeVisible({timeout:60000});
 await page.evaluate(()=>{window.__berry.closeModal();window.__berry.openHomeHub();});
 await page.locator('[data-nav="design"]').first().click();await expect(page.locator('.he-view.ready')).toBeVisible({timeout:30000});
}
const state=(page,read)=>page.evaluate(read=>new Function('s','return '+read)(window.__berry.getState()),read);
const cell=(page,c,r)=>page.evaluate(([c,r])=>document.getElementById('editor-view').cellPoint(c,r),[c,r]);
const steady=async page=>{let old='';await expect.poll(async()=>{const now=(await cell(page,5,5)).map(Math.round).join();const same=now===old;old=now;return same;},{intervals:[150]}).toBe(true);};
const press=async(page,c,r)=>{await steady(page);await page.mouse.click(...await cell(page,c,r));};

test('베리 0으로 부탁 바구니만 써서 오늘의 부탁을 끝내고, 빌린 것은 팔 수 없어요',async({page,context})=>{
 await open(page,context);const need=await state(page,'s.homePlus.loan.left');expect(need).toBeGreaterThan(3);
 await page.locator('#editor-basket').click();await expect(page.locator('#editor-sell')).toBeHidden();
 const {day,kind}=await state(page,'s.homePlus.loan'),wide=4,step=kind===3?2:1;
 // 칸을 고르는 일은 방향키로, 놓기는 Enter로. 네 개씩 줄을 맞춰요.
 let at={c:await state(page,'5'),r:7};await page.locator('#editor-view').focus();for(let i=0;i<12;i++){await page.keyboard.press('ArrowLeft');await page.keyboard.press('ArrowUp');}at={c:0,r:0};
 for(let i=0;i<need;i++){const c=i%wide*step,r=Math.floor(i/wide);
  if(i){for(let k=0;k<12;k++){await page.keyboard.press('ArrowLeft');await page.keyboard.press('ArrowUp');}for(let k=0;k<c;k++)await page.keyboard.press('ArrowRight');for(let k=0;k<r;k++)await page.keyboard.press('ArrowDown');}
  await page.keyboard.press('Enter');}
 await expect(page.locator('#editor-cheer')).toBeVisible();expect(await state(page,'s.homePlus.done')).toBe(day);expect(await state(page,'s.berries')).toBe(0);
});
test('땅을 눌러도 사지 않고, 값이 적힌 단추로 하나 더 만들어 바로 놓아요',async({page,context})=>{
 await open(page,context,s=>{s.berries=650;});
 await page.locator('[data-editor-kind="24"]').click();await expect(page.locator('#editor-craft')).toHaveText('만들기 · 300베리');
 await press(page,6,7);expect(await state(page,'s.berries')).toBe(650);expect(await state(page,'s.homePlus.objects.length')).toBe(0);
 await page.locator('#editor-craft').click();await press(page,6,7);expect(await state(page,'[s.homePlus.objects[0].column,s.homePlus.objects[0].row]')).toEqual([6,7]);
 await expect(page.locator('#editor-craft')).toHaveText('하나 더 만들어 놓기 · 300베리');await page.locator('#editor-craft').click();
 expect(await state(page,'s.homePlus.objects.length')).toBe(2);expect(await state(page,'s.berries')).toBe(50);
 await expect(page.locator('#editor-note')).toHaveText('250베리가 더 필요해요. 수학숲에서 모아 볼까요?');await expect(page.locator('#editor-craft')).toBeDisabled();
 await page.locator('#editor-forest').click();await expect(page.locator('#modal')).toContainText('수학숲으로 모험하기');
});
test('놓인 물건을 돌리면 바로 저장되고, 빈 땅을 끌면 둘러보기만 해요',async({page,context})=>{
 await open(page,context,s=>{s.homestead.owned[19]=1;s.homestead.objects=[{uid:1,kind:19,column:5,row:5,rotation:0}];s.homestead.nextId=2;});
 await press(page,5,5);await page.locator('#editor-rotate').click();await page.locator('#editor-rotate').click();
 await page.evaluate(()=>window.dispatchEvent(new Event('pagehide')));
 expect(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)).homestead.objects[0].rotation,KEY)).toBe(2);
 await page.locator('#editor-cancel').click();await steady(page);const [x,y]=await cell(page,7,8),before=await cell(page,5,5);
 await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x-30,y+10,{steps:3});await page.mouse.move(x-60,y+20,{steps:3});await page.mouse.up();await steady(page);
 const after=await cell(page,5,5);expect(Math.abs(after[0]-before[0]+60)).toBeLessThan(4);expect(await state(page,'[s.homestead.objects[0].column,s.homestead.objects[0].row]')).toEqual([5,5]);
});
test('PC 목록은 물건을 골라도 밀리지 않고, 카드가 잘리지 않아요',async({page,context},info)=>{
 test.skip(info.project.name!=='desktop');await open(page,context);const list=page.locator('#editor-items'),before=await list.boundingBox();
 await page.locator('[data-editor-kind="0"]').click();expect(await list.boundingBox()).toEqual(before);
 const cut=await list.evaluate(l=>{const b=l.getBoundingClientRect();return [...l.querySelectorAll('.he-item')].filter(i=>{const r=i.getBoundingClientRect(),seen=Math.min(r.bottom,b.bottom)-Math.max(r.top,b.top);return seen>12&&seen<r.height-2;}).length;});expect(cut).toBe(0);
});
test('문 앞에 막 도착해 화면이 멈칫한 순간에도 E 한 번에 집이 열려요',async({page,context})=>{
 await open(page,context);
 expect(await page.evaluate(()=>{const b=window.__berry,w=b.getWorld(),s=b.getState();b.closeModal();s.homestead.inside=false;w.loadStage(s,true);w.selectedId=null;w.player.position.set(20,0,-1);window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyE',key:'e'}));return !!document.querySelector('dialog[open] #home-scene');})).toBe(true);
});
