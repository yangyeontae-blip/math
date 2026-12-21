import type {Save} from './rules';
import {forestTime} from './market-client';
import {savingsTotal,bankDay} from './bank';
import {
  WEEKDAY_NAMES,dateSentence,dateQuiz,dayLabel,dayParts,dayFromParts,kstDay,isSchoolDayNumber,
  monthGrid,nextSchoolDay,restReason,schoolDaysBetween,upcomingHolidays,weekCells,HOLIDAYS_UNTIL,type DateQuiz
} from './school-days';

export type CalendarHooks={open:(html:string,cls?:string)=>void;persist:()=>void;refresh:()=>void;toast:(s:string)=>void};
/** 날짜·요일 퀴즈를 맞히면 하루에 한 번 받는 베리. 오늘의 미션·사냥 보상보다 훨씬 작아요. */
export const CALENDAR_QUIZ_REWARD=20;

const escape=(v:string)=>v.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));

/** 오늘 퀴즈를 이미 풀어 상을 받았는지 */
export const quizDone=(s:Save,now:number)=>s.calendar?.quizDay===kstDay(now);
/** 퀴즈 답하기: 맞으면 하루 한 번 베리, 틀려도 잃는 것 없이 다시 고를 수 있어요. */
export function answerCalendarQuiz(s:Save,now:number,choice:string):'right'|'wrong'|'done'{
  if(!Number.isSafeInteger(now)||now<0)throw Error('시간을 다시 확인해 주세요.');
  if(quizDone(s,now))return 'done';
  if(choice!==dateQuiz(now).answer)return 'wrong';
  if(s.berries+CALENDAR_QUIZ_REWARD>1e9)throw Error('가진 베리를 조금 쓴 뒤 받아 주세요.');
  s.berries+=CALENDAR_QUIZ_REWARD;s.calendar={quizDay:kstDay(now)};return 'right';
}

/** 도장 찍힌 날(날짜 번호): 출석 연속 기록 + 적금 넣은 날 */
export function stampDays(s:Save){
  const attendance=new Set<number>(),savings=new Set<number>();
  const streak=s.daily?.streak??0,last=/^(\d{4})-(\d{2})-(\d{2})$/.exec(s.daily?.lastStamp??'');
  if(last&&streak>0){const end=dayFromParts(+last[1],+last[2],+last[3]);for(let i=0;i<Math.min(streak,31);i++)attendance.add(end-i);}
  const p=s.bank.savings;
  if(p){for(const d of p.days??[])savings.add(d);savings.add(bankDay(p.startedAt));savings.add(bankDay(p.lastPaidAt));}
  return {attendance,savings};
}

const n=(v:number)=>v.toLocaleString('ko-KR');
type View={now:number;exact:boolean;year:number;month:number;pick:number|null;quizResult:''|'wrong'|'right'};

function weekSection(now:number){
  const {cells,nextWeek,schoolCount}=weekCells(now),rest=cells.filter(c=>!c.school);
  const note=rest.length===0?`${nextWeek?'다음 주':'이번 주'}는 월요일부터 금요일까지 5일 모두 학교에 가요.`
    :`${nextWeek?'다음 주':'이번 주'}는 ${rest.map(c=>`${c.month}월 ${c.date}일 ${c.reason}`).join(', ')}(으)로 쉬어서 학교 가는 날이 <b>${schoolCount}일</b>이에요.`;
  return `<section class="calendar-week" aria-labelledby="cal-week-title"><h3 id="cal-week-title">${nextWeek?'다음 주':'이번 주'} 학교 가는 날</h3><ol class="calendar-days">${cells.map(c=>`<li class="${c.school?'is-school':'is-rest'}${c.today?' is-today':''}" aria-label="${c.month}월 ${c.date}일 ${WEEKDAY_NAMES[c.weekday]}요일 ${c.today?'오늘, ':''}${c.school?'학교 가는 날':c.reason+', 쉬는 날'}"><span class="cal-wd">${WEEKDAY_NAMES[c.weekday]}</span><b class="cal-no">${c.date}</b><small>${c.today?'오늘':c.school?'등교':escape(c.reason??'')}</small></li>`).join('')}</ol><p class="calendar-note">${note}</p></section>`;
}

