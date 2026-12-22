// 버닝타임: 한국 시간 매일 10~14시는 열매(베리) 2배, 18~20시는 경험치 2배예요 (시작 포함·끝 제외).
// 시간 기준은 숲 서버 시각(시세 응답의 serverTime)과 기기 시계의 차이를 기억해 쓰고, 아직 못 받았으면 기기 시계를 써요.
/** 선생님 결정(2026-12-19): 이벤트 배수는 최대 3배예요. 서버 천장(물약 4배×버닝)과 순위 검사가 이 값을 넘는 행사를 가정하지 않아요. */
export const EVENT_MULTIPLIER_MAX = 3;
export type BurningKind = 'berry' | 'xp';
export const BURNING_WINDOWS: readonly {kind: BurningKind; from: number; to: number}[] = [{kind: 'berry', from: 10, to: 14}, {kind: 'xp', from: 18, to: 20}];
export const BURNING_RULE_TEXT = '버닝타임 · 10~14시 열매 2배 · 18~20시 경험치 2배';
export const BURNING_KIND_NAME: Record<BurningKind, string> = {berry: '열매', xp: '경험치'};
const KST_OFFSET = 9 * 3600_000, HOUR = 3600_000, DAY = 24 * HOUR;
/** 새해 기원 이벤트(선생님 2026-12-22): 배포 때부터 12월 31일 23:59:59(한국 시간)까지. 시작 포함·끝 제외라 1월 1일 0시에 저절로 꺼져요.
 * 게임 전체 경험치 2배, 수학숲은 경험치와 베리 모두 3배(2배와 겹치지 않아요). 이 기간에는 버닝타임을 쉬고, 끝나면 버닝타임이 다시 켜져요. */
export const NEW_YEAR_START = Date.parse('2026-12-22T22:00:00+09:00');
export const NEW_YEAR_END = Date.parse('2027-01-01T00:00:00+09:00');
export const NEW_YEAR_XP = 2, NEW_YEAR_FOREST_XP = 3, NEW_YEAR_FOREST_BERRY = 3;
let serverOffset = 0, serverSynced = false;
/** 서버 시각을 받은 순간과 그때의 '흐른 시간 시계'. 기기 날짜를 바꿔도 이 시계는 그대로 흘러요. */
let serverAt = 0, steadyAt = 0;
const steady = () => typeof performance === 'undefined' ? Date.now() : performance.now();
/** 서버 시각을 받으면 기기 시계와의 차이를 저장해요. 잘못된 값은 무시해요. */
export function syncBurningClock(serverTime: unknown, deviceNow = Date.now()) {
  if (typeof serverTime === 'number' && Number.isFinite(serverTime) && serverTime > 0) { serverOffset = serverTime - deviceNow; serverSynced = true; serverAt = serverTime; steadyAt = steady(); }
}
export function resetBurningClock() { serverOffset = 0; serverSynced = false; serverAt = steadyAt = 0; }
/** 이번 실행에서 서버 시각을 한 번이라도 받았는지(시합장 하루 제한이 기기 날짜를 믿어도 되는지 가르는 데 써요). */
export function burningClockSynced() { return serverSynced; }
export function burningNow(deviceNow = Date.now()) { return deviceNow + serverOffset; }
/** 믿을 수 있는 숲 시각(농장처럼 하루에 한 번만 받는 일에 써요). 서버 시각을 받은 뒤 흐른 시간만 더해서 기기 날짜를 앞뒤로 돌려도 바뀌지 않아요.
 * 아직 서버 시각을 못 받았으면 null이에요. 기기가 잠들면 조금 늦을 수 있으니 화면을 열 때 다시 맞춰요. */
export function forestClock(): number | null { return serverSynced ? Math.floor(serverAt + Math.max(0, steady() - steadyAt)) : null; }
function kstMs(now: number) { return ((now + KST_OFFSET) % DAY + DAY) % DAY; }
/** 시험 전용: true/false로 고정하거나 undefined로 풀어요. 기존 시험이 실제 시각에 흔들리지 않게 하려는 장치예요. */
let forced: boolean | undefined = import.meta.env?.VITE_E2E_NO_BURNING === '1' ? false : undefined; // 화면 시험 빌드만 켜는 값(배포 빌드엔 없음): 시험이 실제 시각(버닝 2배)에 흔들리지 않게
export function forceBurningForTests(value: boolean | undefined) { forced = value; }
/** 지금이 새해 이벤트 기간인지. 절대 시각끼리 비교해서 기기 시간대와 상관없어요. 버닝을 고정한 시험에서는 꺼져 있어요. */
export function newYearActive(now = burningNow()): boolean { return forced === undefined && now >= NEW_YEAR_START && now < NEW_YEAR_END; }
function inWindow(kind: BurningKind, now: number) {
  if (forced !== undefined) return forced;
  if (!Number.isFinite(now) || newYearActive(now)) return false; // 새해 이벤트 동안 버닝타임은 쉬어요
  const t = kstMs(now);
  return BURNING_WINDOWS.some(w => w.kind === kind && t >= w.from * HOUR && t < w.to * HOUR);
}
export function isBurningTime(now = burningNow()): boolean { return inWindow('berry', now) || inWindow('xp', now); }
/** 열매(베리) 보상에 곱하는 수: 버닝타임(10~14시)이면 2, 아니면 1. 새해 이벤트 동안은 수학숲(forest)만 3이에요. */
export function burningBerryMultiplier(now = burningNow(), forest = false): 1 | 2 | 3 { return Math.min(EVENT_MULTIPLIER_MAX, newYearActive(now) ? (forest ? NEW_YEAR_FOREST_BERRY : 1) : inWindow('berry', now) ? 2 : 1) as 1 | 2 | 3; }
/** 경험치 보상에 곱하는 수: 버닝타임(18~20시)이면 2, 아니면 1. 새해 이벤트 동안은 어디서나 2, 수학숲(forest)은 3이에요. */
export function burningXpMultiplier(now = burningNow(), forest = false): 1 | 2 | 3 { return Math.min(EVENT_MULTIPLIER_MAX, newYearActive(now) ? (forest ? NEW_YEAR_FOREST_XP : NEW_YEAR_XP) : inWindow('xp', now) ? 2 : 1) as 1 | 2 | 3; }
export function burningMultiplierFor(kind: BurningKind, now = burningNow(), forest = false) { return kind === 'berry' ? burningBerryMultiplier(now, forest) : burningXpMultiplier(now, forest); }
/** 진행 중이면 그 종류와 끝나는 시각(KST 시), 아니면 다음 시작 종류와 시각. */
export function burningStatus(now = burningNow()): { active: boolean; kind: BurningKind; hour: number } {
  const t = kstMs(now);
  for (const w of BURNING_WINDOWS) if (t >= w.from * HOUR && t < w.to * HOUR) return {active: true, kind: w.kind, hour: w.to};
  const next = BURNING_WINDOWS.find(w => t < w.from * HOUR) ?? BURNING_WINDOWS[0];
  return {active: false, kind: next.kind, hour: next.from};
}
export function burningChipText(now = burningNow()) {
  const s = burningStatus(now);
  return s.active ? `버닝타임 ${BURNING_KIND_NAME[s.kind]} 2배 · ${s.hour}:00까지` : `다음 버닝타임 ${BURNING_KIND_NAME[s.kind]} 2배 ${s.hour}:00`;
}
