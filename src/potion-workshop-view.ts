import {POTIONS,buyPotion,usePotion,mathLevelBerries,type Save} from './rules';
import {
 WORKSHOP_RECIPES,WORKSHOP_MAX_ORBS,WORKSHOP_MAX_INGREDIENT,WORKSHOP_INGREDIENTS,SHOP_BOOST_DAILY_LIMIT,SHOP_LIMITED_POTIONS,WORKSHOP_ONLY_POTIONS,
 potionWorkshopOf,shopBoostRemaining,workshopIngredientsOf,recipeReadiness,craftWorkshopPotion,calculateBrewQuality,brewQualityMeta,
 workshopBookSummary,dailyHerbPouchAvailable,claimDailyHerbPouch,ingredientInfo,workshopRecipe,type WorkshopIngredientId,type BrewQuality,type CraftResult,
} from './potion-workshop';
import {generateWorkshopMathRecipe,type WorkshopMathRecipe} from './potion-workshop-math';
import {curriculumVisualHtml} from './curriculum-visual';
import {answerCurriculumQuestion,curriculumWrongFeedback} from './curriculum';
import {mathTextHtml} from './math-format';

type WorkshopHost={open:(html:string,cls?:string)=>void;persist:()=>void;refresh:()=>void;toast:(text:string)=>void;toMath:()=>void;selectSupply?:(id:number)=>void;sound?:(name:string)=>void};
export type WorkshopTab='brew'|'shop'|'book';

const ART=()=>(import.meta.env?.BASE_URL??'./')+'art/potion2/';
const esc=(v:string)=>v.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]!));
const ingList=(need:Partial<Record<WorkshopIngredientId,number>>)=>(Object.entries(need) as [WorkshopIngredientId,number][]).map(([k,n])=>ingredientInfo(k).short+' '+n).join(' · ');
const stars=(n:number)=>'★'.repeat(n)+'<span class="pw-dim">'+'★'.repeat(3-n)+'</span>';

/** 박자 젓기 판정: 눈금(0~1) 위치가 황금 구간 안이면 성공. 느린 모드(저사양·움직임 줄이기)는 구간을 넓혀요. */
export const STIR_ZONE={center:.5,half:.12,slowHalf:.2};
export function stirHit(pos:number,slow=false){return Math.abs(pos-STIR_ZONE.center)<=(slow?STIR_ZONE.slowHalf:STIR_ZONE.half);}