function bankSection(s:Save,now:number){
  const today=kstDay(now),d=s.bank.deposit,p=s.bank.savings,rows:string[]=[];
  if(d){const end=bankDay(d.endsAt);rows.push(now>=d.endsAt?`<li><b>예금</b> 다 기다렸어요! 은행에서 받아요.</li>`:`<li><b>예금</b> ${dayLabel(end)}에 받아요 · 학교 가는 날 ${Math.max(1,schoolDaysBetween(today,end))}일 남았어요.</li>`);}
  if(p){const total=savingsTotal(p);rows.push(p.paid>=total?`<li><b>적금</b> ${total}번을 다 모았어요! 은행에서 받아요.</li>`:isSchoolDayNumber(today)&&bankDay(p.lastPaidAt)<today?`<li><b>적금</b> ${total}번 중 ${p.paid}번 · 오늘 넣을 수 있어요.</li>`:`<li><b>적금</b> ${total}번 중 ${p.paid}번 · 다음에 넣는 날은 ${dayLabel(nextSchoolDay(today))}이에요.</li>`);}
  if(!rows.length)rows.push('<li>아직 은행에 맡긴 베리가 없어요. 다람쥐 은행에서 예금이나 적금을 시작해 봐요.</li>');
  return `<section class="calendar-bank" aria-labelledby="cal-bank-title"><h3 id="cal-bank-title">은행 약속 날짜</h3><ul>${rows.join('')}</ul></section>`;
}

function monthSection(s:Save,v:View){
  const stamps=stampDays(s),rows=monthGrid(v.year,v.month,v.now),dueDays=new Set<number>();
  if(s.bank.deposit)dueDays.add(bankDay(s.bank.deposit.endsAt));
  const cell=(c:ReturnType<typeof monthGrid>[number][number])=>{
    const cls=['cal-cell',c.inMonth?'':'is-out',c.today?'is-today':'',c.holiday?'is-holiday':'',!c.school&&!c.holiday?'is-weekend':'',v.pick===c.day?'is-picked':''].filter(Boolean).join(' ');
    const marks=(stamps.attendance.has(c.day)?'<i class="mk-stamp" title="출석 도장">★</i>':'')+(stamps.savings.has(c.day)?'<i class="mk-coin" title="적금 넣은 날">●</i>':'')+(dueDays.has(c.day)?'<i class="mk-due" title="예금 받는 날">받</i>':'');
    const label=`${dayLabel(c.day)}${c.today?', 오늘':''}${c.holiday?', '+c.holiday:''}${c.school?'':', 쉬는 날'}`;
    return `<td>${c.inMonth?`<button type="button" class="${cls}" data-cal-day="${c.day}" aria-pressed="${v.pick===c.day}" aria-label="${escape(label)}"${c.today?' aria-current="date"':''}><b>${c.date}</b><span class="cal-marks">${marks}</span></button>`:'<span class="cal-blank"></span>'}</td>`;
  };
  const picked=v.pick??kstDay(v.now),pr=restReason(picked),pickText=`${dayLabel(picked)} · ${pr===null?'학교 가는 날':pr==='주말'?'쉬는 날(주말)':`쉬는 날(${pr})`}`;
  return `<section class="calendar-month" aria-labelledby="cal-month-title"><div class="calendar-month-head"><button type="button" class="secondary cal-nav" data-cal-nav="-1" aria-label="지난달">‹</button><h3 id="cal-month-title">${v.year}년 ${v.month}월</h3><button type="button" class="secondary cal-nav" data-cal-nav="1" aria-label="다음 달">›</button></div>
  <table class="calendar-grid"><thead><tr>${WEEKDAY_NAMES.map((w,i)=>`<th scope="col" class="${i===0?'is-sun':i===6?'is-sat':''}">${w}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(cell).join('')}</tr>`).join('')}</tbody></table>
  <p class="calendar-pick" role="status" aria-live="polite">${escape(pickText)}</p>
  <p class="calendar-legend"><span><i class="mk-stamp">★</i> 출석 도장</span><span><i class="mk-coin">●</i> 적금 넣은 날</span><span><i class="mk-due">받</i> 예금 받는 날</span><span class="lg-holiday">분홍 칸은 공휴일</span></p></section>`;
}

function holidaySection(now:number){
  const list=upcomingHolidays(now,4);
  return `<section class="calendar-holidays" aria-labelledby="cal-hol-title"><h3 id="cal-hol-title">다가오는 쉬는 날</h3>${list.length?`<ul>${list.map(h=>`<li><b>${escape(h.name)}</b><span>${dayLabel(h.day)}${h.weekdayOff?'':' (주말과 겹쳐요)'}</span><em>${h.daysLeft===0?'오늘이에요':h.daysLeft+'일 남았어요'}</em></li>`).join('')}</ul>`:`<p class="calendar-note">${HOLIDAYS_UNTIL.slice(0,4)}년 ${+HOLIDAYS_UNTIL.slice(5,7)}월까지의 공휴일만 알고 있어요.</p>`}</section>`;
}

