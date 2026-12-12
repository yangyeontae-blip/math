import type { Save } from './rules';
import type { FinSocViewHooks } from './budget-ledger-view';
import { ensureFinanceSociology, kstDayNumber } from './finance-sociology';
import { CRITICAL_CASES, casesForGrade, challengeCasesForGrade, dailyNewspaperCheck, hasClaimedNewspaperCheck, submitCriticalCase, submitNewspaperCheck, PAPER_CHECK_REWARD_BERRIES } from './critical-finance';
import { frame, bindFrame, esc, icon, art, commit, burst } from './forest-view';

export function showCriticalDetective(s:Save,h:FinSocViewHooks,selectedId?:string):void {
  const list=casesForGrade(s.grade), f=ensureFinanceSociology(s);
  const item=CRITICAL_CASES.find(c=>c.id===selectedId)??list.find(c=>!f.solvedCases.includes(c.id))??list[kstDayNumber()%list.length];
  let opened=false, found=false, feedback='', correct=false;
  function render() {
    const spots=item.spots??[{id:'title',x:20,y:20,label:'큰 글씨'},{id:'clue',x:50,y:65,label:'단서'},{id:'edge',x:82,y:30,label:'장식'}];
    const yes=item.choices.find(c=>c.id===item.answerId)!, no=item.choices.find(c=>c.id!==item.answerId)!;
    const body=`<details><summary>사건 고르기</summary><div data-grade-cases class="ff-actions">${list.map(c=>`<button data-case-id="${c.id}" class="${c.id===item.id?'is-selected':''}">${f.solvedCases.includes(c.id)?'✓ ':''}${esc(c.title)}</button>`).join('')}</div></details>${!opened?`<button class="primary" id="detective-open">${icon('magnifier')} 오늘의 사건</button>`:`<div class="ff-poster"><strong>${esc(item.poster?.[0]??item.stallA)}</strong><span class="ff-poster-clue">${esc(item.poster?.[1]??item.stallB)}</span>${!found?spots.map(p=>`<button class="ff-spot" data-spot="${p.id}" style="left:${p.x}%;top:${p.y}%" aria-label="${esc(p.label)} 살펴보기">✧</button>`).join(''):`<div>${icon('clue-note')} ${esc(item.clue)}</div>`}</div>${found&&!correct?`<div class="ff-actions">${[yes,no].map(c=>`<button data-choice-id="${c.id}">${esc(c.label)}</button>`).join('')}</div>`:''}`}${feedback?`<div class="ff-receipt" id="detective-feedback" role="status">${esc(feedback)}</div>`:''}<details><summary>${icon('clue-note')} 오늘의 쪽지</summary><div id="forest-paper"></div></details>${challengeCasesForGrade(s.grade).length?'<details><summary>더 도전하기</summary><div>'+challengeCasesForGrade(s.grade).map(c=>`<button data-case-id="${c.id}">${esc(c.title)}</button>`).join('')+'</div></details>':''}<details><summary>광고</summary><div>물건을 사고 싶게 만드는 글과 그림이에요.</div></details>`;
    h.open(frame(s,'여우 탐정 사무소','detective','fox',correct?'찾았다! 역시 내 조수예요.':'흠흠! 이 광고, 어딘가 수상해요. 돋보기로 찾아봐요.',body,correct),'finsoc-modal'); bindFrame(s,h);
    document.querySelector('#detective-open')?.addEventListener('click',()=>{opened=true;render();});
    document.querySelectorAll<HTMLButtonElement>('[data-case-id]').forEach(b=>b.onclick=()=>showCriticalDetective(s,h,b.dataset.caseId));
    document.querySelectorAll<HTMLButtonElement>('[data-spot]').forEach(b=>b.onclick=()=>{if(b.dataset.spot===(item.trickSpot??'clue')){found=true;feedback='';render();burst(document.querySelector('.ff-poster'));}else{document.querySelector('.ff-bubble')!.textContent='앗, 거긴 아니에요. 작은 글씨를 봐요!';burst(b,'?');}});
    document.querySelectorAll<HTMLButtonElement>('[data-choice-id]').forEach(b=>b.onclick=()=>{
      const res=submitCriticalCase(s,item.id,b.dataset.choiceId!);correct=res.correct;
      feedback=res.correct?`사건 해결! ${res.rewardBerries?'+80베리':'다시 풀기'} · ${res.feedback}`:'앗, 거긴 아니에요. 작은 글씨를 봐요!';
      commit(s,h);render();if(correct)burst(document.querySelector('#detective-feedback'));
    });
    mountNewspaperCriticalBox(document.querySelector('#forest-paper')!,s,{...h,openDetective:()=>showCriticalDetective(s,h)});
  } render();
}

export function mountNewspaperCriticalBox(container:HTMLElement,s:Save,hooks:{persist:()=>void;refresh:()=>void;toast:(m:string)=>void;openDetective:()=>void}):void {
  const dateKey=new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Seoul'}), check=dailyNewspaperCheck(dateKey);
  const f=ensureFinanceSociology(s), done=hasClaimedNewspaperCheck(f,dateKey,check.id);
  container.innerHTML=`<div class="finsoc-paper-check"><blockquote>${esc(check.statement)}</blockquote><div class="ff-actions"><button data-paper-pick="fact" ${done?'disabled':''}>진짜예요</button><button data-paper-pick="hype" ${done?'disabled':''}>부풀렸어요</button></div><p class="finsoc-paper-result" role="status">${done?'오늘의 쪽지 완료':'하루 1번 +'+PAPER_CHECK_REWARD_BERRIES+'베리'}</p></div>`;
  container.querySelectorAll<HTMLButtonElement>('[data-paper-pick]').forEach(b=>b.onclick=()=>{
    const res=submitNewspaperCheck(s,dateKey,b.dataset.paperPick as 'fact'|'hype');
    container.querySelector('.finsoc-paper-result')!.textContent=(res.rewardBerries?`+${res.rewardBerries}베리! `:'')+res.feedback;
    if(res.correct) {hooks.persist();hooks.refresh();container.querySelectorAll<HTMLButtonElement>('[data-paper-pick]').forEach(b=>b.disabled=true); const w=document.querySelector('[data-ff-wallet]');if(w)w.textContent=s.berries.toLocaleString('ko-KR');}
  });
}
