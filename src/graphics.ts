// A device preference, independent of the v28 save and account sync.
export const graphics = [
  { name:'매우 낮음', ratio:.6, shadow:0, fps:24, particles:8, cues:4, plants:18, peers:3, effects:0, distance:12 },
  { name:'낮음', ratio:.85, shadow:0, fps:30, particles:24, cues:8, plants:60, peers:6, effects:0, distance:17 },
  { name:'보통', ratio:1, shadow:512, fps:45, particles:40, cues:12, plants:110, peers:8, effects:1, distance:21 },
  { name:'높음', ratio:1.4, shadow:1024, fps:60, particles:56, cues:16, plants:180, peers:10, effects:3, distance:24 },
  { name:'매우 높음', ratio:2, shadow:2048, fps:90, particles:64, cues:18, plants:270, peers:14, effects:5, distance:32 },
] as const;
// 12/18 선생님 폰 캡처: 폰이 '낮음'(렌더 비율 0.85)으로 잡혀 3D와 표지판 글씨가 뭉개졌어요.
// 폰도 기본은 '보통'으로 두고, 코어 2개·메모리 2GB 이하의 아주 약한 기기만 '매우 낮음'으로 보호해요.
// 그래도 느리면 frame-hint가 '한 단계 낮추기'를 권해요(안전장치는 그대로).
export function recommendGraphics(touch:boolean, cores:number, memory?:number) {
  if (!touch) return 3;
  if (cores <= 2 || (memory ?? 8) <= 2) return 0;
  return 2;
}
/** 작은 화면(폰)에서 단계별로 허용하는 장치 픽셀비 상한. '매우 낮음'은 예전 그대로(.6) 두어 약한 기기를 지켜요. */
export const PHONE_PIXEL_RATIO = [.6, 1.25, 2, 2.5, 3] as const;
/**
 * 3D 캔버스의 렌더 비율. 큰 화면은 예전 그대로(단계 비율, 500만 화소 상한).
 * 폰(짧은 변 600px 이하)은 장치 픽셀비를 단계 상한까지 따라가 고해상도 화면에서도 또렷하게 그려요.
 */
export function renderPixelRatio(tier:number, dpr:number, width:number, height:number) {
  const level = graphics[tier] ?? graphics[2];
  const device = Number.isFinite(dpr) && dpr > 0 ? dpr : 1;
  const phone = Math.min(width, height) <= 600;
  const wanted = phone ? Math.max(level.ratio, Math.min(device, PHONE_PIXEL_RATIO[tier] ?? 1)) : level.ratio;
  return Math.min(wanted, Math.sqrt(5000000 / Math.max(1, width * height)));
}
export function resolveGraphics(value:string|null, low:boolean, recommendation:number) {
  return value && /^[0-4]$/.test(value) ? Number(value) : low ? 1 : recommendation;
}
export const graphicsKey = 'berry-graphics-v1';

type Preferences = Pick<Storage, 'getItem'|'setItem'>;
export function readGraphics(low:boolean, recommendation:number, store:()=>Preferences=()=>localStorage) {
  try { return resolveGraphics(store().getItem(graphicsKey),low,recommendation); }
  catch { return resolveGraphics(null,low,recommendation); }
}
export function writeGraphics(level:number, store:()=>Preferences=()=>localStorage) {
  if (!graphics[level]) return false;
  try { store().setItem(graphicsKey,String(level)); return true; }
  catch { return false; }
}
