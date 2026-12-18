import {cloudRound} from './world-two-rules';
import {renderWorldFour,renderCloudRound} from './world-four-ui';
import {CAREER_LEVELS,CAREER_TITLES} from './career-catalog';
import {operatorAccess} from './operator-access';
import {WORLD_TWO_NAME,WORLD_TWO_REGIONS,WORLD_TWO_CORE_REGIONS,worldTwoBoss,canEnterWorldTwo,worldTwoLockReason} from './world-two';
import {renderWorldTwo,renderWorldThree,worldTwoTask} from './world-two-ui';
import {grantWorldTwoReward,activateWorldTwoBeacon} from './world-two-rules';
import {HUNT_RECOVERY_ITEMS,LEGACY_POTION_COUNT,huntingSupply,type SupplyKind} from './hunt-supplies';
import { ACADEMY_SKILLS, hiddenCareerUnlocked, upgradeCareerSkill, SKILL_UPGRADE_COSTS, skillInfo, isSkill, emptyAcademy, saveAcademy, migrateAcademy, syncCareerRankSkills, selectJob, advanceJob, startCareerMathTrial, careerMathTrialView, recordCareerMathAnswer, careerSkills, equipCareerSkill, type SkillId, type JobId } from './academy';
import { HUNTING_ZONES } from './hunting';
import { grantHuntingReward, huntingPower, huntingRewardFor, useHuntingSupply } from './rules';
import {recordReceipt} from './answer-receipts';import {burningNow} from './burning';
import { renderCareerSchool, renderCareerJournal, renderCombatHud, renderSkillIcon, renderTrainingSettings, type CareerSupplyView, type CareerSchoolView, type CareerSkillView, type CareerJournalTab, type CareerTrainingMode, type CareerCombatView } from './career-ui';
import './career.css';
import type { Save } from './rules';
import {huntingEntryHtml} from './hunting-entry-view';
import './storybook-paper.css';
import './village-boards.css';
import type { World } from './world';

type Hooks={state:()=>Save|null;world:()=>World;persist:()=>void;stored:()=>boolean;refresh:()=>void;open:(html:string,cls?:string)=>void;close:()=>void;toast:(s:string)=>void;enterSchool:()=>void;learning:()=>void;mathForest:()=>void;mathArena:()=>void;plaza:()=>void;supplyShop:()=>void;equipmentShop:(kind:'weapon'|'outfit',id:number)=>void;openWorldTwo:(html:string)=>void};
const JOBS=[
 {id:'knight' as const,name:'숲의 기사',subtitle:'검과 방패 · 가까운 적 함께 공격',description:'든든한 방패와 금빛 검무로 숲을 지켜요.'},
 {id:'mage' as const,name:'별빛 마법사',subtitle:'별빛 마법 · 넓은 범위 공격',description:'별과 서리의 힘으로 멀리 있는 여러 적을 다뤄요.'},
 {id:'ranger' as const,name:'바람 궁수',subtitle:'활과 덫 · 먼 거리에서 공격',description:'바람 화살과 덩굴 덫으로 거리를 지켜요.'},
 {id:'druid' as const,name:'정령술사',subtitle:'씨앗과 뿌리 · 적 묶기',description:'꽃과 고대 나무의 힘으로 숲에 생명을 불러요.'},
 {id:'alchemist' as const,name:'별길 연금술사',subtitle:'히든 직업 · 프리즘과 약병',description:'기본 세 직업 1차 전직, 등불 수련, 가시덩굴 숲 30마리 사냥을 마치면 열려요.'},
 {id:'bard' as const,name:'별노래 음유시인',subtitle:'새 직업 · 음표와 별빛 화음',description:'하프의 선율로 공격하고 꽃잎 화음으로 적을 묶어요.'},
].map(j=>({...j,names:CAREER_TITLES[j.id]}));
const LEVELS:readonly number[]=CAREER_LEVELS;
const rewardNotice=(multiplier:number)=>multiplier===1?'':multiplier===.25?' · 오늘 100마리 이후 25%':multiplier===.1?' · 낮은 구역 보상 10%':' · 낮은 구역·오늘 처치 수 감액 2.5%';
const JOB_SKILLS:Record<JobId,SkillId[]>={knight:['crescent','charge','roots','guardian','dawnCrown','solarOath'],mage:['starbolt','frost','vortex','starfall','galaxyNova','cosmicGenesis'],ranger:['arrow','pierce','trap','storm','skyTempest','celestialHunt'],druid:['earthsong','moonseed','bloomring','ancientGrove','worldroot','everbloom'],alchemist:['sparkFlask','frostFlask','prismBurst','auroraSeal','starforge','astralCrucible'],bard:['noteBolt','chordRing','moonSonata','auroraAnthem','starlitFinale','oceanSymphony']};
const validJob=(id:unknown):id is JobId=>JOBS.some(j=>j.id===id);
const esc=(s:unknown)=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));

