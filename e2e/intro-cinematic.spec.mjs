import {test,expect} from '@playwright/test';
// 시네마틱 오프닝: 시험(webdriver)에서는 ?intro=1 일 때만 켜진다. 이 파일은 그 켜진 길을 확인한다.
const SEEN='berry-forest-intro-seen-v1';
async function prepare(page,context,info){
 await context.route('**/*',route=>['GET','HEAD'].includes(route.request().method())&&new URL(route.request().url()).origin===new URL(info.project.use.baseURL).origin?route.continue():route.abort());
 await context.routeWebSocket('**',ws=>ws.close());
 await page.addInitScript(()=>{if(!sessionStorage.getItem('intro-test-init')){sessionStorage.setItem('intro-test-init','1');localStorage.setItem('berry-plaza-enabled-v1','off');localStorage.setItem('berry-forest-ambience-v1','off');}});
}
const intro=page=>page.locator('.ic-root');
const gone=page=>expect(intro(page)).toHaveCount(0,{timeout:5000});
async function startReady(page){ await expect(page.locator('#new-game')).toBeVisible(); await expect(page.locator('#start-screen')).not.toHaveAttribute('inert',''); }
async function freezeAt(page,t){ await page.evaluate(t=>{window.__berryIntro.hold=true;window.__berryIntro.seek(t);},t); }

test('처음 접속에 오프닝이 뜨고, 시작 화면은 뒤에서 막혀 있고, 딸기 마을 글자는 없다',async({page,context},info)=>{
 await prepare(page,context,info);
 await page.goto('/?intro=1',{waitUntil:'domcontentloaded'});
 await expect(intro(page)).toBeVisible();
 await expect(page.locator('#start-screen')).toHaveAttribute('inert','');
 expect(await page.evaluate(k=>localStorage.getItem(k),SEEN)).toBe('1');
 const box=await page.locator('.ic-skip').boundingBox();
 expect(box.width).toBeGreaterThanOrEqual(44);expect(box.height).toBeGreaterThanOrEqual(44);
 await expect(page.locator('.ic-skip')).toHaveAccessibleName('오프닝 건너뛰기');
 const vp=page.viewportSize();expect(box.x+box.width).toBeLessThanOrEqual(vp.width);expect(box.y+box.height).toBeLessThanOrEqual(vp.height);
 // 시각 문구: 새 대본만, 옛 '딸기 마을'은 어디에도 없다
 await freezeAt(page,8);
 const all=(await intro(page).textContent()).replace(/\s+/g,' ');
 expect(all).toContain('여기는 베리의 숲…');expect(all).toContain('친구들과 함께, 베리의 숲 수학 모험을 떠나요!');expect(all).toContain('베리의 숲');expect(all).toContain('수학 모험학교');
 expect(all).not.toContain('딸기 마을');
 await freezeAt(page,1);await expect(page.locator('.ic-caption').first()).not.toHaveCSS('opacity','0');
 await freezeAt(page,15);await expect(page.locator('.ic-logo')).not.toHaveCSS('opacity','0');
});

for(const [name,act] of [['화면 탭',p=>p.mouse.click(60,60)],['Esc 키',p=>p.keyboard.press('Escape')],['Space 키',p=>p.keyboard.press('Space')],['Enter 키',p=>p.keyboard.press('Enter')],['건너뛰기 버튼',p=>p.locator('.ic-skip').click()]]){
 test(`건너뛰기(${name}): 첫 프레임·중간·끝 직전 어디서든 되고 시작 화면 버튼이 눌린다`,async({page,context},info)=>{
  test.setTimeout(240000);
  await prepare(page,context,info);
  const seconds=[0,9.5,19.3];
  // 한 번 본 기록은 세 번 모두 지워서 매번 다시 띄운다(같은 페이지에서 반복).
  for(const [i,t] of seconds.entries()){
   await page.goto('/?intro=1',{waitUntil:'domcontentloaded'});
   if(i>0){await page.evaluate(k=>localStorage.removeItem(k),SEEN);await page.reload({waitUntil:'domcontentloaded'});}
   await expect(intro(page)).toBeVisible();
   await freezeAt(page,t);
   await act(page);
   await gone(page);
   await startReady(page);
   expect(await page.evaluate(k=>localStorage.getItem(k),SEEN)).toBe('1');
   // 건너뛴 뒤 시작 화면 버튼이 눌린다: 닉네임이 비어 있으면 안내 글이 뜬다(무거운 숲 로딩 없이 클릭 확인)
   await page.locator('#new-game').click();await expect(page.locator('#start-error')).not.toBeEmpty();
  }
 });
}

test('두 번째 접속에는 안 뜨고, 저장된 모험이 있어도 처음이면 한 번 뜨고, 설정에서 다시 볼 수 있다',async({page,context},info)=>{
 test.setTimeout(180000);
 await prepare(page,context,info);
 await page.goto('/?intro=1',{waitUntil:'domcontentloaded'});
 await expect(intro(page)).toBeVisible();await page.keyboard.press('Escape');await gone(page);
 await page.reload({waitUntil:'domcontentloaded'});await startReady(page);await expect(intro(page)).toHaveCount(0);   // 두 번째 접속
 await page.locator('#nickname-input').fill('숲길친구');await page.locator('#new-game').click();await expect(page.locator('#hud')).toBeVisible({timeout:45000});
 // 설정에서 다시 보기
 await page.locator('#settings').click();await expect(page.locator('#intro-replay')).toBeVisible();
 await page.locator('#intro-replay').click();
 await expect(intro(page)).toBeVisible();await expect(page.locator('#modal')).not.toHaveAttribute('open','');
 await page.locator('.ic-skip').click();await gone(page);await expect(page.locator('#hud')).toBeVisible();
 // 기존 플레이어(2026-12-19 변경): 저장된 모험이 있어도 한 번도 못 본 기기는 처음 한 번 보여 주고, 본 뒤에는 안 뜬다
 await page.evaluate(k=>localStorage.removeItem(k),SEEN);
 await page.reload({waitUntil:'domcontentloaded'});await expect(intro(page)).toBeVisible();await page.keyboard.press('Escape');await gone(page);
 expect(await page.evaluate(k=>localStorage.getItem(k),SEEN)).not.toBeNull();
 await page.reload({waitUntil:'domcontentloaded'});await expect(page.locator('#continue')).toBeVisible();await expect(intro(page)).toHaveCount(0);
});

test('시험 환경에서는 ?intro=1 이 없으면 오프닝이 자동으로 건너뛰어진다',async({page,context},info)=>{
 await prepare(page,context,info);
 await page.goto('/',{waitUntil:'domcontentloaded'});await startReady(page);await expect(intro(page)).toHaveCount(0);
});

test('시각 줄이기: 움직임 없이 8초 안에 끝나고 건너뛸 수 있다',async({page,context},info)=>{
 await prepare(page,context,info);
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('/?intro=1',{waitUntil:'domcontentloaded'});
 await expect(intro(page)).toBeVisible();
 expect(await page.evaluate(()=>window.__berryIntro.reduced)).toBe(true);
 await freezeAt(page,6.9);await expect(page.locator(".ic-logo")).not.toHaveCSS('opacity','0');
 await page.evaluate(()=>{window.__berryIntro.hold=false;});
 await gone(page);await startReady(page);
});
