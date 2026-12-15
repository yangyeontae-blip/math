import assert from 'node:assert/strict';
import test from 'node:test';
import { newSave, WEAPONS, PETS } from '../src/rules.ts';
import { GIFT_PHRASES, GIFT_RULES, applyGiftIn, applyGiftOut, checkGiftOut, giftFee, giftableItems, parseGiftPayload } from '../src/mail-gift.ts';
// 서버 파일은 타입 선언 없는 .mjs라 동적으로 불러와요.
const mailboxPath: string = '../realtime/mailbox.mjs';
const { Mailbox, dayKey } = (await import(mailboxPath)) as { Mailbox: any; dayKey: (n: number) => string };

const save = () => { const s = newSave('베리', 0, 3); s.level = 10; s.berries = 5000; s.weapons[2] = 3; s.pets[3] = true; s.potions.stock[0] = 2; return s; };

test('선물 모양 검사: 정해진 베리 금액이거나 물건 한 개, 그 밖은 거절', () => {
  assert.deepEqual(parseGiftPayload({ berries: 100, item: null }), { berries: 100, item: null });
  assert.equal(parseGiftPayload({ berries: 77, item: null }), null);
  assert.equal(parseGiftPayload({ berries: -100, item: null }), null);
  assert.equal(parseGiftPayload({ berries: 100, item: { kind: 'pet', id: 3, level: 0 } }), null);
  assert.equal(parseGiftPayload({ berries: 0, item: { kind: 'sword', id: 1, level: 0 } }), null);
  assert.equal(parseGiftPayload({ berries: 0, item: { kind: 'weapon', id: 0, level: 0 } }), null);
  assert.equal(parseGiftPayload({ berries: 0, item: { kind: 'weapon', id: 30, level: 0 } }), null);
  assert.equal(parseGiftPayload({ berries: 0, item: { kind: 'pet', id: 99999, level: 0 } }), null);
  assert.ok(parseGiftPayload({ berries: 0, item: { kind: 'weapon', id: 2, level: 3 } }));
});

test('카드 문구는 목록에서만 고르고 뭔가를 달라는 말이 없다', () => {
  assert.ok(GIFT_PHRASES.length >= 6);
  for (const p of GIFT_PHRASES) assert.doesNotMatch(p.text, /주세요|줘요|달라|보내 줘|바꿔|거래|교환|돈|[0-9]{3,}/);
});

test('수수료는 가치의 5%이고 보내면 내 저장에서 빠진다. 받으면 들어온다', () => {
  const s = save();
  assert.equal(giftFee({ berries: 100, item: null }), 5);
  assert.equal(giftFee({ berries: 50, item: null }), 3);
  assert.equal(checkGiftOut(s, { berries: 500, item: null }), null);
  applyGiftOut(s, { berries: 500, item: null }); assert.equal(s.berries, 5000 - 500 - 25);
  const r = save(); assert.equal(applyGiftIn(r, { berries: 200, item: null }), '200베리를 받았어요!'); assert.equal(r.berries, 5200);
});

test('쓰고 있는 것·없는 것·레벨 부족·베리 부족은 보내기 전에 막는다', () => {
  const s = save(); s.weapon = 2;
  assert.match(checkGiftOut(s, { berries: 0, item: { kind: 'weapon', id: 2, level: 3 } })!, /쓰고 있어서/);
  assert.match(checkGiftOut(s, { berries: 0, item: { kind: 'weapon', id: 9, level: 0 } })!, /가지고 있지 않아요/);
  s.level = 4; assert.match(checkGiftOut(s, { berries: 50, item: null })!, /5레벨/);
  const poor = save(); poor.berries = 52; assert.match(checkGiftOut(poor, { berries: 50, item: null })!, /모자라요/);
  assert.equal(giftableItems(save()).some(i => i.kind === 'weapon' && i.id === 0), false);
});

test('물건 선물: 보내면 가방에서 빠지고 받으면 들어온다. 이미 있으면 베리로 바꿔 준다', () => {
  const a = save(), b = save(); delete b.weapons[2]; delete b.pets[3];
  const w = { berries: 0, item: { kind: 'weapon' as const, id: 2, level: 3 } }, p = { berries: 0, item: { kind: 'pet' as const, id: 3, level: 0 } };
  applyGiftOut(a, w); applyGiftOut(a, p); assert.equal(a.weapons[2], undefined); assert.equal(a.pets[3], undefined);
  applyGiftIn(b, w); applyGiftIn(b, p); assert.equal(b.weapons[2], 3); assert.equal(b.pets[3], true); assert.ok(b.discoveries.pets.includes(3));
  const before = b.berries; assert.match(applyGiftIn(b, p), /바꿔 드렸어요/); assert.equal(b.berries, before + Math.floor(PETS[3].price * 0.4));
  assert.ok(WEAPONS[2]);
});

