import {itemIcon} from './item-icons';
import {dawnSkillArt,remasterSkillArtPath,skill2ArtPath,skill2JobPortraitPath,skill2JobBannerPath} from './skill-art';
import {CAREER_LEVELS,CAREER_TITLES,type CareerJob} from './career-catalog';
/** Pure presentation: the caller owns learning, equipment, combat and persistence. */
export type CareerJobId = CareerJob;
export type CareerJournalTab = 'career'|'skills'|'hunting';
export type CareerTrainingMode = 'single'|'multi'|'attacking';
export type CareerSkillView = {
 upgradeCost?:number;id:string;name:string;description:string;iconIndex:number;unlocked:boolean;
 cooldown?:number;remaining?:number;active?:boolean;requirement?:string;practiced?:boolean;
};
export type CareerJobView = {id:CareerJobId;name:string;subtitle:string;description:string;rankName?:string;locked?:boolean};
export type CareerSchoolView = {
 level:number;job:CareerJobId|null;rank:number;jobs:readonly CareerJobView[];skills:readonly CareerSkillView[];
 slots:readonly (string|null)[];selectedSlot?:number;canChooseJob?:boolean;canAdvance?:boolean;
 nextRankName?:string;advanceRequirement?:string;trialAvailable?:boolean;trialJob?:CareerJobId;trialRank?:number;
 mathTrial?:{rank:number;correct:number;target:number;started:boolean;complete:boolean}|null;trainingMode?:CareerTrainingMode;notice?:string;
};
export type CareerRecordRow = {label:string;value:string|number};
export type CareerJournalView = {
 tab:CareerJournalTab;school:CareerSchoolView;careerRows?:readonly CareerRecordRow[];
 huntingRows?:readonly CareerRecordRow[];huntingNote?:string;
};
export type CareerSupplyView={id:number;name:string;icon:string;stock:number;key:'Q'|'R';disabled:boolean;note:string};
export type CareerCombatView = {
 supplies?:readonly CareerSupplyView[];
 hp:number;maxHp:number;target?:{name:string;hp:number;maxHp:number}|null;
 skills:readonly (CareerSkillView|null)[];attackReady?:boolean;status?:string;training?:boolean;
};
const escape=(v:unknown)=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
const attr=(v:unknown)=>escape(v);
const percent=(value:number,max:number)=>Number.isFinite(value)&&Number.isFinite(max)&&max>0?Math.max(0,Math.min(100,value/max*100)):0;
const count=(value:number)=>Math.max(0,Math.ceil(Number.isFinite(value)?value:0));

