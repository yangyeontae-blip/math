// 우체통 선물 보관함과 이야기하는 쪽(2026-12-16). 서버가 꺼져 있거나 옛 버전이어도 게임은 '준비 중'만 보여 주고 깨지지 않아요.
import { PLAZA_ENDPOINT } from './plaza-endpoint';
import { plazaDeviceIdentity } from './plaza-operator';
import { applyGiftIn, applyGiftOut, checkGiftOut, giftErrorText, giftFee, parseGiftPayload, type GiftPayload } from './mail-gift';
import type { Save } from './rules';
import { bumpSaveFile } from './save-file';

export const MAIL_URL = PLAZA_ENDPOINT.replace(/^wss:/, 'https:') + '/mail';
const STATE_KEY = 'berry-forest-mail-v1';

export type MailGift = { id: string; fromNick: string; phrase: string | null; payload: GiftPayload; sentAt: number; state: 'new' | 'opened'; returned: boolean };
export type MailSent = { id: string; toNick: string; phrase: string; payload: GiftPayload; sentAt: number; state: 'sent' | 'opened' | 'returned' | 'gone' };
export type MailView = {
  ok: true; code: string; nickname: string; gifts: MailGift[]; sent: MailSent[];
  limits: { sendsLeft: number; valueLeft: number; minLevel: number; readyAt: number };
  blocked: { code: string; nickname: string }[];
};
export type MailFail = { ok: false; error: string; message?: string };
type PendingSend = { requestId: string; to: string; phrase: string; payload: GiftPayload; fee: number; at: number };
type LocalState = { applied: string[]; pending: PendingSend[] };

type Store = Pick<Storage, 'getItem' | 'setItem'>;
export function loadMailState(store: Store = localStorage): LocalState {
  try {
    const v = JSON.parse(store.getItem(STATE_KEY) ?? 'null');
    return { applied: Array.isArray(v?.applied) ? v.applied.filter((x: unknown) => typeof x === 'string').slice(-200) : [], pending: Array.isArray(v?.pending) ? v.pending.filter((p: PendingSend) => p && typeof p.requestId === 'string' && parseGiftPayload(p.payload)).slice(-5) : [] };
  } catch { return { applied: [], pending: [] }; }
}
export function saveMailState(v: LocalState, store: Store = localStorage) { try { store.setItem(STATE_KEY, JSON.stringify({ applied: v.applied.slice(-200), pending: v.pending.slice(-5) })); } catch { /* 저장 공간이 막혀도 게임은 계속돼요 */ } }

export type MailFetch = (url: string, init: RequestInit) => Promise<Response>;
/** 서버에 한 번 묻기. 연결이 안 되면 error: 'unavailable'. */
export async function mailCall<T extends object = Record<string, unknown>>(action: string, body: Record<string, unknown> = {}, fetcher: MailFetch = fetch, identity = plazaDeviceIdentity()): Promise<(T & { ok: true }) | MailFail> {
  try {
    const controller = new AbortController(), timer = setTimeout(() => controller.abort(), 8000);
    const res = await fetcher(MAIL_URL, { method: 'POST', signal: controller.signal, headers: { 'content-type': 'application/json', authorization: 'Bearer ' + identity }, body: JSON.stringify({ action, ...body }) });
    clearTimeout(timer);
    const data = await res.json();
    return data && typeof data === 'object' && 'ok' in data ? data : { ok: false, error: 'unavailable' };
  } catch { return { ok: false, error: 'unavailable' }; }
}

export const mailOpen = (s: Save, call = mailCall) => call<MailView>('inbox', { nickname: s.nickname, level: s.level });

/** 선물 보내기. 서버가 받아 줘야 내 저장에서 빼요. 연결이 끊겨 확인하지 못하면 요청 번호를 남겨 두었다가 다음에 같은 번호로 다시 물어봐요(두 번 보내지지 않아요). */
export async function sendGift(s: Save, to: string, phrase: string, payload: GiftPayload, call = mailCall, store: Store = localStorage): Promise<{ ok: true; toNick: string; fee: number } | MailFail> {
  const problem = checkGiftOut(s, payload); if (problem) return { ok: false, error: 'local', message: problem };
  const state = loadMailState(store), pending: PendingSend = { requestId: crypto.randomUUID(), to, phrase, payload, fee: giftFee(payload), at: Date.now() };
  state.pending.push(pending); saveMailState(state, store);
  return finishSend(s, pending, call, store);
}
async function finishSend(s: Save, p: PendingSend, call: typeof mailCall, store: Store) {
  const r = await call<{ toNick: string }>('send', { to: p.to, phrase: p.phrase, payload: p.payload, requestId: p.requestId, fee: p.fee, nickname: s.nickname, level: s.level });
  const state = loadMailState(store);
  // 2026-12-20: 선물을 보낸 뒤에는 그 전에 받아 둔 저장 파일이 '옛 파일'이 돼요(되돌려 두 배 만들기 막기).
  if (r.ok) { applyGiftOut(s, p.payload); void bumpSaveFile(s.profileId); state.pending = state.pending.filter(x => x.requestId !== p.requestId); saveMailState(state, store); return { ok: true as const, toNick: r.toNick, fee: p.fee }; }
  if (r.error !== 'unavailable') { state.pending = state.pending.filter(x => x.requestId !== p.requestId); saveMailState(state, store); }
  return r;
}
/** 우체통을 열 때마다: 앞서 연결이 끊겼던 보내기를 같은 번호로 마저 확인해요. 끝낸 개수를 돌려줘요. */
export async function settlePending(s: Save, call = mailCall, store: Store = localStorage): Promise<number> {
  let done = 0;
  for (const p of loadMailState(store).pending) { const r = await finishSend(s, p, call, store); if (r.ok) done++; else if (r.error === 'unavailable') break; }
  return done;
}

/** 받은 선물 열기. 같은 선물을 두 번 내 저장에 넣지 않도록 받은 번호를 기억해요. */
export async function openGift(s: Save, gift: MailGift, call = mailCall, store: Store = localStorage): Promise<{ ok: true; message: string; already: boolean } | MailFail> {
  const state = loadMailState(store);
  const r = await call<{ payload: GiftPayload }>('open', { giftId: gift.id });
  if (!r.ok) return r;
  const payload = parseGiftPayload(r.payload); if (!payload) return { ok: false, error: 'gone' };
  if (state.applied.includes(gift.id)) return { ok: true, message: '이미 받은 선물이에요.', already: true };
  const message = applyGiftIn(s, payload);
  state.applied.push(gift.id); saveMailState(state, store);
  return { ok: true, message, already: false };
}
export { giftErrorText };
