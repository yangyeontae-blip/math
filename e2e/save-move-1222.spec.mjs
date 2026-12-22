import {readFileSync} from 'node:fs';
import {readFile} from 'node:fs/promises';
import {DatabaseSync} from 'node:sqlite';
import {test,expect} from '@playwright/test';
import {newSave} from '../src/rules.ts';
import {handleAccounts} from '../worker/accounts.js';

// 2026-12-22 기록 지키기 점검(1/1 주소 모으기 전). 계정 서버는 진짜 worker 코드를 메모리 DB로 돌리고, 바깥 주소는 모두 끊어요.
const KEY='berry-forest-save-v1',SHOTS=process.env.BF_MOVE_SHOTS||'';
const LOCAL=['http://127.0.0.1:',(process.env.BERRY_COMMUNITY_HTTP||'http://127.0.0.1:5190')];
const before=new Date('2026-12-31T23:59:00+09:00'),after=new Date('2027-01-01T00:01:00+09:00');
const OP='c'.repeat(64),ID='movetest',PW='TestOnly123!';
// 깃허브 검사 기기는 그래픽 카드가 없어 3D를 아주 느리게 그려요. 화면 두 개를 함께 그리면 4분을 넘겨서, 쉬는 화면은 park로 비워 둬요.
test.describe.configure({timeout:process.env.CI?600000:240000});
test.use({serviceWorkers:'block'});

/** 진짜 계정 서버 코드 + 메모리 SQLite. 아이디는 '이미 있는 아이디'로 미리 만들어요. */
async function accountServer(){
 const db=new DatabaseSync(':memory:');
 for(const f of ['0003_aspiring_karen_page','0004_abandoned_silver_fox'])db.exec(readFileSync(`drizzle/${f}.sql`,'utf8'));
 const DB={prepare(sql){const st=db.prepare(sql);return {bind:(...a)=>({first:async()=>st.get(...a)??null,run:async()=>({meta:{changes:Number(st.run(...a).changes)}})})};}};
 const env={DB,ACCOUNT_PEPPER:'test-only-server-pepper-with-32-characters',PLAZA_SERVICE:{fetch:async()=>Response.json({ok:true,role:'operator'})}};
 const call=async(action,body,token='',headers={})=>handleAccounts(new Request('http://127.0.0.1/api/account/'+action,{method:'POST',headers:{origin:'http://127.0.0.1:1','content-type':'application/json',...(token?{authorization:'Bearer '+token}:{}),...headers},body:JSON.stringify(body)}),env);
 const made=await (await call('register',{username:ID,password:PW,consent:true,operatorToken:OP})).json();
 return {
  async put(save){const r=await (await call('load',{},made.token)).json();expect((await call('save',{snapshot:save,revision:r.revision},made.token)).status).toBe(200);},
  level:()=>{const row=db.prepare('SELECT snapshot FROM adventure_accounts').get();return row.snapshot?JSON.parse(row.snapshot).level:null;},
  async route(route){
   const req=route.request(),h=await req.allHeaders();
   if(req.method()==='OPTIONS')return route.fulfill({status:204,headers:{'access-control-allow-origin':h.origin||'*','access-control-allow-methods':'POST','access-control-allow-headers':'Authorization, Content-Type'}});
   const res=await call(new URL(req.url()).pathname.split('/').at(-1),req.postDataJSON()??{},(h.authorization||'').replace('Bearer ',''));
   return route.fulfill({status:res.status,headers:{...Object.fromEntries(res.headers),'access-control-allow-origin':h.origin||new URL(req.url()).origin},body:await res.text()});
  },
 };
}
async function isolate(context,server){
 await context.routeWebSocket('**',s=>s.close());
 await context.route('**/*',r=>LOCAL.some(o=>r.request().url().startsWith(o))?r.continue():r.abort());
 if(server)await context.route('**/api/account/**',r=>server.route(r));
}
function kid(level,name='시험'){const s=newSave(name,0,3);s.level=level;s.settings.lowQuality=true;s.settings.music=s.settings.sound=false;s.tutorial={collected:true,battle:true,shop:true};return s;}
async function seed(page,save,url='/'){
 await page.goto('/',{waitUntil:'domcontentloaded'});
 await page.evaluate(({KEY,raw})=>{localStorage.clear();localStorage.setItem('berry-plaza-enabled-v1','off');localStorage.setItem('berry-forest-ambience-v1','off');if(raw)localStorage.setItem(KEY,raw);},{KEY,raw:save&&JSON.stringify(save)});
 await page.goto(url,{waitUntil:'domcontentloaded'});
}
const levelOf=page=>page.evaluate(k=>JSON.parse(localStorage.getItem(k))?.level??null,KEY);
/** 저장 칸은 그대로 두고 3D 그리기만 멈춰요. */
const park=page=>page.goto('about:blank');
async function play(page){await page.locator('#continue').click();await expect(page.locator('#hud')).toBeVisible({timeout:120000});}
async function login(page){
 await page.locator('#account-login').click();
 await page.locator('[name=username]').fill(ID);await page.locator('[name=password]').fill(PW);
 await page.locator('#account-form button[type=submit]').click();
 await expect(page.locator('.account-save-grid')).toBeVisible({timeout:30000});
}
async function shot(page,info,name){if(!SHOTS)return;await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(400);await page.screenshot({path:`${SHOTS}/${info.project.name}_${name}.png`,animations:'disabled'});}
/** 같은 화면 설정의 다른 기기(저장 칸이 따로예요). */
async function device(browser,info,server){const u=info.project.use;const context=await browser.newContext({baseURL:u.baseURL,viewport:u.viewport,isMobile:u.isMobile,hasTouch:u.hasTouch,acceptDownloads:true,serviceWorkers:'block'});await isolate(context,server);return context.newPage();}

