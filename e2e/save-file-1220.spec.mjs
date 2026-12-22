import {test,expect} from '@playwright/test';import {newSave} from '../src/rules.ts';import {readFile,writeFile} from 'node:fs/promises';
// 2026-12-20 선생님 "아이디는 복잡하고 부모님 동의가 필요해서 파일을 저장하라고", "뜯는 아이들이 있으니 json 파일을 꼭 암호화해".
// 내려받은 파일은 서버가 잠가서 열어 봐도 안 보이고, 다른 브라우저에서 불러올 수 있어요. 고친 파일·옛 파일·예전 평문 파일은 아이가 못 불러와요.
// 새 아이디 만들기는 닫혔고, 운영자 불러오기는 그대로예요.
const KEY='berry-forest-save-v1',PLAZA_HTTP=process.env.BERRY_PLAZA_HTTP||'http://127.0.0.1:5189',FILE_HTTP=(process.env.BERRY_COMMUNITY_HTTP||'http://127.0.0.1:5190')+'/api/save-file/';
const SHOTS=process.env.BERRY_SAVE_FILE_SHOTS||'';
test.describe.configure({timeout:process.env.CI?480000:240000});
function save(name){const s=newSave(name,0,3);s.settings.lowQuality=true;s.settings.music=s.settings.sound=false;s.tutorial={collected:true,battle:true,shop:true};return s;}
async function seed(page,s){await page.goto('/',{waitUntil:'domcontentloaded'});await page.evaluate(({KEY,raw})=>{localStorage.clear();localStorage.setItem(KEY,raw);localStorage.setItem('berry-forest-ambience-v1','off');localStorage.setItem('berry-plaza-enabled-v1','off');},{KEY,raw:JSON.stringify(s)});await page.reload({waitUntil:'domcontentloaded'});}
async function play(page){await page.locator('#continue').click();await expect(page.locator('#hud')).toBeVisible({timeout:60000});}
async function shot(page,info,name){await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(400);const path=info.outputPath(name+'.png');await page.screenshot({path,animations:'disabled'});if(SHOTS)await page.screenshot({path:`${SHOTS}/${info.project.name}_${name}.png`,animations:'disabled'});}
const asFile=(text,name='베리숲-모험저장.json')=>({name,mimeType:'application/json',buffer:Buffer.from(text)});
async function download(page){const wait=page.waitForEvent('download');await page.locator('#export').click();const d=await wait;expect(d.suggestedFilename()).toMatch(/^베리숲-모험저장-\d{4}-\d{2}-\d{2}-\d{4}\.json$/);return readFile(await d.path(),'utf8');}
/** 잠근 파일 안 한 글자를 바꿔요(메모장으로 고친 것과 같아요). */
const tamper=text=>{const f=JSON.parse(text),i=Math.floor(f.data.length/2),c=f.data[i];f.data=f.data.slice(0,i)+(c==='A'?'B':'A')+f.data.slice(i+1);return JSON.stringify(f);};

