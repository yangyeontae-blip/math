import type {Save} from './rules';
import {todayKey} from './daily';

/** 2026-12-15 물약 공방 개편: 지혜 구슬(연료) + 숲·연못 재료 + 학년별 수학 레시피 + 박자 젓기 → ★1~3 결정론 품질 + 물약 도감. */
export const WORKSHOP_MAX_ORBS=60;
/** 각 공방 재료의 최대 보유 상한이에요. */
export const WORKSHOP_MAX_INGREDIENT=30;
/** 상점에서 베리로 사는 약한 배수 물약(달콤 베리물약·포근 공부물약)의 하루 합계 한도예요. */
export const SHOP_BOOST_DAILY_LIMIT=3;

export const WORKSHOP_INGREDIENT_IDS=['leaf','berry','pearl','stardust'] as const;
export type WorkshopIngredientId=typeof WORKSHOP_INGREDIENT_IDS[number];
export type WorkshopIngredients=Record<WorkshopIngredientId,number>;
export type BrewQuality=1|2|3;
export type WorkshopBookEntry={count:number;bestStars:BrewQuality};
export type PotionWorkshop={
 orbs:number;
 date:string;
 bought:number;
 brewed:number;
 ingredients?:Partial<WorkshopIngredients>;
 book?:Partial<Record<number,WorkshopBookEntry>>;
 pouchDate?:string;
 dropSeq?:number;
};

export interface WorkshopIngredientInfo{
 id:WorkshopIngredientId;
 name:string;
 short:string;
 source:string;
 art:string;
}

export const WORKSHOP_INGREDIENTS:readonly WorkshopIngredientInfo[]=[
 {id:'leaf',name:'이슬 풀잎',short:'풀잎',source:'사냥터 · 수학숲',art:'ing-leaf.webp'},
 {id:'berry',name:'햇살 열매',short:'열매',source:'사냥터 · 수학숲',art:'ing-berry.webp'},
 {id:'pearl',name:'물방울 진주',short:'진주',source:'연못 낚시터',art:'ing-pearl.webp'},
 {id:'stardust',name:'별빛 꽃가루',short:'꽃가루',source:'희귀 낚시 · 고급 사냥',art:'ing-stardust.webp'},
] as const;

export interface WorkshopRecipe{
 readonly id:number;
 readonly orbs:number;
 readonly ingredients:Readonly<Partial<WorkshopIngredients>>;
 readonly liquidColor:string;
 readonly liquidGlow:string;
 readonly note:string;
}

/** 물약 번호 → 필요한 지혜 구슬(연료)과 숲 재료. 기존 6개 레시피 ID와 구슬 수를 그대로 유지해요. */
export const WORKSHOP_RECIPES:readonly WorkshopRecipe[]=[
 {id:0,orbs:3,ingredients:{leaf:1,berry:1},liquidColor:'#e0586d',liquidGlow:'#ff9cab',note:'이슬 풀잎과 햇살 열매를 보글보글 달여 달콤한 베리 향을 채워요.'},
 {id:4,orbs:4,ingredients:{leaf:1,pearl:1},liquidColor:'#4a90d9',liquidGlow:'#9fd0ff',note:'이슬 풀잎에 맑은 물방울 진주를 녹여 마음을 차분하게 모아 줘요.'},
 {id:1,orbs:6,ingredients:{berry:2,pearl:1},liquidColor:'#e5a424',liquidGlow:'#ffe07d',note:'햇살 열매 두 송이와 물방울 진주를 정성껏 저어 황금빛을 띄워요.'},
 {id:2,orbs:6,ingredients:{leaf:2,stardust:1},liquidColor:'#35a56d',liquidGlow:'#8ef0bc',note:'이슬 풀잎 두 묶음에 별빛 꽃가루를 뿌리면 새싹 경험이 쑥쑥 자라요.'},
 {id:3,orbs:6,ingredients:{berry:1,pearl:2},liquidColor:'#7d5bc2',liquidGlow:'#c4abff',note:'물방울 진주 두 알과 햇살 열매로 긴 밤에도 든든한 베리차를 우려요.'},
 {id:5,orbs:8,ingredients:{pearl:1,stardust:2},liquidColor:'#c44fa8',liquidGlow:'#ff9ee8',note:'물방울 진주와 별빛 꽃가루 두 스푼을 모아 별빛처럼 빛나는 물약을 만들어요.'},
] as const;

