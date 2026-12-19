import {hallId,validHallReport,HALL_BOARD_SIZE,HALL_LEVEL_SANE,HALL_BERRIES_SANE,hallNameHidden} from '../src/hall.ts';
import {parseChampionAppearance} from '../src/champion.ts';
import {rankingActive} from '../src/ranking-activity.ts';
import {startCeiling,followLegacy,accrueAllowance,applyReceipts,ceilingLimit} from './hall-ceiling.mjs';
import {validReceiptBatch} from '../src/answer-receipts.ts';
const PREFIX='hall:character:',QUARANTINE='hall:quarantine:',HALL_KEEP_MS=365*24*60*60*1000,HALL_CACHE_MS=60000;
// 2026-12-18 저장 조작 막기: 서버는 아이 기기가 보낸 숫자를 그대로 믿지 않아요.
// - 레벨은 '양동이' 방식: 실제로 흐른 시간만큼 올라갈 수 있는 몫이 차고, 그 몫까지만 반영해요.
//   정답 하나가 다음 레벨의 약 20%(물약 4배·버닝 2배를 겹치면 1.6레벨)이고, 가장 빠른 정직한 아이는 분당 약 48레벨이라 몫은 분당 60레벨로 둬요(처음 20은 너무 좁았어요).
// - 몫을 조금 넘으면 몫까지만 반영(정직한 아이는 조금 늦게 따라잡을 뿐 손해가 없어요).
// - 몫을 크게 넘거나(갑자기 수백 레벨), 처음 보는 기록이 이미 높으면 지우지 않고 '격리'로 옮겨 표에서 숨겨요. 선생님(운영자)이 되돌릴 수 있어요.
export const HALL_LIMITS=Object.freeze({
 newLevelMax:300,            // 처음 올라오는 캐릭터의 최대 레벨(새 캐릭터는 1레벨에서 시작)
 newBerriesMax:5_000_000,    // 처음 올라오는 캐릭터의 최대 베리
 levelPerMinute:60,          // 레벨 몫이 차는 속도(2026-12-19: 가장 빠른 정직한 아이 분당 약 48레벨보다 넉넉하게)
 levelBucket:300,            // 한 번에 쌓일 수 있는 레벨 몫(약 15분)
 suspectLevelGap:500,        // 몫보다 이만큼 더 높게 보내면 격리
 berryPerMinute:level=>Math.max(50_000,level*1_000), // 베리 몫(레벨이 높을수록 문제당 베리가 커요)
 berryBucketMinutes:30,
 suspectBerryFactor:20,      // 베리 몫의 20배를 넘게 한 번에 늘면 격리
 onePerNickname:true,        // 같은 닉네임은 표에 가장 좋은 기록 하나만(나머지는 숨김, 지우지 않음)
 // 2026-12-18 서버 기준 순위(정답 영수증 + 서버 천장). false = 0단계 관찰 모드: 천장은 계산해 /hall/review에 '보낸 값 vs 천장' 차이만 보여 주고 표는 지금처럼.
 // 1주 관찰 뒤 정직한 아이가 천장을 넘은 적이 없으면 true로 바꿔 배포해요(켠 뒤에는 영수증을 보내는 새 판 캐릭터만 천장으로 잘려요).
 ceilingEnforce:false,
});
const minutesBetween=(from,to)=>Number.isFinite(from)?Math.max(0,(to-from)/60000):0;
/** 기존 기록과 새 보고를 비교해 반영할 값을 정해요. 테스트가 직접 불러 써요. */
export function judgeHallReport(old,value,now,L=HALL_LIMITS){
 if(!old){
  if(value.level>L.newLevelMax)return {verdict:'quarantine',reason:'new-high-level'};
  if(value.berries>L.newBerriesMax)return {verdict:'quarantine',reason:'new-high-berries'};
  return {verdict:'accept',level:value.level,berries:value.berries,levelBudget:Math.max(0,L.levelBucket-(value.level-1)),berryBudget:L.berryPerMinute(value.level)*L.berryBucketMinutes};
 }
 const minutes=minutesBetween(old.seenAt??old.updatedAt,now);
 const levelBudget=Math.min(L.levelBucket,(old.levelBudget??L.levelBucket)+minutes*L.levelPerMinute);
 const gain=Math.max(0,value.level-old.level);
 if(gain-levelBudget>L.suspectLevelGap)return {verdict:'quarantine',reason:'level-jump'};
 const levelGain=Math.min(gain,Math.floor(levelBudget)),level=old.level+levelGain;
 const berryCap=L.berryPerMinute(level)*L.berryBucketMinutes;
 const berryBudget=Math.min(berryCap,(old.berryBudget??berryCap)+minutes*L.berryPerMinute(level));
 const berryGain=Math.max(0,value.berries-old.berries);
 if(berryGain>Math.max(berryBudget,1)*L.suspectBerryFactor&&berryGain>L.newBerriesMax)return {verdict:'quarantine',reason:'berry-jump'};
 // 베리는 쓰면 줄어드니 줄어든 값은 그대로, 늘어난 값만 몫까지 반영해요.
 const berries=value.berries<=old.berries?value.berries:old.berries+Math.min(berryGain,Math.floor(berryBudget));
 return {verdict:'accept',level,berries,levelBudget:levelBudget-levelGain,berryBudget:Math.max(0,berryBudget-Math.max(0,berries-old.berries)),clamped:levelGain<gain||berries<value.berries};
}
const publicReview=(id,v,state)=>({id,state,nickname:v.nickname,level:v.level??null,berries:v.berries??null,updatedAt:v.updatedAt??null,...(v.cap?{ceiling:{mode:v.cap.mode,...ceilingLimit(v.cap)}}:{}),...(v.ceilingOver?{ceilingOver:v.ceilingOver}:{}),...(v.claim?{claim:v.claim,reason:v.reason,heldAt:v.heldAt,lastClaimAt:v.lastClaimAt}:{}),...(v.sealEdited?{sealEdited:v.sealEdited,sealEditedAt:v.sealEditedAt}:{})});
// Cloudflare 무료 한도(하루 행 읽기)를 아끼려고, 전체 기록을 읽는 일은 1분에 한 번만 하고 그 사이는 메모리 사본을 써요.
export class HallOfFame{
 // options.ceilingEnforce: 시험에서 천장 적용(1단계)을 미리 켜 볼 때만 써요. 운영은 HALL_LIMITS.ceilingEnforce 하나로 정해요.
 constructor(storage,clock=()=>Date.now(),options={}){this.storage=storage;this.now=clock;this.cache=null;this.enforce=options.ceilingEnforce??HALL_LIMITS.ceilingEnforce;}
 async load(){const now=this.now();if(this.cache&&now-this.cache.at<HALL_CACHE_MS&&now>=this.cache.at)return this.cache.values;const values=await this.prune(await this.storage.list({prefix:PREFIX,limit:10000}));this.cache={at:now,values:new Map(values)};return this.cache.values;}
 async remember(key){if(!this.cache)return;const v=await this.storage.get(key);if(v)this.cache.values.set(key,v);else this.cache.values.delete(key);}
 async report(value,operator=false){if(!validHallReport(value))return {ok:false,error:'invalid'};const id=hallId(value.id),key=PREFIX+id,qkey=QUARANTINE+id;if(operator||!value.eligible){await this.storage.transaction(async tx=>{if(await tx.get(key)){await tx.delete(key);await tx.put('hall:count',Math.max(0,(await tx.get('hall:count')??0)-1));}});await this.remember(key);return {ok:true,excluded:true,...(validReceiptBatch(value.receipts)?{receipts:{ack:value.receipts.to}}:{})};}
  const appearance=parseChampionAppearance(value.appearance);if(value.appearance!==undefined&&!appearance)return {ok:false,error:'invalid'};
  const now=this.now(),edited=value.seal==='edited';
  const result=await this.storage.transaction(async tx=>{
   // 격리된 캐릭터는 선생님이 풀기 전까지 표에 다시 나오지 않아요. 마지막으로 보낸 값만 적어 둬요.
   const held=await tx.get(qkey);if(held){if(now-(held.lastClaimAt??0)<1000)return {ok:true,held:true};await tx.put(qkey,{...held,claim:{nickname:value.nickname,level:value.level,berries:value.berries},lastClaimAt:now,...(edited?{sealEdited:(held.sealEdited??0)+1,sealEditedAt:now}:{})});return {ok:true,held:true};}
   const old=await tx.get(key);if(old&&now-(old.seenAt??old.updatedAt)<1000)return {ok:true,pending:true};
   // 서버 천장(같은 줄에 칸만 더해요 — 새 줄·새 요청 없음). 기존 기록은 지금 서버 값이 출발점이라 아무도 내려가지 않아요.
   // 시간 양동이는 천장으로 자르기 전 값(bucket)을 기준으로 따져요. 잘린 값으로 따지면 다음 보고가 '갑자기 뛴 것'처럼 보여 격리되기 때문이에요.
   const basis=old?.bucket?{...old,level:old.bucket.level,berries:old.bucket.berries}:old;
   let cap=old?(old.cap??startCeiling(old.level,old.berries,now)):null,applied=null;
   if(cap){cap=accrueAllowance(cap,now);if(value.receipts!==undefined){applied=applyReceipts(cap,value.receipts,now);cap=applied.cap;}}
   const early=cap&&ceilingLimit(cap);
   // 천장을 켠 뒤(1단계)에는 영수증으로 확인된 값이 천장 안이면 시간 양동이 대신 영수증을 믿어요(가장 빠른 정직한 아이도 늦어지지 않게).
   const trusted=this.enforce&&cap?.mode==='receipt'&&value.level<=early.level&&value.berries<=early.berries;
   const judged=trusted?{verdict:'accept',level:Math.max(basis.level,value.level),berries:value.berries,levelBudget:HALL_LIMITS.levelBucket,berryBudget:HALL_LIMITS.berryPerMinute(value.level)*HALL_LIMITS.berryBucketMinutes}:judgeHallReport(basis,value,now);
   if(judged.verdict==='quarantine'){
    // 지우지 않고 옮겨요: 마지막으로 인정된 기록(old)과 이번에 보낸 값(claim)을 함께 보관해요.
    await tx.put(qkey,{...(old??{nickname:value.nickname}),claim:{nickname:value.nickname,level:value.level,berries:value.berries},reason:judged.reason,heldAt:now,lastClaimAt:now,...(edited?{sealEdited:(old?.sealEdited??0)+1,sealEditedAt:now}:{})});
    if(old){await tx.delete(key);await tx.put('hall:count',Math.max(0,(await tx.get('hall:count')??0)-1));}
    return {ok:true,held:true};
   }
   const count=await tx.get('hall:count')??0;if(!old&&count>=10000)return {ok:false,error:'full'};if(!old)await tx.put('hall:count',count+1);
   if(!cap){cap=startCeiling(judged.level,judged.berries,now);if(value.receipts!==undefined){applied=applyReceipts(cap,value.receipts,now);cap=applied.cap;}}
   else if(value.receipts===undefined)cap=followLegacy(cap,judged.level,judged.berries);
   const limit=ceilingLimit(cap),overLevel=judged.level-limit.level,overBerries=judged.berries-limit.berries;
   const enforce=this.enforce&&cap.mode==='receipt';
   const level=enforce?Math.max(old?.level??1,Math.min(judged.level,limit.level)):judged.level,berries=enforce?Math.min(judged.berries,limit.berries):judged.berries;
   const bucket=level!==judged.level||berries!==judged.berries?{level:judged.level,berries:judged.berries}:null;
   const ceilingOver=cap.mode==='receipt'&&(overLevel>0||overBerries>0)?{level:Math.max(0,overLevel),berries:Math.max(0,overBerries),sentLevel:value.level,sentBerries:value.berries,at:now}:old?.ceilingOver;
   await tx.put(key,{nickname:value.nickname,level,berries,cap,...(bucket?{bucket}:{}),...(ceilingOver?{ceilingOver}:{}),updatedAt:now,seenAt:now,levelBudget:judged.levelBudget,berryBudget:judged.berryBudget,...((appearance??old?.appearance)?{appearance:appearance??old.appearance}:{}),...(edited?{sealEdited:(old?.sealEdited??0)+1,sealEditedAt:now}:old?.sealEdited?{sealEdited:old.sealEdited,sealEditedAt:old.sealEditedAt}:{})});
   return {ok:true,...(judged.clamped?{clamped:true}:{}),...(applied?.reply?{receipts:applied.reply}:{}),...(enforce&&(level<judged.level||berries<judged.berries)?{ceiling:true}:{})};
  });
  if(result.ok&&!result.pending)await this.remember(key);return result;
 }
 // 개인정보 처리방침 제4조: 1년 동안 기록이 바뀌지 않은 명예의 전당 줄은 자동 파기
 async prune(values){const cutoff=this.now()-HALL_KEEP_MS,stale=[...values].filter(([,v])=>!(v?.updatedAt>=cutoff)).map(([key])=>key);if(!stale.length)return values;for(let i=0;i<stale.length;i+=128)await this.storage.delete(stale.slice(i,i+128));await this.storage.put('hall:count',Math.max(0,(await this.storage.get('hall:count')??0)-stale.length));const fresh=new Map(values);for(const k of stale)fresh.delete(k);return fresh;}
 async board(metric,me=''){
  const values=await this.load(),now=this.now(),publicRow=r=>({nickname:r.nickname,level:r.level,berries:r.berries,rank:r.rank,updatedAt:r.updatedAt,...(r.appearance?{appearance:r.appearance}:{})});
  const rows=[...values].filter(([,v])=>rankingActive(v.updatedAt,now)&&v.level<=HALL_LEVEL_SANE&&v.berries<=HALL_BERRIES_SANE&&!hallNameHidden(v.nickname)).map(([key,v])=>({id:key.slice(PREFIX.length),...v}));
  rows.sort((a,b)=>b[metric]-a[metric]||a.updatedAt-b.updatedAt||a.id.localeCompare(b.id));
  // 한 사람이 캐릭터를 여러 개 만들어 표를 도배하지 못하게, 같은 닉네임은 가장 높은 기록 하나만 보여 줘요(나머지는 지우지 않아요).
  const seen=new Set(),shown=HALL_LIMITS.onePerNickname?rows.filter(r=>{const k=r.nickname.toLowerCase();if(seen.has(k))return false;seen.add(k);return true;}):rows;
  let rank=0,previous=-1;const result=shown.map((r,i)=>{if(r[metric]!==previous){rank=i+1;previous=r[metric];}return {...r,rank};});
  let mine=result.find(r=>r.id===me)??null;
  if(!mine&&me){const own=rows.find(r=>r.id===me);if(own){const better=result.filter(r=>r[metric]>own[metric]).length;mine={...own,rank:better+1};}}
  return {metric,entries:result.slice(0,HALL_BOARD_SIZE).map(publicRow),mine:mine?publicRow(mine):null,updatedAt:now};
 }
 // ---- 선생님(운영자) 전용: 격리 목록 보기·되돌리기·직접 격리 ----
 /** 격리된 기록과, 표에 있지만 확인이 필요해 보이는 기록(아주 높은 레벨·베리, 저장을 고친 흔적)을 보여 줘요. nickname을 주면 그 이름만 찾아요(복구용). */
 async review({nickname='',levelAtLeast=1000,berriesAtLeast=500_000_000}={}){
  const name=String(nickname).trim().toLowerCase(),match=v=>!name||String(v.nickname??'').toLowerCase()===name||String(v.claim?.nickname??'').toLowerCase()===name;
  const held=[...(await this.storage.list({prefix:QUARANTINE,limit:10000}))].filter(([,v])=>match(v)).map(([k,v])=>publicReview(k.slice(QUARANTINE.length),v,'held'));
  const visible=[...(await this.load())].filter(([,v])=>match(v)&&(name||v.level>=levelAtLeast||v.berries>=berriesAtLeast||v.sealEdited||v.ceilingOver)).map(([k,v])=>publicReview(k.slice(PREFIX.length),v,'shown'));
  return {held:held.sort((a,b)=>(b.heldAt??0)-(a.heldAt??0)),suspicious:visible.sort((a,b)=>b.level-a.level),limits:{newLevelMax:HALL_LIMITS.newLevelMax,levelPerMinute:HALL_LIMITS.levelPerMinute,ceilingEnforce:this.enforce},overCeiling:visible.filter(r=>r.ceilingOver).sort((a,b)=>b.ceilingOver.level-a.ceilingOver.level||b.ceilingOver.berries-a.ceilingOver.berries)};
 }
 /** 격리를 풀어요. use='previous'는 격리 전 인정된 기록으로, use='claim'은 아이가 보낸 값 그대로 되돌려요. */
 async restore(id,use='previous'){
  if(!/^[a-f0-9]{64}$/.test(id??''))return {ok:false,error:'id'};const qkey=QUARANTINE+id,key=PREFIX+id,now=this.now();
  const result=await this.storage.transaction(async tx=>{const held=await tx.get(qkey);if(!held)return {ok:false,error:'not_found'};
   const source=use==='claim'?{...held,...held.claim}:held;if(!Number.isSafeInteger(source.level)||!Number.isSafeInteger(source.berries))return {ok:false,error:'no_previous'};
   const {claim,reason,heldAt,lastClaimAt,cap:_cap,ceilingOver:_over,bucket:_bucket,...rest}=source; // 되돌린 값이 새 천장 출발점이 돼요(설계서 4절).
   if(!await tx.get(key))await tx.put('hall:count',(await tx.get('hall:count')??0)+1);
   await tx.put(key,{...rest,updatedAt:now,seenAt:now,levelBudget:HALL_LIMITS.levelBucket,berryBudget:HALL_LIMITS.berryPerMinute(source.level)*HALL_LIMITS.berryBucketMinutes});await tx.delete(qkey);return {ok:true,level:source.level,berries:source.berries};});
  if(result.ok)await this.remember(key);return result;
 }
 /** 표에 있는 기록을 지우지 않고 격리로 옮겨요(이미 조작된 기록 정리용). */
 async quarantine(id,reason='operator'){
  if(!/^[a-f0-9]{64}$/.test(id??''))return {ok:false,error:'id'};const qkey=QUARANTINE+id,key=PREFIX+id,now=this.now();
  const result=await this.storage.transaction(async tx=>{const old=await tx.get(key);if(!old)return {ok:false,error:'not_found'};await tx.put(qkey,{...old,claim:{nickname:old.nickname,level:old.level,berries:old.berries},reason,heldAt:now,lastClaimAt:now});await tx.delete(key);await tx.put('hall:count',Math.max(0,(await tx.get('hall:count')??0)-1));return {ok:true};});
  if(result.ok)await this.remember(key);return result;
 }
}

// 서버 입구에서도 한 번 더 거르기(2026-12-18): 저장 파일 조작으로 올라온 말도 안 되는 기록은 표에서 숨기고 순위를 다시 매겨요. 기록은 지우지 않아요.
export function hideTamperedBoard(board){if(!board||!Array.isArray(board.entries))return board;const ok=e=>e&&e.level<=HALL_LEVEL_SANE&&e.berries<=HALL_BERRIES_SANE&&!hallNameHidden(e.nickname);if(board.entries.every(ok)&&(!board.mine||ok(board.mine)))return board;const metric=board.metric==='berries'?'berries':'level';let rank=0,prev=-1;const entries=board.entries.filter(ok).map((e,i)=>{if(e[metric]!==prev){rank=i+1;prev=e[metric];}return {...e,rank};});const mine=board.mine&&ok(board.mine)?board.mine:null;return {...board,entries,mine};}
