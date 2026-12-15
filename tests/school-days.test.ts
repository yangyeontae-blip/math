import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newSave,validateSave} from '../src/rules';
import {
  kstDay,weekdayOf,dayFromParts,isSchoolDay,isSchoolDayNumber,schoolDaysBetween,nextSchoolDay,waitDaysForSchoolDays,depositEndsAt,weekSchoolDays,
  weekCells,monthGrid,upcomingHolidays,dateSentence,dayChip,dateQuiz,holidayNameOfDay,restReason,HOLIDAYS,DAY_MS
} from '../src/school-days';
import {answerCalendarQuiz,stampDays,calendarHtml,quizDone,CALENDAR_QUIZ_REWARD} from '../src/calendar-view';
import {startBank,paySavings} from '../src/bank';

const at=(iso:string)=>Date.parse(iso+'+09:00');
const D=(y:number,m:number,d:number)=>dayFromParts(y,m,d);

test('한국 날짜·요일: 자정 경계와 요일 번호', () => {
  assert.equal(kstDay(at('2026-12-15T00:00:00')),D(2026,12,15));
  assert.equal(kstDay(at('2026-12-15T23:59:59')),D(2026,12,15));
  assert.equal(kstDay(Date.parse('2026-12-15T15:00:00Z')),D(2026,12,16)); // UTC 15시 = 한국 다음 날 0시
  assert.equal(weekdayOf(D(2026,12,15)),2); // 화요일
  assert.equal(dateSentence(at('2026-12-15T09:00:00')),'오늘은 12월 15일 화요일이에요');
  assert.equal(dayChip(at('2026-12-15T09:00:00')),'12/15 (화)');
});

test('학교 가는 날: 주말·공휴일 제외, 표의 공휴일은 모두 이름이 있다', () => {
  assert.equal(isSchoolDay(at('2026-12-24T10:00:00')),true);
  assert.equal(isSchoolDay(at('2026-12-25T10:00:00')),false);
  assert.equal(holidayNameOfDay(D(2026,12,25)),'성탄절');
  assert.equal(isSchoolDay(at('2026-12-26T10:00:00')),false);
  assert.equal(restReason(D(2026,12,26)),'주말');
  assert.equal(restReason(D(2027,2,9)),'설날 대체공휴일');
  assert.equal(isSchoolDay(at('2027-05-03T10:00:00')),false); // 노동절 대체공휴일
  for (const h of HOLIDAYS) assert.ok(h.name.length>0&&/^\d{4}-\d{2}-\d{2}$/.test(h.date));
  assert.equal(new Set(HOLIDAYS.map(h=>h.date)).size,HOLIDAYS.length);
});

test('주 평일 수: 공휴일 낀 주는 4일', () => {
  assert.equal(weekSchoolDays(at('2026-12-16T09:00:00')),5);
  assert.equal(weekSchoolDays(at('2026-12-23T09:00:00')),4);
  const w=weekCells(at('2026-12-23T09:00:00'));
  assert.equal(w.schoolCount,4);assert.equal(w.nextWeek,false);
  assert.deepEqual(w.cells.map(c=>c.school),[true,true,true,true,false]);
  assert.equal(w.cells.find(c=>c.today)!.date,23);
  const sat=weekCells(at('2026-12-26T10:00:00'));assert.equal(sat.nextWeek,true);assert.equal(sat.cells[0].date,28); // 토요일엔 다음 주(12/28 월)
  const sun=weekCells(at('2026-12-27T10:00:00'));assert.equal(sun.cells[0].date,28);
});

test('학교 가는 날 세기와 다음 학교 가는 날', () => {
  assert.equal(schoolDaysBetween(D(2026,12,21),D(2026,12,28)),4); // 22 23 24 28
  assert.equal(schoolDaysBetween(D(2026,12,28),D(2026,12,28)),0);
  assert.equal(nextSchoolDay(D(2026,12,24)),D(2026,12,28));
  assert.equal(nextSchoolDay(D(2026,12,25)),D(2026,12,28));
  assert.equal(nextSchoolDay(D(2027,2,5)),D(2027,2,10)); // 금 → 설 연휴(6~9) → 수
  assert.equal(waitDaysForSchoolDays(D(2026,12,2),5),7);
});

test('예금 만기: 학교 가는 날 5일, 공휴일 끼면 늘어남', () => {
  assert.equal((depositEndsAt(at('2026-12-02T09:00:00'))-at('2026-12-02T09:00:00'))/DAY_MS,7);  // 수 → 다음 수
  assert.equal((depositEndsAt(at('2026-12-21T09:00:00'))-at('2026-12-21T09:00:00'))/DAY_MS,8);  // 월 → 성탄절 때문에 다음 화
  assert.equal((depositEndsAt(at('2026-12-05T09:00:00'))-at('2026-12-05T09:00:00'))/DAY_MS,6);  // 토 → 다음 금
  assert.equal((depositEndsAt(at('2027-02-03T09:00:00'))-at('2027-02-03T09:00:00'))/DAY_MS,9);  // 수 → 설 연휴(2/6~9)가 끼어 2/12 금요일
});