// A vector sigil remains legible while the optional painted atlas is loading.
const sigils=[
 '<path d="M24 8 38 14v12c0 10-14 16-14 16S10 36 10 26V14Z"/><path d="m17 25 5 5 10-13"/>',
 '<path d="M8 18h22c12 0 12-12 3-12M8 26h29c9 0 9 13 0 13M12 34h12"/>',
 '<path d="M17 16h14l4 23H13Z"/><path d="M20 16V9h8v7M18 40h12M19 23l5 8 5-8"/>',
 '<path d="m11 38 25-25 4-5-6 2-25 25Z"/><path d="m9 28 12 12M7 12c15-7 33 4 31 19"/>',
 '<path d="M8 26h15l-3-9 20 9-20 10 3-9M12 17h9M7 35h9"/>',
 '<path d="M24 8v31M24 21 13 13M24 25l12-13M24 33 12 42M24 33l12 9M17 8l-4 5-6-1M33 8l3 5 6-1"/>',
 '<path d="M24 5 40 13v13c0 10-16 18-16 18S8 36 8 26V13Z"/><path d="m24 13 3 8 8 1-6 6 2 8-7-4-7 4 2-8-6-6 8-1Z"/>',
 '<path d="m24 7 4 12 13 5-13 4-4 13-5-13-12-4 12-5Z"/><path d="M8 39 16 31M32 16l8-8"/>',
 '<path d="M24 6v36M8 15l32 18M8 33l32-18M19 10l5 5 5-5M19 38l5-5 5 5M9 22l7-1-1-7M39 26l-7 1 1 7"/>',
 '<path d="M14 16c16-17 33 2 23 17C23 50 3 33 11 21c8-13 25-4 19 6-5 8-14 1-8-4"/>',
 '<path d="m29 7 3 8 9 1-7 6 2 9-7-5-8 5 2-9-7-6 10-1Z"/><path d="M9 24 4 35M18 32l-6 12M26 36l-3 8"/>',
 '<path d="M15 8c23 4 23 28 0 32l9-16Z"/><path d="M8 24h33M34 18l7 6-7 6"/>',
 '<path d="M7 18h33M33 12l7 6-7 6M7 32h33M33 26l7 6-7 6M21 9v30"/>',
 '<path d="M8 35c3-16 29-16 32 0L24 42Z"/><path d="m13 31-4-9M35 31l4-9M24 9v18M18 15l6-6 6 6"/>',
 '<path d="M9 12h30M7 21h28M12 30h22M19 39h9M30 9 18 23l11-1-10 19"/>',
];
// Painted cells remain tied to skill IDs when new skills are inserted into a job's list.
const paintedSkillIds=['shield','wind','lantern','crescent','charge','roots','guardian','starbolt','frost','vortex','starfall','arrow','pierce','trap','storm'];
const jobSigils:Record<string,string>={knight:'crescent',mage:'starbolt',ranger:'arrow',druid:'earthsong',alchemist:'sparkFlask',bard:'noteBolt',attack:'crescent'};
// Broad, original silhouettes also read at the compact 20–24px icon size.
const extraSigils:Record<string,string>={
 solarOath:'<path d="m24 3 4 9 10-3-3 10 10 5-10 4 3 10-10-3-4 10-4-10-10 3 3-10-10-4 10-5-3-10 10 3Z"/><path d="M24 13v22m-7-8 7 8 7-8"/>',
 cosmicGenesis:'<ellipse cx="24" cy="24" rx="21" ry="9" transform="rotate(-30 24 24)"/><circle cx="24" cy="24" r="12"/><path d="m24 14 3 7 7 3-7 3-3 7-3-7-7-3 7-3Z"/>',
 celestialHunt:'<path d="M12 6q31 18 0 36l11-18ZM8 24h35m-8-7 8 7-8 7M5 12l4-4m-4 28 4 4"/>',
 everbloom:'<path d="M24 26C8 25 8 12 13 7c9 1 12 10 11 19Zm0 0c16-1 16-14 11-19-9 1-12 10-11 19ZM24 42V22M24 35C8 37 5 29 6 23c12-2 18 4 18 12Zm0 0c16 2 19-6 18-12-12-2-18 4-18 12Z"/>',
 astralCrucible:'<path d="M17 5h14M20 5v14L8 37q-2 6 5 6h22q7 0 5-6L28 19V5M12 31h24m-12-9 3 5-3 5-3-5Z"/><path d="m7 9 2 4 4 2-4 2-2 4-2-4-4-2 4-2Z"/>',
 noteBolt:'<path d="M18 34V12l19-5v23M18 19l19-5"/><ellipse cx="12" cy="35" rx="6" ry="5"/><ellipse cx="31" cy="31" rx="6" ry="5"/>',
 chordRing:'<circle cx="24" cy="24" r="19"/><path d="M24 31V13l10-3v17"/><ellipse cx="19" cy="32" rx="5" ry="4"/><path d="M5 24h7M36 24h7M13 9l4 6M31 35l4 6"/>',
 moonSonata:'<path d="M29 5A19 19 0 1 0 43 32 19 19 0 0 1 29 5ZM20 34V20l10-3v15"/><ellipse cx="16" cy="35" rx="4" ry="3"/>',
 auroraAnthem:'<path d="M5 25q7-25 14 0t14 0 10 0M5 33q7-25 14 0t14 0 10 0M24 31V10l12-3v21"/><ellipse cx="19" cy="32" rx="5" ry="4"/>',
 starlitFinale:'<path d="m24 3 5 12 13 3-10 9 2 14-10-7-12 7 3-14-10-9 13-3ZM23 29V17l9-2"/><ellipse cx="19" cy="29" rx="4" ry="3"/>',
 oceanSymphony:'<path d="M3 32q7-8 14 0t14 0 14 0M3 41q7-8 14 0t14 0 14 0M20 27V8l17-4v20M20 15l17-4"/><ellipse cx="15" cy="27" rx="5" ry="4"/><ellipse cx="32" cy="24" rx="5" ry="4"/>',
 earthsong:'<path d="M24 42V10M24 25C7 27 5 13 7 8c14-2 19 6 17 17ZM24 33c18 0 20-12 17-18-12-1-18 7-17 18Z"/><circle cx="24" cy="24" r="2"/>',
 moonseed:'<path d="M24 42V10M24 25C7 27 5 13 7 8c14-2 19 6 17 17ZM24 33c18 0 20-12 17-18-12-1-18 7-17 18Z"/><circle cx="24" cy="24" r="3"/>',
 bloomring:'<path d="M24 42V10M24 25C7 27 5 13 7 8c14-2 19 6 17 17ZM24 33c18 0 20-12 17-18-12-1-18 7-17 18Z"/><circle cx="24" cy="24" r="4"/>',
 ancientGrove:'<path d="M24 42V10M24 25C7 27 5 13 7 8c14-2 19 6 17 17ZM24 33c18 0 20-12 17-18-12-1-18 7-17 18Z"/><circle cx="24" cy="24" r="5"/>',
 worldroot:'<path d="M24 42V10M24 25C7 27 5 13 7 8c14-2 19 6 17 17ZM24 33c18 0 20-12 17-18-12-1-18 7-17 18Z"/><circle cx="24" cy="24" r="6"/>',
 sparkFlask:'<path d="M18 7h12M20 7v14L9 37q-2 5 4 5h22q6 0 4-5L28 21V7M14 31h20M22 28l4 4M19 36h1"/><circle cx="24" cy="24" r="2"/>',
 frostFlask:'<path d="M18 7h12M20 7v14L9 37q-2 5 4 5h22q6 0 4-5L28 21V7M14 31h20M22 28l4 4M19 36h1"/><circle cx="24" cy="24" r="3"/>',
 prismBurst:'<path d="M18 7h12M20 7v14L9 37q-2 5 4 5h22q6 0 4-5L28 21V7M14 31h20M22 28l4 4M19 36h1"/><circle cx="24" cy="24" r="4"/>',
 auroraSeal:'<path d="M18 7h12M20 7v14L9 37q-2 5 4 5h22q6 0 4-5L28 21V7M14 31h20M22 28l4 4M19 36h1"/><circle cx="24" cy="24" r="5"/>',
 starforge:'<path d="M18 7h12M20 7v14L9 37q-2 5 4 5h22q6 0 4-5L28 21V7M14 31h20M22 28l4 4M19 36h1"/><circle cx="24" cy="24" r="6"/>',
 dawnCrown:'<path d="M7 18l7 7 10-16 10 16 7-7-4 21H11ZM12 33h24"/><circle cx="24" cy="24" r="2"/>',
 galaxyNova:'<path d="m24 4 5 12 13 8-13 6-5 14-7-14-13-6 13-8ZM6 5l4 4M39 39l4 4"/><circle cx="24" cy="24" r="2"/>',
 skyTempest:'<path d="M7 9q27 0 27 14T7 39l12-15ZM8 24h34m-7-7 7 7-7 7"/><circle cx="24" cy="24" r="2"/>',

 acornRush:'<path d="M14 22c0 14 10 19 10 19s10-5 10-19Z" fill="currentColor" fill-opacity=".16"/><path d="M12 22c0-7 6-11 12-11s12 4 12 11ZM24 11l3-5M17 17l4 4 5-5 5 5M5 28h5M7 35h7"/>',
 vinePull:'<path d="M12 39c16 0 26-10 24-20-2-9-12-10-16-3-4 6 2 12 7 8"/><path d="M16 31c-10 0-12-7-12-7 11-2 15 3 12 7ZM30 35c9 0 13-8 13-8-11-1-15 3-13 8Z" fill="currentColor" fill-opacity=".22"/><path d="m19 37-7 2 3-7"/>',
 dawnSlash:'<path d="m10 39 27-29-5 14Z" fill="currentColor" fill-opacity=".24"/><path d="m8 30 10 10M9 17h5M17 7l3 5M30 5l-1 5M39 29l5 1M37 38l4 4M8 24a13 13 0 0 1 17-13"/>',
 leafOrb:'<circle cx="24" cy="25" r="14"/><path d="M17 30c-2-10 5-13 14-13 1 10-4 16-14 13Zm0 0 10-10" fill="currentColor" fill-opacity=".18"/><path d="m10 5 1 4 4 1-4 1-1 4-1-4-4-1 4-1ZM39 7v7M36 10h6"/>',
 thunderChain:'<path d="m26 7-13 19h10l-3 15 15-21H24Z" fill="currentColor" fill-opacity=".2"/><path d="M14 12a6 6 0 1 0-4 11M34 36a6 6 0 1 0 4-11M8 29l4 5M36 14l4 5"/>',
 comet:'<path d="m12 27 21-20-5 16L43 10 29 32"/><circle cx="18" cy="32" r="10" fill="currentColor" fill-opacity=".2"/><path d="M13 31a5 5 0 0 1 6-4M6 15l8-8M32 42l8-8"/>',
 tripleShot:'<path d="M24 42V7M24 7l-6 7M24 7l6 7M24 37 7 16M7 16l-1 9M7 16l9 2M24 37l17-21M41 16l1 9M41 16l-9 2"/>',
 galeShot:'<path d="M6 25h35m-7-7 7 7-7 7M9 17c2-10 18-12 23-3M16 36c12 8 26-2 25-13M8 33c-4 0-5 7 0 7M23 8c-5-5-12 1-8 6"/>',
 moonArrow:'<path d="M24 7C6 8 4 34 22 40 14 31 16 15 24 7Z" fill="currentColor" fill-opacity=".24"/><path d="m18 34 24-24M31 10h11v11M26 33l-5-5M32 27l-5-5"/>',
};
/** 스타일시트 안의 url()은 CSS 파일 기준이라, 화면 주소 기준의 절대 주소로 바꿔서 넘겨요. */
const skillArtUrl=(path:string)=>typeof document==='undefined'?SKILL_ART_BASE+path:new URL(SKILL_ART_BASE+path,document.baseURI).href;
const SKILL_ART_BASE=(import.meta as unknown as {env?:{BASE_URL?:string}}).env?.BASE_URL??'./';
/** Marks remaster paintings ready or drops them on error, wherever and however the icon HTML was inserted. */
function watchRemasterArt(){
 if(typeof document==='undefined'||typeof MutationObserver==='undefined')return;
 const settle=(img:HTMLImageElement)=>{
  if(img.dataset.watched)return;img.dataset.watched='1';
  const ready=()=>{img.classList.add('is-ready');img.parentElement?.classList.add('has-remaster-art');};
  const fail=()=>{img.parentElement?.classList.remove('has-remaster-art');img.remove();};
  if(img.complete){if(img.naturalWidth>0)ready();else if(img.getAttribute('src'))fail();return;}
  img.addEventListener('load',ready,{once:true});img.addEventListener('error',fail,{once:true});
 };
 const scan=(root:ParentNode)=>root.querySelectorAll<HTMLImageElement>('img.career-remaster-art').forEach(settle);
 const start=()=>{scan(document);new MutationObserver(records=>{for(const r of records)for(const n of r.addedNodes)if(n instanceof Element){if(n.matches('img.career-remaster-art'))settle(n as HTMLImageElement);else scan(n);}}).observe(document.documentElement,{childList:true,subtree:true});};
 if(document.documentElement)start();else document.addEventListener('DOMContentLoaded',start,{once:true});
}
watchRemasterArt();
const expandedPaintedIds=['acornRush','vinePull','dawnSlash','leafOrb','thunderChain','comet','tripleShot','galeShot','moonArrow'];
export function renderSkillIcon(id:string,index:number,label=''){
 const paintedId=Object.hasOwn(jobSigils,id)?jobSigils[id]:id;
 const isJobId=Object.hasOwn(jobSigils,id)&&id!=='attack';
 // 2026-12-16 새 그림(skill2)이 있으면 그것을 먼저, 없으면 옛 remaster 그림, 그것도 없으면 옛 칸·벡터 그림이 보여요.
 const skill2=isJobId?skill2JobPortraitPath(id):skill2ArtPath(id);
 const art=dawnSkillArt(paintedId),remaster=skill2??remasterSkillArtPath(paintedId),cls2=skill2?' career-skill2':'';
 // Remaster paintings sit over the old dawn cell; the cell only shows if the PNG is missing or still loading.
 const remasterLayer=remaster?`<img class="career-remaster-art" src="${attr(SKILL_ART_BASE+remaster)}" alt="" decoding="async" draggable="false">`:'';
 if(art)return `<span class="career-sigil career-dawn-sigil${remaster?' career-remaster-sigil':''}${cls2}" data-skill-icon="${attr(id)}" style="--sigil-x:${art.x}%;--sigil-y:${art.y}%" aria-hidden="true"><span class="career-painted-sigil career-painted-dawn"></span>${remasterLayer}</span>${label?`<span class="career-skill-name">${escape(label)}</span>`:''}`;
 const custom=Object.hasOwn(extraSigils,paintedId)?extraSigils[paintedId]:undefined,expandedIndex=expandedPaintedIds.indexOf(id),knownIndex=paintedSkillIds.indexOf(paintedId);
 const legacyIndex=Number.isInteger(index)&&index>=0&&index<paintedSkillIds.length?index:-1;
 const i=custom?-1:knownIndex>=0?knownIndex:legacyIndex,vector=custom||sigils[i>=0?i:0];
 const position=expandedIndex>=0?` style="--sigil-x:${(expandedIndex%3)*50}%;--sigil-y:${Math.floor(expandedIndex/3)*50}%"`:i>=0?` style="--sigil-x:${(i%5)*25}%;--sigil-y:${Math.floor(i/5)*50}%"`:'';
 return `<span class="career-sigil${expandedIndex>=0?' is-expanded':i<0?' is-vector':''}${remaster?' career-remaster-sigil':''}${cls2}" data-skill-icon="${attr(id)}"${position} aria-hidden="true"><svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${vector}</svg>${expandedIndex>=0?'<span class="career-painted-sigil career-painted-expanded"></span>':i>=0?'<span class="career-painted-sigil"></span>':''}${remasterLayer}</span>${label?`<span class="career-skill-name">${escape(label)}</span>`:''}`;
}
function skillCards(vm:CareerSchoolView){
 return `<div class="career-skill-list">${vm.skills.map(s=>{
  const slot=vm.slots.indexOf(s.id), learnable=['shield','wind','lantern'].includes(s.id);
  return `<article class="career-skill-card${s.unlocked?'':' is-locked'}">${renderSkillIcon(s.id,s.iconIndex)}<div><h4>${escape(s.name)}</h4><p>${escape(s.description)}</p><small>${s.unlocked?`${s.cooldown?`다시 사용 ${count(s.cooldown)}초 · `:''}${s.practiced?'수련 완료':'배움 완료'}`:escape(s.requirement||'다음 전직에서 배워요')}</small></div><button type="button" data-career-action="${s.unlocked?'equip-skill':'lesson'}" data-skill="${attr(s.id)}" ${!s.unlocked&&!learnable?'disabled':''}>${slot>=0?`${slot+1}번에 장착됨`:s.unlocked?`${(vm.selectedSlot??0)+1}번에 넣기` :learnable?'배우기':'아직 잠김'}</button>${s.upgradeCost!==undefined?`<button type="button" data-career-action="upgrade-skill" data-skill="${attr(s.id)}">피해 강화 · ${s.upgradeCost.toLocaleString()}베리</button>`:''}${s.unlocked?`<button type="button" class="career-practice-link" data-career-action="practice-skill" data-skill="${attr(s.id)}">${s.practiced?'다시 연습':'수련하기'}</button>`:''}</article>`;
 }).join('')}</div>`;
}
function loadout(vm:CareerSchoolView){
 return `<section class="career-loadout"><h3>가져갈 스킬 네 개</h3><p>바꿀 칸을 누르고 아래에서 스킬을 골라요.</p><div class="career-slots">${Array.from({length:4},(_,i)=>{
  const skill=vm.skills.find(s=>s.id===vm.slots[i]);
  return `<div><button type="button" class="career-slot${(vm.selectedSlot??0)===i?' is-selected':''}" data-career-action="select-slot" data-slot="${i}" aria-pressed="${(vm.selectedSlot??0)===i}"><b>${i+1}</b>${skill?renderSkillIcon(skill.id,skill.iconIndex,skill.name):'<span class="career-empty-slot">＋</span><span>빈 칸</span>'}</button>${skill?`<button type="button" class="career-slot-clear" data-career-action="unequip-skill" data-slot="${i}" aria-label="${i+1}번 ${attr(skill.name)} 빼기">빼기</button>`:''}</div>`;
 }).join('')}</div></section>`;
}
export function renderCareerSteps(vm:CareerSchoolView){
 const ready=vm.canAdvance,trial=vm.trialAvailable,completed=vm.rank===5;
 const message=!vm.job?(vm.level<10?'레벨 10이 되면 첫 직업을 고를 수 있어요.':'먼저 아래에서 기사·마법사·궁수·정령술사·음유시인 중 하나를 골라요.'):completed?'5차 전직을 모두 마쳤어요. 다른 직업도 무료로 골라 볼 수 있어요.':ready?'수련을 통과했어요! 전직 완료하기를 누르면 새 직업과 스킬을 배워요.':trial?'수학 수련을 시작하고 수학숲이나 대련장에서 문제를 풀어요. 목표를 채우면 학교에서 전직을 완료해요.':vm.advanceRequirement||'다음 전직 레벨을 확인해요.';
 const label=!vm.job?'직업 고르는 곳 보기':completed?'다른 직업 보기':ready?'전직 완료하기':trial?'전직 수련 바로 시작':'다음 전직 레벨 기다리기';
 return '<section class="career-howto" aria-label="전직 방법"><div><h3>나의 다음 한 걸음</h3><p role="status">'+escape(message)+'</p></div><button class="career-primary" data-career-action="next-career-step" '+(vm.level<10||vm.job&&!completed&&!ready&&!trial?'disabled':'')+'>'+label+'</button><details open><summary>전직 방법과 레벨 자세히 보기</summary><ol><li><b>10·30·60·100·200레벨</b>에 학교에서 직업을 골라요.</li><li><b>전직 수련 시작</b>으로 수학 미션을 받아요. 1·2·3·4·5차에 각각 <b>5·10·15·20·25문제</b>예요.</li><li><b>수학숲 친구와의 시합</b>이나 <b>호두의 수학 대련장</b>에서 정답을 맞혀요. 두 곳에서 푼 문제를 합쳐요.</li><li>목표를 채우면 <b>모험학교 → 직업·스킬 → 전직 완료</b>를 눌러요.</li></ol><small>틀리면 다시 풀어도 돼요. 힌트를 쓰거나 너무 쉬운 연습 문제는 세지 않아요(시합 보상을 받는 문제만 한 문제로 세요). 시간제한·베리 비용·실패 벌칙은 없고 직업별 진행은 자동 저장돼요. 시작 전 정답과 허수아비 연습은 세지 않아요.</small></details></section>';
}
export function renderCareerMathMission(vm:CareerSchoolView){
 const t=vm.mathTrial;if(!t)return '';
 return `<section class="career-math-mission" aria-label="전직 수학 미션"><h3>${t.rank}차 전직 · 수학 수련</h3><p class="career-math-count" role="status">${t.correct} / ${t.target}문제${t.complete?' · 수련 완료!':t.started?' · 수련 중':' · 시작을 기다려요'}</p><progress value="${t.correct}" max="${t.target}" aria-label="전직 수학 수련 진행"></progress><p>수학숲에서는 친구에게 다가가 E 또는 대화 버튼을 눌러요. 대련장은 중앙 광장의 호두에게 가거나 아래 버튼으로 열어요. 내 학년에 맞는 문제를 풀면 돼요.</p>${t.started&&!t.complete?'<div class="career-math-actions"><button data-career-action="trial-forest">수학숲 고르기</button><button data-career-action="trial-arena">대련장에서 문제 풀기</button></div>':''}${t.complete?'<p>잘했어요! 아래 <b>다음 직업으로 전직하기</b>를 누르면 새 직업과 스킬이 열려요.</p>':'<small>문제를 푸는 곳은 자유롭게 바꿔도 돼요. 직업을 바꿔도 각 직업의 수련 진행은 남아요. 중간에 나가거나 새로고침해도 이어서 할 수 있어요.</small>'}</section>`;
}
export function renderCareerSchool(vm:CareerSchoolView){
 const current=vm.jobs.find(j=>j.id===vm.job);
 const bannerPath=current?skill2JobBannerPath(current.id):null;
 return `<section class="career-sheet career-release"><header class="career-heading career-release-heading${bannerPath?' has-job-banner':''}"${bannerPath?` style="--job-banner:url('${attr(skillArtUrl(bannerPath))}')"`:''}><span class="career-edition">새로운 성장의 장 · 5차 전직</span><small>베리의 숲 모험학교 · 직업과 스킬</small><h2>${current?escape(current.rankName||current.name):'어떤 모험가가 되고 싶나요?'}</h2><p>레벨 ${count(vm.level)} · ${current?escape(current.subtitle):'검과 방패, 별빛 마법, 숲의 활을 만나 보세요.'}</p></header><div class="career-release-intro"><span>✦</span><p><b>내가 고른 길, 다섯 번의 새로운 시작</b><br>새 직업 별노래 음유시인과 레벨 200의 궁극 스킬을 만나 보세요.</p></div>${renderCareerSteps(vm)}${renderCareerMathMission(vm)}${vm.notice?`<p class="career-notice" role="status">${escape(vm.notice)}</p>`:''}<div class="career-job-grid">${vm.jobs.map((job,i)=>`<article data-job-card="${attr(job.id)}" class="career-job-card${vm.job===job.id?' is-selected':''}" data-job-card="${job.id}"><div class="career-job-emblem">${renderSkillIcon(job.id,[3,7,11][i]??3)}${job.id==='bard'?'<span class="career-new">NEW</span>':''}</div><h3>${escape(job.name)}</h3><strong>${escape(job.subtitle)}</strong><p>${escape(job.description)}</p><button type="button" data-career-action="choose-job" data-job="${job.id}" ${!vm.canChooseJob||job.locked?'disabled':''}>${vm.job===job.id?'나의 직업':job.locked?'해금 경로를 마쳐요':vm.canChooseJob?'이 직업 고르기':'레벨 10에 선택해요'}</button></article>`).join('')}</div><section class="career-advancement"><h3>한 걸음씩 자라는 모험가</h3><ol aria-label="전직 성장 경로">${CAREER_LEVELS.map((level,i)=>`<li class="${vm.rank>i?'is-complete':''}"><b>${i+1}차</b><strong>Lv. ${level}</strong><span>${current?escape(CAREER_TITLES[current.id][i+1]):`${i+1}차 전직`}</span><span>${i+1}차 전직${vm.rank>i?' 완료':''}</span></li>`).join('')}</ol>${vm.nextRankName?`<p>다음 목표: <strong>${escape(vm.nextRankName)}</strong></p>`:''}${vm.advanceRequirement?`<p>${escape(vm.advanceRequirement)}</p>`:''}${vm.trialAvailable?`<button type="button" data-career-action="start-trial" data-job="${attr(vm.trialJob||vm.job)}" data-rank="${count(vm.trialRank||vm.rank+1)}">전직 수련 시작</button>`:''}${vm.canAdvance?'<button type="button" class="career-primary" data-career-action="advance-job">다음 직업으로 전직하기</button>':''}</section>${loadout(vm)}<section><h3>나의 스킬</h3>${skillCards(vm)}</section>${renderTrainingSettings(vm.trainingMode||'single')}<button type="button" class="career-return" data-career-action="close">게임으로 돌아가기</button></section>`;
}
export function renderTrainingSettings(mode:CareerTrainingMode){
 const modes=[['single','한 마리','움직임과 거리를 익혀요.'],['multi','여러 마리','함께 맞히는 기술을 연습해요.'],['attacking','공격하는 허수아비','피하고 막는 타이밍을 익혀요.']] as const;
 return `<section class="career-training"><h3>내가 고르는 수련</h3><div class="career-training-modes">${modes.map(([id,name,note])=>`<button type="button" data-career-action="training-mode" data-mode="${id}" aria-pressed="${mode===id}" class="${mode===id?'is-selected':''}"><strong>${name}</strong><small>${note}</small></button>`).join('')}</div><button type="button" class="career-primary" data-career-action="start-training" data-mode="${mode}">이 수련으로 연습하기</button></section>`;
}
const rows=(data:readonly CareerRecordRow[])=>`<dl class="career-record-rows">${data.map(r=>`<div><dt>${escape(r.label)}</dt><dd>${escape(r.value)}</dd></div>`).join('')}</dl>`;
export function renderCareerJournal(vm:CareerJournalView){
 return `<section class="career-sheet"><header class="career-heading"><small>모험 수첩</small><h2>나의 모험 기록</h2></header><nav class="career-journal-tabs" aria-label="모험 기록">${([['career','직업'],['skills','스킬·수련'],['hunting','사냥 기록']] as const).map(([id,name])=>`<button type="button" data-career-action="journal-tab" data-tab="${id}" aria-pressed="${vm.tab===id}" class="${vm.tab===id?'is-selected':''}">${name}</button>`).join('')}</nav>${vm.tab==='career'?`${rows(vm.careerRows||[])}<button type="button" class="career-primary" data-career-action="open-school">학교에서 직업 살펴보기</button>`:vm.tab==='skills'?`${loadout(vm.school)}${skillCards(vm.school)}${renderTrainingSettings(vm.school.trainingMode||'single')}`:`${rows(vm.huntingRows||[])}<p class="career-note">${escape(vm.huntingNote||'숲에서 직접 만난 몬스터의 기록이에요.')}</p>`}<button type="button" class="career-return" data-career-action="close">게임으로 돌아가기</button></section>`;
}
export function renderSupplyButtons(items:readonly CareerSupplyView[]){return items.map(item=>'<button type="button" class="career-supply" data-career-action="use-supply" data-supply="'+item.id+'" '+(item.disabled?'disabled':'')+' aria-label="'+attr(item.name)+' '+item.stock+'개, '+attr(item.note)+'"><kbd>'+item.key+'</kbd><span class="career-supply-icon">'+(itemIcon('potion',item.id)||escape(item.icon))+'</span><span class="career-supply-name">'+escape(item.name)+'</span><b class="career-supply-stock">'+count(item.stock)+'개</b><small class="career-supply-note">'+escape(item.note)+'</small></button>').join('');}
export function renderCombatHud(vm:CareerCombatView){
 return `<div class="career-combat" aria-label="${vm.training?'수련':'사냥'} 조작"><div class="career-vitals"><div class="career-hp"><span>나의 체력</span><b>${count(vm.hp)} / ${count(vm.maxHp)}</b><div class="career-health-track" role="meter" aria-label="나의 체력" aria-valuemin="0" aria-valuemax="${count(vm.maxHp)}" aria-valuenow="${count(vm.hp)}"><i style="width:${percent(vm.hp,vm.maxHp)}%"></i></div></div>${vm.supplies?.length?`<div class="career-supplies">${renderSupplyButtons(vm.supplies)}</div>`:''}${vm.target?`<div class="career-target-hp"><span>${escape(vm.target.name)}</span><b>${count(vm.target.hp)} / ${count(vm.target.maxHp)}</b><div class="career-health-track" role="meter" aria-label="${attr(vm.target.name)} 체력" aria-valuemin="0" aria-valuemax="${count(vm.target.maxHp)}" aria-valuenow="${count(vm.target.hp)}"><i style="width:${percent(vm.target.hp,vm.target.maxHp)}%"></i></div></div>`:''}${vm.status?`<p class="career-combat-status">${escape(vm.status)}</p>`:''}</div><div class="career-skill-controls">${Array.from({length:4},(_,i)=>{
  const s=vm.skills[i],remaining=s?.remaining||0;
  return `<button type="button" class="career-combat-skill${s?.active?' is-active':''}${remaining>0?' is-cooling':''}" data-career-action="cast-skill" style="--cooldown-angle:${Math.min(360,remaining/(s?.cooldown||1)*360)}deg" data-slot="${i}" ${s?`data-cast-skill="${attr(s.id)}"`:''} ${!s||!s.unlocked||remaining>0?'disabled':''} aria-label="${i+1}번 ${s?attr(s.name):'빈 스킬 칸'}${remaining>0?`, ${count(remaining)}초 뒤 사용`:''}"><kbd>${i+1}</kbd>${s?renderSkillIcon(s.id,s.iconIndex,s.name):'<span class="career-empty-slot">＋</span><span>빈 칸</span>'}${remaining>0?`<b class="career-cooldown">${count(remaining)}</b>`:''}</button>`;
 }).join('')}</div><button type="button" class="career-attack" data-career-action="attack" aria-label="일반 공격${vm.attackReady===false?' 준비 중':''}">${renderSkillIcon('attack',3)}<span>공격</span><kbd>F</kbd></button></div>`;
}