test('a downloaded file is locked, opens in another browser, and an edited, older or old plain file is refused',async({page,browser},info)=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const mine=save('지금친구');mine.level=12;mine.berries=4321;
 await seed(page,mine);await play(page);
 // ① 내려받기: 서버가 잠근 파일. 열어 봐도 별명·레벨·베리가 안 보여요.
 await page.locator('#settings').click();await expect(page.locator('#player-import')).toBeVisible();await expect(page.locator('#operator-import')).toHaveCount(0);
 const first=await download(page);await expect(page.locator('#toast')).toContainText('모험 저장 파일을 내려받았어요');
 const parsed=JSON.parse(first);expect(Object.keys(parsed)).toEqual(['berryforest','v','data']);expect(parsed.berryforest).toBe(1);expect(parsed.v).toBe(2);
 for(const plain of ['지금친구','4321','level','berries','nickname',mine.profileId])expect(first.includes(plain),plain).toBe(false);
 await writeFile(info.outputPath('file-head.txt'),first.slice(0,200));
 // ② 다른 브라우저(다른 기기와 같아요)에서 불러오기
 const project=info.project.use,other=await browser.newContext({baseURL:project.baseURL,viewport:project.viewport,isMobile:project.isMobile,hasTouch:project.hasTouch,acceptDownloads:true});
 const page2=await other.newPage();page2.on('pageerror',e=>errors.push('B: '+e.message));
 await seed(page2,save('다른기기친구'));await play(page2);
 await page2.locator('#settings').click();await page2.locator('#import-file').setInputFiles(asFile(first));
 await expect(page2.locator('#modal')).toContainText('지금친구 · 레벨 12');await expect(page2.locator('#modal')).toContainText('보관 사본');
 await page2.locator('#confirm-action').click();
 await expect.poll(()=>page2.evaluate(()=>window.__berry.getState()?.nickname),{timeout:60000}).toBe('지금친구');
 await expect.poll(()=>page2.evaluate(KEY=>JSON.parse(localStorage.getItem(KEY)).berries,KEY)).toBe(4321);
 expect(await page2.evaluate(KEY=>JSON.parse(JSON.parse(localStorage.getItem(KEY+'-before-import')).raw).nickname,KEY)).toBe('다른기기친구');
 await expect(page2.locator('#hud')).toBeVisible();await shot(page2,info,'1-other-browser-loaded');
 // ③ 한 글자 고친 파일: 거절, 지금 모험 그대로
 await page2.locator('#settings').click();await page2.locator('#import-file').setInputFiles(asFile(tamper(first)));
 await expect(page2.locator('#import-refused')).toHaveText('파일 내용이 바뀌어서 불러올 수 없어요. 선생님께 보여 주세요.');
 await shot(page2,info,'2-edited-refused');
 await page2.locator('#modal [data-close]').last().click();
 // ④ 첫 브라우저에서 새 파일을 받으면 먼저 받은 파일은 '옛 파일'이 돼요(같은 파일 다시 불러오기는 괜찮아요).
 await page.keyboard.press('Escape');await page.locator('#settings').click();const second=await download(page);
 await page2.locator('#settings').click();await page2.locator('#import-file').setInputFiles(asFile(first));
 await expect(page2.locator('#import-refused')).toHaveText('더 최근 파일이 있어요. 가장 최근에 받은 파일을 불러와 주세요.');
 await shot(page2,info,'3-older-file-refused');
 await page2.locator('#modal [data-close]').last().click();
 for(let i=0;i<2;i++){await page2.locator('#settings').click();await page2.locator('#import-file').setInputFiles(asFile(second));await expect(page2.locator('#modal')).toContainText('지금친구 · 레벨 12');await page2.locator('#modal [data-close]').last().click();}
 // ⑤ 예전 평문 파일은 아이가 불러올 수 없어요.
 await page2.locator('#settings').click();await page2.locator('#import-file').setInputFiles(asFile(JSON.stringify({...save('옛파일친구'),level:99})));
 await expect(page2.locator('#import-refused')).toContainText('예전 방식의 저장 파일은 선생님만 불러올 수 있어요');
 expect(await page2.evaluate(()=>window.__berry.getState().nickname)).toBe('지금친구');
 await other.close();
 expect(errors).toEqual([]);
});

test('no internet: the download button makes no file and says to try again',async({page,context},info)=>{
 await seed(page,save('끊김친구'));await play(page);
 await context.route('**/api/save-file/**',r=>r.abort());
 let downloaded=false;page.on('download',()=>{downloaded=true;});
 await page.locator('#settings').click();await page.locator('#export').click();
 await expect(page.locator('#toast')).toContainText('인터넷이 연결되면 다시 눌러 주세요');await page.waitForTimeout(800);expect(downloaded).toBe(false);
 await page.locator('#import-file').setInputFiles(asFile(JSON.stringify({berryforest:1,v:2,data:'QUJDRA=='})));
 await expect(page.locator('#import-refused')).toContainText('인터넷이 연결되면 다시 불러와 주세요');
});