for(const account of [true,false])test('자정 이사 · '+(account?'아이디 있는 친구':'아이디 없는 친구(잠근 파일)'),async({page,context,browser},info)=>{
 const server=await accountServer();await isolate(context,server);
 const home=await device(browser,info,server);
 await page.clock.setFixedTime(before);await home.clock.setFixedTime(before);
 await seed(page,kid(74),'/?bf-address=old');
 await expect(page.locator('#start-move-band')).toBeVisible();await expect(page.locator('#move-screen')).toHaveCount(0);
 await park(page);
 await seed(home,null,'/?bf-address=home');
 await expect(home.locator('#start-account')).toBeVisible();await expect(home.locator('#start-move-band')).toHaveCount(0);
 await park(home);
 for(const p of [page,home])await p.clock.setFixedTime(after);
 await page.goto('/?bf-address=old',{waitUntil:'domcontentloaded'});
 await expect(page.locator('#move-screen')).toContainText('Lv.74');
 const openHome=async()=>{await home.goto('/?bf-address=home',{waitUntil:'domcontentloaded'});await expect(home.locator('#start-account')).toBeVisible();await expect(home.locator('#move-screen')).toHaveCount(0);};
 if(account){
  await shot(page,info,'1-0101-old-address');
  await page.locator('#move-export').click();await login(page);
  await page.locator('#account-use-local').click();await page.locator('#account-confirm').click();
  await expect.poll(()=>server.level()).toBe(74);
  await openHome();await home.locator('#start-account').click();await login(home);
  await home.locator('#account-use-cloud').click();await home.locator('#account-confirm').click();
 }else{
  const download=page.waitForEvent('download');await page.locator('#move-keep').click();const file=await download;
  await openHome();
  await home.locator('#start-account').click();
  await expect(home.locator('#account-register')).toHaveCount(0);
  const chooser=home.waitForEvent('filechooser');await home.locator('#account-import').click();
  await (await chooser).setFiles({name:file.suggestedFilename(),mimeType:'application/json',buffer:await readFile(await file.path())});
  await home.locator('#confirm-action').click();
 }
 await expect.poll(()=>levelOf(home),{timeout:60000}).toBe(74);
 expect(await levelOf(page)).toBe(74);
 await home.context().close();
});

test('낮은 레벨 기록은 온라인 74를 덮지 못하고, 파일로도 이 기기의 74를 덮지 못한다',async({page,context,browser},info)=>{
 const server=await accountServer();await isolate(context,server);
 const high=kid(74),low={...high,level:52};await server.put(high);
 // ① 낮은 기록이 있는 다른 기기에서 로그인
 await seed(page,low);await page.locator('#start-account').click();await login(page);
 await page.locator('#account-use-local').click();await page.locator('#account-confirm').click();
 await expect(page.locator('#account-message')).toContainText('더 앞선 기록');expect(server.level()).toBe(74);
 // ② 높은 기기에서 낮은 파일 불러오기
 await park(page);
 const other=await device(browser,info,server);await seed(other,low);await play(other);
 await other.locator('#settings').click();
 const wait=other.waitForEvent('download');await other.locator('#export').click();const file=await readFile(await (await wait).path());
 await other.context().close();
 await seed(page,high);await play(page);await page.locator('#settings').click();
 await page.locator('#import-file').setInputFiles({name:'a.json',mimeType:'application/json',buffer:file});
 await expect(page.locator('#toast')).toContainText('레벨이 더 높아서');expect(await levelOf(page)).toBe(74);
});

