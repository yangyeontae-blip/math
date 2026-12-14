import { test, expect } from '@playwright/test';
import { newSave } from '../src/rules.ts';
import { claimSeedGrant, stashEmergencyBerries } from '../src/budget-ledger.ts';
// 2026-12-14 선생님 지시: 금융의 숲은 닫아요. 지도·광장·상점거리·메뉴·설정·공지 어디에서도 들어갈 수 없고, 옛 저장(금융 기록 포함)은 그대로 읽혀요.
test('finance forest is closed everywhere and an old save with finance records still loads unchanged',async({page},info)=>{
  test.setTimeout(240000);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.routeWebSocket(/.*/,ws=>ws.close());
  const now=Date.parse('2026-12-05T09:00:00+09:00');
  const save=newSave('숲친구',0,3);save.berries=50;claimSeedGrant(save,now);stashEmergencyBerries(save,30,'우산 대비');
  save.teacherMode=true;save.settings.lowQuality=true;save.settings.music=save.settings.sound=false;save.tutorial={collected:true,battle:true,shop:true};
  await page.goto('/',{waitUntil:'domcontentloaded'});
  await page.evaluate(s=>{localStorage.clear();localStorage.setItem('berry-forest-save-v1',JSON.stringify(s));localStorage.setItem('berry-forest-ambience-v1','off');localStorage.setItem('berry-display-v1',JSON.stringify({clean:false,view:'normal'}));},save);
  await page.reload({waitUntil:'domcontentloaded'});await page.locator('#continue').click();await expect(page.locator('#hud')).toBeVisible({timeout:30000});
  const api=await page.evaluate(()=>Object.keys(window.__berry));expect(api).not.toContain('enterFinanceForest');expect(api).not.toContain('openFinanceHub');
  const noFinance=async where=>{const text=await page.evaluate(()=>document.body.innerText);expect(text,where).not.toContain('금융');};
  await noFinance('광장');
  for(const open of ['openAdventureMap','openStageMap','openSettings','openNoticeBoard','openReport']){await page.evaluate(n=>window.__berry[n](),open);await expect(page.locator('#modal')).toBeVisible();await noFinance(open);await page.evaluate(()=>window.__berry.closeModal());}
  await page.locator('#stage-map').click();await expect(page.locator('#modal')).toContainText('모험 지도');await noFinance('전체 지도');await page.locator('[data-nav="shops"]').first().click();await expect(page.locator('#modal')).toContainText('상점거리');await noFinance('상점거리 메뉴');await page.evaluate(()=>window.__berry.closeModal());
  await page.evaluate(()=>{const w=window.__berry.getWorld();w.enterMarket(window.__berry.getState());window.__berry.refresh();});
  const ids=await page.evaluate(()=>window.__berry.getWorld().entities.map(e=>e.id));expect(ids).toContain('berryBank');expect(ids.filter(id=>/finance|^fin[A-Z]/.test(id))).toEqual([]);
  await page.waitForTimeout(1500);await noFinance('상점거리 장면');await page.screenshot({path:info.outputPath('market-without-finance-forest.png')});
  await page.evaluate(()=>window.__berry.persist());
  const kept=await page.evaluate(()=>JSON.parse(localStorage.getItem('berry-forest-save-v1')).finSoc);
  expect(kept.emergencyBerries).toBe(save.finSoc.emergencyBerries);expect(kept.lastSeedGrantDay).toBe(save.finSoc.lastSeedGrantDay);
  expect(errors).toEqual([]);
});
