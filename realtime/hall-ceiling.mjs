// 2026-12-18 서버 기준 순위 1단계: '정답 영수증 + 서버 천장'.
// 서버는 영수증(실제로 맞힌 문제·잡은 몬스터)을 게임과 똑같은 보상 함수(src/rules.ts·world-two-rules.ts)에 넣되,
// 물약·수학자 카드·칭호·풍차·뽀짝이를 모두 최대로 켠 '천장 캐릭터'로 계산해요. 그래서 정직한 아이의 실제 값은 언제나 천장 이하예요.
// 공식은 복사하지 않아요 — 게임 공식이 바뀌면 천장도 그대로 따라가요.
import {newSave,grantMathQuestionXp,grantReward,grantHuntingReward,journeyFor,POTIONS,OUTFITS,WEAPONS,MONSTERS,PPOJJAK_PET_ID} from '../src/rules.ts';
import {grantWorldTwoReward} from '../src/world-two-rules.ts';
import {WORLD_TWO_REGIONS,worldTwoBoss} from '../src/world-two.ts';
import {HUNT_ZONES} from '../src/hunting.ts';
import {TITLE_BONUS_CAPS} from '../src/titles.ts';
import {PERK_CAPS} from '../src/scholar-perks.ts';
import {MACHINE_COSTS} from '../src/berry-machine.ts';
import {validReceiptBatch,gradeBattleReceipt} from '../src/answer-receipts.ts';

export const CEILING_LIMITS=Object.freeze({
 answerGapMs:2000,        // 정답과 정답 사이 최소 간격(더 빠르면 그 정답은 0)
 killGapMs:1500,          // 처치와 처치 사이 최소 간격
 dailyAnswers:6000,       // 하루(한국 날짜) 인정하는 최대 정답 수(2초에 하나씩 3시간 넘게)
 dailyKills:6000,         // 하루 인정하는 최대 처치 수
 futureMs:120_000,        // 서버 시각보다 2분 넘게 앞선 영수증은 버려요
 levelSlack:level=>Math.max(20,Math.ceil(level*.05)), // 문제 없는 소소한 경험치·반올림 차이용 여유(설계서 2-1)
 allowance:level=>Math.max(500_000,level*2_000),       // 영수증이 없는 작은 베리 길(줍기·낚시·은행·주식 등) 하루 허용량
});
const DAY=86_400_000,KST=9*3_600_000;
export const kstDay=ms=>Math.floor((ms+KST)/DAY);
const maxBy=(list,f)=>list.reduce((best,item,i)=>f(item)>f(list[best])?i:best,0);
const maxPotion=kind=>Math.max(...POTIONS.filter(p=>p.kind===kind).map(p=>p.multiplier));
/** 게임에서 한 아이가 동시에 가질 수 있는 가장 센 배수(물약 × 수학자 카드 상한 × 칭호 상한). 풍차·뽀짝이·버닝은 게임 함수가 직접 곱해요. */
export const CEILING_MULTIPLIERS=Object.freeze({
 xp:maxPotion('xp')*(1+PERK_CAPS.xp)*(1+TITLE_BONUS_CAPS.xp),
 berry:maxPotion('berry')*(1+PERK_CAPS.berry)*(1+Math.max(TITLE_BONUS_CAPS.berries,TITLE_BONUS_CAPS.huntBerries)),
});
const BEST_OUTFIT=maxBy(OUTFITS,o=>o.xpBonus),BEST_WEAPON=maxBy(WEAPONS,w=>w.bonus);
// 제2세계 첫 승리 보너스는 보스마다 한 번(성운룡=2, 세계수=12, 나머지 외곽 보스는 게임에서 한 칸을 같이 써요=-1).
const firstKey=region=>region===2?2:region===12?12:-1;

/** 기존 기록을 출발점으로 천장을 새로 만들어요(설계서 4절: 아무도 내려가지 않게 지금 서버 값 그대로). */
export function startCeiling(level,berries,now){
 return {v:1,mode:'legacy',level,xp:0,earned:Math.max(berries,CEILING_LIMITS.allowance(level)),seq:0,lastT:0,lastAnswerT:0,lastKillT:0,day:kstDay(now),dayAnswers:0,dayKills:0,allowDay:kstDay(now),hd:{date:'',counts:[0,0,0,0]},wd:null,w2f:[]};
}
/** 아직 영수증을 보내지 않는(옛 판) 동안은 천장이 서버가 인정한 값을 그대로 따라가요. 그래서 새 판으로 바꾸는 순간에도 내려가지 않아요. */
export function followLegacy(cap,level,berries){if(cap.mode!=='legacy')return cap;return {...cap,level:Math.max(cap.level,level),xp:cap.level<level?0:cap.xp,earned:Math.max(cap.earned,berries)};}
/** 날이 바뀌면 작은 베리 길의 하루 허용량을 한 번 더해요(서버 시각 기준). */
export function accrueAllowance(cap,now){const day=kstDay(now);if(day<=cap.allowDay)return cap;return {...cap,earned:cap.earned+CEILING_LIMITS.allowance(cap.level),allowDay:day};}