// ---- 서버 규칙(가짜 저장소) ----
class Mem { m = new Map<string, unknown>(); async get(k: string) { const v = this.m.get(k); return v === undefined ? undefined : structuredClone(v); } async put(k: string, v: unknown) { this.m.set(k, structuredClone(v)); } async delete(k: string) { this.m.delete(k); } async list({ prefix }: { prefix: string }) { return new Map([...this.m].filter(([k]) => k.startsWith(prefix)).sort(([a], [b]) => a < b ? -1 : 1)); } }
const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
function world() {
  let now = Date.UTC(2026, 11, 16, 3); const mem = new Mem(); let seed = 0;
  const box = new Mailbox(mem, () => now, () => Uint8Array.from({ length: 6 }, (_, i) => (seed * 11 + i * 5) % 251));
  const call = async (n: number, body: Record<string, unknown>) => { seed = n; return box.handle(id(n), body) as Promise<any>; };
  return { call, mem, advance: (ms: number) => { now += ms; }, now: () => now };
}
const req = (n: number) => `10000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
async function two(w: ReturnType<typeof world>) {
  const a = await w.call(1, { action: 'register', nickname: '보내는이', level: 20 }), b = await w.call(2, { action: 'register', nickname: '받는이', level: 3 });
  w.advance(GIFT_RULES.minAccountAgeMs + 1000);
  return { a, b };
}
const gift = (w: ReturnType<typeof world>, from: number, to: string, n: number, berries = 100, extra = {}) =>
  w.call(from, { action: 'send', to, phrase: 'thanks', requestId: req(n), payload: { berries, item: null }, fee: giftFee({ berries, item: null }), ...extra });

test('서버: 보내기→받은 편지함→열기→한 번만, 같은 요청 번호는 두 번 보내지 않는다', async () => {
  const w = world(), { a, b } = await two(w);
  assert.match(a.code, /^[A-Z0-9]{6}$/); assert.notEqual(a.code, b.code);
  const r = await gift(w, 1, b.code, 1); assert.equal(r.ok, true);
  const again = await gift(w, 1, b.code, 1); assert.equal(again.giftId, r.giftId);
  const inbox = await w.call(2, { action: 'inbox', nickname: '받는이', level: 3 });
  assert.equal(inbox.gifts.length, 1); assert.equal(inbox.gifts[0].fromNick, '보내는이'); assert.equal(inbox.gifts[0].payload.berries, 100);
  const open = await w.call(2, { action: 'open', giftId: r.giftId }); assert.equal(open.ok, true); assert.equal(open.payload.berries, 100);
  const sent = await w.call(1, { action: 'inbox', nickname: '보내는이', level: 20 }); assert.equal(sent.sent[0].state, 'opened'); assert.equal(sent.limits.sendsLeft, GIFT_RULES.dailySends - 1);
  assert.equal((await w.call(1, { action: 'open', giftId: r.giftId })).error, 'gone');
});

test('서버: 낮은 레벨·새 계정·나에게·없는 번호·틀린 수수료·자유 문구는 거절', async () => {
  const w = world(); const a = await w.call(1, { action: 'register', nickname: '새친구', level: 20 }), b = await w.call(2, { action: 'register', nickname: '받는이', level: 3 });
  assert.equal((await gift(w, 1, b.code, 1)).error, 'new_account');
  w.advance(GIFT_RULES.minAccountAgeMs + 1);
  assert.equal((await gift(w, 1, a.code, 2)).error, 'self');
  assert.equal((await gift(w, 1, 'ZZZZZZ', 3)).error, 'not_found');
  assert.equal((await gift(w, 1, b.code, 4, 100, { fee: 1 })).error, 'fee');
  assert.equal((await gift(w, 1, b.code, 5, 100, { phrase: '너도 베리 줘' })).error, 'input');
  assert.equal((await gift(w, 1, b.code, 6, 77)).error, 'input');
  assert.equal((await gift(w, 2, a.code, 7)).error, 'level');
  assert.equal((await gift(w, 1, b.code, 8)).ok, true);
});

test('서버: 하루 보내기·같은 사람 반복·하루 가치 한도, 날이 바뀌면 다시', async () => {
  const w = world(), { b } = await two(w);
  const c = await w.call(3, { action: 'register', nickname: '셋째', level: 8 }), d = await w.call(4, { action: 'register', nickname: '넷째', level: 8 });
  assert.equal((await gift(w, 1, b.code, 1)).ok, true); assert.equal((await gift(w, 1, b.code, 2)).ok, true);
  assert.equal((await gift(w, 1, b.code, 3)).error, 'pair_daily');
  assert.equal((await gift(w, 1, c.code, 4, 300)).ok, true); assert.equal((await gift(w, 1, d.code, 5, 300)).ok, true);
  assert.equal((await gift(w, 1, c.code, 6, 500)).error, 'daily_value');
  assert.equal((await gift(w, 1, d.code, 7, 50)).ok, true);
  assert.equal((await gift(w, 1, c.code, 8, 50)).error, 'daily_sends');
  w.advance(24 * 3600_000); assert.notEqual(dayKey(w.now()), dayKey(w.now() - 24 * 3600_000));
  assert.equal((await gift(w, 1, c.code, 9, 50)).ok, true);
});

test('서버: 받는 사람이 막으면 보낼 수 없고(이유는 같은 문장), 신고하면 기록되고 자동으로 막힌다', async () => {
  const w = world(), { a, b } = await two(w);
  const r = await gift(w, 1, b.code, 1);
  assert.equal((await w.call(2, { action: 'report', giftId: r.giftId })).ok, true);
  assert.equal((await gift(w, 1, b.code, 2)).error, 'cannot');
  const reports = await new Mailbox(w.mem).reports(); assert.equal(reports.reports.length, 1); assert.equal(reports.reports[0].fromNick, '보내는이');
  const view = await w.call(2, { action: 'inbox', nickname: '받는이', level: 3 }); assert.equal(view.blocked[0].code, a.code);
  await w.call(2, { action: 'unblock', code: a.code });
  assert.equal((await gift(w, 1, b.code, 3)).ok, true);
});

test('서버: 열지 않은 선물은 14일 뒤 보낸 사람에게 돌아가고, 받는 사람은 더 열 수 없다', async () => {
  const w = world(), { b } = await two(w);
  const r = await gift(w, 1, b.code, 1, 200);
  w.advance(GIFT_RULES.expireMs + 1000);
  assert.equal((await w.call(2, { action: 'open', giftId: r.giftId })).error, 'gone');
  const back = await w.call(1, { action: 'inbox', nickname: '보내는이', level: 20 });
  assert.equal(back.gifts.length, 1); assert.equal(back.gifts[0].returned, true); assert.equal(back.gifts[0].payload.berries, 200); assert.equal(back.sent[0].state, 'returned');
  const open = await w.call(1, { action: 'open', giftId: back.gifts[0].id }); assert.equal(open.ok, true);
});

test('서버: 받는 사람 하루 한도와 보관 칸이 차면 더 못 받는다(다른 계정 여럿이 몰아줘도)', async () => {
  const w = world(); const target = await w.call(99, { action: 'register', nickname: '목표', level: 3 });
  for (let n = 1; n <= GIFT_RULES.recipientDaily + 1; n++) await w.call(n, { action: 'register', nickname: '친구' + n, level: 9 });
  w.advance(GIFT_RULES.minAccountAgeMs + 1);
  for (let n = 1; n <= GIFT_RULES.recipientDaily; n++) assert.equal((await gift(w, n, target.code, n)).ok, true, 'n=' + n);
  assert.equal((await gift(w, GIFT_RULES.recipientDaily + 1, target.code, 50)).error, 'cannot');
});

test('서버: 기기 번호가 틀리거나 우체통을 열지 않은 채로는 아무것도 못 한다. 1분에 30번이 넘으면 쉬게 한다', async () => {
  const w = world(); await two(w);
  assert.equal((await new Mailbox(w.mem).handle('not-an-id', { action: 'inbox' }) as any).ok, false);
  assert.equal((await w.call(55, { action: 'send' })).error, 'register');
  let last: any; for (let i = 0; i < 32; i++) last = await w.call(1, { action: 'lookup', q: '받는이' });
  assert.equal(last.error, 'rate');
});

test('서버: 닉네임으로 찾으면 번호가 함께 나오고 번호로도 찾는다. 나쁜 말 닉네임은 열 수 없다', async () => {
  const w = world(), { b } = await two(w);
  assert.deepEqual((await w.call(1, { action: 'lookup', q: '받는이' })).matches.map((m: any) => m.code), [b.code]);
  assert.equal((await w.call(1, { action: 'lookup', q: b.code.toLowerCase() })).matches[0].nickname, '받는이');
  assert.equal((await w.call(9, { action: 'register', nickname: '시발', level: 1 })).error, 'input');
});
