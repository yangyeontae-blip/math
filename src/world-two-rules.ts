import {CLOUD_ISLANDS,CLOUD_GOAL,BOSS_GOAL,cloudLock,cloudUnits} from './world-four';
import {generateReviewQuestion,answerCurriculumQuestion} from './curriculum';
import {burningBerryMultiplier,burningNow,burningXpMultiplier,newYearActive,NEW_YEAR_XP} from './burning';
/** 한 번만 받는 경험치 선물도 새해 이벤트 동안에는 2배예요(평소 버닝타임에는 그대로). */
const giftXp=(xp:number,now:number)=>newYearActive(now)?xp*NEW_YEAR_XP:xp;
import {chargeBerryMachine,berryMachineMultiplier} from './berry-machine';
import {titleBonus} from './titles';
import {operatorAccess} from './operator-access';
import type {Save} from './rules';
import {appliedAstralQuestion} from './astral-questions';
import {practiceQuestion,potionEffects,PPOJJAK_PET_ID} from './rules';
import {todayKey} from './daily';
import {WORLD_TWO_REGIONS,WORLD_TWO_BEACONS,WORLD_TWO_CORE_REGIONS,canEnterWorldTwo,worldTwoRegionReady,worldTwoBoss,emptyWorldTwoDaily} from './world-two';
import type {HuntDefeatEvent} from './hunting';
const claims=new WeakMap<Save,Set<string>>();
function award(s:Save,berries:number,xp:number){s.berries=Math.min(1e9,s.berries+berries);s.xp+=xp;s.world2.totalBerries=Math.min(1e9,s.world2.totalBerries+berries);s.world2.totalXp=Math.min(1e9,s.world2.totalXp+xp);let levels=0;while(s.level<100000&&s.xp>=s.level*40){s.xp-=s.level*40;s.level++;levels++;s.berries=Math.min(1e9,s.berries+20+({30:30000,50:50000,100:100000}[s.level]??0));}if(s.level===100000)s.xp=Math.min(s.xp,s.level*40-1);return levels;}
export function claimWorldTwoRegion(s:Save,id:number,now=burningNow()){const r=s.world2.regions[id];if(!r||r.claimed||!worldTwoRegionReady(s.world2,id))return [] as number[];r.claimed=true;const granted=[] as number[];for(let i=0;id<WORLD_TWO_CORE_REGIONS&&i<3;i++){const weapon=27+id*3+i;if(s.weapons[weapon]===undefined){s.weapons[weapon]=0;granted.push(weapon);}}award(s,WORLD_TWO_REGIONS[id].bonus,giftXp(1000+id*500,now));return granted;}
export function activateWorldTwoBeacon(s:Save,id:number,player:{x:number;z:number}){const l=s.world2.location,p=WORLD_TWO_BEACONS[id];if(!l||l.boss||!Number.isInteger(id)||!p||!canEnterWorldTwo(s.world2,s.level,l.region)||!Number.isFinite(player.x)||!Number.isFinite(player.z)||Math.hypot(player.x-p.x,player.z-p.z)>3)return {activated:false,completed:false};const r=s.world2.regions[l.region];if(r.beacons.includes(id))return {activated:false,completed:false};r.beacons.push(id);r.beacons.sort();const before=r.claimed;claimWorldTwoRegion(s,l.region);return {activated:true,completed:!before&&r.claimed};}
function dailySlot(region:number,boss:boolean) {
  return boss ? worldTwoBoss(region)!.dailySlot : region < WORLD_TWO_CORE_REGIONS ? region : region<6 ? region+1 : region+2;
}
export function worldTwoRewardFor(s:Save,region:number,boss=false,now=Date.now()) {
  if (!canEnterWorldTwo(s.world2,s.level,region,boss,operatorAccess()) || !Number.isFinite(new Date(now).getTime())) return {berries:0,xp:0,multiplier:0};
  const base = boss ? worldTwoBoss(region)! : WORLD_TWO_REGIONS[region];
  const count = s.world2.daily.date===todayKey(new Date(now)) ? s.world2.daily.counts[dailySlot(region,boss)] : 0;
  return scaledReward(s,base,count,boss,now);
}
function scaledReward(s:Save,base:{berries:number;xp:number},count:number,boss:boolean,now:number){
  const multiplier = count>=(boss?3:100) ? .25 : 1;
  const potion = potionEffects(s,now), guardian = s.pet===PPOJJAK_PET_ID, tb = titleBonus(s);
  return {berries:Math.floor(base.berries*multiplier*potion.berryMultiplier*burningBerryMultiplier(now)*tb.huntBerries*berryMachineMultiplier(s)*(guardian?1.5:1)),xp:Math.floor(base.xp*multiplier*potion.xpMultiplier*burningXpMultiplier(now)*tb.xp*(guardian?1.4:1)),multiplier};
}
export function grantWorldTwoReward(s:Save,event:HuntDefeatEvent,seconds:number,now=Date.now()) {
  const empty={berries:0,xp:0,levels:0,completed:false,boss:false,first:false,multiplier:0};
  const location=s.world2.location;
  if (!location || event.practice || event.encounter!=='world2-'+location.region+(location.boss?'-boss':'') || !Number.isFinite(seconds) || seconds<=0) return empty;
  const seen=claims.get(s)??new Set<string>();
  if (seen.has(event.id)) return empty;
  const reward=worldTwoRewardFor(s,location.region,location.boss,now);
  if (!reward.multiplier) return empty;
  seen.add(event.id); claims.set(s,seen);chargeBerryMachine(s);
  const date=todayKey(new Date(now)), slot=dailySlot(location.region,location.boss);
  if (s.world2.daily.date!==date) s.world2.daily=emptyWorldTwoDaily(date);
  s.world2.daily.counts[slot]=Math.min(1e9,s.world2.daily.counts[slot]+1);
  let levels=award(s,reward.berries,reward.xp),completed=false,first=false;
  const unlocked=canEnterWorldTwo(s.world2,s.level,location.region,location.boss);
  if(!unlocked)return {...reward,levels,completed:false,boss:location.boss,first:false};
  if (location.boss) {
    const encounter=worldTwoBoss(location.region)!;
    if (location.region===2) {
      first=!s.world2.bossClaimed;
      s.world2.bossWins=Math.min(1e9,s.world2.bossWins+1);
      s.world2.bossClaimed=true;
      s.world2.bestBossSeconds=Math.min(s.world2.bestBossSeconds??Infinity,seconds);
      if (first) for (let id=26;id<29;id++) {
        s.outfits[id]??=0;
        if (!s.discoveries.outfits.includes(id)) s.discoveries.outfits.push(id);
      }
    } else {
      const progress=location.region===12?s.world2.thirdBoss:s.world2.outerBoss;
      first=progress.wins===0;
      progress.wins=Math.min(1e9,progress.wins+1);
      progress.bestSeconds=Math.min(progress.bestSeconds??Infinity,seconds);
    }
    if (first) levels+=award(s,encounter.firstBerries,giftXp(encounter.firstXp,now));
  } else {
    const region=s.world2.regions[location.region], wasClaimed=region.claimed;
    region.kills=Math.min(1e9,region.kills+1);
    claimWorldTwoRegion(s,location.region,now);
    completed=!wasClaimed&&region.claimed;
  }
  return {...reward,levels,completed,boss:location.boss,first};
}

