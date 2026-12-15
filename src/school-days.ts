/**
 * 학교 가는 날 · 공휴일 · 달력 계산 (한 곳).
 * 모든 날짜는 한국 시간(UTC+9) 기준 "날짜 번호"(1970-01-01 = 0)로 다뤄요.
 * 은행(bank.ts)과 달력 창(calendar-view.ts)이 같이 써요.
 */
export const DAY_MS = 86400000;
export const KST_OFFSET_MS = 9 * 3600000;

export type Holiday = { date: string; name: string };
/** 2026-12 ~ 2027-06 공휴일(대체공휴일 포함). 방학·재량휴업일은 학교마다 달라서 넣지 않아요. */
export const HOLIDAYS: readonly Holiday[] = [
  { date: '2026-12-25', name: '성탄절' },
  { date: '2027-01-01', name: '신정' },
  { date: '2027-02-06', name: '설날 연휴' },
  { date: '2027-02-07', name: '설날' },
  { date: '2027-02-08', name: '설날 연휴' },
  { date: '2027-02-09', name: '설날 대체공휴일' },
  { date: '2027-03-01', name: '3·1절' },
  { date: '2027-05-01', name: '노동절' },
  { date: '2027-05-03', name: '노동절 대체공휴일' },
  { date: '2027-05-05', name: '어린이날' },
  { date: '2027-05-13', name: '부처님오신날' },
  { date: '2027-06-06', name: '현충일' },
];
const HOLIDAY_NAME = new Map(HOLIDAYS.map(h => [h.date, h.name]));
/** 이 표가 끝나는 날. 이 뒤로는 공휴일을 몰라요(주말만 쉬는 날로 봐요). */
export const HOLIDAYS_UNTIL = '2027-06-30';

export const WEEKDAY_NAMES = ['일', '월', '화', '수', '목', '금', '토'] as const;

/** 한국 시간 날짜 번호 */
export const kstDay = (now: number) => Math.floor((now + KST_OFFSET_MS) / DAY_MS);
/** 0=일요일 … 6=토요일 */
export const weekdayOf = (day: number) => (((day + 4) % 7) + 7) % 7;
export const dayKey = (day: number) => new Date(day * DAY_MS).toISOString().slice(0, 10);
export const dayParts = (day: number) => { const d = new Date(day * DAY_MS); return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, date: d.getUTCDate(), weekday: weekdayOf(day) }; };
export const dayFromParts = (year: number, month: number, date: number) => Math.floor(Date.UTC(year, month - 1, date) / DAY_MS);

export const holidayNameOfDay = (day: number) => HOLIDAY_NAME.get(dayKey(day)) ?? null;
export const isWeekend = (day: number) => { const w = weekdayOf(day); return w === 0 || w === 6; };
/** 학교 가는 날 = 월~금이면서 공휴일이 아닌 날 */
export const isSchoolDayNumber = (day: number) => !isWeekend(day) && !HOLIDAY_NAME.has(dayKey(day));
export const isSchoolDay = (now: number) => isSchoolDayNumber(kstDay(now));
/** 쉬는 이유: '공휴일 이름' | '주말' | null(학교 가는 날) */
export const restReason = (day: number) => holidayNameOfDay(day) ?? (isWeekend(day) ? '주말' : null);

/** (from 날 다음 날부터 to 날까지) 학교 가는 날 수. to <= from 이면 0 */
export const schoolDaysBetween = (fromDay: number, toDay: number) => { let n = 0; for (let d = fromDay + 1; d <= toDay; d++) if (isSchoolDayNumber(d)) n++; return n; };
/** day 다음 날부터 세어 처음 만나는 학교 가는 날 */
export const nextSchoolDay = (day: number) => { let d = day + 1; for (let i = 0; i < 400 && !isSchoolDayNumber(d); i++) d++; return d; };
/** 오늘이 학교 가는 날이면 오늘, 아니면 다음 학교 가는 날 */
export const schoolDayOnOrAfter = (day: number) => (isSchoolDayNumber(day) ? day : nextSchoolDay(day));

/** 시작한 날 다음 날부터 학교 가는 날이 n일 지나려면 며칠 걸리는지(공휴일·주말이 끼면 늘어나요) */
export const waitDaysForSchoolDays = (startDay: number, n: number) => { let k = 0, seen = 0; while (seen < n && k < 400) { k++; if (isSchoolDayNumber(startDay + k)) seen++; } return k; };
export const DEPOSIT_SCHOOL_DAYS = 5;
/** 예금 만기 시각: 시작 시각 + (학교 가는 날 5일이 지날 때까지 필요한 날수) */
export const depositEndsAt = (startedAt: number) => startedAt + waitDaysForSchoolDays(kstDay(startedAt), DEPOSIT_SCHOOL_DAYS) * DAY_MS;

/** 날이 든 주(월~금)의 학교 가는 날 수 */
export const weekSchoolDays = (now: number) => { const day = kstDay(now), monday = day - ((weekdayOf(day) + 6) % 7); let n = 0; for (let i = 0; i < 5; i++) if (isSchoolDayNumber(monday + i)) n++; return Math.max(1, n); };

