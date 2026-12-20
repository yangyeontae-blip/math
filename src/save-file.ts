// 잠근 저장 파일(2026-12-20, 선생님 "아이디 대신 파일", "뜯는 아이들이 있으니 json 파일을 꼭 암호화해").
// 파일을 잠그고 푸는 일은 서버(worker/save-file.js)만 해요. 이 기기에는 열쇠가 없어서 파일을 열어 봐도 레벨·베리가 안 보여요.
// 이 파일은 공통 소스가 아니에요(앱판과 따로). 저장 구조(version)와 저장 키는 그대로예요.
export const FILE_MARK = 'berryforest';
type Fetcher = typeof fetch;
const COMMUNITY = (import.meta.env?.VITE_COMMUNITY_URL as string | undefined) || 'https://berry-forest-school.yangyeontae.chatgpt.site/api/community';
/** 같은 서버의 /api/save-file/. 따로 정하면(VITE_SAVE_FILE_URL) 그 주소를 써요. */
export const SAVE_FILE_URL = (import.meta.env?.VITE_SAVE_FILE_URL as string | undefined) || new URL('save-file/', COMMUNITY).href;
/** 내려받기·불러오기에서 받은 '거래하면 순번 올리기' 열쇠를 캐릭터별로 이 기기에 둬요. */
export const BUMP_KEY = 'berry-forest-file-bump-v1';
export const BUMP_PENDING_KEY = 'berry-forest-file-bump-pending-v1';
export type SealedFile = { berryforest: 1; v: 2; data: string };
export type OpenResult =
  | { kind: 'ok'; save: unknown; serial: number }
  | { kind: 'edited' }   // 한 글자라도 바뀐 파일, 다른 곳에서 만든 파일
  | { kind: 'stale' }    // 더 최근에 받은 파일이 있음
  | { kind: 'plain' }    // 잠그지 않은 옛 파일(아이는 못 불러와요)
  | { kind: 'offline' }  // 서버에 물어보지 못함
  | { kind: 'denied' };  // 운영자 확인 실패
type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

export class SaveFileError extends Error { constructor(message: string, readonly status: number) { super(message); } }
async function post(action: 'pack' | 'open' | 'bump', body: unknown, fetcher: Fetcher, timeout: number): Promise<Record<string, unknown>> {
  let response: Response;
  try { response = await fetcher(new URL(action, SAVE_FILE_URL), { method: 'POST', credentials: 'omit', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(timeout) }); }
  catch { throw new SaveFileError('offline', 0); }
  const data = await response.json().catch(() => null) as Record<string, unknown> | null;
  if (!response.ok || !data) throw new SaveFileError(typeof data?.error === 'string' ? data.error : 'server', response.status);
  return data;
}
export function looksSealed(v: unknown): v is SealedFile {
  return !!v && typeof v === 'object' && !Array.isArray(v) && (v as SealedFile).berryforest === 1 && (v as SealedFile).v === 2 && typeof (v as SealedFile).data === 'string';
}
function keepBump(store: Store | null, profileId: unknown, token: unknown) {
  if (!store || typeof profileId !== 'string' || typeof token !== 'string' || !/^[a-f0-9]{64}$/.test(token)) return;
  try { const all = JSON.parse(store.getItem(BUMP_KEY) || '{}') as Record<string, string>; all[profileId] = token; const ids = Object.keys(all); for (const old of ids.slice(0, Math.max(0, ids.length - 8))) delete all[old]; store.setItem(BUMP_KEY, JSON.stringify(all)); } catch { /* 열쇠를 못 둬도 내려받기는 그대로예요. */ }
}
/** 잠근 파일을 서버에서 받아요. 인터넷·서버가 안 되면 null(평문 파일은 만들지 않아요). */
export async function packSaveFile(save: { profileId: string }, store: Store | null = safeLocal(), fetcher: Fetcher = fetch, timeout = 8000): Promise<{ file: SealedFile; serial: number } | null> {
  try {
    const r = await post('pack', { save }, fetcher, timeout);
    if (!looksSealed(r.file) || !Number.isSafeInteger(r.serial)) return null;
    keepBump(store, save.profileId, r.bump);
    return { file: r.file, serial: r.serial as number };
  } catch { return null; }
}
/** 아이가 고른 파일을 서버에 보내 풀어요. 운영자 토큰을 주면 순번과 상관없이 열어요(선생님 확인용). */
export async function openSaveFile(parsed: unknown, opts: { operatorToken?: string; store?: Store | null; fetcher?: Fetcher; timeout?: number } = {}): Promise<OpenResult> {
  if (!looksSealed(parsed)) return { kind: 'plain' };
  try {
    const r = await post('open', { file: parsed, ...(opts.operatorToken ? { operatorToken: opts.operatorToken } : {}) }, opts.fetcher ?? fetch, opts.timeout ?? 10000);
    if (r.ok === true && r.save && typeof r.save === 'object' && Number.isSafeInteger(r.serial)) {
      if (!opts.operatorToken) keepBump(opts.store === undefined ? safeLocal() : opts.store, (r.save as { profileId?: unknown }).profileId, r.bump);
      return { kind: 'ok', save: r.save, serial: r.serial as number };
    }
    return r.reason === 'stale' ? { kind: 'stale' } : { kind: 'edited' };
  } catch (e) { return e instanceof SaveFileError && e.status === 403 ? { kind: 'denied' } : { kind: 'offline' }; }
}
/** 거래·선물처럼 아이템이 이 기기 밖으로 나간 뒤 불러요. 그 전에 받은 파일은 '옛 파일'이 돼요.
 *  연결이 안 되면 기다렸다가 다음에 다시 보내요(게임은 막지 않아요). */
