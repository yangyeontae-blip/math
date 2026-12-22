import {test,expect} from '@playwright/test';
import {mkdirSync} from 'node:fs';
const READ='berry-forest-notice-read';
test('접속 직후 새 소식 안내: 안 읽음 → 나중에/ESC → 읽기 → 다시 안 뜸',async({page,context},info)=>{
 test.setTimeout(process.env.CI?300000:180000); // 느린 깃허브 검사 기기에서 새로고침 네 번이 3분을 넘겨서(12/22)
 await context.route('**/*',route=>['GET','HEAD'].includes(route.request().method())&&new URL(route.request().url()).origin===new URL(info.project.use.baseURL).origin?route.continue():route.abort());
 await context.routeWebSocket('**',ws=>ws.close());
 await page.addInitScript(()=>{localStorage.setItem('berry-plaza-enabled-v1','off');localStorage.setItem('berry-forest-ambience-v1','off');});
 await page.goto('/?noticeprompt=1',{waitUntil:'domcontentloaded'});
 await page.locator('#nickname-input').fill('소식친구');await page.locator('#new-game').click();await expect(page.locator('#hud')).toBeVisible({timeout:45000});
 const prompt=page.locator('#notice-prompt');
 await expect(prompt).toBeVisible();await expect(prompt).toContainText('새 소식이 있어요!');await expect(prompt).toContainText('운영자 소식을 꼭 읽어 주세요');
 for(const id of ['#notice-prompt-go','#notice-prompt-later']){const box=await page.locator(id).boundingBox();expect(box.height).toBeGreaterThanOrEqual(44);expect(box.width).toBeGreaterThanOrEqual(44);}
 if(info.project.name==='mobile'){mkdirSync('shots',{recursive:true});await page.screenshot({path:'shots/새소식_안내_390x844.png'});}
 await page.keyboard.press('Escape');await expect(prompt).toHaveCount(0);
 expect(await page.evaluate(k=>localStorage.getItem(k),READ)).toBeNull();
 await page.reload({waitUntil:'domcontentloaded'});await page.locator('#continue').click();await expect(page.locator('#hud')).toBeVisible({timeout:45000});
 await expect(prompt).toBeVisible();
 await page.locator('#notice-prompt-go').click();await expect(prompt).toHaveCount(0);await expect(page.locator('#modal')).toContainText('운영자 소식');
 expect(await page.evaluate(k=>localStorage.getItem(k),READ)).toBeTruthy();
 await page.reload({waitUntil:'domcontentloaded'});await page.locator('#continue').click();await expect(page.locator('#hud')).toBeVisible({timeout:45000});
 await page.waitForTimeout(1500);await expect(prompt).toHaveCount(0);
 await page.evaluate(k=>localStorage.setItem(k,'older-notice'),READ);
 await page.reload({waitUntil:'domcontentloaded'});await page.locator('#continue').click();await expect(prompt).toBeVisible({timeout:45000});
});