test('start screen: new ID creation is replaced by the save-file notice, and a file loads from the start screen',async({page},info)=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await seed(page,save('시작친구'));
 // 서버가 잠근 다른 친구의 파일(다른 기기에서 받은 것과 같아요)
 const moving=save('이사친구');moving.level=31;
 const packed=await page.evaluate(async({url,save})=>{const r=await fetch(url+'pack',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({save})});return r.json();},{url:FILE_HTTP,save:moving});
 await page.locator('#start-account').click();
 await expect(page.locator('#account-register')).toHaveCount(0);
 await expect(page.locator('#account-id-closed')).toHaveText('아이디는 부모님 동의가 필요해서 이제 저장 파일을 써요.');
 await expect(page.locator('#account-download')).toBeVisible();await expect(page.locator('#account-import')).toBeVisible();await expect(page.locator('#account-login')).toBeVisible();
 await shot(page,info,'4-no-new-id-file-buttons');
 const chooser=page.waitForEvent('filechooser');await page.locator('#account-import').click();await (await chooser).setFiles(asFile(JSON.stringify(packed.file)));
 await expect(page.locator('#modal')).toContainText('이사친구 · 레벨 31');await page.locator('#confirm-action').click();
 await expect(page.locator('#hud')).toBeVisible({timeout:60000});
 await expect.poll(()=>page.evaluate(()=>window.__berry.getState()?.nickname)).toBe('이사친구');
 expect(errors).toEqual([]);
});

test('operator import works as before: an old plain file and an older locked file both load',async({page},info)=>{
 const s=save('운영친구');s.level=12;const plain=save('평문친구');plain.level=44;plain.berries=999;const locked=save('잠근친구');locked.level=55;
 await seed(page,s);
 const older=await page.evaluate(async({url,save})=>{const pack=async()=>(await (await fetch(url+'pack',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({save})})).json()).file;const a=await pack();await pack();return a;},{url:FILE_HTTP,save:locked});
 await page.evaluate(async PLAZA_HTTP=>{const r=await fetch(PLAZA_HTTP+'/operator/session',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code:'local-browser-operator-test'})});const a=await r.json();localStorage.setItem('berry-plaza-operator-v1',JSON.stringify({token:a.token,expiresAt:a.expiresAt}));},PLAZA_HTTP);
 await page.reload({waitUntil:'domcontentloaded'});await play(page);
 await expect(page.locator('#operator-title')).toHaveJSProperty('hidden',false,{timeout:30000});
 await page.locator('#settings').click();await expect(page.locator('#operator-import')).toBeVisible();await expect(page.locator('#player-import')).toHaveCount(0);
 // 예전 평문 파일
 await page.locator('#import-file').setInputFiles(asFile(JSON.stringify(plain)));await expect(page.locator('#modal')).toContainText('평문친구 · 레벨 44');await page.locator('#confirm-action').click();
 await expect.poll(()=>page.evaluate(()=>window.__berry.getState()?.nickname),{timeout:60000}).toBe('평문친구');
 // 아이라면 '옛 파일'로 막히는 잠근 파일도 운영자는 열어요. 고친 파일은 운영자도 못 열어요.
 await expect(page.locator('#hud')).toBeVisible();await page.locator('#settings').click();
 await page.locator('#import-file').setInputFiles(asFile(tamper(JSON.stringify(older))));await expect(page.locator('#import-refused')).toContainText('파일 내용이 바뀌어서');await page.locator('#modal [data-close]').last().click();
 await page.locator('#settings').click();await page.locator('#import-file').setInputFiles(asFile(JSON.stringify(older)));await expect(page.locator('#modal')).toContainText('잠근친구 · 레벨 55');await page.locator('#confirm-action').click();
 await expect.poll(()=>page.evaluate(()=>window.__berry.getState()?.nickname),{timeout:60000}).toBe('잠근친구');
});