/** 강한 배수 물약은 공방에서만 만들어요. */
export const WORKSHOP_ONLY_POTIONS:readonly number[]=[1,2,3,5];
export const SHOP_LIMITED_POTIONS:readonly number[]=[0,4];
const RECIPE_ID_SET=new Set<string>(WORKSHOP_RECIPES.map(r=>String(r.id)));
const INGREDIENT_ID_SET=new Set<string>(WORKSHOP_INGREDIENT_IDS);

export const DAILY_HERB_POUCH:Readonly<WorkshopIngredients>={leaf:2,berry:2,pearl:2,stardust:1};
export const QUALITY_TWO_BONUS_BERRIES=20;

export const emptyPotionWorkshop=():PotionWorkshop=>({orbs:0,date:'',bought:0,brewed:0});

const isDateKey=(v:unknown):v is string=>typeof v==='string'&&(v===''||/^\d{4}-\d{2}-\d{2}$/.test(v));

export function validPotionWorkshop(v:unknown):v is PotionWorkshop{
 if(!v||typeof v!=='object'||Array.isArray(v))return false;
 const w=v as PotionWorkshop;
 if(!Number.isInteger(w.orbs)||w.orbs<0||w.orbs>WORKSHOP_MAX_ORBS)return false;
 if(!isDateKey(w.date))return false;
 if(!Number.isInteger(w.bought)||w.bought<0||w.bought>1000)return false;
 if(!Number.isSafeInteger(w.brewed)||w.brewed<0||w.brewed>1e9)return false;
 if(w.pouchDate!==undefined&&!isDateKey(w.pouchDate))return false;
 if(w.dropSeq!==undefined&&(!Number.isSafeInteger(w.dropSeq)||w.dropSeq<0||w.dropSeq>1e9))return false;
 if(w.ingredients!==undefined){
  if(!w.ingredients||typeof w.ingredients!=='object'||Array.isArray(w.ingredients))return false;
  for(const [k,n] of Object.entries(w.ingredients)){
   if(!INGREDIENT_ID_SET.has(k)||!Number.isInteger(n)||n<0||n>WORKSHOP_MAX_INGREDIENT)return false;
  }
 }
 if(w.book!==undefined){
  if(!w.book||typeof w.book!=='object'||Array.isArray(w.book))return false;
  for(const [k,entry] of Object.entries(w.book)){
   if(!RECIPE_ID_SET.has(k)||!entry||typeof entry!=='object'||Array.isArray(entry))return false;
   const e=entry as WorkshopBookEntry;
   if(!Number.isSafeInteger(e.count)||e.count<1||e.count>1e9)return false;
   if(e.bestStars!==1&&e.bestStars!==2&&e.bestStars!==3)return false;
  }
 }
 return true;
}

export function potionWorkshopOf(s:Save){return s.workshop??(s.workshop=emptyPotionWorkshop());}

/** 힌트 없이 맞힌 수학 정답만 구슬을 채워요. 가득 차면 더 쌓이지 않아요. */
export function chargePotionWorkshop(s:Save,amount=1){
 const w=potionWorkshopOf(s),add=Math.max(0,Math.floor(Number.isFinite(amount)?amount:0));
 w.orbs=Math.min(WORKSHOP_MAX_ORBS,w.orbs+add);
}

