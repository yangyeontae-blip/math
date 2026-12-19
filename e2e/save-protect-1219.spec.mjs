import {test,expect} from '@playwright/test';import {newSave} from '../src/rules.ts';
// 2026-12-19 학생 의견 ① 저장 지키기: 읽지 못한 기록 보존·재확인, 다른 창 잠금, 운영자만 저장 파일 불러오기.
const KEY='berry-forest-save-v1',PLAZA_HTTP=process.env.BERRY_PLAZA_HTTP||'http://127.0.0.1:5189';
test.describe.configure({timeout:180000});
function save(name){const s=newSave(name,0,3);s.settings.lowQuality=true;s.settings.music=s.settings.sound=false;s.tutorial={collected:true,battle:true,shop:true};return s;}
async function seed(page,raw,extra={}){await page.goto('/',{waitUntil:'domcontentloaded'});await page.evaluate(({KEY,raw,extra})=>{localStorage.clear();localStorage.setItem(KEY,raw);localStorage.setItem('berry-forest-ambience-v1','off');localStorage.setItem('berry-plaza-enabled-v1','off');for(const [k,v] of Object.entries(extra))localStorage.setItem(k,v);},{KEY,raw,extra});await page.reload({waitUntil:'domcontentloaded'});}

test('an unreadable save is kept aside, the start screen says so, and a new adventure asks once more',async({page},info)=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push('console: '+m.text());});
 const broken=JSON.stringify({...save('읽기실패친구'),level:'칠십사'});await seed(page,broken);
 await expect(page.locator('#start-save-warning')).toContainText('따로 지켜 두고 있어요');await expect(page.locator('#start-save-warning')).toContainText('선생님께 알려 주세요');
 await expect(page.locator('#start-unreadable')).toBeVisible();
 const kept=await page.evaluate(KEY=>{const list=JSON.parse(localStorage.getItem(KEY+'-unreadable'));return list.map(c=>localStorage.getItem(c.key));},KEY);expect(kept).toEqual([broken]);
 await page.evaluate(()=>document.fonts.ready);await page.screenshot({path:info.outputPath('unreadable-start.png'),animations:'disabled'});
 const download=page.waitForEvent('download');await page.locator('#start-unreadable').click();expect((await download).suggestedFilename()).toBe('베리숲-지켜둔기록.json');
 const creation=page.locator('#start-new-adventure');if(!await creation.evaluate(d=>d.open))await page.locator('#start-new-adventure>summary').click();
 await page.locator('#nickname-input').fill('새친구');await page.locator('#new-game').click();
 await expect(page.locator('#modal')).toContainText('정말 새 모험을 시작할까요?');await expect(page.locator('#modal')).toContainText('지워지지 않아요');
 await page.screenshot({path:info.outputPath('unreadable-confirm.png'),animations:'disabled'});
 await page.locator('#modal [data-close]').last().click();expect(await page.evaluate(KEY=>localStorage.getItem(KEY),KEY)).toBe(broken);
 await page.locator('#new-game').click();await page.locator('#confirm-action').click();await expect(page.locator('#hud'),errors.join(' | ')).toBeVisible({timeout:90000});
 await expect.poll(()=>page.evaluate(KEY=>JSON.parse(localStorage.getItem(KEY)).nickname,KEY)).toBe('새친구');
 expect(await page.evaluate(KEY=>{const list=JSON.parse(localStorage.getItem(KEY+'-unreadable'));return list.map(c=>localStorage.getItem(c.key));},KEY)).toEqual([broken]);
});

