import { createHash } from 'node:crypto';

export const BOT_IDS = ['diligent', 'careless', 'collector', 'breaker', 'novice'];
export const BOT_NAMES = { diligent: '성실형', careless: '대충형', collector: '베리 모으기만', breaker: '버그 찾기형', novice: '완전 초보형' };
export const hash = value => createHash('sha256').update(typeof value === 'string' ? value : JSON.stringify(value)).digest('hex');
export function randomSource(seed) {
  let state = parseInt(hash(seed).slice(0, 8), 16) >>> 0;
  return () => { state = (state + 0x6D2B79F5) >>> 0; let t = state; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
export function installSandbox(seed, epoch) {
  const NativeDate = Date, random = randomSource(seed);
  let time = NativeDate.parse(epoch);
  globalThis.Date = class extends NativeDate {
    constructor(...args) { super(...(args.length ? args : [time])); }
    static now() { return time; }
  };
  Math.random = random;
  const bytes = array => { for (let i = 0; i < array.length; i++) array[i] = Math.floor(random() * 256); return array; };
  Object.defineProperty(globalThis, 'crypto', { configurable: true, value: {
    getRandomValues: bytes,
    randomUUID() { const b = bytes(new Uint8Array(16)); b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128; const h = [...b].map(v => v.toString(16).padStart(2, '0')).join(''); return `${h.slice(0,8)}-${h.slice(8,12)}-${h.slice(12,16)}-${h.slice(16,20)}-${h.slice(20)}`; },
  } });
  globalThis.fetch = async () => { throw new Error('AUTOPLAY_NETWORK_DISABLED'); };
  return { set: value => { if (!Number.isSafeInteger(value)) throw Error('Invalid virtual clock'); time = value; }, now: () => time };
}
export function compareRatchet(current, baseline) {
  const failures = [];
  if (current.coverage !== baseline.coverage) failures.push('coverage changed: use the same days, bots, grade, seed manifest and browser mode');
  for (const key of ['errors', 'consoleErrors', 'replayFailures', 'exploitCount', 'unexpectedStalls', 'browserFailures']) {
    if (current[key] > baseline[key]) failures.push(`${key}: ${baseline[key]} -> ${current[key]}`);
  }
  for(const [name,gain] of Object.entries(current.probeGains??{})) {
    if(!(name in (baseline.probeGains??{}))) failures.push(`new probe: ${name}`);
    else if(gain>baseline.probeGains[name])failures.push(`${name} gain: ${baseline.probeGains[name]} -> ${gain}`);
  }
  for(const name of Object.keys(baseline.probeGains??{}))if(!(name in (current.probeGains??{})))failures.push(`missing probe: ${name}`);
  return { passed: failures.length === 0, failures };
}
