// 저장 무결성 표시(2026-12-18, 학생 제보 "저장 파일이 뜯어진다").
// 게임이 저장할 때마다 저장 글자에서 만든 짧은 표시(봉인)를 따로 적어 두고, 다시 열 때 맞는지 봐요.
// 한계: 봉인 만드는 방법도 아이 기기에 있는 코드 안에 있으니, 마음먹고 코드를 뜯어보면 흉내 낼 수 있어요.
// 그래서 이 표시는 '메모장으로 숫자만 고친' 흔한 조작을 알아채는 용도이고, 진짜 막기는 서버(명예의 전당 검사)가 해요.
// 저장 파일 구조(version)와 저장 키는 바꾸지 않아요. 봉인은 다른 키(`<저장키>-seal`)와 내려받은 파일의 덧붙은 칸에만 있어요.
type Store = Pick<Storage, 'getItem' | 'setItem'>;
export type SealState = 'ok' | 'unsealed' | 'edited';
export type SealRecord = { v: 1; h: string; level: number; berries: number; profileId: string; editedAt?: number; edits?: number };
type Progress = { level: number; berries: number; profileId: string };
const SALT = 'berry-forest-seal-2026-12';
export const SEAL_FILE_FIELD = 'berrySeal';
/** 경고를 남겨 두는 기간. 그 뒤에는 다시 'ok'로 보고해요. */
export const SEAL_EDIT_MEMORY_MS = 14 * 24 * 60 * 60 * 1000;
/** 게임 밖에서 고친 것으로 볼 만큼 큰 변화. 옛 탭이 조금 뒤처진 값을 쓰는 정상 상황은 여기에 걸리지 않아요. */
export const SEAL_LEVEL_SLACK = 50;
const berrySlack = (berries: number) => Math.max(1_000_000, berries);

/** 짧고 빠른 지문(cyrb53 두 개). 비밀 열쇠가 아니라 '바뀌었는지'만 보는 용도예요. */
export function sealHash(text: string): string {
  const one = (seed: number) => {
    let h1 = 0xdeadbeef ^ seed, h2 = 0x41c6ce57 ^ seed;
    for (let i = 0; i < text.length; i++) { const ch = text.charCodeAt(i); h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677); }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16).padStart(14, '0');
  };
  return one(7) + one(1907);
}
const sign = (raw: string) => sealHash(SALT + '|' + raw);
const sealKey = (key: string) => `${key}-seal`;
function readRecord(store: Store, key: string): SealRecord | null {
  try {
    const r = JSON.parse(store.getItem(sealKey(key)) ?? 'null') as SealRecord | null;
    return r && r.v === 1 && typeof r.h === 'string' && Number.isFinite(r.level) && Number.isFinite(r.berries) && typeof r.profileId === 'string' ? r : null;
  } catch { return null; }
}
/** 크게 늘어난 경우만 '고침'으로 봐요. 줄어들거나 조금 늘어난 건(옛 탭·다른 창) 정상으로 다뤄요. */
export function bigJump(from: Progress, to: Progress): boolean {
  return to.level > from.level + SEAL_LEVEL_SLACK || to.berries > from.berries + berrySlack(from.berries);
}
/** 저장을 읽은 직후 불러요. 봉인이 없던 옛 저장은 'unsealed'(경고 없음)예요. */
export function checkSeal(store: Store, key: string, raw: string, value: Progress): SealState {
  const record = readRecord(store, key);
  if (!record || record.profileId !== value.profileId) return 'unsealed';
  if (record.h === sign(raw)) return 'ok';
  return bigJump(record, value) ? 'edited' : 'ok';
}
/** 게임이 저장한 직후 불러요. 고친 흔적(edits·editedAt)은 같은 캐릭터인 동안 이어 적어요. */
export function writeSeal(store: Store, key: string, raw: string, value: Progress, edited = false, now = Date.now()) {
  try {
    const old = readRecord(store, key), same = old?.profileId === value.profileId;
    const edits = (same ? old?.edits ?? 0 : 0) + (edited ? 1 : 0), editedAt = edited ? now : same ? old?.editedAt : undefined;
    const record: SealRecord = { v: 1, h: sign(raw), level: value.level, berries: value.berries, profileId: value.profileId, ...(edits ? { edits } : {}), ...(editedAt ? { editedAt } : {}) };
    store.setItem(sealKey(key), JSON.stringify(record));
  } catch { /* 봉인을 못 적어도 게임 저장은 그대로예요. */ }
}
/** 명예의 전당에 함께 보내는 값. 최근 14일 안에 고친 흔적이 있으면 'edited'. */
export function sealReport(store: Store, key: string, profileId: string, now = Date.now()): SealState {
  const record = readRecord(store, key);
  if (!record || record.profileId !== profileId) return 'unsealed';
  return record.editedAt && now - record.editedAt < SEAL_EDIT_MEMORY_MS ? 'edited' : 'ok';
}

/** 내려받는 저장 파일에 봉인 칸을 덧붙여요. 옛 게임에서 불러와도 덧붙은 칸은 무시돼요. */
export function sealExport<T extends object>(save: T): T & { [SEAL_FILE_FIELD]: string } {
  return { ...save, [SEAL_FILE_FIELD]: sign(JSON.stringify(save)) };
}
/** 불러온 파일에서 봉인 칸을 떼어 내고, 파일이 내려받은 뒤 바뀌었는지 알려 줘요. 옛 파일(봉인 없음)은 'unsealed'. */
export function openSealedFile(parsed: unknown): { value: unknown; state: SealState } {
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return { value: parsed, state: 'unsealed' };
  const { [SEAL_FILE_FIELD]: seal, ...rest } = parsed as Record<string, unknown>;
  if (typeof seal !== 'string') return { value: parsed, state: 'unsealed' };
  return { value: rest, state: seal === sign(JSON.stringify(rest)) ? 'ok' : 'edited' };
}
