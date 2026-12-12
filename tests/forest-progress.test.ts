import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newSave, validateSave } from '../src/rules';
import { ensureFinanceSociology, validFinanceSociology, repairFinanceSociology, emptyFinanceSociology, kstDayNumber, STICKER_IDS, summarizeCompetencies } from '../src/finance-sociology';
import { questStatus, noteQuestEvent, claimForestQuest, awardSticker, addHeart, addStars, spendStars, noteBestPrice, buildProp, plantFlower, forestStage } from '../src/forest-progress';
import { JUICE_MOODS, bestPricesFor, runJuiceShopBatch } from '../src/juice-shop';
import { chooseDreamGoal, saveIntoDreamGoal, cancelDreamGoal, stashEmergencyBerries, withdrawEmergencyBerries, claimDreamGoal, testUmbrellaEmergency } from '../src/budget-ledger';
import { CRITICAL_CASES, submitCriticalCase } from '../src/critical-finance';
const now=Date.parse('2026-12-04T09:00:00+09:00'), tomorrow=now+86400000;

test('forest quest first visit, once daily, KST boundary and progress reset',()=>{
  const s=newSave('숲친구',0,3), f=ensureFinanceSociology(s);
  assert.equal(questStatus(s,now).target,1); assert.equal(claimForestQuest(s,now),false);
  noteQuestEvent(s,'juice',now); const before=s.berries;
  assert.equal(claimForestQuest(s,now),true); assert.equal(s.berries,before+30);
  assert.equal(claimForestQuest(s,now),false); assert.equal(f.forestStars,1); assert.equal(f.forestQuestsDone,1);
  f.tutorialDone=true; assert.equal(questStatus(s,tomorrow).ready,false); assert.equal(f.questProgress?.juice,0);
  assert.equal(kstDayNumber(Date.parse('2026-12-04T23:59:59+09:00'))+1,kstDayNumber(Date.parse('2026-12-05T00:00:00+09:00')));
});
test('stickers, weather stars and hearts cannot be farmed; hearts max five',()=>{
  const s=newSave('숲친구',0,3), f=ensureFinanceSociology(s);
  assert.equal(awardSticker(s,'magnifier'),true);assert.equal(awardSticker(s,'magnifier'),false);assert.equal(awardSticker(s,'unknown'),false);
  for(let i=0;i<9;i++){addHeart(s,'bear',now+i*86400000);addHeart(s,'bear',now+i*86400000);}
  assert.equal(f.hearts?.bear?.n,5);
  for(let i=0;i<5;i++)noteBestPrice(s,'rainy',now);assert.equal(f.forestStars,1);
  noteBestPrice(s,'hot',now);assert.equal(f.forestStars,2);
  assert.deepEqual(JUICE_MOODS.map(bestPricesFor),[[55],[35],[25,35]]);
});
test('building consumes stars only, permanent props coexist, flowers cap at five',()=>{
  const s=newSave('숲친구',0,3), f=ensureFinanceSociology(s), berries=s.berries;
  assert.equal(buildProp(s,'flowers'),false);addStars(s,20);
  for(const k of ['flowers','lanterns','starter'] as const)assert.equal(buildProp(s,k),true);
  assert.equal(buildProp(s,'flowers'),false);for(let i=0;i<6;i++)plantFlower(s);
  assert.equal(f.builtProps?.length,3);assert.equal(f.flowerBeds,5);assert.equal(f.forestStars,6);assert.equal(s.berries,berries);
  assert.equal(summarizeCompetencies(f).counts.civic,8);
  assert.equal(spendStars(s,-1),false);assert.equal(spendStars(s,100),false);
  assert.deepEqual([0,3,6,9,12].map(forestStage),['씨앗 숲','새싹 숲','작은 숲','꽃 핀 숲','반짝이는 숲']);
});
test('old version 28 assets preserved and optional progress repaired without free stars',()=>{
  const old=emptyFinanceSociology();old.emergencyBerries=100;old.solvedCases=['mid-unit-price'];old.coopChoice='lanterns';
  assert.equal(validFinanceSociology(old),true);
  const fixed=repairFinanceSociology({...old,forestStars:-2,stickers:['magnifier','magnifier','unknown'],hearts:{bear:{n:50,day:-2}},builtProps:['flowers','flowers','bad']}).state!;
  assert.equal(fixed.emergencyBerries,100);assert.deepEqual(fixed.solvedCases,old.solvedCases);assert.equal(fixed.forestStars,0);assert.deepEqual(fixed.stickers,['magnifier']);assert.equal(fixed.hearts?.bear?.n,5);assert.equal(validFinanceSociology(fixed),true);
  assert.deepEqual(repairFinanceSociology(old).state?.builtProps,['lanterns']);
  const s=newSave('숲친구',0,3);s.finSoc=old;assert.equal(validateSave(s).version,28);
  const before=s.berries;submitCriticalCase(s,'mid-unit-price','a');assert.equal(s.berries,before);assert.equal(s.finSoc.forestStars??0,0);
  assert.equal(STICKER_IDS.length,13);
});
test('berry economy keeps sales table, daily three cap, no detective replay or deposit/withdraw reward loop',()=>{
  const s=newSave('숲친구',0,3);s.berries=1000;const f=ensureFinanceSociology(s);f.tutorialDone=true;
  const prices=[25,35,55] as const;
  for(let i=0;i<3;i++) {const res=runJuiceShopBatch(s,prices[i],'evidence',undefined,now);assert.equal(res.receipt.cost,100);assert.ok(res.receipt.profit<=85);}
  assert.throws(()=>runJuiceShopBatch(s,25,'evidence',undefined,now));
  for(const c of CRITICAL_CASES.filter(c=>c.band==='mid')) {const before=s.berries;submitCriticalCase(s,c.id,c.answerId);assert.equal(s.berries,before+80);submitCriticalCase(s,c.id,c.answerId);assert.equal(s.berries,before+80);}
  chooseDreamGoal(s,'goal-ride-scooter');
  for(let i=0;i<10;i++){saveIntoDreamGoal(s,50);cancelDreamGoal(s);chooseDreamGoal(s,'goal-ride-scooter');stashEmergencyBerries(s,100);withdrawEmergencyBerries(s);}
  const q=questStatus(s);if(q.ready)claimForestQuest(s);const before=s.berries, stars=f.forestStars;
  for(let i=0;i<10;i++)claimForestQuest(s);assert.equal(s.berries,before);assert.equal(f.forestStars,stars);
  saveIntoDreamGoal(s,300);const first=claimDreamGoal(s);assert.equal(first.bonus,30);const earned=f.forestStars;
  chooseDreamGoal(s,'goal-ride-scooter');saveIntoDreamGoal(s,300);assert.equal(claimDreamGoal(s).bonus,0);assert.equal(f.forestStars,earned);
  stashEmergencyBerries(s,100);const umbrella=s.berries;testUmbrellaEmergency(s);testUmbrellaEmergency(s);assert.equal(s.berries,umbrella+50);
  assert.equal(validateSave(s).version,28);
});
