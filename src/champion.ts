import { AVATAR_LIMITS } from './plaza-protocol';
import { isBlockedNickname } from './nickname';
import type { Save } from './rules';

export type ChampionAppearance = { character: number; outfit: number; weapon: number; hairstyle: number; face: number; outfitLevel: number; weaponLevel: number };
export type ChampionEntry = { rank: number; nickname: string; level: number; appearance?: ChampionAppearance };
export const CHAMPION_CACHE_KEY = 'berry-forest-champion-v1';
export const CHAMPION_SPOT = { x: 3.2, z: -5.4, radius: 1.55 } as const;
const fields = ['character', 'outfit', 'weapon', 'hairstyle', 'face', 'outfitLevel', 'weaponLevel'] as const;

/** Only public game appearance is retained; no account, player ID or learning record. */
export function parseChampionAppearance(value: unknown): ChampionAppearance | null {
  if (!value || typeof value !== 'object') return null;
  const raw = value as Record<string, unknown>, result = {} as ChampionAppearance;
  for (const field of fields) {
    // Personal weapons support +10, beyond the compact plaza protocol's +3 display.
    const n = raw[field], max = field === 'weaponLevel' ? 11 : field === 'outfitLevel' ? 3 : AVATAR_LIMITS[field];
    if (!Number.isSafeInteger(n) || Number(n) < 0 || Number(n) >= max) return null;
    result[field] = Number(n);
  }
  return result;
}
export function championAppearance(s: Save): ChampionAppearance {
  return { character: s.character, outfit: s.outfit, weapon: s.weapon, hairstyle: s.hairstyle, face: s.face, outfitLevel: s.outfits[s.outfit] ?? 0, weaponLevel: s.weapons[s.weapon] ?? 0 };
}
/** null means a broken response; [] means a successfully received empty board. */
export function parseChampionBoard(value: unknown): ChampionEntry[] | null {
  if (!value || typeof value !== 'object') return null;
  const board = value as { metric?: unknown; entries?: unknown };
  if (board.metric !== 'level' || !Array.isArray(board.entries) || board.entries.length > 200) return null;
  const result: ChampionEntry[] = [];
  for (const raw of board.entries) {
    if (!raw || typeof raw !== 'object') return null;
    const e = raw as ChampionEntry;
    if (!Number.isSafeInteger(e.rank) || e.rank < 1 || e.rank > 10000 || !Number.isSafeInteger(e.level) || e.level < 1 || e.level > 100000
      || typeof e.nickname !== 'string' || e.nickname !== e.nickname.trim() || [...e.nickname].length < 1 || [...e.nickname].length > 10
      || /[<>\u0000-\u001f\u007f]/.test(e.nickname) || isBlockedNickname(e.nickname)) return null;
    const appearance = parseChampionAppearance(e.appearance);
    result.push({ rank: e.rank, nickname: e.nickname, level: e.level, ...(appearance ? { appearance } : {}) });
  }
  // Preserve server order among tied first places, so every client honours the same statue.
  result.sort((a, b) => a.rank - b.rank);
  if (result.length && result[0].rank !== 1) return null;
  return result.slice(0, 3);
}
export function readChampionCache(storage: Pick<Storage, 'getItem'>): ChampionEntry[] {
  try { return parseChampionBoard(JSON.parse(storage.getItem(CHAMPION_CACHE_KEY) ?? 'null')) ?? []; } catch { return []; }
}
export function writeChampionCache(storage: Pick<Storage, 'setItem'>, entries: ChampionEntry[]) {
  try { storage.setItem(CHAMPION_CACHE_KEY, JSON.stringify({ metric: 'level', entries })); } catch { /* Memory still holds the last board if storage is full. */ }
}
