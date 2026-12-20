import {test,expect} from '@playwright/test';import {newSave} from '../src/rules.ts';
// 2026-12-19 기록 안전판: 로그인 기억 · 자동 저장 · 상태 표시 · 아이디 보관 안내 토스트(진짜 서버·진짜 계정 없이 가짜 응답만 써요)
test.describe.configure({timeout:180000});
const SHOTS=process.env.BF_SHOTS_DIR||'',KEY='berry-forest-save-v1',SESSION='berry-forest-account-session-v1',TOKEN='e'.repeat(64);
function kid(level=3){const s=newSave('안전친구',0,3);s.level=level;s.settings.music=s.settings.sound=false;s.settings.lowQuality=true;s.tutorial={collected:true,battle:true,shop:true};return s;}
async function seed(page,s,extra={}){await page.goto('/',{waitUntil:'domcontentloaded'});await page.evaluate(({s,KEY,extra})=>{localStorage.clear();localStorage.setItem(KEY,JSON.stringify(s));localStorage.setItem('berry-plaza-enabled-v1','off');localStorage.setItem('berry-forest-ambience-v1','off');for(const [k,v] of Object.entries(extra))localStorage.setItem(k,v);},{s,KEY,extra});await page.reload({waitUntil:'domcontentloaded'});}
async function enter(page){await page.locator('#continue').click();await expect(page.locator('#hud')).toBeVisible({timeout:30000});}
function mockServer(page,remote0){const st={remote:remote0,revision:3,saves:[],calls:[],keepalive:[]};return page.route('**/api/account/**',async route=>{const req=route.request(),action=new URL(req.url()).pathname.split('/').at(-1),body=req.postDataJSON();st.calls.push(action);let status=200,json={ok:true};if(action==='load')json={ok:true,snapshot:st.remote,revision:st.revision,updatedAt:Date.now()};if(action==='save'){st.saves.push(body.snapshot);if(body.revision!==st.revision){status=409;json={error:'다른 기기에서 새 기록을 보관했어요.',conflict:true};}else{st.remote=body.snapshot;st.revision++;json={ok:true,revision:st.revision};}}await route.fulfill({status,json});}).then(()=>st);}
test('로그인이 새로고침에도 이어지고, 같은 모험이면 저장이 자동으로 돌며, 닫을 때 마지막으로 올리고, 상단에 상태가 보인다',async({page},info)=>{
 const s=kid(5),st=await mockServer(page,structuredClone(s));
 await seed(page,s,{[SESSION]:JSON.stringify({token:TOKEN,username:'b32_07',expiresAt:Date.now()+29*864e5})});
 await enter(page);const status=page.locator('#account-status');
 await expect(status).toContainText('아이디에 저장됨',{timeout:20000});expect(st.saves.length).toBeGreaterThan(0);expect(st.calls).toContain('load');
 // 새로고침해도 로그인이 풀리지 않는다(토큰만 있고 비밀번호는 없다)
 await page.reload({waitUntil:'domcontentloaded'});await enter(page);await expect(page.locator('#account-status')).toContainText('아이디에 저장됨',{timeout:20000});
 const stored=await page.evaluate(()=>JSON.stringify({...localStorage}));expect(stored).toContain(TOKEN);expect(stored).not.toMatch(/password|비밀번호":/i);
 // 창을 닫는 순간 마지막 한 번 올린다
 const before=st.saves.length;await page.evaluate(()=>{window.__berry.getState().berries=4321;window.dispatchEvent(new Event('pagehide'));});
 await expect.poll(()=>st.remote.berries,{timeout:8000}).toBe(4321);expect(st.saves.length).toBeGreaterThan(before);
 // 폰 360px: 넘치지 않고 눌러서 계정 창이 열린다
 await page.setViewportSize({width:360,height:740});await page.waitForTimeout(600);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
 const box=await page.locator('#account-status').boundingBox();expect(box).toBeTruthy();expect(box.x+box.width).toBeLessThanOrEqual(360);
 const hit=await page.evaluate(()=>{const el=document.getElementById('account-status'),r=el.getBoundingClientRect(),a=getComputedStyle(el,'::after'),top=parseFloat(a.top),bottom=parseFloat(a.bottom);return {h:r.height+Math.abs(top<0?top:0)+Math.abs(bottom<0?bottom:0)};});expect(hit.h).toBeGreaterThanOrEqual(44);
 if(SHOTS)await page.screenshot({path:SHOTS+'/상태표시_폰360_'+info.project.name+'.png'});
 await page.locator('#account-status').click({force:true});await expect(page.locator('.account-sheet')).toBeVisible();await expect(page.locator('#account-logout')).toContainText('이 기기에서 로그아웃');
 // 로그아웃하면 기억도 사라진다
 await page.locator('#account-logout').click();expect(await page.evaluate(k=>localStorage.getItem(k),SESSION)).toBeNull();
});
test('다른 기기에 더 앞선 같은 모험이 있으면 덮어쓰지 않고 비교로 안내한다',async({page})=>{
 const s=kid(5),far=structuredClone(s);far.level=9;const st=await mockServer(page,far);
 await seed(page,s,{[SESSION]:JSON.stringify({token:TOKEN,username:'b32_08',expiresAt:Date.now()+864e5})});await enter(page);
 await expect(page.locator('#account-status')).toContainText('다른 기기 기록이 있어요',{timeout:15000});await page.evaluate(()=>{window.__berry.getState().berries=777;window.__berry.persist();});await page.waitForTimeout(3500);expect(st.saves.length).toBe(0);expect(st.remote.level).toBe(9);
});
test('로그인하지 않은 아이는 레벨 10·30·60을 처음 넘을 때 한 번씩만 보관 안내를 받는다',async({page},info)=>{
 await mockServer(page,null);const s=kid(10);await seed(page,s);await enter(page);
 const guest=page.locator('#account-status');await expect(guest).toContainText('이 기기에만 있어요 · 저장 파일로 지키기'); // 2026-12-20 아이디 대신 저장 파일
 await page.evaluate(()=>window.__berry.persist());await expect(page.locator('#toast')).toContainText('저장 파일을 받아 두면 기록이 안전해요',{timeout:20000});
 if(SHOTS){await page.setViewportSize({width:360,height:740});await page.waitForTimeout(300);await page.screenshot({path:SHOTS+'/보관안내토스트_폰360_'+info.project.name+'.png'});}
 expect(await page.evaluate(()=>localStorage.getItem('berry-forest-account-nudge-v1'))).toBe('[10]');
 // 같은 레벨에서 다시 저장해도 두 번 뜨지 않는다
 await page.waitForTimeout(3000);await page.evaluate(()=>{document.getElementById('toast').classList.remove('show');window.__berry.persist();});await page.waitForTimeout(8000);await expect(page.locator('#toast')).not.toHaveClass(/show/);
 // 30레벨을 처음 넘으면 다시 한 번
 await page.evaluate(()=>{window.__berry.getState().level=31;window.__berry.persist();});await expect(page.locator('#toast')).toContainText('레벨 30',{timeout:20000});expect(await page.evaluate(()=>localStorage.getItem('berry-forest-account-nudge-v1'))).toBe('[10,30]');
});