export function shopBoostBoughtToday(s:Save,now=Date.now()){const w=s.workshop;return w&&w.date===todayKey(new Date(now))?w.bought:0;}
export function shopBoostRemaining(s:Save,now=Date.now()){return Math.max(0,SHOP_BOOST_DAILY_LIMIT-shopBoostBoughtToday(s,now));}
export function recordShopBoost(s:Save,now=Date.now()){
 const w=potionWorkshopOf(s),date=todayKey(new Date(now));
 if(w.date!==date){w.date=date;w.bought=0;}
 w.bought=Math.min(1000,w.bought+1);
}

export function workshopRecipe(id:number){return WORKSHOP_RECIPES.find(r=>r.id===id);}
export function ingredientInfo(id:WorkshopIngredientId){return WORKSHOP_INGREDIENTS.find(i=>i.id===id)!;}

/** 현재 보유 중인 공방 재료를 읽기 전용 사본으로 반환해요(저장 객체를 변경하지 않음). */
export function workshopIngredientsOf(s:Save):WorkshopIngredients{
 const src=s.workshop?.ingredients;
 return {
  leaf:src?.leaf??0,
  berry:src?.berry??0,
  pearl:src?.pearl??0,
  stardust:src?.stardust??0,
 };
}

/** 공방 재료를 상한(30개) 안에서 더해요. 실제로 늘어난 수량을 돌려줘요. */
export function grantWorkshopIngredient(s:Save,id:WorkshopIngredientId,amount=1){
 const add=Math.max(0,Math.floor(Number.isFinite(amount)?amount:0));
 if(add<=0)return 0;
 const w=potionWorkshopOf(s);
 const bag=w.ingredients??(w.ingredients={});
 const before=bag[id]??0;
 const after=Math.min(WORKSHOP_MAX_INGREDIENT,before+add);
 bag[id]=after;
 return after-before;
}

/** 사냥 드롭 순번(결정론): 호출할 때마다 1씩 늘어요. */
export function nextDropSeq(s:Save){const w=potionWorkshopOf(s);w.dropSeq=((w.dropSeq??0)+1)%1_000_000_000;return w.dropSeq;}

export type IngredientDrop={id:WorkshopIngredientId;added:number};

/** 사냥터 보상 드롭: 풀잎·열매를 번갈아 주고, 2구역 이상에서 3마리마다 별빛 꽃가루도 1개씩 드려요(상한 30). */
export function dropHuntingIngredient(s:Save,zone:number,defeatsCount:number):IngredientDrop[]{
 const drops:IngredientDrop[]=[];
 const primary:WorkshopIngredientId=defeatsCount%2===1?'leaf':'berry';
 const a=grantWorkshopIngredient(s,primary,1);
 if(a>0)drops.push({id:primary,added:a});
 if(zone>=1&&defeatsCount>0&&defeatsCount%3===0){
  const b=grantWorkshopIngredient(s,'stardust',1);
  if(b>0)drops.push({id:'stardust',added:b});
 }
 return drops;
}

/** 수학숲 몬스터 대련 드롭: 힌트 없는 정상 대련 승리 시 풀잎·열매(후반/아레나는 꽃가루)를 드려요(상한 30). */
export function dropMathBattleIngredient(s:Save,monster:number,arena:boolean):IngredientDrop[]{
 const drops:IngredientDrop[]=[];
 const w=potionWorkshopOf(s);
 const primary:WorkshopIngredientId=((w.orbs+monster)%2===0)?'leaf':'berry';
 const a=grantWorkshopIngredient(s,primary,1);
 if(a>0)drops.push({id:primary,added:a});
 if(arena||monster>=5){
  const b=grantWorkshopIngredient(s,'stardust',1);
  if(b>0)drops.push({id:'stardust',added:b});
 }
 return drops;
}

