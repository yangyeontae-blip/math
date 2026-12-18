import { test, expect } from '@playwright/test';
import { newSave } from '../src/rules.ts';
import { graphics } from '../src/graphics.ts';

test('graphics selector persists all five levels on reload',async ({page},info)=>{
  test.setTimeout(360000);
  if(info.project.name==='desktop') await page.setViewportSize({width:1280,height:720});
  const save=newSave('반짝반짝숲속모험대장',0,3);
  save.settings.music=save.settings.sound=false;
  save.tutorial={collected:true,battle:true,shop:true};
  save.berries=1234567;
  await page.goto('/');
  await page.evaluate(s=>localStorage.setItem('berry-forest-save-v1',JSON.stringify(s)),save);
  const open=async()=>{
    await page.reload();
    await page.locator('#continue').click();
    await page.waitForFunction(()=>window.__berry?.getWorld()?.active);
    await page.evaluate(()=>window.__berry.openSettings());
  };
  await open();
  const menu=page.locator('#quality-toggle');
  await expect(menu.locator('option')).toHaveText(graphics.map(g=>g.name).reverse());
  for(const i of [4,3,2,1,0]){
    await menu.selectOption(String(i));
    await expect(page.locator('html')).toHaveAttribute('data-graphics',String(i));
    await open();
    await expect(menu).toHaveValue(String(i));
    expect(await page.evaluate(()=>window.__berry.getState().settings.lowQuality)).toBe(i<2);
  }
});