test('달력 칸: 일요일 시작, 앞뒤 빈 칸, 오늘·공휴일 표시', () => {
  const g=monthGrid(2026,12,at('2026-12-23T09:00:00')),cells=g.flat();
  assert.equal(g.length,5);assert.ok(g.every(r=>r.length===7));
  assert.equal(cells.filter(c=>c.inMonth).length,31);
  assert.equal(cells.find(c=>c.today)!.date,23);
  assert.equal(cells.find(c=>c.holiday)!.date,25);
  assert.equal(g[0][0].inMonth,false);assert.equal(g[0][2].date,1);assert.equal(weekdayOf(g[0][2].day),2);
  const feb=monthGrid(2027,2,at('2027-02-01T09:00:00')).flat().filter(c=>c.inMonth);assert.equal(feb.length,28);
});

test('다가오는 공휴일: 설날 연휴는 하나로, 남은 날수', () => {
  const list=upcomingHolidays(at('2026-12-23T09:00:00'),5);
  assert.equal(list[0].name,'성탄절');assert.equal(list[0].daysLeft,2);
  assert.equal(list[1].name,'신정');
  assert.ok(list.some(h=>h.name==='설날'));
  assert.equal(upcomingHolidays(at('2027-07-01T09:00:00')).length,0);
});

test('날짜 퀴즈: 같은 날 같은 문제, 정답이 보기 안에 한 번만', () => {
  for (let i=0;i<30;i++){
    const t=at('2026-12-01T09:00:00')+i*DAY_MS,q=dateQuiz(t);
    assert.deepEqual(q,dateQuiz(t+3600000));
    assert.equal(q.choices.length,3);assert.equal(new Set(q.choices).size,3);
    assert.equal(q.choices.filter(c=>c===q.answer).length,1);
  }
  const wed=dateQuiz(at('2026-12-16T09:00:00')); // 날짜 번호 % 3 으로 종류가 정해져요
  assert.ok(wed.question.length>5);
});

test('퀴즈 보상: 맞히면 하루 한 번 20베리, 틀려도 손해 없음, 날이 바뀌면 다시', () => {
  const s=newSave('달력',0,3),now=at('2026-12-16T09:00:00'),q=dateQuiz(now),wrong=q.choices.find(c=>c!==q.answer)!;
  const before=s.berries;
  assert.equal(answerCalendarQuiz(s,now,wrong),'wrong');assert.equal(s.berries,before);assert.equal(quizDone(s,now),false);
  assert.equal(answerCalendarQuiz(s,now,q.answer),'right');assert.equal(s.berries,before+CALENDAR_QUIZ_REWARD);assert.equal(quizDone(s,now),true);
  assert.equal(answerCalendarQuiz(s,now,q.answer),'done');assert.equal(s.berries,before+CALENDAR_QUIZ_REWARD);
  const tomorrow=now+DAY_MS;assert.equal(quizDone(s,tomorrow),false);
  assert.equal(answerCalendarQuiz(s,tomorrow,dateQuiz(tomorrow).answer),'right');assert.equal(s.berries,before+2*CALENDAR_QUIZ_REWARD);
  assert.throws(()=>answerCalendarQuiz(s,NaN,'x'));
  const rich=newSave('부자',0,3);rich.berries=1e9;assert.throws(()=>answerCalendarQuiz(rich,now,q.answer));
  assert.equal(validateSave(JSON.parse(JSON.stringify(s))).calendar!.quizDay,kstDay(tomorrow));
  const bad:any=JSON.parse(JSON.stringify(s));bad.calendar={quizDay:'x'};assert.throws(()=>validateSave(bad));
  const none:any=JSON.parse(JSON.stringify(newSave('옛저장',0,3)));assert.equal(validateSave(none).calendar,undefined);
});

test('도장 날: 출석 연속 기록과 적금 넣은 날, 달력 글에 오늘 문장·공휴일 안내가 들어 있다', () => {
  const s=newSave('도장',0,3);s.berries=20000;const mon=at('2026-12-21T09:00:00');
  s.daily={date:'2026-12-23',progress:[0,0,0],claimed:[false,false,false],allClaimed:false,streak:3,lastStamp:'2026-12-23'} as any;
  startBank(s,'savings',1000,mon);paySavings(s,mon+DAY_MS);
  const st=stampDays(s);
  assert.deepEqual([...st.attendance].sort(),[D(2026,12,21),D(2026,12,22),D(2026,12,23)]);
  assert.deepEqual([...st.savings].sort(),[D(2026,12,21),D(2026,12,22)]);
  const html=calendarHtml(s,{now:at('2026-12-23T09:00:00'),exact:true,year:2026,month:12,pick:null,quizResult:''});
  for (const word of ['오늘은 12월 23일 수요일이에요','학교 가는 날이 <b>4일</b>','성탄절','5번 중 2번','학교 가는 날이에요']) assert.ok(html.includes(word),word);
  const rest=calendarHtml(s,{now:at('2026-12-26T10:00:00'),exact:false,year:2026,month:12,pick:null,quizResult:''});
  assert.ok(rest.includes('쉬는 날이에요')&&rest.includes('다음 학교 가는 날은 12월 28일 월요일'));
  assert.ok(/data-cal-choice="[^"]+" disabled/.test(rest)); // 서버 시간 전에는 퀴즈 버튼 잠김
});
