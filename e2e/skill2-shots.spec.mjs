import {completeMathTrial} from './career-math-helpers.mjs';
import {stageBerries} from '../src/stages.ts';
import {test,expect} from '@playwright/test';
import {newSave} from '../src/rules.ts';
test.describe.configure({timeout:300000});
async function start(page,s){s.settings.lowQuality=true;s.settings.music=s.settings.sound=false;s.tutorial={collected:true,battle:true,shop:true};await page.goto('/',{waitUntil:'domcontentloaded'});await page.evaluate(s=>{localStorage.clear();localStorage.setItem('berry-forest-save-v1',JSON.stringify(s));localStorage.setItem('berry-forest-ambience-v1','off');localStorage.setItem('berry-forest-entitlements-v1',JSON.stringify({'full-grades':true}));localStorage.setItem('berry-display-v1',JSON.stringify({clean:false,view:'normal'}));},s);await page.reload({waitUntil:'domcontentloaded'});await page.locator('#continue').click();await expect(page.locator('#hud')).toBeVisible({timeout:30000});}
async function school(page){await page.locator('#stage-map').click();await page.locator('[data-nav="academy"]').first().click();await teacher(page);}
async function teacher(page){await page.evaluate(()=>{const w=window.__berry.getWorld(),e=w.entities.find(e=>e.id==='academyTeacher');w.player.position.set(e.x,0,e.z+.6);});await expect(page.locator('#interact')).toContainText('스킬');if(await page.locator('#touch-talk').isVisible())await page.locator('#touch-talk').click();else await page.keyboard.press('e');await expect(page.locator('.career-release')).toBeVisible();}
const OUT='screenshots/1216/skill-art/';
async function top(page){await page.locator('#modal-content').evaluate(el=>el.scrollTop=0);}
test('skill2 shots: job select, skill window, advancement',async({page},info)=>{
 const vp=info.project.name==='mobile'?'390':'1280';
 const failed=[];page.on('response',r=>{if(r.url().includes('/art/skill2/')&&r.status()>=400)failed.push(r.status()+' '+r.url());});
 const s=newSave('그림친구',0,3);s.level=200;await start(page,s);await school(page);
 await expect(page.locator('.career-job-card')).toHaveCount(6);
 await page.waitForTimeout(800);
 await top(page);await page.screenshot({path:OUT+`job-select-${vp}.png`});
 await page.locator('.career-job-grid').scrollIntoViewIfNeeded();await page.screenshot({path:OUT+`job-cards-${vp}.png`});
 await page.locator('[data-career-action="choose-job"][data-job="ranger"]').click();
 await expect(page.locator('.career-job-card[data-job-card="ranger"]')).toHaveClass(/is-selected/);
 await page.waitForTimeout(800);
 await top(page);await page.screenshot({path:OUT+`job-chosen-banner-${vp}.png`});
 await page.locator('.career-skill-list').first().scrollIntoViewIfNeeded().catch(()=>{});await page.waitForTimeout(500);await page.screenshot({path:OUT+`skill-window-${vp}.png`});
 await page.locator('.career-slots').first().scrollIntoViewIfNeeded().catch(()=>{});await page.screenshot({path:OUT+`skill-slots-${vp}.png`});
 await page.locator('[data-career-action="start-trial"]').click();await completeMathTrial(page);await page.locator('[data-career-action="advance-job"]').click();
 await page.waitForTimeout(800);await top(page);await page.screenshot({path:OUT+`advance-${vp}.png`});
 await page.locator('.career-skill-list').first().scrollIntoViewIfNeeded().catch(()=>{});await page.waitForTimeout(400);await page.screenshot({path:OUT+`advance-skills-${vp}.png`});
 const imgs=await page.evaluate(()=>[...document.querySelectorAll('img.career-remaster-art')].map(i=>[i.currentSrc.split('/art/')[1],i.naturalWidth]));
 console.log('IMGS',JSON.stringify(imgs));
 expect(failed).toEqual([]);expect(imgs.length).toBeGreaterThan(3);for(const [,w] of imgs)expect(w).toBeGreaterThan(0);
});