/** 공방 화면: 가마솥(조합 놀이) · 가게(판매) · 물약 도감. 물약 가게를 이 안으로 합쳤어요. */
export function showPotionWorkshop(s:Save,h:WorkshopHost,tab:WorkshopTab='brew'){
 const art=ART();
 const head=(active:WorkshopTab)=>{
  const sum=workshopBookSummary(s);
  const t=(id:WorkshopTab,label:string)=>'<button class="pw-tab" data-pw-tab="'+id+'" aria-pressed="'+(active===id)+'">'+label+'</button>';
  return '<nav class="pw-tabs" aria-label="공방 메뉴">'+t('brew','가마솥 공방')+t('shop','공방 가게')+t('book','물약 도감 '+sum.discovered+'/'+sum.totalRecipes)+'</nav>';
 };
 const stage=(inner:string,speech:string,liquid='')=>'<div class="pw-stage"><img class="pw-bg" src="'+art+'workshop-bg.webp" alt="" aria-hidden="true" decoding="async"><div class="pw-cauldron'+(liquid?' filled':'')+'" style="'+(liquid?'--liquid:'+liquid:'')+'"><img src="'+art+'cauldron.webp" alt="" aria-hidden="true"><i class="pw-liquid"></i><img class="pw-fx pw-fx-b" src="'+art+'fx-bubbles.webp" alt="" aria-hidden="true"><img class="pw-fx pw-fx-s" src="'+art+'fx-steam.webp" alt="" aria-hidden="true"></div><img class="pw-owl" src="'+art+'owl-alchemist.webp" alt="부엉이 연금술사"><p class="pw-speech">'+speech+'</p>'+inner+'</div>';
 const bindTabs=()=>document.querySelectorAll<HTMLButtonElement>('[data-pw-tab]').forEach(b=>b.onclick=()=>showPotionWorkshop(s,h,b.dataset.pwTab as WorkshopTab));
 const close='<button class="pw-close" data-close>게임으로 돌아가기</button>';

 /* ① 첫 화면 */
 const home=()=>{
  const w=potionWorkshopOf(s),bag=workshopIngredientsOf(s),pouch=dailyHerbPouchAvailable(s);
  const shelf=WORKSHOP_INGREDIENTS.map(i=>'<li><img src="'+art+i.art+'" alt=""><b>'+bag[i.id]+'</b><small>'+i.name+'</small><em>'+i.source+'</em></li>').join('');
  const cards=WORKSHOP_RECIPES.map(r=>{const p=POTIONS[r.id],rd=recipeReadiness(s,r.id),e=w.book?.[r.id];
   const lack=[rd.missingOrbs?'지혜 구슬 '+rd.missingOrbs:'',ingList(rd.missingIngredients)].filter(Boolean).join(' · ');
   return '<article class="pw-recipe'+(rd.ready?' ready':'')+'"><img class="pw-bottle" src="'+art+'potion-'+r.id+'.webp" alt="" aria-hidden="true"><div class="pw-recipe-body"><strong>'+p.name+'</strong><span class="pw-chips"><span>'+(p.kind==='berry'?'베리':'경험치')+' ×'+p.multiplier+'</span><span>'+p.durationMinutes+'분</span><span>가방 '+s.potions.stock[r.id]+'</span></span><small>필요: 구슬 '+r.orbs+' · '+ingList(r.ingredients)+'</small>'+(e?'<small class="pw-best">최고 '+stars(e.bestStars)+' · '+e.count+'병</small>':'')+(rd.ready?'':'<small class="pw-lack">'+(rd.bagFull?'가방이 가득 찼어요':'모자라요: '+lack)+'</small>')+'</div><button class="pw-brew" data-brew="'+r.id+'" '+(rd.ready?'':'disabled')+'>만들기</button></article>';}).join('');
  const filled=Math.round(w.orbs/WORKSHOP_MAX_ORBS*12);
  h.open('<section class="potion-workshop">'+head('brew')+stage('','어서 와요! 재료를 모아 수학으로 물약을 만들어 볼까요?')
   +'<div class="pw-fuel"><img src="'+art+'orb-wisdom.webp" alt=""><div><strong>지혜 구슬 '+w.orbs+' / '+WORKSHOP_MAX_ORBS+'</strong><span class="pw-orbs" role="img" aria-label="지혜 구슬 '+w.orbs+'개">'+Array.from({length:12},(_,i)=>'<i'+(i<filled?' class="on"':'')+'></i>').join('')+'</span><small>힌트 없이 맞힌 수학 정답마다 1개 · 가마솥 연료예요</small></div></div>'
   +'<ul class="pw-shelf" aria-label="재료 선반">'+shelf+'</ul><small class="pw-cap">재료는 종류마다 최대 '+WORKSHOP_MAX_INGREDIENT+'개까지 가질 수 있어요.</small>'
   +'<button class="pw-pouch" data-pouch '+(pouch?'':'disabled')+'>'+(pouch?'부엉이 약초 바구니 받기 (하루 한 번)':'오늘 약초 바구니는 받았어요')+'</button>'
   +'<div class="pw-recipes">'+cards+'</div>'
   +'<div class="pw-actions"><button class="pw-go-math" data-pw="math">수학숲에서 구슬·재료 모으기</button></div>'+close+'</section>','potion-workshop-modal');
  bindTabs();
  document.querySelectorAll<HTMLButtonElement>('[data-brew]').forEach(b=>b.onclick=()=>brew(Number(b.dataset.brew)));
  document.querySelector<HTMLButtonElement>('[data-pouch]')!.onclick=()=>{const d=claimDailyHerbPouch(s);h.persist();h.toast(d.length?'약초 바구니를 받았어요! '+d.map(x=>ingredientInfo(x.id).short+' +'+x.added).join(' · '):'오늘은 이미 받았어요.');home();};
  document.querySelector<HTMLButtonElement>('[data-pw="math"]')!.onclick=()=>h.toMath();
 };

 /* ② 조합 화면: 재료 넣기 → 수학 계량 → 박자 젓기. 결과가 확정될 때(마지막)만 재료를 써요. */
 const brew=(id:number)=>{
  const r=workshopRecipe(id)!,p=POTIONS[id];
  let wrong=0,solved=false,math:WorkshopMathRecipe=generateWorkshopMathRecipe(s.grade,id,0);
  const steps=(n:number)=>'<ol class="pw-steps">'+['재료 넣기','수학 계량','박자 젓기'].map((t,i)=>'<li class="'+(i+1===n?'now':i+1<n?'done':'')+'">'+(i+1)+'. '+t+'</li>').join('')+'</ol>';
  const back='<button class="pw-back" data-pw-home>공방으로 돌아가기</button>';
  const bindBack=()=>document.querySelector<HTMLButtonElement>('[data-pw-home]')!.onclick=()=>home();
  const step1=()=>{
   const rd=recipeReadiness(s,id);if(!rd.ready){h.toast('재료가 아직 모자라요.');home();return;}
   h.open('<section class="potion-workshop pw-brewing">'+stage('','"'+p.name+'" 만들기! 재료를 하나씩 가마솥에 넣어요.')+steps(1)
    +'<ul class="pw-pick">'+(Object.entries(r.ingredients) as [WorkshopIngredientId,number][]).map(([k,n])=>'<li><img src="'+art+ingredientInfo(k).art+'" alt=""><span>'+ingredientInfo(k).name+' ×'+n+'</span></li>').join('')+'<li><img src="'+art+'orb-wisdom.webp" alt=""><span>지혜 구슬 ×'+r.orbs+' (연료)</span></li></ul>'
    +'<button class="primary pw-big" data-pw-drop>가마솥에 넣기</button>'+back+'</section>','potion-workshop-modal');
   bindBack();document.querySelector<HTMLButtonElement>('[data-pw-drop]')!.onclick=()=>{h.sound?.('buy');step2();};
  };
  const step2=(hint='')=>{
   const q=math.question;
   const answers=q.kind==='choice'?'<div class="pw-choices">'+q.choices!.map(c=>'<button class="secondary" data-ans="'+esc(c.value)+'">'+mathTextHtml(c.label)+'</button>').join('')+'</div>'
    :'<form class="pw-number" data-pw-form><input inputmode="decimal" autocomplete="off" aria-label="정답" data-ans-input><button class="primary" type="submit">계량하기</button></form>';
   h.open('<section class="potion-workshop pw-brewing">'+stage('','가마솥에 재료가 들어갔어요. 알맞게 계량해 볼까요?',r.liquidColor)+steps(2)
    +'<div class="pw-math"><small>'+esc(math.badge)+'</small><p class="pw-flavor">'+esc(math.flavor)+'</p><h3>'+mathTextHtml(q.prompt)+'</h3>'+(q.detail?'<p>'+mathTextHtml(q.detail)+'</p>':'')+curriculumVisualHtml(q.visual)+answers
    +(hint?'<p class="pw-hint" role="status">'+hint+'</p>':'')+'</div>'+back+'</section>','potion-workshop-modal');
   bindBack();
   const submit=(v:string)=>{
    if(answerCurriculumQuestion(q,v)){solved=true;h.sound?.('level');step3();return;}
    wrong++;const tip=q.hints[Math.min(wrong-1,2)];
    step2('앗, 조금 달라요. '+esc(curriculumWrongFeedback(q,v))+' 힌트: '+mathTextHtml(tip)+' (다시 해도 재료는 줄지 않아요!)');
   };
   document.querySelectorAll<HTMLButtonElement>('[data-ans]').forEach(b=>b.onclick=()=>submit(b.dataset.ans!));
   const f=document.querySelector<HTMLFormElement>('[data-pw-form]');if(f)f.onsubmit=e=>{e.preventDefault();submit((document.querySelector<HTMLInputElement>('[data-ans-input]')!).value);};
  };
  const step3=()=>{
   const slow=!!s.settings.lowQuality||(typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches);
   let hits=0,beat=0,raf=0,start=performance.now();const total=3,period=slow?2600:1700;
   h.open('<section class="potion-workshop pw-brewing">'+stage('','보글보글! 금빛 칸에 맞춰 3번 저어요. 못 맞춰도 괜찮아요.',r.liquidColor)+steps(3)
    +'<div class="pw-stir"><div class="pw-bar" aria-hidden="true"><i class="pw-zone" style="left:'+((STIR_ZONE.center-(slow?STIR_ZONE.slowHalf:STIR_ZONE.half))*100)+'%;width:'+((slow?STIR_ZONE.slowHalf:STIR_ZONE.half)*200)+'%"></i><b class="pw-mark"></b></div><p class="pw-beats" aria-live="polite">젓기 0/'+total+' · 성공 0</p><button class="primary pw-big pw-stir-btn" data-stir>지금 젓기!</button></div>'+back+'</section>','potion-workshop-modal');
   bindBack();
   const mark=document.querySelector<HTMLElement>('.pw-mark')!,beats=document.querySelector<HTMLElement>('.pw-beats')!,btn=document.querySelector<HTMLButtonElement>('[data-stir]')!,cauldron=document.querySelector<HTMLElement>('.pw-cauldron');
   const pos=()=>{const t=((performance.now()-start)%period)/period;return t<.5?t*2:2-t*2;};
   const tick=()=>{mark.style.left=pos()*100+'%';raf=requestAnimationFrame(tick);};tick();
   document.querySelector<HTMLButtonElement>('[data-pw-home]')!.addEventListener('click',()=>cancelAnimationFrame(raf));
   btn.onclick=()=>{
    const ok=stirHit(pos(),slow);beat++;if(ok)hits++;cauldron?.classList.add('stirred');setTimeout(()=>cauldron?.classList.remove('stirred'),400);
    beats.textContent='젓기 '+beat+'/'+total+' · 성공 '+hits+(ok?' · 좋아요!':' · 아까워요!');
    if(beat>=total){cancelAnimationFrame(raf);btn.disabled=true;setTimeout(()=>finish(hits),600);}
   };
  };
  const finish=(hits:number)=>{
   let res:CraftResult;
   try{res=craftWorkshopPotion(s,id,{mathSolved:solved,mathWrongCount:wrong,stirHits:hits,stirTotal:3});}catch(e){h.toast((e as Error).message);home();return;}
   h.persist();h.refresh();h.sound?.('victory');done(res,wrong,hits);
  };
  step1();
 };

 /* ③ 완성 연출 */
 const done=(res:CraftResult,wrong:number,hits:number)=>{
  const r=workshopRecipe(res.id)!,p=POTIONS[res.id],m=brewQualityMeta(res.quality);
  const why=(wrong===0?'수학 한 번에 정답':'수학 다시 도전')+' · 젓기 '+hits+'/3';
  h.open('<section class="potion-workshop pw-done q'+res.quality+'"><div class="pw-burst" aria-hidden="true"><img src="'+art+'fx-sparkle.webp" alt=""></div>'
   +(res.isNewDiscovery?'<div class="pw-ribbon">새 레시피 발견!</div>':'')
   +'<div class="pw-result"><div class="pw-medal"><img class="pw-rank" src="'+art+m.frame+'" alt=""><img class="pw-bottle-big" src="'+art+'potion-'+res.id+'.webp" alt="'+p.name+'"></div>'
   +'<h2>'+p.name+'</h2><p class="pw-stars" aria-label="별 '+res.quality+'개">'+stars(res.quality)+' <b>'+m.title+'</b></p><p class="pw-why">'+why+'</p>'
   +'<p class="pw-bonus">'+m.bonus+'</p><p class="pw-have">가방에 '+res.stock+'병 · 만든 수 '+res.count+'병</p></div>'
   +'<div class="pw-done-actions"><button class="primary" data-again="'+res.id+'">한 병 더</button><button class="secondary" data-pw-tab="book">도감 보기</button><button class="secondary" data-pw-tab="brew">공방으로</button></div></section>','potion-workshop-modal');
  bindTabs();document.querySelector<HTMLButtonElement>('[data-again]')!.onclick=()=>brew(res.id);
 };

 /* ④ 도감 */
 const book=()=>{
  const sum=workshopBookSummary(s);
  const cards=sum.entries.map(e=>{const p=POTIONS[e.recipe.id];
   return e.discovered
    ?'<article class="pw-entry found r'+e.bestStars+'"><div class="pw-medal sm"><img class="pw-rank" src="'+art+brewQualityMeta(e.bestStars as BrewQuality).frame+'" alt=""><img src="'+art+'potion-'+e.recipe.id+'.webp" alt=""></div><div><strong>'+p.name+'</strong><small>'+p.desc+'</small><small>'+stars(e.bestStars as number)+' · 만든 수 '+e.count+'병</small><small class="pw-memo">부엉이 메모: '+esc(e.recipe.note)+'</small></div><button class="secondary" data-brew-from-book="'+e.recipe.id+'">다시 만들기</button></article>'
    :'<article class="pw-entry unknown"><div class="pw-medal sm"><img class="silhouette" src="'+art+'potion-'+e.recipe.id+'.webp" alt=""><b>?</b></div><div><strong>아직 만나지 못한 물약</strong><small>재료 힌트: '+ingList(e.recipe.ingredients)+'</small></div><button class="secondary" data-brew-from-book="'+e.recipe.id+'">발견하러 가기</button></article>';}).join('');
  h.open('<section class="potion-workshop pw-book">'+head('book')+'<header class="pw-book-head"><h2>물약 도감</h2><p>발견 '+sum.discovered+'/'+sum.totalRecipes+' · ★3 장인 '+sum.mastered+'/'+sum.totalRecipes+' · 총 '+sum.totalBrewed+'병</p><span class="pw-prog"><i style="width:'+Math.round(sum.discovered/sum.totalRecipes*100)+'%"></i></span></header><div class="pw-entries">'+cards+'</div>'+close+'</section>','potion-workshop-modal');
  bindTabs();
  document.querySelectorAll<HTMLButtonElement>('[data-brew-from-book]').forEach(b=>b.onclick=()=>{const id=Number(b.dataset.brewFromBook);if(recipeReadiness(s,id).ready)brew(id);else{h.toast('재료가 모자라요. 가마솥 공방에서 확인해요.');home();}});
 };

 /* ⑤ 공방 가게: 옛 물약 가게를 합쳤어요. 음식·회복물약, 약한 베리·경험치 물약(하루 3병)을 베리로 팔아요. 강한 물약은 가마솥에서만. */
 const shop=(group:'recovery'|'boost'='recovery',msg='')=>{
  const rec=group==='recovery',left=shopBoostRemaining(s);
  const list=POTIONS.map((p,id)=>({p,id})).filter(({p})=>rec?(p.kind==='food'||p.kind==='health'):(p.kind==='berry'||p.kind==='xp'));
  const rows=list.map(({p,id})=>{const only=WORKSHOP_ONLY_POTIONS.includes(id);
   return '<article class="pw-sale"><img src="'+art+(id<=5?'potion-'+id+'.webp':'potion-0.webp')+'" alt="" class="'+(id<=5?'':'pw-generic')+'"><div><strong>'+p.name+'</strong><small>'+p.desc+'</small><small>가방 '+s.potions.stock[id]+'개'+(SHOP_LIMITED_POTIONS.includes(id)?' · 하루 '+SHOP_BOOST_DAILY_LIMIT+'병까지':'')+'</small></div>'
    +(only?'<button class="secondary" data-pw-tab="brew">가마솥에서만</button>':'<button class="primary" data-buy="'+id+'">'+p.price.toLocaleString()+' 베리</button>')
    +'<button class="secondary" '+(rec?'data-supply':'data-use')+'="'+id+'" '+(s.potions.stock[id]?'':'disabled')+'>'+(rec?'빠른 칸에':'사용')+'</button></article>';}).join('');
  h.open('<section class="potion-workshop pw-shop">'+head('shop')+'<div class="pw-shop-top"><img src="'+art+'owl-alchemist.webp" alt=""><p>'+(msg||(rec?'사냥을 도와주는 보급품이에요.':'약한 물약은 하루 '+SHOP_BOOST_DAILY_LIMIT+'병(오늘 '+left+'병 남음). 강한 물약은 가마솥에서만 만들어요!'))+'</p><b>'+s.berries.toLocaleString()+' 베리</b></div>'
   +'<nav class="pw-subtabs"><button data-grp="recovery" aria-pressed="'+rec+'">음식·회복물약</button><button data-grp="boost" aria-pressed="'+!rec+'">베리·경험치 물약</button></nav><div class="pw-sales">'+rows+'</div>'+close+'</section>','potion-workshop-modal');
  bindTabs();
  document.querySelectorAll<HTMLButtonElement>('[data-grp]').forEach(b=>b.onclick=()=>shop(b.dataset.grp as 'recovery'|'boost'));
  document.querySelectorAll<HTMLButtonElement>('[data-buy]').forEach(b=>b.onclick=()=>{try{const m=buyPotion(s,Number(b.dataset.buy));h.sound?.('buy');h.persist();h.refresh();shop(group,m);}catch(e){shop(group,(e as Error).message);}});
  document.querySelectorAll<HTMLButtonElement>('[data-use]').forEach(b=>b.onclick=()=>{try{const m=usePotion(s,Number(b.dataset.use));h.sound?.('level');h.persist();h.refresh();shop(group,m);}catch(e){shop(group,(e as Error).message);}});
  document.querySelectorAll<HTMLButtonElement>('[data-supply]').forEach(b=>b.onclick=()=>{h.selectSupply?.(Number(b.dataset.supply));h.toast('빠른 칸에 넣었어요. 사냥 화면에서 써요.');});
 };

 void mathLevelBerries;void calculateBrewQuality;
 if(tab==='shop')shop();else if(tab==='book')book();else home();
}
