// 버닝타임 안내: 화면 위쪽 작은 칩, '×2' 표시, 시작 화면 한 줄. HUD 파일과 따로 두어 합치기 쉽게 했어요.
import {BURNING_KIND_NAME, BURNING_RULE_TEXT, burningMultiplierFor, burningNow, burningStatus, syncBurningClock, type BurningKind} from './burning';
import {fetchMarketQuote} from './market-client';
import './burning-banner.css';
const FLAME = '<svg class="burning-flame" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false"><path d="M12.4 2.2c.5 3-1 4.6-2.6 6.4C8.2 10.4 7 12 7 14.6 7 18 9.2 21 12.3 21c3.3 0 5.7-2.5 5.7-5.8 0-2.2-1-3.8-2.2-5.2-.2 1.2-.8 2-1.7 2.5.4-2.9-.2-6.4-1.7-10.3z" fill="currentColor"/><path d="M12.200 21c-1.700 0-3-1.300-3-3 0-1.500 1-2.400 2-3.600.3 1.100.9 1.600 1.600 2 .7.5 1.300 1.200 1.300 2.100 0 1.400-.9 2.500-1.900 2.500z" fill="#fff4c9"/></svg>';
export function burningX2Html(kind: BurningKind, now = burningNow()) { return burningMultiplierFor(kind, now) === 2 ? ` <span class="burning-x2" title="버닝타임 ${BURNING_KIND_NAME[kind]} 2배">×2</span>` : ''; }
export function burningX2Text(kind: BurningKind, now = burningNow()) { return burningMultiplierFor(kind, now) === 2 ? ' ×2' : ''; }
export function burningStartLine(now = burningNow()) {
  const s = burningStatus(now);
  return `${FLAME} ${s.active ? `버닝타임 중이에요 · ${s.hour}시까지 ${BURNING_KIND_NAME[s.kind]} 2배` : `${BURNING_RULE_TEXT} · 다음은 ${s.hour}시`}`;
}
export function burningHelpHtml(now = burningNow()) {
  const s = burningStatus(now);
  return `<div class="nav-section"><h3>버닝타임</h3><p>매일 <b>10~14시</b>(한국 시간)에는 몬스터·퀘스트·사냥 보상의 <b>열매(베리)</b>가, <b>18~20시</b>에는 <b>경험치</b>가 2배예요. 사고팔기나 이자는 그대로예요.<br>${s.active ? `지금은 ${BURNING_KIND_NAME[s.kind]} 2배 시간이에요. ${s.hour}시까지예요.` : `다음은 ${s.hour}시에 ${BURNING_KIND_NAME[s.kind]} 2배가 시작돼요.`}</p></div>`;
}
let chip: HTMLElement | null = null, timer = 0;
function paint() {
  if (!chip) return;
  const s = burningStatus();
  chip.hidden = !s.active;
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