// Each question belongs to one save and one step. A double tap cannot grant twice.
export function cloudRound(s:Save,id:number,boss:boolean,random=Math.random){
  if(cloudLock(s,id)||s.expedition.active)return;
  const island=CLOUD_ISLANDS[id],r=s.world2.clouds[id];
  if(boss?r.kills<CLOUD_GOAL:r.kills>=CLOUD_GOAL&&!r.wins)return;
  const units=cloudUnits(s.grade,id);
  const unit=units[r.dailyKills%units.length];
  const question=boss?appliedAstralQuestion(s.grade,id,8,random):generateReviewQuestion(unit,random,s.grade);
  // Keep first graders within the same number range as the practice forest.
  if(!boss&&s.grade===1){
    const q=practiceQuestion(unit,2,undefined,s.level,s.grade);
    const expression=q.dividend+(unit==='addition'?' + ':' − ')+q.divisor;
    question.prompt=expression+' = ?';
    question.answer=String(q.answer);
    question.hints=['처음 수 '+q.dividend+'에서 시작해요.',q.divisor+(unit==='addition'?'만큼 앞으로 세어 봐요.':'만큼 뒤로 세어 봐요.'),String(q.answer)];
    question.explanation=expression+' = '+q.answer;
  }
  const choices=question.choices?.slice()??[];
  if(!choices.length){
    const answer=Number(question.answer);
    const values=[answer,answer+1,answer+10,answer>1?answer-1:answer+2];
    for(let i=values.length-1;i>0;i--){
      const j=Math.floor(random()*(i+1));
      [values[i],values[j]]=[values[j],values[i]];
    }
    for(const n of values){
      const value=String(Number(n.toFixed(4)));
      choices.push({label:value,value});
    }
  }
  let done=false;
  function answer(value:string,now=Date.now()){
    if(done||cloudLock(s,id)||s.expedition.active||!answerCurriculumQuestion(question,value))return;
    done=true;
    const date=todayKey(new Date(now));
    if(date!==r.date){r.date=date;r.dailyKills=r.dailyWins=0;}
    if(boss&&++r.hits<BOSS_GOAL)return {berries:0,xp:0,bonus:0,won:false};
    const base=boss?{berries:island.berries*2,xp:island.xp*2}:island;
    const reward=scaledReward(s,base,boss?r.dailyWins:r.dailyKills,boss,now);
    let bonus=0,extraXp=0;
    if(boss){
      r.hits=0;
      if(!r.wins){bonus=island.bonus*2;extraXp=55000+id*5000;}
      r.wins=Math.min(1e9,r.wins+1);
      r.dailyWins=Math.min(1e9,r.dailyWins+1);
    }else{
      if(r.kills<CLOUD_GOAL&&++r.kills===CLOUD_GOAL){bonus=island.bonus;extraXp=7500+id*500;}
      r.dailyKills=Math.min(1e9,r.dailyKills+1);
    }
    chargeBerryMachine(s);
    const berries=reward.berries+bonus,xp=reward.xp+extraXp;
    award(s,berries,xp);
    return {berries,xp,bonus,won:boss};
  }
  return {id,boss,question,choices,answer};
}