/** 광장 연못 낚시 드롭: 물방울 진주 1개, 희귀 이상 카드면 별빛 꽃가루도 1개 드려요(상한 30). */
export function dropFishingIngredient(s:Save,tier:'common'|'rare'|'hero'|'legend'):IngredientDrop[]{
 const drops:IngredientDrop[]=[];
 const a=grantWorkshopIngredient(s,'pearl',1);
 if(a>0)drops.push({id:'pearl',added:a});
 if(tier!=='common'){
  const b=grantWorkshopIngredient(s,'stardust',1);
  if(b>0)drops.push({id:'stardust',added:b});
 }
 return drops;
}

/** 재료 드롭 안내 문장(없으면 빈 글자). 결과 화면에 한 줄로 보여 줘요. */
export function ingredientDropText(drops:readonly IngredientDrop[]|undefined){
 if(!drops||!drops.length)return '';
 return '재료 '+drops.map(d=>ingredientInfo(d.id).name+' +'+d.added).join(' · ');
}

export function dailyHerbPouchAvailable(s:Save,now=Date.now()){
 return s.workshop?.pouchDate!==todayKey(new Date(now));
}

/** 하루 1회 부엉이 연금술사가 기본 약초 바구니를 무료로 챙겨 줘요(상한 30 이내). */
export function claimDailyHerbPouch(s:Save,now=Date.now()):IngredientDrop[]{
 const date=todayKey(new Date(now));
 if(!dailyHerbPouchAvailable(s,now))return [];
 const w=potionWorkshopOf(s);
 w.pouchDate=date;
 const drops:IngredientDrop[]=[];
 for(const id of WORKSHOP_INGREDIENT_IDS){
  const added=grantWorkshopIngredient(s,id,DAILY_HERB_POUCH[id]);
  if(added>0)drops.push({id,added});
 }
 return drops;
}

export interface RecipeReadiness{
 ready:boolean;
 missingOrbs:number;
 missingIngredients:Partial<WorkshopIngredients>;
 bagFull:boolean;
}

export function recipeReadiness(s:Save,id:number):RecipeReadiness{
 const recipe=workshopRecipe(id);
 if(!recipe)return {ready:false,missingOrbs:0,missingIngredients:{},bagFull:false};
 const w=s.workshop,orbs=w?.orbs??0,bag=workshopIngredientsOf(s);
 const bagFull=(s.potions.stock[id]??0)>=99;
 const missingOrbs=Math.max(0,recipe.orbs-orbs);
 const missingIngredients:Partial<WorkshopIngredients>={};
 for(const [key,need] of Object.entries(recipe.ingredients) as [WorkshopIngredientId,number][]){
  const lack=Math.max(0,need-bag[key]);
  if(lack>0)missingIngredients[key]=lack;
 }
 const ready=!bagFull&&missingOrbs===0&&Object.keys(missingIngredients).length===0;
 return {ready,missingOrbs,missingIngredients,bagFull};
}

export interface BrewOutcomeInput{
 mathSolved:boolean;
 mathWrongCount:number;
 stirHits:number;
 stirTotal?:number;
}

/** 확률 0% 결정론적 품질 규칙: 수학 첫 시도 정답 + 박자 젓기 2/3 이상이면 ★3, 둘 중 하나면 ★2, 그 외 ★1. */
export function calculateBrewQuality(input:BrewOutcomeInput):BrewQuality{
 if(!input.mathSolved)return 1;
 const firstTryMath=input.mathWrongCount<=0;
 const stirPass=input.stirHits>=2;
 if(firstTryMath&&stirPass)return 3;
 if(firstTryMath||stirPass)return 2;
 return 1;
}

export function brewQualityMeta(stars:BrewQuality){
 if(stars===3)return {stars:3 as BrewQuality,title:'황금 장인',symbol:'★★★',frame:'rank-3.webp',bonus:'황금 장인 보너스 · 지혜 구슬 +1개 환급(최대 60)'};
 if(stars===2)return {stars:2 as BrewQuality,title:'반짝 상급',symbol:'★★',frame:'rank-2.webp',bonus:`상급 보너스 · +${QUALITY_TWO_BONUS_BERRIES}베리`};
 return {stars:1 as BrewQuality,title:'기본 완성',symbol:'★',frame:'rank-1.webp',bonus:'가마솥에서 정성껏 완성했어요!'};
}