/** Connects school, training and hunting to the same saved career. */
export function mountCareer(h:Hooks){
 document.documentElement.style.setProperty('--career-skill-atlas',`url("${new URL(import.meta.env.BASE_URL+'art/skill-sigils-v1.webp',document.baseURI).href}")`);
 document.documentElement.style.setProperty('--career-expanded-skill-atlas',`url("${new URL(import.meta.env.BASE_URL+'art/skill-sigils-expanded-v1.webp',document.baseURI).href}")`);
 document.documentElement.style.setProperty('--career-dawn-skill-atlas',`url("${new URL(import.meta.env.BASE_URL+'art/skill-sigils-dawn-v1.webp',document.baseURI).href}")`);
 const hud=document.createElement('div');hud.id='career-hud';hud.hidden=true;document.querySelector('#hud')!.append(hud);
 const bar=document.createElement('div');bar.id='academy-skills';bar.className='academy-bar career-exploration-bar';bar.hidden=true;document.querySelector('#hud')!.append(bar);
 const status=document.createElement('div');status.className='academy-status';document.querySelector('#hud')!.append(status);
 let selectedSlot=0,mode:CareerTrainingMode='single',journal:CareerJournalTab='career',held=false,attackPointer:number|null=null,notice='',current:'school'|'journal'|'practice'|'lesson'|null=null;
 let trial:{job:JobId;rank:1|2|3|4|5;skill?:SkillId}|null=null,practiceSkill:SkillId|undefined,completed=false,skillKey='',saveBlocked=false;
 let trainingSetup:Parameters<World['enterTraining']>[1]|null=null;
 const selectedSupplies:Record<SupplyKind,number>={food:6,health:8};
 function selectedSupply(kind:SupplyKind){const s=h.state()!,chosen=selectedSupplies[kind];if(s.potions.stock[chosen]>0)return chosen;const next=HUNT_RECOVERY_ITEMS.findIndex((item,i)=>item.kind===kind&&s.potions.stock[i+LEGACY_POTION_COUNT]>0);return next<0?chosen:next+LEGACY_POTION_COUNT;}
 function selectSupply(id:number){const item=huntingSupply(id);if(item){selectedSupplies[item.kind]=id;render();}}
 function supplyViews():CareerSupplyView[]{const s=h.state()!,w=h.world(),snap=w.huntingStatus!;return (['health','food'] as const).map(kind=>{const id=selectedSupply(kind),item=huntingSupply(id)!,stock=s.potions.stock[id],remaining=snap.supplies[kind];const note=!stock?'가방에 없어요':remaining>0?Math.ceil(remaining)+'초':snap.playerHp>=snap.maxHp?'체력 가득':kind==='food'?'천천히 회복':'즉시 회복';return {id,name:item.name,icon:item.icon,stock,key:kind==='health'?'Q':'R',disabled:!stock||remaining>0||snap.playerHp>=snap.maxHp||w.paused||saveBlocked,note};});}
 function useSupply(id:number){const s=h.state();if(!s)return;try{const message=useHuntingSupply(s,id,x=>h.world().useHuntSupply(x));h.persist();if(!h.stored()){saveBlocked=true;h.world().setPaused(true);h.toast('보급품 사용을 저장하지 못했어요. 다시 저장해 주세요.');}else h.toast(message);h.refresh();render();}catch(error){h.toast((error as Error).message);}}
 function showSupplies(){const s=h.state();if(!s)return;held=false;attackPointer=null;const owned=HUNT_RECOVERY_ITEMS.map((item,i)=>({item,id:i+LEGACY_POTION_COUNT})).filter(({id})=>s.potions.stock[id]>0);h.open('<section class="career-sheet"><header class="career-heading"><small>사냥 보급 가방</small><h2>음식과 회복물약</h2><p>보유한 물건을 골라 빠른 칸에 넣어요. 게임으로 돌아가 Q(물약) · R(음식) 또는 큰 버튼으로 사용해요.</p></header><div class="career-supply-list">'+owned.map(({item,id})=>'<article><h3>'+item.icon+' '+item.name+'</h3><p>'+item.desc+'</p><p>가방에 '+s.potions.stock[id]+'개</p><button data-career-action="select-supply" data-supply="'+id+'">'+(selectedSupply(item.kind)===id?'빠른 칸에 선택됨':'빠른 칸에 넣기')+'</button></article>').join('')+'</div>'+(!owned.length?'<p>보급품이 없어요. 상점에서 음식과 물약을 살 수 있어요.</p>':'')+'<button class="career-primary" data-career-action="supply-shop">음식·물약 사러 가기</button><button class="career-return" data-career-action="close">게임으로 돌아가기</button></section>','academy-modal');}
 const credited=new Set<string>();
 const skillVM=(id:SkillId):CareerSkillView=>{const s=h.state()!,a=skillInfo(id),available=careerSkills(s.career,s.level).includes(id);return {id,name:a.name,description:a.description+(s.career.upgrades[id]?' · 강화 +'+s.career.upgrades[id]+' (피해 +'+(s.career.upgrades[id]!*8)+'%)':''),upgradeCost:a.power>0&&available?SKILL_UPGRADE_COSTS[s.career.upgrades[id]??0]:undefined,iconIndex:ACADEMY_SKILLS.findIndex(x=>x.id===id),unlocked:available,cooldown:a.cooldown,practiced:s.career.practiced.includes(id),requirement:id==='shield'||id==='wind'||id==='lantern'?'학교에서 배워요':`${a.rank}차 전직 · 레벨 ${CAREER_LEVELS[a.rank-1]??10}에 배워요`};};
 function vm():CareerSchoolView{
  const s=h.state()!,c=s.career,job=c.job,rank=job?c.ranks[job]:0,next=Math.min(5,rank+1),canTrial=!!job&&rank<5&&s.level>=LEVELS[rank];
  const list=ACADEMY_SKILLS.filter(a=>!a.job||!job||a.job===job);
  return {level:s.level,job,rank,jobs:JOBS.map(j=>({...j,rankName:j.names[c.ranks[j.id]],locked:j.id==='alchemist'&&!hiddenCareerUnlocked(c)})),skills:list.map(a=>skillVM(a.id)),slots:c.loadouts[job??'novice'],selectedSlot,canChooseJob:s.level>=10,canAdvance:canTrial&&c.trials[job!]>=next,nextRankName:job&&rank<5?JOBS.find(j=>j.id===job)!.names[next]:undefined,advanceRequirement:!job?'레벨 10부터 직업을 골라 수련할 수 있어요.':rank===5?'모든 전직을 마쳤어요!':s.level<LEVELS[rank]?`레벨 ${LEVELS[rank]}에 다음 수련이 열려요.`:'수학숲이나 대련장에서 수학 문제를 풀고 돌아와요.',mathTrial:careerMathTrialView(c,s.level),trialAvailable:canTrial&&c.trials[job!]<next,trialJob:job??undefined,trialRank:next,trainingMode:mode,notice};
 }
 // Event delegation stays attached to the dialog even when its content changes.
 document.querySelector('#modal-content')!.addEventListener('click',onAction);
 function showSchool(){if(!h.state())return;current='school';h.open(renderCareerSchool(vm())+'<button id="academy-walk" class="secondary wide" data-career-action="walk-school">배움의 홀에서 걸어 보기</button>','academy-modal');}
 function showRecords(tab:CareerJournalTab='career'){
  const s=h.state();if(!s)return;current='journal';journal=tab;const c=s.career;
  h.open(renderCareerJournal({tab,school:vm(),careerRows:[{label:'현재 직업',value:jobName()},{label:'레벨',value:s.level},...JOBS.map(j=>({label:j.name+' 전직',value:c.ranks[j.id]+' / 5차'}))],huntingRows:[{label:'누적 처치',value:c.stats.defeats},...HUNTING_ZONES.map((z,i)=>({label:z.name,value:c.stats.byZone[i]+'마리'})),{label:'사냥으로 얻은 베리',value:c.stats.totalBerries??0},{label:'사냥으로 얻은 경험치',value:c.stats.totalXp??0}],huntingNote:'수련장의 표적은 사냥 기록과 보상에 포함되지 않아요.'})+'<button class="secondary wide" data-career-action="learning-records">학습 기록 이어서 보기</button>','academy-modal');
 }
 function showPractice(){if(!h.state())return;current='practice';h.open('<section class="career-sheet"><header class="career-heading"><small>베리의 숲 모험학교</small><h2>수련 마당</h2><p>공격과 방어를 직접 시험해요. 연습은 언제든 다시 할 수 있어요.</p></header>'+renderTrainingSettings(mode)+'<div class="career-job-grid">'+JOBS.map(j=>`<button data-career-action="try-job" data-job="${j.id}">${j.name} 체험</button>`).join('')+'</div><button class="secondary wide" data-career-action="open-school">직업·스킬 고르기</button><button class="text-button wide" data-career-action="close">게임으로 돌아가기</button></section>','academy-modal');}
 function showLesson(id:SkillId){const s=h.state();if(!s)return;const a=skillInfo(id);current='lesson';h.open(`<section class="career-sheet"><div class="career-heading">${renderSkillIcon(id,ACADEMY_SKILLS.findIndex(x=>x.id===id))}<h2>${a.name}</h2><p>${a.description}</p><p>${a.trial}</p></div><button id="academy-learn" class="primary wide" data-career-action="learn-skill" data-skill="${id}">${s.career.learned.includes(id)?'수련 마당에서 연습하기':'스킬 배우기'}</button><button data-career-action="open-school" class="secondary wide">이전 메뉴</button></section>`,'academy-modal');}
 function jobName(){const c=h.state()?.career;if(!c?.job)return '새싹 모험가';return JOBS.find(j=>j.id===c.job)!.names[c.ranks[c.job]];}
 function configure(){const s=h.state();if(!s)return;h.world().configureCombat({job:s.career.job,learned:careerSkills(s.career,s.level),loadout:s.career.loadouts[s.career.job??'novice'],upgrades:s.career.upgrades});}
 function store(){h.persist();configure();h.refresh();render();}
 function mirror(){const s=h.state();if(!s)return;saveAcademy(localStorage,{...emptyAcademy(s),learned:s.career.learned,practiced:s.career.practiced});}
 function begin(fresh=false){const s=h.state();if(!s)return;credited.clear();trial=null;practiceSkill=undefined;completed=false;saveBlocked=false;skillKey='';notice='';held=false;
  if(fresh)s.career.legacyImported=true;else migrateAcademy(localStorage,s,s.career);syncCareerRankSkills(s.career);configure();
  h.world().onHuntEvent=e=>{
   if(e.type==='defeat'){
    if(h.world().trainingStatus||e.practice||credited.has(e.id))return;credited.add(e.id);if(h.world().inWorldTwo){const reward=grantWorldTwoReward(s,e,Math.max(.05,h.world().inWorldTwo?.boss?(h.world().huntingStatus?.bossFightSeconds??0):(h.world().huntingStatus?.time??0)));if(reward.multiplier>0&&s.world2.location)recordReceipt(localStorage,s.profileId,{k:'w',r:s.world2.location.region,b:reward.boss?1:0,f:reward.first?1:0,t:Math.floor(burningNow())});h.persist();if(!h.stored()){saveBlocked=true;h.world().setPaused(true);h.toast('보상을 저장하지 못했어요. 다시 저장해 주세요.');}else{configure();h.refresh();h.toast(reward.first?(s.world2.location?.region===2?'✦ 수호자 첫 승리! 전설 의상 3종과 20,000베리를 받았어요.':s.world2.location?.region===12?'✦ 세계수 수호자 첫 승리! 150,000베리와 50,000경험치 보너스!':'✦ 성운룡 첫 승리! 35,000베리와 12,000경험치 보너스를 받았어요.'):reward.completed?(s.world2.location!.region<WORLD_TWO_CORE_REGIONS?'✦ 지역 완수! 새 무기 3종을 가방에서 확인해요.':'✦ 외곽 지역 완수! 군도 지도에서 다음 모험을 골라요.'):'🍓 +'+reward.berries+' · 경험치 +'+reward.xp+(reward.multiplier<1?' · 오늘 반복 보상 25%':''));}return;}const reward=grantHuntingReward(s,e);if(reward.eligible&&(reward.xp>0||reward.berries>0))recordReceipt(localStorage,s.profileId,{k:'h',z:e.zone,t:Math.floor(burningNow())});h.persist();
    if(!h.stored()){saveBlocked=true;h.world().setPaused(true);h.toast('사냥 보상을 저장하지 못했어요. 저장 공간을 확인하고 다시 저장해 주세요.');}
    else {configure();h.refresh();h.toast(`🍓 +${reward.berries} · 경험치 +${reward.xp}${reward.levels?' · 레벨 업!':''}${rewardNotice(reward.multiplier)}`);}
   }else if(e.type==='retreat')h.toast('잠깐 쉬었다 다시 시작해요. 보상은 그대로예요.');
  };mirror();
 }
 function startTraining(job?:JobId,rank?:1|2|3|4|5,id?:SkillId){
  const s=h.state();if(!s)return;if(!h.world().inAcademy)h.enterSchool();const useJob=job??s.career.job??'knight';
  const ids=id?[id]:rank?JOB_SKILLS[useJob].slice(rank===1?0:rank,rank===1?2:rank+1):s.career.loadouts[s.career.job??'novice'].filter((x):x is SkillId=>!!x);
  trial=rank?{job:useJob,rank}:null;practiceSkill=id;completed=false;
  const skills=ids.length?ids:ACADEMY_SKILLS.filter(a=>['shield','wind','lantern'].includes(a.id)).map(a=>a.id);
  const practiceMode=skills.some(x=>x==='shield'||x==='guardian')?'attacking':skills.some(x=>x==='pierce'||x==='frost'||x==='roots')?'multi':mode;
  trainingSetup={job:useJob,mode:practiceMode,skills,trialRank:rank,skill:id};h.close();h.world().enterTraining(s,trainingSetup);render();h.refresh();
 }
 function exitTraining(){const s=h.state();if(!s)return;held=false;h.world().exitTraining(s);trial=null;practiceSkill=undefined;configure();h.refresh();render();}
 let round:ReturnType<typeof cloudRound>, wrong:number[]=[];
 function showWorldFour(){round=undefined;const s=h.state();if(s)h.openWorldTwo(renderWorldFour(s));}
 function showWorldThree(){const s=h.state();if(s)h.openWorldTwo(renderWorldThree(s));}
 function showWorldTwo(){const s=h.state();if(!s)return;h.openWorldTwo(renderWorldTwo(s));}
 function enterWorldTwo(region:number,boss=false){const s=h.state();if(!s)return;if(s.expedition.active){h.toast('진행 중인 원정을 마친 뒤 새 세계로 떠나요.');return;}if(!canEnterWorldTwo(s.world2,s.level,region,boss,operatorAccess())){h.toast(worldTwoLockReason(s.world2,s.level,region,boss)||'권장 레벨과 앞 지역 탐험을 먼저 마쳐요.');return;}if(h.world().trainingStatus)exitTraining();if(!h.world().inHunting)h.plaza();s.career.location=null;s.world2.location={region,boss};held=false;configure();h.close();h.world().enterWorldTwo(s,region,boss);h.refresh();h.persist();render();h.toast(boss?'수호자의 공격 표시를 살펴봐요. 고리 공격은 안쪽으로 피해요.':WORLD_TWO_REGIONS[region].name+' · 등불 3개와 정령 '+WORLD_TWO_REGIONS[region].killGoal+'마리를 찾아요.');}
 function lightWorldTwoBeacon(id:number){const s=h.state();if(!s||!h.world().inWorldTwo||h.world().paused)return;const result=activateWorldTwoBeacon(s,id,h.world().player.position);if(!result.activated){h.toast(s.world2.location&&s.world2.regions[s.world2.location.region].beacons.includes(id)?'이미 켠 등불이에요. 다음 등불을 찾아요.':'등불 가까이에서 다시 대화해요.');return;}h.persist();if(!h.stored()){saveBlocked=true;h.world().setPaused(true);h.toast('등불 진행을 저장하지 못했어요. 다시 저장해 주세요.');}else{h.world().refreshWorldTwoBeacons(s);configure();h.refresh();h.toast(result.completed?(s.world2.location!.region<WORLD_TWO_CORE_REGIONS?'✦ 지역 완수! 무기 3종과 완수 보상을 받았어요.':'✦ 외곽 지역 완수! 완수 보상을 받았어요.'):'등불을 밝혔어요! 찾은 등불은 계속 저장돼요.');}render();}
 function showHunting(){const s=h.state();if(!s)return;h.open(huntingEntryHtml({base:import.meta.env.BASE_URL,level:s.level,power:huntingPower(s),zones:HUNTING_ZONES.map((z,i)=>{const locked=s.level<z.level&&!operatorAccess(),r=huntingRewardFor(s,i);return {name:z.name,level:z.level,berries:z.berries,xp:z.xp,locked,now:locked?undefined:{berries:r.berries,xp:r.xp,notice:rewardNotice(r.multiplier)}};})}),'academy-modal');}
 function enterHunting(zone=0){const s=h.state();if(!s)return;if(s.expedition.active){h.toast('진행 중인 원정을 마친 뒤 사냥터에 가요.');return;}if(!HUNTING_ZONES[zone]||!operatorAccess()&&s.level<HUNTING_ZONES[zone].level){h.toast('레벨을 올리면 열리는 사냥 구역이에요.');return;}if(h.world().trainingStatus)exitTraining();if(!h.world().inHunting)h.plaza();s.world2.location=null;s.career.location={kind:'hunting',zone};configure();h.close();h.world().enterHunting(s,zone);h.refresh();h.persist();render();h.toast('가시덩굴 숲 · F 또는 공격 버튼으로 사냥해요.');}
 function exitHunting(){const s=h.state();if(!s)return;held=false;s.career.location=null;s.world2.location=null;h.world().exitHunting(s);configure();h.refresh();h.persist();render();}
 function cast(id:SkillId){const s=h.state();if(!s||document.querySelector<HTMLDialogElement>('#modal')!.open)return;const world=h.world();if(skillInfo(id).job&&!world.huntingStatus){h.toast('공격 스킬은 사냥터와 수련 마당에서 사용해요.');return;}const allowed=world.trainingStatus||careerSkills(s.career,s.level).includes(id);if(!allowed)return;if(world.useSkill(id,world.trainingStatus?ACADEMY_SKILLS.map(a=>a.id):careerSkills(s.career,s.level)))render();}
 function onAction(event:Event){const b=(event.target as HTMLElement).closest<HTMLElement>('[data-career-action]');if(!b)return;const s=h.state();if(!s)return;const action=b.dataset.careerAction,id=b.dataset.skill,job=b.dataset.job;
  const dialog=document.querySelector<HTMLDialogElement>('#modal')!,scroll=dialog.scrollTop;
  const reopen=()=>{current==='journal'?showRecords(journal):showSchool();dialog.scrollTop=scroll;};
  if(action==='open-world4')showWorldFour();
  else if(action==='cloud-play'){
    if(s.expedition.active){h.toast('진행 중인 원정을 먼저 마쳐요.');return;}
    round=cloudRound(s,Number(b.dataset.region),b.dataset.boss==='1');
    wrong=[];
    if(round)h.openWorldTwo(renderCloudRound(s,round));
  }else if(action==='cloud-answer'&&round){
    const index=Number(b.dataset.choice),choice=round.choices[index];
    if(!choice||wrong.includes(index))return;
    const result=round.answer(choice.value);
    if(!result)wrong.push(index);
    const html=renderCloudRound(s,round,wrong,result);
    if(result){
      round=undefined;
      store();
      if(!h.stored()){
        h.openWorldTwo('<p>진행을 저장하지 못했어요.</p><button class="career-primary" data-career-action="cloud-retry">다시 저장</button>');
        return;
      }
    }
    h.openWorldTwo(html);
  }else if(action==='cloud-retry'){
    h.persist();
    if(h.stored())showWorldFour();else h.toast('저장 공간을 확인해 주세요.');
  }else if(action==='open-world3')showWorldThree();
  else if(action==='open-world2-map')showWorldTwo();
  else if(action==='open-world2')h.state()?.world2.location?.region!>=10?showWorldThree():showWorldTwo();
  else if(action==='enter-world2')enterWorldTwo(Number(b.dataset.region));
  else if(action==='enter-world2-boss')enterWorldTwo(Number(b.dataset.region),true);
  else if(action==='world2-equipment'&&(b.dataset.kind==='weapon'||b.dataset.kind==='outfit'))h.equipmentShop(b.dataset.kind,Number(b.dataset.item));
  else if(action==='upgrade-skill'&&isSkill(b.dataset.skill)){try{notice=upgradeCareerSkill(s,b.dataset.skill);store();showSchool();}catch(error){h.toast((error as Error).message);}}
  else if(action==='choose-job'&&validJob(job)){if(!h.world().inAcademy)h.enterSchool();if(!h.world().inAcademy)return;selectJob(s.career,job,s.level);notice='전직 수련을 마치면 직업 스킬을 사용할 수 있어요.';store();showSchool();}
  else if(action==='next-career-step'){const next=vm();const target=next.canAdvance?'advance-job':next.trialAvailable?'start-trial':null;if(target)document.querySelector<HTMLButtonElement>('#modal [data-career-action="'+target+'"]')?.click();else document.querySelector('.career-job-grid')?.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});}
  else if(action==='start-trial'&&validJob(job)){if(startCareerMathTrial(s.career,job,s.level)){notice='수학 수련을 시작했어요. 수학숲이나 대련장 중 편한 곳에서 문제를 풀어요.';store();}showSchool();}
  else if(action==='trial-forest')h.mathForest();
  else if(action==='trial-arena')h.mathArena();
  else if(action==='advance-job'&&s.career.job){if(!h.world().inAcademy)h.enterSchool();if(advanceJob(s.career,s.career.job,s.level)){for(const id of JOB_SKILLS[s.career.job].filter(x=>s.career.learned.includes(x)))if(!s.career.practiced.includes(id))s.career.practiced.push(id);}notice=jobName()+'로 전직했어요!';mirror();store();showSchool();}
  else if(action==='select-slot'){selectedSlot=Math.max(0,Math.min(3,Number(b.dataset.slot)));reopen();}
  else if(action==='equip-skill'&&isSkill(id)){equipCareerSkill(s.career,selectedSlot,id,s.level);store();reopen();}
  else if(action==='unequip-skill'){s.career.loadouts[s.career.job??'novice'][Number(b.dataset.slot)]=null;store();reopen();}
  else if(action==='lesson'&&isSkill(id))showLesson(id);
  else if(action==='learn-skill'&&isSkill(id)){if(!h.world().inAcademy){h.close();h.enterSchool();}if(['shield','wind','lantern'].includes(id)&&!s.career.learned.includes(id))s.career.learned.push(id);const slots=s.career.loadouts[s.career.job??'novice'];if(!slots.includes(id)&&slots.includes(null))slots[slots.indexOf(null)]=id;mirror();store();startTraining(undefined,undefined,id);}
  else if(action==='practice-skill'&&isSkill(id))startTraining(undefined,undefined,id);
  else if(action==='training-mode'&&['single','multi','attacking'].includes(b.dataset.mode!)){mode=b.dataset.mode as CareerTrainingMode;current==='practice'?showPractice():reopen();dialog.scrollTop=scroll;}
  else if(action==='start-training')startTraining();
  else if(action==='try-job'&&validJob(job)){if(!h.world().inAcademy)h.enterSchool();h.close();trainingSetup={job,mode,skills:JOB_SKILLS[job]};h.world().enterTraining(s,trainingSetup);trial=null;practiceSkill=undefined;completed=false;h.refresh();render();}
  else if(action==='journal-tab')showRecords(b.dataset.tab as CareerJournalTab);
  else if(action==='open-school')showSchool();
  else if(action==='walk-school'){h.close();if(!h.world().inAcademy)h.enterSchool();}
  else if(action==='learning-records')h.learning();
  else if(action==='show-supplies')showSupplies();
  else if(action==='select-supply'){selectSupply(Number(b.dataset.supply));showSupplies();}
  else if(action==='use-supply')useSupply(Number(b.dataset.supply));
  else if(action==='supply-shop')h.supplyShop();
  else if(action==='close')h.close();
  else if(action==='enter-hunting')enterHunting(Number(b.dataset.zone));
  else if(action==='exit-combat'){h.world().trainingStatus?exitTraining():exitHunting();}
  else if(action==='reset-training'&&trainingSetup){held=false;completed=false;h.world().enterTraining(s,{...trainingSetup,skills:[...trainingSetup.skills]});h.refresh();render();}
  else if(action==='retry-save'){h.persist();if(h.stored()){saveBlocked=false;h.world().setPaused(false);h.toast('저장했어요. 사냥을 계속해요.');render();}}
 }
 let skillBarCollapsed=false;
 function updateSkillBarToggle(){
  const toggle=bar.querySelector<HTMLButtonElement>('#skill-bar-toggle')!;
  bar.querySelector<HTMLElement>('#exploration-skill-slots')!.hidden=skillBarCollapsed;
  toggle.setAttribute('aria-expanded',String(!skillBarCollapsed));
  toggle.querySelector('span')!.textContent=skillBarCollapsed?'▴':'▾';
  toggle.querySelector('small')!.textContent=skillBarCollapsed?'스킬 펼치기':'스킬 접기';
  bar.classList.toggle('is-collapsed',skillBarCollapsed);
 }
 bar.addEventListener('click',e=>{
  const target=e.target as HTMLElement;
  if(target.closest('#skill-bar-toggle')){skillBarCollapsed=!skillBarCollapsed;updateSkillBarToggle();return;}
  const skill=target.closest<HTMLElement>('[data-cast-skill]')?.dataset.castSkill;
  if(isSkill(skill))cast(skill);
 });
 hud.addEventListener('click',e=>{const b=(e.target as HTMLElement).closest<HTMLElement>('[data-career-action]');if(b?.dataset.careerAction==='cast-skill'){const slot=Number(b.dataset.slot),s=h.state();const id=h.world().trainingStatus?trainingSlots()[slot]:s?.career.loadouts[s.career.job??'novice'][slot];if(id)cast(id);}else onAction(e);});
 hud.addEventListener('pointerdown',e=>{if((e.target as HTMLElement).closest('[data-career-action="attack"]')&&attackPointer===null){e.preventDefault();attackPointer=e.pointerId;held=true;hud.setPointerCapture(e.pointerId);h.world().huntAttack();}});
 const releaseAttack=(e:Event)=>{if((e as PointerEvent).pointerId===attackPointer){held=false;attackPointer=null;}};
 for(const event of ['pointerup','pointercancel','lostpointercapture'])hud.addEventListener(event,releaseAttack);
 window.addEventListener('blur',()=>{held=false;attackPointer=null;});
 window.addEventListener('keydown',e=>{if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||/INPUT|TEXTAREA|SELECT/.test((e.target as HTMLElement)?.tagName)||document.querySelector<HTMLDialogElement>('#modal')!.open)return;if((e.code==='KeyQ'||e.code==='KeyR')&&h.state()&&h.world().inHunting){e.preventDefault();useSupply(selectedSupply(e.code==='KeyQ'?'health':'food'));return;}const slot=Number(e.key)-1,s=h.state();if(s&&slot>=0&&slot<4){const id=h.world().trainingStatus?trainingSlots()[slot]:s.career.loadouts[s.career.job??'novice'][slot];if(id){e.preventDefault();cast(id);}}});
 function trainingSlots(){const world=h.world();return (world.trainingSkills??ACADEMY_SKILLS.map(a=>a.id)).slice(0,4);}
 function updateHud(view:CareerCombatView,key:string,menu:string){
  if(hud.dataset.layout!==key){hud.dataset.layout=key;hud.innerHTML=renderCombatHud(view)+menu;return;}
  const health=(selector:string,hp:number,max:number)=>{const el=hud.querySelector(selector);if(!el)return;el.querySelector('b')!.textContent=`${Math.ceil(hp)} / ${Math.ceil(max)}`;const track=el.querySelector<HTMLElement>('[role="meter"]')!;track.setAttribute('aria-valuenow',String(Math.ceil(hp)));track.setAttribute('aria-valuemax',String(Math.ceil(max)));track.querySelector<HTMLElement>('i')!.style.width=`${Math.max(0,Math.min(100,hp/max*100))}%`;};
  for(const [i,b] of Array.from(hud.querySelectorAll<HTMLButtonElement>('.career-supply')).entries()){const item=view.supplies?.[i];if(!item)continue;b.disabled=item.disabled;b.querySelector('.career-supply-stock')!.textContent=item.stock+'개';b.querySelector('.career-supply-note')!.textContent=item.note;b.setAttribute('aria-label',item.name+' '+item.stock+'개, '+item.note);}
  health('.career-hp',view.hp,view.maxHp);if(view.target)health('.career-target-hp',view.target.hp,view.target.maxHp);
  const message=hud.querySelector('.career-combat-status');if(message&&message.textContent!==view.status)message.textContent=view.status??'';
  hud.querySelectorAll<HTMLButtonElement>('[data-career-action="cast-skill"]').forEach((b,i)=>{const skill=view.skills[i],remaining=skill?.remaining??0;b.disabled=!skill||!skill.unlocked||remaining>0;b.classList.toggle('is-active',!!skill?.active);b.classList.toggle('is-cooling',remaining>0);b.style.setProperty('--cooldown-angle',`${Math.min(360,remaining/(skill?.cooldown||1)*360)}deg`);let counter=b.querySelector<HTMLElement>('.career-cooldown');if(remaining>0){if(!counter){counter=document.createElement('b');counter.className='career-cooldown';b.append(counter);}counter.textContent=String(Math.ceil(remaining));}else counter?.remove();});
 }
 function render(){const s=h.state();if(!s){bar.hidden=hud.hidden=true;return;}const w=h.world();if(!w?.active){bar.hidden=hud.hidden=true;return;}const snap=w.huntingStatus,training=w.trainingStatus;hud.hidden=!snap;bar.hidden=!!snap;document.querySelector('#hud')!.classList.toggle('has-career-combat',!!snap);
  if(snap){const slots=training?trainingSlots():s.career.loadouts[s.career.job??'novice'];const target=snap.enemies.find(e=>e.id===snap.targetId);const world2=w.inWorldTwo;const text=world2?worldTwoTask(s)+(world2.boss?' · '+(snap.enemies.every(e=>e.hp<=0)?'✓ 수호자 승리!':(snap.bossPhase===2?'2단계 · ':'1단계 · ')+({ring:'고리 안쪽으로 피하기',slam:'붉은 원 밖으로 피하기',charge:'돌진 표시에서 벗어나기'}[snap.enemies[0]?.telegraph?.kind??'slam'])):''):training?`${completed?'✦ 수련 성공! · ':''}맞힌 횟수 ${training.hits} · 피해 ${Math.round(training.damage)}`:saveBlocked?'저장 실패 · 다시 저장해 주세요.':snap.safe?'야영지 · 체력을 회복해요.':'적을 누르면 공격 대상을 바꿀 수 있어요.';
   const supplies=training?undefined:supplyViews();
   updateHud({supplies,hp:snap.playerHp,maxHp:snap.maxHp,target:target?{name:world2?(world2.boss?worldTwoBoss(world2.region)!.name:WORLD_TWO_REGIONS[world2.region].enemyNames[target.type]):({melee:'덩굴 통통이',charge:'가시 돌진이',ranged:'씨앗 마법이'}[target.type]),hp:target.hp,maxHp:target.maxHp}:null,skills:slots.map(id=>id?{...skillVM(id),unlocked:true,remaining:w.skillState(id).cooldown,active:w.skillState(id).active}:null),status:text+(!training&&snap.enemies.every(e=>e.hp<=0)?(world2?.boss?' · 지역 목표 완료 · 군도 지도에서 다음 모험을 골라요.':' · 몬스터 재등장까지 '+Math.ceil(Math.min(...snap.enemies.map(e=>e.respawnIn)))+'초 · 생성 위치에서 세 걸음 떨어져요.'):'')+(snap.supplies.mealRemaining>0?' · 음식 회복 '+Math.ceil(snap.supplies.mealRemaining)+'초':''),training:!!training},slots.join('|')+'|'+target?.id+'|'+!!training+'|'+saveBlocked+'|'+supplies?.map(item=>item.id).join('|'),`<div class="career-combat-menu"><button data-career-action="exit-combat">${training?'수련 마치기':'광장으로 돌아가기'}</button>${!training?'<button data-career-action="show-supplies">음식·물약 가방</button>':''}${world2?'<button data-career-action="open-world2">'+(world2.region>=10?'세계 3 지도':'군도 지도')+' · 진행</button>':''}${training?'<button data-career-action="reset-training">처음부터 연습</button>':''}${saveBlocked?'<button data-career-action="retry-save">다시 저장</button>':''}</div>`);
   if(training?.complete&&!completed){completed=true;if(practiceSkill&&s.career.learned.includes(practiceSkill)&&!s.career.practiced.includes(practiceSkill))s.career.practiced.push(practiceSkill);mirror();h.persist();h.toast('✦ 스킬 연습 완료! 전직 수련은 수학 문제로 진행해요.');}
  }else{
   const slots=s.career.loadouts[s.career.job??'novice'];bar.classList.toggle('is-empty',slots.every(id=>!id));/* 2026-12-14 폰: 끼운 스킬이 없으면 빈 판 대신 막대를 숨겨요(phone-hud.css) */const key=slots.join('|')+s.career.learned.join('|');if(skillKey!==key){skillKey=key;bar.innerHTML='<div id="exploration-skill-slots" class="academy-slots">'+slots.map((id,i)=>`<button ${id?`data-cast-skill="${id}"`:''} ${!id?'disabled':''}><kbd>${i+1}</kbd>${id?renderSkillIcon(id,ACADEMY_SKILLS.findIndex(a=>a.id===id)):'<span>＋</span>'}<small>${id?skillInfo(id).name:'빈 칸'}</small><span class="academy-cooldown"></span></button>`).join('')+'</div><button type="button" id="skill-bar-toggle" class="academy-toggle-button" aria-controls="exploration-skill-slots"><span aria-hidden="true"></span><small></small></button>';updateSkillBarToggle();}
   for(const b of bar.querySelectorAll<HTMLButtonElement>('[data-cast-skill]')){const id=b.dataset.castSkill as SkillId,st=w.skillState(id);b.disabled=st.cooldown>0||w.paused;b.classList.toggle('is-active',st.active);b.querySelector('.academy-cooldown')!.textContent=st.active?'사용 중':st.cooldown?st.cooldown+'초':'준비됨';}
  }status.textContent='';
 }
 setInterval(()=>{if(held&&h.state()&&!document.hidden&&!h.world().paused)h.world().huntAttack();},90);setInterval(render,300);
 function recordMathAnswer(source:'forest'|'arena'){const s=h.state();if(!s)return;const progress=recordCareerMathAnswer(s.career,s.level,source);if(progress){h.persist();h.toast(progress.complete?'✦ 전직 수련 완료! 모험학교에서 전직을 마쳐요.':`전직 수학 수련 ${progress.correct} / ${progress.target}문제`);}}
 return {recordMathAnswer,begin,render,showSchool,showRecords,showPractice,showLesson,showHunting,showWorldTwo,showWorldThree,showWorldFour,enterWorldTwo,lightWorldTwoBeacon,enterHunting,exitHunting,exitTraining,cast,configure,jobName,selectSupply,showSupplies};
}
