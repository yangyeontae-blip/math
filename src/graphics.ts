// A device preference, independent of the v28 save and account sync.
export const graphics = [
  { name:'매우 낮음', ratio:.6, shadow:0, fps:24, particles:8, cues:4, plants:18, peers:3, effects:0, distance:12 },
  { name:'낮음', ratio:.85, shadow:0, fps:30, particles:24, cues:8, plants:60, peers:6, effects:0, distance:17 },
  { name:'보통', ratio:1, shadow:512, fps:45, particles:40, cues:12, plants:110, peers:8, effects:1, distance:21 },
  { name:'높음', ratio:1.4, shadow:1024, fps:60, particles:56, cues:16, plants:180, peers:10, effects:3, distance:24 },
  { name:'매우 높음', ratio:2, shadow:2048, fps:90, particles:64, cues:18, plants:270, peers:14, effects:5, distance:32 },
] as const;
export function recommendGraphics(touch:boolean, cores:number, memory?:number) {
  if (!touch) return 3;
  if (cores <= 2 || (memory ?? 8) <= 2) return 0;
  return cores <= 4 || (memory ?? 8) <= 4 ? 1 : 2;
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