test('when another tab saves newer progress, this tab is covered by a reload screen and stops playing',async({page},info)=>{
 const s=save('두창친구');s.level=10;await seed(page,JSON.stringify(s));await page.locator('#continue').click();await expect(page.locator('#hud')).toBeVisible({timeout:45000});
 // 다른 창이 같은 모험을 더 높은 레벨로 저장한 상황
 await page.evaluate(KEY=>{const v=JSON.parse(localStorage.getItem(KEY));v.level=30;v.berries=4321;localStorage.setItem(KEY,JSON.stringify(v));},KEY);
 await page.locator('#settings').click({timeout:4000}).catch(()=>{}); // 느린 곳에서는 5초 저장 틱이 먼저 잠금을 띄워 클릭이 막힐 수 있어요
 const lock=page.locator('#stale-lock');await expect(lock).toBeVisible();await expect(lock).toContainText('이 창은 저장이 멈췄어요');
 // 잠금 뒤에 열린 메뉴보다 잠금이 위에 있어요.
 expect(await page.evaluate(()=>{const b=document.querySelector('#stale-reload').getBoundingClientRect(),hit=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);return hit?.id;})).toBe('stale-reload');
 expect(await page.evaluate(()=>window.__berry.getWorld().active)).toBe(false);
 await page.keyboard.press('Escape');await expect(lock).toBeVisible();
 expect(await page.evaluate(KEY=>JSON.parse(localStorage.getItem(KEY)).level,KEY)).toBe(30);
 await page.evaluate(()=>document.fonts.ready);await page.screenshot({path:info.outputPath('stale-lock.png'),animations:'disabled'});
 await page.locator('#stale-reload').click();await page.waitForLoadState('domcontentloaded');
 await expect(page.locator('.returning-player')).toContainText('Lv.30');
});

test('save-file import stays blocked for players and opens only for a verified operator',async({page},info)=>{
 const s=save('지금친구');s.level=12;const incoming=save('가져온친구');incoming.level=44;incoming.berries=999;
 const file={name:'베리숲-모험저장.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(incoming))};
 await page.goto('/',{waitUntil:'domcontentloaded'});await page.evaluate(({KEY,s})=>{localStorage.clear();localStorage.setItem(KEY,JSON.stringify(s));localStorage.setItem('berry-forest-ambience-v1','off');},{KEY,s});await page.reload({waitUntil:'domcontentloaded'});
 await page.locator('#continue').click();await expect(page.locator('#hud')).toBeVisible({timeout:45000});
 await page.locator('#settings').click();await expect(page.locator('#operator-import')).toHaveCount(0);
 await page.locator('#import-file').setInputFiles(file);await expect(page.locator('#toast')).toContainText('저장 파일 불러오기는 막았어요');
 expect(await page.evaluate(()=>window.__berry.getState().nickname)).toBe('지금친구');
 // 운영자 로그인(광장 서버 확인)
 await page.evaluate(async PLAZA_HTTP=>{const r=await fetch(PLAZA_HTTP+'/operator/session',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code:'local-browser-operator-test'})});const a=await r.json();localStorage.setItem('berry-plaza-operator-v1',JSON.stringify({token:a.token,expiresAt:a.expiresAt}));},PLAZA_HTTP);
 await page.reload({waitUntil:'domcontentloaded'});await page.locator('#continue').click();await expect(page.locator('#hud')).toBeVisible({timeout:45000});
 // 폰 화면은 운영자 표시를 숨겨 두므로, 서버 확인이 끝나 코드가 표시를 켰는지(hidden=false)로 기다려요.
 await expect(page.locator('#operator-title')).toHaveJSProperty('hidden',false,{timeout:30000});
 await page.locator('#settings').click();await expect(page.locator('#operator-import')).toBeVisible();await page.locator('#operator-import').scrollIntoViewIfNeeded();
 await page.screenshot({path:info.outputPath('operator-import-button.png'),animations:'disabled'});
 await page.locator('#import-file').setInputFiles(file);await expect(page.locator('#modal')).toContainText('가져온친구 · 레벨 44');await page.locator('#confirm-action').click();
 await expect.poll(()=>page.evaluate(()=>window.__berry.getState()?.nickname),{timeout:45000}).toBe('가져온친구');
 await expect.poll(()=>page.evaluate(KEY=>JSON.parse(localStorage.getItem(KEY)).level,KEY)).toBe(44);
});
