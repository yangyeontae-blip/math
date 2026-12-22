// 버닝타임 안내: 화면 위쪽 작은 칩, '×2' 표시, 시작 화면 한 줄. HUD 파일과 따로 두어 합치기 쉽게 했어요.
import {BURNING_KIND_NAME, BURNING_RULE_TEXT, burningMultiplierFor, burningNow, burningStatus, isBurningTime, newYearActive, syncBurningClock, type BurningKind} from './burning';
import {fetchMarketQuote} from './market-client';
const FLAME = '<svg class="burning-flame" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false"><path d="M12.4 2.2c.5 3-1 4.6-2.6 6.4C8.2 10.4 7 12 7 14.6 7 18 9.2 21 12.3 21c3.3 0 5.7-2.5 5.7-5.8 0-2.2-1-3.8-2.2-5.2-.2 1.2-.8 2-1.7 2.5.4-2.9-.2-6.4-1.7-10.3z" fill="currentColor"/><path d="M12.200 21c-1.700 0-3-1.300-3-3 0-1.500 1-2.400 2-3.600.3 1.100.9 1.600 1.600 2 .7.5 1.300 1.200 1.300 2.100 0 1.400-.9 2.500-1.900 2.500z" fill="#fff4c9"/></svg>';
const STAR = '<svg class="burning-flame" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false"><path d="M12 2.4l2.7 6 6.500.7-4.900 4.400 1.400 6.400L12 16.600 6.300 19.900l1.400-6.400L2.800 9.100l6.500-.7z" fill="currentColor"/></svg>';
/** 새해 기원 이벤트 안내 한 줄(시작 화면·도움말·수학숲 입구가 함께 써요). */
export const NEW_YEAR_RULE_TEXT = '새해 기원 이벤트 · 수학숲 경험치·베리 3배 · 그 밖의 경험치 2배 · 12월 31일까지';
/** 보상 옆 ×2·×3 표시. forest는 수학숲에서 받은 보상일 때 true예요. */
export function burningX2Html(kind: BurningKind, forest = false, now = burningNow()) { const m = burningMultiplierFor(kind, now, forest); return m > 1 ? ` <span class="burning-x2" title="${newYearActive(now) ? '새해 기원 이벤트' : '버닝타임'} ${BURNING_KIND_NAME[kind]} ${m}배">×${m}</span>` : ''; }
export function burningX2Text(kind: BurningKind, forest = false, now = burningNow()) { const m = burningMultiplierFor(kind, now, forest); return m > 1 ? ' ×' + m : ''; }
export function burningStartLine(now = burningNow()) {
  if (newYearActive(now)) return `${STAR} ${NEW_YEAR_RULE_TEXT}`;
  const s = burningStatus(now);
  return `${FLAME} ${s.active ? `버닝타임 중이에요 · ${s.hour}시까지 ${BURNING_KIND_NAME[s.kind]} 2배` : `${BURNING_RULE_TEXT} · 다음은 ${s.hour}시`}`;
}
export function burningHelpHtml(now = burningNow()) {
  if (newYearActive(now)) return '<div class="nav-section" data-new-year><h3>새해 기원 이벤트</h3><p><b>12월 31일 밤 11시 59분</b>(한국 시간)까지 <b>수학숲</b>에서는 경험치와 베리가 <b>3배</b>, 그 밖의 곳에서는 경험치가 <b>2배</b>예요.<br>이벤트 동안 버닝타임은 쉬고, 1월 1일에 다시 시작해요.</p></div>';
  const s = burningStatus(now);
  return `<div class="nav-section"><h3>버닝타임</h3><p>매일 <b>10~14시</b>(한국 시간)에는 몬스터·퀘스트·사냥 보상의 <b>열매(베리)</b>가, <b>18~20시</b>에는 <b>경험치</b>가 2배예요. 사고팔기나 이자는 그대로예요.<br>${s.active ? `지금은 ${BURNING_KIND_NAME[s.kind]} 2배 시간이에요. ${s.hour}시까지예요.` : `다음은 ${s.hour}시에 ${BURNING_KIND_NAME[s.kind]} 2배가 시작돼요.`}</p></div>`;
}
/** 수학숲 입구의 이벤트 띠. 기간이 아니면 빈 글이에요. */
export function newYearForestHtml(now = burningNow()) { return newYearActive(now) ? `<p class="new-year-ribbon" data-new-year>${STAR}<span>새해 기원 이벤트! 지금 수학숲에서는 <b>경험치 3배 · 베리 3배</b><small>12월 31일까지</small></span></p>` : ''; }
let chip: HTMLElement | null = null, timer = 0;
function paint() {
  if (!chip) return;
  const newYear = newYearActive();
  chip.classList.toggle('new-year', newYear);
  if (!newYear) document.querySelectorAll('[data-new-year]').forEach(el => el.remove()); // 켜 둔 채 1월 1일이 되어도 안내가 함께 사라져요
  if (newYear) { chip.hidden = false; if (!chip.querySelector('[data-new-year-chip]')) chip.innerHTML = `${STAR}<span data-new-year-chip>새해 기원 · 수학숲 3배<span class="until"> · 12/31까지</span></span>`; return; }
  const s = burningStatus();
  chip.hidden = !isBurningTime();
  if (s.active) chip.innerHTML = `${FLAME}<span>버닝타임 ${BURNING_KIND_NAME[s.kind]} 2배 · ${s.hour}:00까지</span>`;
}
export function mountBurningBanner() {
  if (chip) return;
  chip = document.createElement('div');
  chip.id = 'burning-chip'; chip.className = 'burning-chip'; chip.setAttribute('role', 'status'); chip.hidden = true;
  let stack = document.querySelector<HTMLElement>('#chip-stack');
  if (!stack) { stack = document.createElement('div'); stack.id = 'chip-stack'; stack.className = 'chip-stack'; document.body.appendChild(stack); }
  stack.prepend(chip);
  paint(); timer = window.setInterval(paint, 15_000);
  // 서버 시각을 한 번 받아 기기 시계 조작을 줄여요. 못 받으면 기기 시계를 그대로 써요.
  void fetchMarketQuote().then(q => { syncBurningClock(q.serverTime); paint(); }, () => {});
}
export function unmountBurningBanner() { clearInterval(timer); chip?.remove(); chip = null; }