function ceilingSave(cap){
 const s=newSave('천장',0,3);s.level=cap.level;s.xp=cap.xp;s.berries=0;
 s.potions.xpMultiplier=CEILING_MULTIPLIERS.xp;s.potions.xpUntil=Number.MAX_SAFE_INTEGER;
 s.potions.berryMultiplier=CEILING_MULTIPLIERS.berry;s.potions.berryUntil=Number.MAX_SAFE_INTEGER;
 s.career.machine={level:MACHINE_COSTS.length,charge:0,produced:0};s.pet=PPOJJAK_PET_ID;
 s.outfit=BEST_OUTFIT;s.outfits[BEST_OUTFIT]??=0;s.weapon=BEST_WEAPON;s.weapons[BEST_WEAPON]??=0;
 s.career.daily=structuredClone(cap.hd??{date:'',counts:[0,0,0,0]});
 for(const r of s.world2.regions)r.claimed=true;if(cap.wd)s.world2.daily=structuredClone(cap.wd);
 s.world2.bossClaimed=true;s.world2.outerBoss.wins=1;s.world2.thirdBoss.wins=1;
 return s;
}
/**
 * 영수증 묶음 하나를 천장에 더해요. 돌려주는 값: {cap, reply, credited, rejected, reason}
 * - 번호가 이어지지 않으면(건너뛰기·되돌리기) 그 묶음은 0으로 인정하고 서버 번호를 알려 줘요(reply.seq).
 * - 이미 받은 번호는 다시 세지 않아요(reply.ack만).
 * - 틀린 답, 너무 빠른 간격, 시각을 거꾸로 돌린 것, 하루 상한을 넘은 것은 하나씩 0으로 쳐요.
 */
export function applyReceipts(cap,batch,now,L=CEILING_LIMITS){
 if(batch===undefined||batch===null)return {cap,reply:null,credited:0,rejected:0,reason:'none'};
 if(!validReceiptBatch(batch))return {cap,reply:{seq:cap.seq},credited:0,rejected:0,reason:'invalid'};
 if(batch.to<=cap.seq)return {cap:{...cap,mode:'receipt'},reply:{ack:cap.seq},credited:0,rejected:0,reason:'duplicate'};
 if(batch.from>cap.seq+1)return {cap,reply:{seq:cap.seq},credited:0,rejected:batch.items.length,reason:'gap'};
 const next={...cap,mode:'receipt',hd:structuredClone(cap.hd),wd:cap.wd&&structuredClone(cap.wd),w2f:[...cap.w2f]},s=ceilingSave(next);
 let credited=0,rejected=0;
 for(let i=cap.seq+1-batch.from;i<batch.items.length;i++){
  const item=batch.items[i],t=item.t;
  // 시각은 앞으로만 가야 하고(되돌리기 막기), 서버 시각보다 많이 앞설 수 없어요.
  if(t<next.lastT||t>now+L.futureMs){rejected++;continue;}
  next.lastT=t;const day=kstDay(t);if(day!==next.day){next.day=day;next.dayAnswers=0;next.dayKills=0;}
  const before={level:s.level,xp:s.xp,berries:s.berries};
  if(item.k==='b'||item.k==='u'){
   if(t-next.lastAnswerT<L.answerGapMs||next.dayAnswers>=L.dailyAnswers){rejected++;continue;}
   if(item.k==='b'&&!gradeBattleReceipt(item)){rejected++;continue;}
   next.lastAnswerT=t;next.dayAnswers++;grantMathQuestionXp(s,12,t);
  }else{
   if(t-next.lastKillT<L.killGapMs||next.dayKills>=L.dailyKills){rejected++;continue;}
   let ok=false;
   if(item.k==='h'&&HUNT_ZONES[item.z])ok=grantHuntingReward(s,item.z,t).eligible;
   else if(item.k==='m'&&MONSTERS[item.m]){journeyFor(s).stage=item.s;ok=grantReward(s,item.m,item.a===1,t,true).xp>0;}
   else if(item.k==='w'&&WORLD_TWO_REGIONS[item.r]&&(!item.b||worldTwoBoss(item.r))){
    s.world2.location={region:item.r,boss:item.b===1};const key=firstKey(item.r),first=item.b===1&&item.f===1&&!next.w2f.includes(key);
    if(first){if(key===2)s.world2.bossClaimed=false;else if(key===12)s.world2.thirdBoss.wins=0;else s.world2.outerBoss.wins=0;}
    const reward=grantWorldTwoReward(s,{id:'ceiling-'+batch.from+'-'+i,encounter:'world2-'+item.r+(item.b?'-boss':''),zone:0,enemyType:'melee',practice:false},1,t);
    if(reward.first)next.w2f.push(key);s.world2.bossClaimed=true;s.world2.outerBoss.wins=Math.max(1,s.world2.outerBoss.wins);s.world2.thirdBoss.wins=Math.max(1,s.world2.thirdBoss.wins);
    ok=reward.multiplier>0;
   }
   if(!ok){Object.assign(s,before);rejected++;continue;}
   next.lastKillT=t;next.dayKills++;
  }
  credited++;
 }
 next.level=s.level;next.xp=s.xp;next.earned=Math.min(Number.MAX_SAFE_INTEGER,next.earned+s.berries);next.hd=s.career.daily;next.wd=s.world2.daily;next.seq=batch.to;
 return {cap:next,reply:{ack:batch.to},credited,rejected,reason:'ok'};
}
/** 순위에 올릴 수 있는 최대 레벨·베리. */
export function ceilingLimit(cap,L=CEILING_LIMITS){return {level:cap.level+L.levelSlack(cap.level),berries:cap.earned};}
