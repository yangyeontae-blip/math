import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newSave,validateSave,grantMathQuestionXp,rewardFor,huntingRewardFor} from '../src/rules';
import {claimDonation,goalsReached} from '../src/donation';
import {tradeStock,emptyMarket,validQuote} from '../src/stock-market';
import {marketQuote,marketSlot,slotTime} from '../worker/market.js';
import {titleEffect,titleAvailable,titleDefinition} from '../src/titles';
import {compatibleTitleProfile,parsePlazaProfile} from '../src/plaza-protocol';
import {plazaProfile} from '../src/plaza-identity';
const quote=(prices=[100,100,100])=>({slot:1,nextAt:100,prices,history:[]});
test('market uses 9am and 1pm Korea boundaries and common bounded prices',async()=>{
 const at=Date.parse('2026-12-02T09:00:00+09:00');assert.equal(marketSlot(at-1)+1,marketSlot(at));assert.equal(slotTime(marketSlot(at)),at);
 const noon=Date.parse('2026-12-02T13:00:00+09:00');assert.equal(marketSlot(noon-1)+1,marketSlot(noon));
 const a=await marketQuote(at,'test-secret'),b=await marketQuote(at+1000,'test-secret');assert.deepEqual(a.prices,b.prices);assert.deepEqual(a.history,b.history);assert.equal(a.nextAt,noon);assert.equal(a.history.length,14);assert.ok(validQuote(a));
 for(let i=0;i<30;i++)assert.ok(validQuote(await marketQuote(at+i*86400000,'test-secret')));
});
test('stock partial sales preserve cost, losses, principal cap and save round trips',()=>{
 const s=newSave('주식',0);s.berries=1100000;tradeStock(s,1,10000,true,quote());assert.equal(s.berries,100000);assert.throws(()=>tradeStock(s,0,1,true,quote()),/100만/);
 tradeStock(s,1,2500,false,quote([100,80,100]));assert.equal(s.berries,300000);assert.equal(s.market.realized,-50000);assert.deepEqual(s.market.holdings[1],{quantity:7500,cost:750000});
 tradeStock(s,1,7500,false,quote([100,120,100]));assert.equal(s.market.realized,100000);assert.deepEqual(s.market.holdings[1],{quantity:0,cost:0});assert.deepEqual(validateSave(s),s);
 const before=structuredClone(s);for(const q of [0,-1,1.1,NaN,Number.MAX_SAFE_INTEGER])assert.throws(()=>tradeStock(s,0,q,true,quote()));assert.deepEqual(s,before);
 assert.throws(()=>tradeStock(s,0,1,false,quote()));assert.throws(()=>tradeStock(s,0,1,true,quote([1,100,100])));
});
test('v26 migration adds empty investing and reward claims without losing the adventure',()=>{
 const s=newSave('모험',0);s.berries=1234;const old:any=structuredClone(s);old.version=26;delete old.market;delete old.donationClaims;const restored=validateSave(old);assert.equal(restored.version,28);assert.deepEqual(restored.market,emptyMarket());assert.deepEqual(restored.donationClaims,[]);assert.equal(restored.berries,1234);assert.equal(old.version,26);
 assert.throws(()=>validateSave({...s,market:{holdings:[],realized:0}}));assert.throws(()=>validateSave({...s,donationClaims:[20000000,20000000]}));
});
test('shared donation gifts need exact goals, are once per adventure and unlock cosmetic title',()=>{
 const s=newSave('함께',0);assert.equal(goalsReached(19999999),4);assert.equal(goalsReached(20000000),5);assert.equal(goalsReached(30000000),6);
 assert.throws(()=>claimDonation(s,19999999,20000000));assert.equal(claimDonation(s,30000000,20000000),5000);assert.throws(()=>claimDonation(s,30000000,20000000));assert.equal(claimDonation(s,30000000,30000000),10000);assert.equal(s.berries,15000);assert.equal(s.donation!.given,0);
 assert.ok(titleAvailable(s,titleDefinition('donation-together')!));s.selectedTitleId='donation-together';assert.equal(titleEffect(s).attack,1);assert.deepEqual(validateSave(s),s);
 const p=plazaProfile(s)!;assert.ok(parsePlazaProfile(p));assert.equal(compatibleTitleProfile(p,4).selectedTitleId,null);assert.equal(compatibleTitleProfile(p,5).selectedTitleId,'donation-together');
});
test('math answer grants doubled growth and new berries without changing hunting',()=>{
 const s=newSave('수학',0);s.level=100;const hunt=huntingRewardFor(s,0,1);const r=grantMathQuestionXp(s,12,1);assert.equal(r.xp,800);assert.equal(r.berries,800);assert.equal(s.berries,800);assert.deepEqual(huntingRewardFor(s,0,1),hunt);
 const battle=rewardFor(s,0,true,1);assert.equal(battle.berries,816);assert.equal(battle.xp,800);
});
