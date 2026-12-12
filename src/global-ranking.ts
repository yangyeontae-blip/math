import { isBlockedNickname } from './nickname';
import { HALL_REPORT_MS } from './hall';

export type GlobalRank = { rank: number; nickname: string; completed: number; isMine: boolean };

// 랭킹 서버를 다른 곳으로 옮기면 빌드 때 VITE_RANKING_API=https://새-주소 로 지정해요(워커의 allowedOrigins에도 게임 주소를 넣어야 해요).
const API_ORIGIN = (import.meta.env?.VITE_RANKING_API as string | undefined)?.replace(/\/+$/, '') || 'https://berry-forest-school.yangyeontae.chatgpt.site';
const PLAYER_ID_KEY = 'berry-forest-global-player-id-v1';
const SYNC_KEY = 'berry-forest-global-rank-synced-v1';
const sessions = new WeakMap<object, Map<string, { signature: string; sentAt: number; pending?: Promise<void> }>>();

function apiUrl(path: string) {
  const sameSite = typeof location !== 'undefined' && location.origin === API_ORIGIN;
  return `${sameSite ? '' : API_ORIGIN}${path}`;
}

function freshPlayerId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  return `berry-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 14)}`;
}

export function getGlobalPlayerId(storage: Pick<Storage, 'getItem' | 'setItem'> = localStorage) {
  const saved = storage.getItem(PLAYER_ID_KEY);
  if (saved && /^[a-zA-Z0-9-]{16,64}$/.test(saved)) return saved;
  const created = freshPlayerId(); storage.setItem(PLAYER_ID_KEY, created); return created;
}

export function parseGlobalRanks(value: unknown): GlobalRank[] {
  if (!value || typeof value !== 'object' || !Array.isArray((value as { rankings?: unknown }).rankings)) return [];
  return (value as { rankings: unknown[] }).rankings.filter((item): item is GlobalRank => {
    if (!item || typeof item !== 'object') return false;
    const rank = item as GlobalRank;
    return Number.isSafeInteger(rank.rank) && rank.rank >= 1 && rank.rank <= 50
      && typeof rank.nickname === 'string' && [...rank.nickname].length >= 1 && [...rank.nickname].length <= 10
      && Number.isSafeInteger(rank.completed) && rank.completed >= 0 && rank.completed <= 100_000
      && typeof rank.isMine === 'boolean';
  }).slice(0, 50);
}

export async function request(path: string, init?: RequestInit) {
  const controller = new AbortController(), timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const response = await fetch(apiUrl(path), { ...init, signal: controller.signal });
    if (!response.ok) throw new Error('전체 랭킹 서버가 잠시 쉬고 있어요.');
    return await response.json() as unknown;
  } finally { clearTimeout(timeout); }
}

export async function loadGlobalRanks(playerId: string) {
  return parseGlobalRanks(await request(`/api/rankings?player_id=${encodeURIComponent(playerId)}`));
}

/** 새 접속과 접속 중 하트비트는 점수가 같아도 서버에 알려요. 저장 파일은 건드리지 않아요. */
export async function reportGlobalRank(storage: Pick<Storage, 'getItem' | 'setItem'>, playerId: string, nickname: string, completed: number) {
  if (completed <= 0 || isBlockedNickname(nickname)) return;
  const signature = JSON.stringify([nickname.trim(), completed]);
  let reports = sessions.get(storage);
  if (!reports) { reports = new Map(); sessions.set(storage, reports); }
  const old = reports.get(playerId);
  if (old?.pending) return old.pending;
  if (old?.signature === signature && Date.now() - old.sentAt < HALL_REPORT_MS) return;
  const report = { signature, sentAt: 0, pending: undefined as Promise<void> | undefined };
  reports.set(playerId, report);
  report.pending = (async () => {
    await request('/api/rankings', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ playerId, nickname, completed }) });
    report.sentAt = Date.now();
    // Rank metadata must never invalidate the local adventure if storage is full.
    try { storage.setItem(SYNC_KEY, signature); } catch { /* Next session still reports. */ }
  })();
  try { await report.pending; } catch (error) { reports.delete(playerId); throw error; }
  finally { report.pending = undefined; }
}

export async function syncGlobalRank(storage: Pick<Storage, 'getItem' | 'setItem'>, playerId: string, nickname: string, completed: number) {
  await reportGlobalRank(storage, playerId, nickname, completed);
  return loadGlobalRanks(playerId);
}
