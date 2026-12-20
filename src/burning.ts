// 버닝타임: 한국 시간 매일 10~14시는 열매(베리) 2배, 18~20시는 경험치 2배예요 (시작 포함·끝 제외).
// 시간 기준은 숲 서버 시각(시세 응답의 serverTime)과 기기 시계의 차이를 기억해 쓰고, 아직 못 받았으면 기기 시계를 써요.
/** 선생님 결정(2026-12-19): 이벤트 배수는 최대 3배예요. 서버 천장(물약 4배×버닝)과 순위 검사가 이 값을 넘는 행사를 가정하지 않아요. */
export const EVENT_MULTIPLIER_MAX = 3;
export type BurningKind = 'berry' | 'xp';
export const BURNING_WINDOWS: readonly {kind: BurningKind; from: number; to: number}[] = [{kind: 'berry', from: 10, to: 14}, {kind: 'xp', from: 18, to: 20}];
export const BURNING_RULE_TEXT = '버닝타임 · 10~14시 열매 2배 · 18~20시 경험치 2배';
export const BURNING_KIND_NAME: Record<BurningKind, string> = {berry: '열매', xp: '경험치'};
const KST_OFFSET = 9 * 3600_000, HOUR = 3600_000, DAY = 24 * HOUR;
let serverOffset = 0, serverSynced = false;
/** 서버 시각을 받으면 기기 시계와의 차이를 저장해요. 잘못된 값은 무시해요. */
export function syncBurningClock(serverTime: unknown, deviceNow = Date.now()) {
  if (typeof serverTime === 'number' && Number.isFinite(serverTime) && serverTime > 0) { serverOffset = serverTime - deviceNow; serverSynced = true; }
}
export function resetBurningClock() { serverOffset = 0; serverSynced = false; }
/** 이번 실행에서 서버 시각을 한 번이라도 받았는지(시합장 하루 제한이 기기 날짜를 믿어도 되는지 가르는 데 써요). */
export function burningClockSynced() { return serverSynced; }
export function burningNow(deviceNow = Date.now()) { return deviceNow + serverOffset; }
function kstMs(now: number) { return ((now + KST_OFFSET) % DAY + DAY) % DAY; }
/** 시험 전용: true/false로 고정하거나 undefined로 풀어요. 기존 시험이 실제 시각에 흔들리지 않게 하려는 장치예요. */
let forced: boolean | undefined = import.meta.env?.VITE_E2E_NO_BURNING === '1' ? false : undefined; // 화면 시험 빌드만 켜는 값(배포 빌드엔 없음): 시험이 실제 시각(버닝 2배)에 흔들리지 않게
export function forceBurningForTests(value: boolean | undefined) { forced = value; }
function inWindow(kind: BurningKind, now: number) {
  if (forced !== undefined) return forced;
  if (!Number.isFinite(now)) return false;
  const t = kstMs(now);
  return BURNING_WINDOWS.some(w => w.kind === kind && t >= w.from * HOUR && t < w.to * HOUR);
}
export function isBurningTime(now = burningNow()): boolean { return inWindow('berry', now) || inWindow('xp', now); }
/** 열매(베리) 보상에 곱하는 수: 10~14시면 2, 아니면 1. 경험치에는 쓰지 않아요. */
export function burningBerryMultiplier(now = burningNow()): 1 | 2 | 3 { return Math.min(EVENT_MULTIPLIER_MAX, inWindow('berry', now) ? 2 : 1) as 1 | 2 | 3; }
/** 경험치 보상에 곱하는 수: 18~20시면 2, 아니면 1. 열매에는 쓰지 않아요. */
export function burningXpMultiplier(now = burningNow()): 1 | 2 | 3 { return Math.min(EVENT_MULTIPLIER_MAX, inWindow('xp', now) ? 2 : 1) as 1 | 2 | 3; }
export function burningMultiplierFor(kind: BurningKind, now = burningNow()) { return kind === 'berry' ? burningBerryMultiplier(now) : burningXpMultiplier(now); }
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