function quizSection(s:Save,v:View){
  const q:DateQuiz=dateQuiz(v.now),done=quizDone(s,v.now);
  return `<section class="calendar-quiz" aria-labelledby="cal-quiz-title" data-state="${done?'done':v.quizResult||'ask'}"><h3 id="cal-quiz-title">날짜 읽기 퀴즈</h3><p class="calendar-question">${escape(q.question)}</p>${done?`<p class="calendar-quiz-done">오늘 퀴즈는 끝났어요. 내일 새 문제가 와요!</p>`:`<div class="calendar-choices">${q.choices.map(c=>`<button type="button" class="secondary" data-cal-choice="${escape(c)}" ${v.exact?'':'disabled'}>${escape(c)}</button>`).join('')}</div><p class="calendar-feedback" role="status" aria-live="polite">${v.quizResult==='wrong'?'아쉬워요. 달력을 다시 보고 골라 봐요. 틀려도 괜찮아요!':v.exact?`맞히면 ${CALENDAR_QUIZ_REWARD}베리를 하루에 한 번 받아요.`:'한국 시간을 확인하는 중이에요…'}</p>`}</section>`;
}

let serial=0;
export function calendarHtml(s:Save,v:View){
  const school=isSchoolDayNumber(kstDay(v.now)),reason=restReason(kstDay(v.now));
  return `<section class="calendar-paper" role="document"><header class="calendar-head"><div><span class="calendar-eyebrow">베리숲 달력</span><h2 id="calendar-title">${dateSentence(v.now)}</h2><p class="calendar-today ${school?'is-school':'is-rest'}">${school?'오늘은 학교 가는 날이에요.':`오늘은 쉬는 날이에요${reason&&reason!=='주말'?` (${escape(reason)})`:' (주말)'}. 다음 학교 가는 날은 ${dayLabel(nextSchoolDay(kstDay(v.now)))}이에요.`}</p></div><button class="close" data-close aria-label="달력 닫기">×</button></header>
  ${weekSection(v.now)}${bankSection(s,v.now)}${monthSection(s,v)}${holidaySection(v.now)}${quizSection(s,v)}
  <p class="calendar-clock" role="status">${v.exact?'한국 시간을 확인했어요.':'지금은 이 기기의 시계로 보여 줘요. 한국 시간을 확인하는 중이에요.'}</p><button class="finance-leave calendar-leave" data-close>게임으로 돌아가기</button></section>`;
}

export async function showCalendar(s:Save,h:CalendarHooks,startNow:number=Date.now()){
  const request=++serial,p0=dayParts(kstDay(startNow));
  const v:View={now:startNow,exact:false,year:p0.year,month:p0.month,pick:null,quizResult:''};
  const active=()=>{const el=document.querySelector('.calendar-paper');return serial===request&&!!el&&(el.closest('dialog')?.open??true);};
  const render=(keepScroll=true)=>{
    const dialog=document.querySelector<HTMLElement>('#modal'),top=keepScroll&&dialog?dialog.scrollTop:0;
    h.open(calendarHtml(s,v),'calendar-modal');if(dialog)dialog.scrollTop=top;
    document.querySelectorAll<HTMLButtonElement>('[data-cal-nav]').forEach(b=>b.onclick=()=>{const m=v.month+Number(b.dataset.calNav);v.year+=m<1?-1:m>12?1:0;v.month=m<1?12:m>12?1:m;v.pick=null;render();});
    document.querySelectorAll<HTMLButtonElement>('[data-cal-day]').forEach(b=>b.onclick=()=>{v.pick=Number(b.dataset.calDay);render();});
    document.querySelectorAll<HTMLButtonElement>('[data-cal-choice]').forEach(b=>b.onclick=()=>{
      try{const r=answerCalendarQuiz(s,v.now,b.dataset.calChoice!);v.quizResult=r==='right'?'right':r==='wrong'?'wrong':'';
        if(r==='right'){h.persist();h.refresh();h.toast(`맞았어요! ${CALENDAR_QUIZ_REWARD}베리를 받았어요.`);}}catch(e){h.toast((e as Error).message);}
      render();});
  };
  render(false);
  try{const t=await forestTime();if(active()){v.now=t;v.exact=true;if(v.pick===null){const p=dayParts(kstDay(t));v.year=p.year;v.month=p.month;}render();}}catch{/* 서버 시간을 못 받으면 보기만 가능, 퀴즈 보상은 잠겨요 */}
}