export async function bumpSaveFile(profileId: string, store: Store | null = safeLocal(), fetcher: Fetcher = fetch): Promise<boolean> {
  if (!store) return false;
  let token: string | undefined;
  try { token = (JSON.parse(store.getItem(BUMP_KEY) || '{}') as Record<string, string>)[profileId]; } catch { return false; }
  if (!token) return true; // 아직 파일을 받은 적이 없으면 되돌아갈 파일도 없어요.
  try { await post('bump', { profileId, token }, fetcher, 8000); clearPending(store, profileId); return true; }
  catch (e) { if (!(e instanceof SaveFileError) || e.status === 0 || e.status >= 500 || e.status === 429) markPending(store, profileId); return false; }
}
function markPending(store: Store, id: string) { try { const p = new Set(JSON.parse(store.getItem(BUMP_PENDING_KEY) || '[]') as string[]); p.add(id); store.setItem(BUMP_PENDING_KEY, JSON.stringify([...p].slice(-8))); } catch { /* 무시 */ } }
function clearPending(store: Store, id: string) { try { const p = (JSON.parse(store.getItem(BUMP_PENDING_KEY) || '[]') as string[]).filter(x => x !== id); if (p.length) store.setItem(BUMP_PENDING_KEY, JSON.stringify(p)); else store.removeItem(BUMP_PENDING_KEY); } catch { /* 무시 */ } }
/** 지난번에 못 보낸 순번 올리기를 다시 보내요(게임을 열 때·내려받기 전). */
export async function flushPendingBumps(store: Store | null = safeLocal(), fetcher: Fetcher = fetch) {
  if (!store) return;
  let ids: string[] = [];
  try { ids = JSON.parse(store.getItem(BUMP_PENDING_KEY) || '[]') as string[]; } catch { return; }
  for (const id of Array.isArray(ids) ? ids : []) if (typeof id === 'string') await bumpSaveFile(id, store, fetcher);
}
/** 아이가 불러오기 직전에 지금 모험을 따로 한 벌 지켜 둬요(덮어쓰기 전 보관 사본). */
export function keepBeforeImport(store: Pick<Storage, 'getItem' | 'setItem'>, key: string, now = Date.now()): boolean {
  try { const raw = store.getItem(key); if (!raw) return false; store.setItem(`${key}-before-import`, JSON.stringify({ at: now, raw })); return true; } catch { return false; }
}
function safeLocal(): Store | null { try { return localStorage; } catch { return null; } }