test('새 모험(레벨 1)을 계정에 보관하려 하면 온라인이 더 높다고 먼저 알린다',async({page,context},info)=>{
 const server=await accountServer();await isolate(context,server);
 await server.put(kid(74));
 await seed(page,kid(1,'새친구'));await page.locator('#start-account').click();await login(page);
 await page.locator('#account-use-local').click();
 await expect(page.locator('.account-lower-warning')).toContainText('Lv.74');
 await page.locator('.account-lower-warning').scrollIntoViewIfNeeded();await shot(page,info,'2-lower-level-warning');
 await page.locator('#account-cancel').click();await expect(page.locator('.account-save-grid')).toBeVisible();
 expect(server.level()).toBe(74);
});

test('새로고침 뒤에도 로그인이 이어지고, 다른 기기가 앞서면 덮지 않는다',async({page,context})=>{
 const server=await accountServer();await isolate(context,server);
 const s=kid(30);await server.put(s);
 await seed(page,s);await page.locator('#start-account').click();await login(page);
 await page.reload({waitUntil:'domcontentloaded'});await play(page);
 await page.evaluate(()=>{window.__berry.getState().level=31;window.__berry.persist();});
 await expect.poll(()=>server.level(),{timeout:150000}).toBe(31);
 await server.put({...s,level:40});
 await page.reload({waitUntil:'domcontentloaded'});await play(page);
 await expect(page.locator('#account-status')).toHaveAttribute('data-state','conflict',{timeout:90000});
 await page.waitForTimeout(4000);expect(server.level()).toBe(40);expect(await levelOf(page)).toBe(31);
});

for(const version of [28,29])test('두 창: 다른 창이 먼저 저장하면 뒤 창은 덮지 않는다 · v'+version,async({page,context})=>{
 await isolate(context);
 const s=kid(52);await seed(page,s);await play(page);
 const other=await context.newPage();await other.goto('/');
 const raw=JSON.stringify({...s,version,level:74});
 await other.evaluate(({KEY,raw})=>localStorage.setItem(KEY,raw),{KEY,raw});
 await page.evaluate(()=>window.__berry.persist());
 await expect(page.locator('#stale-lock')).toBeVisible();
 expect(await other.evaluate(k=>localStorage.getItem(k),KEY)).toBe(raw);
 await page.close();expect(await other.evaluate(k=>localStorage.getItem(k),KEY)).toBe(raw);
});

test('놀던 중 저장 공간이 가득 차면 알리고, 예전 기록은 남고, 파일로 지금 레벨을 받을 수 있다',async({page,context},info)=>{
 await isolate(context);
 await seed(page,kid(52));await play(page);
 await page.evaluate(()=>{const set=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(this===localStorage)throw new DOMException('full','QuotaExceededError');return set.call(this,k,v);};window.__berry.getState().level=53;window.__berry.persist();});
 await expect(page.locator('#toast')).toContainText('자동 저장에 실패');
 // 폰은 기본이 '화면 접기'라 이름표가 숨어요. 늘 보이는 알약이 실패를 알리고, 누르면 지금 레벨을 파일로 받아요.
 const pill=page.locator('#account-status');await expect(pill).toContainText('저장 실패',{timeout:60000});await expect(pill).toBeVisible();
 expect(await levelOf(page)).toBe(52);
 await expect(page.locator('#toast')).not.toHaveClass(/show/);await shot(page,info,'3-save-failed');
 const wait=page.waitForEvent('download');await pill.click();await wait;
 await expect(page.locator('#toast')).toContainText('내려받았어요');
});

test('읽지 못하는 기록 + 용량 부족이어도 1월 1일 옛 주소는 원본을 그대로 둔다',async({page,context})=>{
 await isolate(context);
 await page.goto('/');
 await page.evaluate(k=>{
  localStorage.setItem(k,'{'.repeat(200000));
  try{for(let i=0;i<200;i++)localStorage.setItem('fill'+i,'x'.repeat(64000));}
  catch(e){if(e.name==='QuotaExceededError')return;throw e;}
  throw Error('quota not reached');
 },KEY);
 await page.goto('/?bf-address=old&bf-now=2027-01-01');
 await expect(page.locator('#move-screen')).toContainText('기록을 읽지 못했어요');
 expect(await page.evaluate(k=>localStorage.getItem(k)?.length,KEY)).toBe(200000);
});
