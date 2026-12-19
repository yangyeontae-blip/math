// 2026-12-19 베리숲 의견 7단계: 연태쌤 안내에 '친구와 베리 주고받기' 한 장이 들어갔고, 폰·PC에서 넘치지 않아요.
import {test,expect} from '@playwright/test';
import {newSave} from '../src/rules.ts';
test('연태쌤 안내에 친구와 베리 주고받기 한 장이 보이고 화면 밖으로 넘치지 않아요',async({page},info)=>{
 test.setTimeout(240000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.routeWebSocket(/.*/,ws=>ws.close());
 const s=newSave('안내친구',0,3);s.level=60;s.settings.lowQuality=true;s.settings.music=s.settings.sound=false;s.tutorial={collected:true,battle:true,shop:true};
 await page.goto('/',{waitUntil:'domcontentloaded'});
 await page.evaluate(s=>{localStorage.clear();localStorage.setItem('berry-forest-save-v1',JSON.stringify(s));localStorage.setItem('berry-graphics-v1','1');localStorage.setItem('berry-forest-ambience-v1','off');},s);
 await page.reload({waitUntil:'domcontentloaded'});await page.locator('#continue').click();await expect(page.locator('#hud')).toBeVisible({timeout:90000});
 await page.evaluate(()=>{const w=window.__berry.getWorld(),e=w.entities.find(e=>e.id==='guide');w.player.position.set(e.x,0,e.z+1);});
 await expect(page.locator('#interact')).toContainText('마을 안내');
 if(info.project.use.isMobile)await page.locator('#touch-talk').click();else await page.keyboard.press('e');
 await expect(page.locator('.talk-bubble')).toHaveClass(/finished/,{timeout:5000});
 if(info.project.use.isMobile)await page.locator('.talk-bubble').click();else await page.keyboard.press('e');
 await expect(page.locator('#modal-content')).toContainText('중앙광장 안내');
 const tip=page.locator('.pg-tip');await tip.scrollIntoViewIfNeeded();
 await expect(tip).toContainText('친구와 베리 주고받기');await expect(tip).toContainText('거래하기');await expect(tip).toContainText('우체통 선물');
 const fits=await tip.evaluate(el=>{const r=el.getBoundingClientRect();return r.left>=0&&r.right<=window.innerWidth&&el.scrollWidth<=el.clientWidth+1;});
 expect(fits).toBe(true);
 await page.screenshot({path:info.outputPath('guide-trade-tip.png')});
 expect(errors).toEqual([]);
});
