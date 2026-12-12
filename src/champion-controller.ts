import { CHAMPION_CACHE_KEY, parseChampionBoard, readChampionCache, writeChampionCache, type ChampionEntry } from './champion';
import { HALL_REPORT_MS, hallRetryDelay } from './hall';
import { PLAZA_ENDPOINT } from './plaza-endpoint';

export function mountChampion(h: { active: () => boolean; update: (entries: ChampionEntry[], cached: boolean) => void }) {
  let entries = readChampionCache(localStorage), cached = true, nextAt = 0, failures = 0, pending = false, epoch = 0;
  const endpoint = new URL((import.meta.env.VITE_PLAZA_URL as string | undefined) || PLAZA_ENDPOINT);
  endpoint.protocol = endpoint.protocol === 'ws:' ? 'http:' : 'https:';
  endpoint.pathname = '/hall'; endpoint.search = '?by=level&limit=3';
  function accept(value: unknown) {
    const parsed = parseChampionBoard(value); if (!parsed) return false;
    ++epoch; entries = parsed; cached = false; failures = 0; nextAt = Date.now() + HALL_REPORT_MS;
    writeChampionCache(localStorage, entries); h.update(entries, cached); return true;
  }
  async function refresh() {
    if (pending || !h.active() || document.hidden || Date.now() < nextAt) return;
    pending = true; const requestEpoch = epoch;
    try {
      const response = await fetch(endpoint, { cache: 'no-store', signal: AbortSignal.timeout(6000) });
      if (!response.ok) throw Error();
      const value: unknown = await response.json();
      if (requestEpoch === epoch && !accept(value)) throw Error();
    } catch {
      if (requestEpoch === epoch) { cached = true; nextAt = Date.now() + hallRetryDelay(failures++); h.update(entries, cached); }
    } finally { pending = false; }
  }
  const timer = setInterval(() => void refresh(), 5000);
  const visible = () => { if (!document.hidden) void refresh(); };
  document.addEventListener('visibilitychange', visible);
  // Another open tab can refresh the same public board without changing this tab's game save.
  window.addEventListener('storage', event => { if (event.key === CHAMPION_CACHE_KEY) { entries = readChampionCache(localStorage); cached = true; h.update(entries, cached); } });
  window.addEventListener('pagehide', event => { if (!(event as PageTransitionEvent).persisted) { clearInterval(timer); document.removeEventListener('visibilitychange', visible); } });
  return { accept, current: () => ({ entries, cached }) };
}
