// 주소 하나로 모으기(1/1 이사 준비): 시작 화면 한 줄·옛 주소 띠·1/1 뒤 이사 안내 화면.
// 실제 주소 대신 개발 서버 미리보기 값(?bf-address, ?bf-now)을 써요. 서버·진짜 기록은 건드리지 않아요.
import {test,expect} from '@playwright/test';
import {newSave} from '../src/rules.ts';
const KEY='berry-forest-save-v1';
const offline=async(context,info)=>{await context.route('**/*',r=>new URL(r.request().url()).origin===new URL(info.project.use.baseURL).origin&&['GET','HEAD'].includes(r.request().method())?r.continue():r.abort());await context.routeWebSocket('**',s=>s.close());};
const seed=async(page,s)=>page.addInitScript(({KEY,s})=>{if(s&&!sessionStorage.getItem('seeded')){localStorage.setItem(KEY,JSON.stringify(s));sessionStorage.setItem('seeded','1');}localStorage.setItem('berry-plaza-enabled-v1','off');localStorage.setItem('berry-forest-ambience-v1','off');},{KEY,s});
const save=()=>{const s=newSave('이사친구',1,3);s.level=74;s.berries=321;s.settings.lowQuality=true;s.settings.music=s.settings.sound=false;s.tutorial={collected:true,battle:true,shop:true};return s;};

test('새 집 주소: 저장 주소 한 줄만 보이고 이사 띠는 없어요',async({page,context},info)=>{
 await offline(context,info);await seed(page,save());
 await page.goto('/?bf-address=home&bf-now=2027-01-05',{waitUntil:'domcontentloaded'});
 await expect(page.locator('#start-address-line')).toContainText('이 주소에 저장돼요: yeontae.com/berryforest');
 await expect(page.locator('#start-move-band')).toHaveCount(0);await expect(page.locator('#move-screen')).toHaveCount(0);
 await expect(page.locator('#continue')).toBeVisible();
 await page.evaluate(()=>document.fonts.ready);await page.screenshot({path:info.outputPath('home-start.png')});
});

test('옛 주소(1/1 전): 띠에서 아이디 보관을 열고 게임도 그대로 이어져요',async({page,context},info)=>{
 await offline(context,info);await seed(page,save());
 await page.goto('/?bf-address=old&bf-now=2026-12-20',{waitUntil:'domcontentloaded'});
 await expect(page.locator('#start-address-line')).toContainText('yangyeontae-blip.github.io/math');
 const band=page.locator('#start-move-band');await expect(band).toBeVisible();await expect(band).toContainText('새 집으로 가기 전에 저장 파일을 받아 두어요');
 await expect(page.locator('#start-move-home')).toHaveAttribute('href','https://yeontae.com/berryforest/');
 const before=await page.evaluate(KEY=>localStorage.getItem(KEY),KEY);
 await page.evaluate(()=>document.fonts.ready);await page.screenshot({path:info.outputPath('old-before-move.png'),fullPage:true});
 await page.locator('#start-move-keep').click();await expect(page.locator('#modal')).toBeVisible();await expect(page.locator('#account-import')).toBeVisible();await expect(page.locator('#account-register')).toHaveCount(0);await page.waitForTimeout(700);
 await page.evaluate(()=>document.fonts.ready);await page.screenshot({path:info.outputPath('old-before-move-account.png')});
 expect(await page.evaluate(KEY=>localStorage.getItem(KEY),KEY)).toBe(before);
 await page.keyboard.press('Escape');await expect(page.locator('#continue')).toBeVisible();
});

test('옛 주소(1/1 뒤): 게임 대신 이사 안내, 이 기기 기록은 그대로',async({page,context},info)=>{
 test.setTimeout(180000);
 await offline(context,info);await seed(page,save());
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/?bf-address=old&bf-now=2027-01-02',{waitUntil:'domcontentloaded'});
 const screen=page.locator('#move-screen');await expect(screen).toBeVisible();
 await expect(screen).toContainText('베리숲이 새 집으로 이사했어요');await expect(screen).toContainText('yeontae.com/berryforest');
 await expect(screen).toContainText('이사친구');await expect(screen).toContainText('Lv.74');
 await expect(page.locator('#continue')).toHaveCount(0);await expect(page.locator('#new-game')).toHaveCount(0);
 await expect(page.locator('#move-go-home')).toHaveAttribute('href','https://yeontae.com/berryforest/');
 const before=await page.evaluate(KEY=>localStorage.getItem(KEY),KEY);expect(JSON.parse(before).level).toBe(74);
 await page.evaluate(()=>document.fonts.ready);await page.screenshot({path:info.outputPath('old-after-move.png'),fullPage:true});
 // 2026-12-20: 보관 버튼은 잠근 저장 파일을 내려받아요. 이 시험은 인터넷을 막아 두어서, 평문 파일 없이 "인터넷이 연결되면 다시"만 떠요.
 let downloaded=false;page.on('download',()=>{downloaded=true;});
 await page.locator('#move-keep').click();await expect(page.locator('#toast')).toContainText('인터넷이 연결되면 다시 눌러 주세요',{timeout:20000});expect(downloaded).toBe(false);
 // 아이디가 이미 있는 친구는 아이디 창(로그인)으로 가요. 새 아이디 만들기는 없어요.
 await page.locator('#move-export').click();await expect(page.locator('#account-login')).toBeVisible();await expect(page.locator('#account-register')).toHaveCount(0);await page.keyboard.press('Escape');
 // 다시 열어도 같은 안내, 기록은 한 글자도 안 바뀌어요.
 await page.reload({waitUntil:'domcontentloaded'});await expect(page.locator('#move-screen')).toBeVisible();
 expect(await page.evaluate(KEY=>localStorage.getItem(KEY),KEY)).toBe(before);
 // 비상구: 오늘만 여기서 놀기 → 평소 시작 화면(띠 포함)으로, 이어하기 가능.
 await page.locator('#move-stay').click();await expect(page.locator('#start-move-band')).toBeVisible();await expect(page.locator('#continue')).toBeVisible();
 expect(await page.evaluate(KEY=>localStorage.getItem(KEY),KEY)).toBe(before);
 await page.locator('#continue').click();await expect(page.locator('#hud')).toBeVisible({timeout:60000});
 expect(JSON.parse(await page.evaluate(KEY=>localStorage.getItem(KEY),KEY)).level).toBe(74);
 expect(errors).toEqual([]);
});

test('옛 주소(1/1 뒤) 기록 없는 기기: 새 집으로 가기만 보여요',async({page,context},info)=>{
 await offline(context,info);await seed(page,null);
 await page.goto('/?bf-address=old&bf-now=2027-01-02',{waitUntil:'domcontentloaded'});
 await expect(page.locator('#move-screen')).toContainText('저장된 모험이 없어요');
 await expect(page.locator('#move-keep')).toHaveCount(0);await expect(page.locator('#move-go-home')).toBeVisible();
 expect(await page.evaluate(KEY=>localStorage.getItem(KEY),KEY)).toBeNull();
 await page.evaluate(()=>document.fonts.ready);await page.screenshot({path:info.outputPath('old-after-move-empty.png'),fullPage:true});
});
