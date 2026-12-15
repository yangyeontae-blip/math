import {test,expect} from '@playwright/test';
import {newSave} from '../src/rules.ts';
import {marketQuote} from '../worker/market.js';
const day=86400000,launch=Date.parse('2026-12-01T13:00:00+09:00');
async function open(page,now,owned){
 await page.route('**/api/market',async r=>r.fulfill({json:await marketQuote(now,'browser-fixture')}));await page.route('**/api/donation',r=>r.fulfill({json:{total:25000000,gifts:300}}));
 const s=newSave('주식친구',0,3);s.berries=100000;s.settings.lowQuality=true;s.settings.music=s.settings.sound=false;s.tutorial={collected:true,battle:true,shop:true};if(owned)s.market.holdings[0]={quantity:5,cost:490};
 await page.goto('/',{waitUntil:'domcontentloaded'});await page.evaluate(s=>{localStorage.clear();localStorage.setItem('berry-forest-save-v1',JSON.stringify(s));localStorage.setItem('berry-forest-ambience-v1','off');},s);await page.reload();await page.locator('#continue').click();await expect(page.locator('#hud')).toBeVisible({timeout:30000});
 await page.evaluate(()=>window.__berry.openStockMarket());await expect(page.locator('.stock-bar').first()).toBeVisible();
}
test('stock bars: 7/14/30 days, reason card, average line, first day',async({page},info)=>{
 test.setTimeout(180000);const errors=[];page.on('pageerror',e=>errors.push(e.message));const shot=n=>page.screenshot({path:`screenshots/1216/stock/${info.project.name}-${n}.png`});
 await open(page,launch+15*day+4*3600000,true);
 await expect(page.locator('.stock-shop-art')).toHaveCount(3);expect(await page.locator('.stock-paper').evaluate(e=>e.scrollWidth<=e.clientWidth+1)).toBe(true);
 await expect.poll(()=>page.locator('.stock-shop-art').evaluateAll(a=>a.every(i=>i.complete&&i.naturalWidth>0))).toBe(true);
 await page.evaluate(()=>Promise.all([...document.querySelectorAll('.stock-shop-art')].map(i=>i.decode())));await page.locator('.stock-grid').scrollIntoViewIfNeeded();await page.waitForTimeout(400);await shot('1-list');
 await expect(page.locator('.stock-bar')).toHaveCount(7);await expect(page.locator('.stock-bar-day').last()).toHaveText('오늘');await expect(page.locator('.stock-bar-day').nth(5)).toHaveText('어제');await expect(page.locator('.stock-bar-day').nth(4)).toHaveText('그제');
 await expect(page.locator('.stock-avg').first()).toBeVisible();
 for(const b of await page.locator('.stock-bar').all())expect((await b.boundingBox()).height).toBeGreaterThanOrEqual(48);
 await page.locator('.stock-graph').scrollIntoViewIfNeeded();await shot('2-bars7');
 await page.locator('.stock-bar').nth(5).click();await expect(page.locator('.stock-why h5')).toContainText('어제');await expect(page.locator('.stock-why dl')).toContainText('이렇게 해 봐요');await page.locator('.stock-graph').scrollIntoViewIfNeeded();await shot('3-why');await page.locator('#stock-why').screenshot({path:`screenshots/1216/stock/${info.project.name}-3-why-card.png`});
 await page.locator('[data-stock-select="2"]').click();await page.locator('.stock-bar').last().click();await expect(page.locator('.stock-why-slot').first()).toBeVisible();await shot('3b-why-adventure');await page.locator('#stock-why').screenshot({path:`screenshots/1216/stock/${info.project.name}-3b-why-card-adventure.png`});
 await page.locator('[data-stock-range="14"]').click();await expect(page.locator('.stock-bar')).toHaveCount(14);await page.locator('.stock-graph').scrollIntoViewIfNeeded();await shot('4-bars14');
 await page.locator('[data-stock-range="30"]').click();await expect(page.locator('.stock-bar')).toHaveCount(16);await shot('5-bars30-early');
 expect(await page.locator('.stock-paper').evaluate(e=>e.scrollWidth<=e.clientWidth+1)).toBe(true);
 await page.locator('[data-stock-quantity="5"]').click();await expect(page.locator('.stock-order-gain')).toContainText('최대');
 expect(errors).toEqual([]);
});
test('stock bars: 30 days of history and the empty first day',async({page},info)=>{
 test.setTimeout(180000);const shot=n=>page.screenshot({path:`screenshots/1216/stock/${info.project.name}-${n}.png`});
 await open(page,launch+45*day+4*3600000,false);
 await page.locator('[data-stock-range="30"]').click();await expect(page.locator('.stock-bar')).toHaveCount(30);await page.locator('.stock-graph').scrollIntoViewIfNeeded();await shot('5-bars30');
});
test('stock bars: the empty first day',async({page},info)=>{
 test.setTimeout(180000);const shot=n=>page.screenshot({path:`screenshots/1216/stock/${info.project.name}-${n}.png`});
 await open(page,launch+3600000*2,false);
 await expect(page.locator('.stock-bar')).toHaveCount(1);await expect(page.locator('.stock-bar-change')).toHaveText('첫날');await page.locator('.stock-bar').click();await expect(page.locator('.stock-why')).toContainText('첫날');await page.locator('.stock-graph').scrollIntoViewIfNeeded();await shot('6-first-day');
});