export type WeekCell = { day: number; weekday: number; date: number; month: number; school: boolean; reason: string | null; today: boolean };
/** 이번 주 평일 5칸. 토·일이면 다음 주(월~금)를 보여 줘요(nextWeek=true). */
export function weekCells(now: number): { cells: WeekCell[]; nextWeek: boolean; schoolCount: number } {
  const today = kstDay(now), w = weekdayOf(today), nextWeek = w === 0 || w === 6;
  const monday = nextWeek ? today + (w === 6 ? 2 : 1) : today - (w - 1);
  const cells = Array.from({ length: 5 }, (_, i) => { const day = monday + i, p = dayParts(day); return { day, weekday: p.weekday, date: p.date, month: p.month, school: isSchoolDayNumber(day), reason: restReason(day), today: day === today }; });
  return { cells, nextWeek, schoolCount: cells.filter(c => c.school).length };
}

export type MonthCell = { day: number; date: number; weekday: number; inMonth: boolean; school: boolean; holiday: string | null; today: boolean };
/** 일요일 시작 달력. 앞뒤 빈 칸은 inMonth=false */
export function monthGrid(year: number, month: number, now: number): MonthCell[][] {
  const first = dayFromParts(year, month, 1), last = dayFromParts(month === 12 ? year + 1 : year, month === 12 ? 1 : month + 1, 1) - 1, today = kstDay(now);
  const start = first - weekdayOf(first), rows: MonthCell[][] = [];
  for (let d = start; d <= last || weekdayOf(d) !== 0; d++) {
    if (weekdayOf(d) === 0) rows.push([]);
    const p = dayParts(d);
    rows[rows.length - 1].push({ day: d, date: p.date, weekday: p.weekday, inMonth: d >= first && d <= last, school: isSchoolDayNumber(d), holiday: holidayNameOfDay(d), today: d === today });
  }
  return rows;
}

export type UpcomingHoliday = { date: string; name: string; day: number; weekday: number; daysLeft: number; weekdayOff: boolean };
/** 오늘 포함 앞으로의 공휴일(이름이 같은 연휴는 첫날만, 대체공휴일은 따로) */
export function upcomingHolidays(now: number, limit = 4): UpcomingHoliday[] {
  const today = kstDay(now), out: UpcomingHoliday[] = [];
  for (const h of HOLIDAYS) {
    const day = Math.floor(Date.parse(h.date + 'T00:00:00Z') / DAY_MS);
    if (day < today) continue;
    const before = out[out.length - 1];
    if (before && day - before.day === 1 && /설날/.test(before.name) && /설날/.test(h.name)) continue;
    out.push({ date: h.date, name: h.name.replace(/ 연휴$/, ''), day, weekday: weekdayOf(day), daysLeft: day - today, weekdayOff: !isWeekend(day) });
    if (out.length >= limit) break;
  }
  return out;
}

/** 쉬운 말로 읽는 날짜 문장: 오늘은 12월 15일 화요일이에요 */
export const dateSentence = (now: number) => { const p = dayParts(kstDay(now)); return `오늘은 ${p.month}월 ${p.date}일 ${WEEKDAY_NAMES[p.weekday]}요일이에요`; };
export const dayLabel = (day: number) => { const p = dayParts(day); return `${p.month}월 ${p.date}일 ${WEEKDAY_NAMES[p.weekday]}요일`; };
/** 짧은 칩: 12/15 (화) */
export const dayChip = (now: number) => { const p = dayParts(kstDay(now)); return `${p.month}/${p.date} (${WEEKDAY_NAMES[p.weekday]})`; };

/** 날짜·요일 읽기 퀴즈(하루에 한 문제, 날짜 번호로 정해져서 서버 시간 없이도 같은 문제) */
export type DateQuiz = { question: string; choices: string[]; answer: string };
export function dateQuiz(now: number): DateQuiz {
  const today = kstDay(now), p = dayParts(today), kind = today % 3;
  const pick = (answer: string, pool: string[]): string[] => { const wrong = pool.filter(x => x !== answer); const start = today % wrong.length; const three = [wrong[start], wrong[(start + 1) % wrong.length]]; const all = [answer, ...three]; const rot = today % 3; return [...all.slice(rot), ...all.slice(0, rot)]; };
  if (kind === 0) { const a = `${WEEKDAY_NAMES[weekdayOf(today + 1)]}요일`, pool = WEEKDAY_NAMES.map(w => `${w}요일`); return { question: `오늘은 ${WEEKDAY_NAMES[p.weekday]}요일이에요. 내일은 무슨 요일일까요?`, choices: pick(a, pool), answer: a }; }
  if (kind === 1) { const t = today + 3, q = dayParts(t), a = `${q.month}월 ${q.date}일`, pool = [1, 2, 4, 5, 6].map(k => { const o = dayParts(today + k); return `${o.month}월 ${o.date}일`; }); return { question: `오늘은 ${p.month}월 ${p.date}일이에요. 3일 뒤는 며칠일까요?`, choices: pick(a, pool), answer: a }; }
  const n = nextSchoolDay(today), q = dayParts(n), a = `${q.month}월 ${q.date}일 ${WEEKDAY_NAMES[q.weekday]}요일`, pool = [1, 2, 3, 4, 5, 6, 7].map(k => { const o = dayParts(today + k); return `${o.month}월 ${o.date}일 ${WEEKDAY_NAMES[o.weekday]}요일`; }).filter(x => x !== a);
  return { question: '오늘 다음으로 학교에 가는 날은 언제일까요?', choices: pick(a, pool), answer: a };
}