export interface CraftResult{
 id:number;
 quality:BrewQuality;
 isNewDiscovery:boolean;
 orbRefund:number;
 bonusBerries:number;
 count:number;
 bestStars:BrewQuality;
 stock:number;
}

/** 공방 조합 완료: 연료(지혜 구슬)와 재료를 소모하고 규칙에 따라 ★1~3 품질·보너스·도감 기록을 저장해요. */
export function craftWorkshopPotion(s:Save,id:number,outcome:BrewOutcomeInput):CraftResult{
 const recipe=workshopRecipe(id);
 if(!Number.isInteger(id)||!recipe)throw new Error('공방에서 만들 수 없는 물약이에요.');
 const check=recipeReadiness(s,id);
 if(check.bagFull)throw new Error('이 물약은 99개까지 보관할 수 있어요.');
 if(check.missingOrbs>0)throw new Error(`지혜 구슬이 ${check.missingOrbs}개 더 필요해요. 수학숲에서 문제를 맞혀 모아요!`);
 const lacking=Object.entries(check.missingIngredients) as [WorkshopIngredientId,number][];
 if(lacking.length>0){
  const text=lacking.map(([k,n])=>`${ingredientInfo(k).name} ${n}개`).join(', ');
  throw new Error(`재료가 부족해요: ${text} 더 필요해요.`);
 }
 const w=potionWorkshopOf(s);
 const bag=w.ingredients??(w.ingredients={});
 w.orbs-=recipe.orbs;
 for(const [key,need] of Object.entries(recipe.ingredients) as [WorkshopIngredientId,number][]){
  bag[key]=Math.max(0,(bag[key]??0)-need);
 }
 const quality=calculateBrewQuality(outcome);
 w.brewed=Math.min(1e9,w.brewed+1);
 s.potions.stock[id]=(s.potions.stock[id]??0)+1;

 let orbRefund=0,bonusBerries=0;
 if(quality===3){
  orbRefund=Math.min(WORKSHOP_MAX_ORBS-w.orbs,1);
  w.orbs+=orbRefund;
 }else if(quality===2){
  bonusBerries=QUALITY_TWO_BONUS_BERRIES;
  s.berries=Math.min(1e9,s.berries+bonusBerries);
 }

 const book=w.book??(w.book={});
 const prev=book[id];
 const isNewDiscovery=!prev;
 const count=Math.min(1e9,(prev?.count??0)+1);
 const bestStars=Math.max(prev?.bestStars??1,quality) as BrewQuality;
 book[id]={count,bestStars};

 return {id,quality,isNewDiscovery,orbRefund,bonusBerries,count,bestStars,stock:s.potions.stock[id]};
}

export interface WorkshopBookSummary{
 discovered:number;
 mastered:number;
 totalRecipes:number;
 totalBrewed:number;
 entries:readonly {
  recipe:WorkshopRecipe;
  discovered:boolean;
  count:number;
  bestStars:BrewQuality|0;
 }[];
}

export function workshopBookSummary(s:Save):WorkshopBookSummary{
 const book=s.workshop?.book??{};
 const entries=WORKSHOP_RECIPES.map(recipe=>{
  const e=book[recipe.id];
  return {
   recipe,
   discovered:!!e,
   count:e?.count??0,
   bestStars:(e?.bestStars??0) as BrewQuality|0,
  };
 });
 return {
  discovered:entries.filter(e=>e.discovered).length,
  mastered:entries.filter(e=>e.bestStars===3).length,
  totalRecipes:WORKSHOP_RECIPES.length,
  totalBrewed:s.workshop?.brewed??0,
  entries,
 };
}
