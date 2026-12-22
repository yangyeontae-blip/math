import { test } from 'node:test';
import assert from 'node:assert/strict';
import { handleDonation, DONATION_MAX } from '../worker/donation.js';
// 기부함이 열려 있던 날로 고정해요. 실제 날짜를 쓰면 12월 26일부터 이 시험이 모두 실패해요.
const OPEN = Date.parse('2026-12-20T12:00:00+09:00');

const origin = 'https://yangyeontae-blip.github.io';
const cors = request => request.headers.get('origin') === origin ? { 'access-control-allow-origin': origin } : {};
const json = (request, value, status = 200) => new Response(JSON.stringify(value), { status, headers: { 'content-type': 'application/json', ...cors(request) } });
const tools = (limited = false) => ({ json, corsHeaders: cors, rateLimited: () => limited });
const id = n => `12345678-1234-4234-8234-${String(n).padStart(12, '0')}`;
const post = (body, from = origin) => new Request('https://berry.example/api/donation', { method: 'POST', headers: { origin: from, 'content-type': 'application/json' }, body: JSON.stringify(body) });
const get = () => new Request('https://berry.example/api/donation', { headers: { origin } });

function fakeDb() {
  const box = { total: 0, gifts: 0 }, gifts = new Map(), seen = [];
  return { box, gifts, seen, prepare(sql) { return { bind: (...args) => ({
    run: async () => { seen.push({ sql, args });
      if (sql.startsWith('INSERT OR IGNORE INTO donation_gifts')) { if (gifts.has(args[0])) return { meta: { changes: 0 } }; gifts.set(args[0], args[1]); return { meta: { changes: 1 } }; }
      if (sql.startsWith('INSERT INTO donation_box')) { box.total += args[0]; box.gifts += 1; }
      return { meta: { changes: 1 } }; },
  }), first: async () => (box.gifts ? { ...box } : null) }; } };
}

test('donation box starts at zero and adds each gift once', async () => {
  const DB = fakeDb(), env = { DB };
  assert.deepEqual(await (await handleDonation(get(), env, tools(), OPEN)).json(), { total: 0, gifts: 0 });
  assert.deepEqual(await (await handleDonation(post({ amount: 300, requestId: id(1) }), env, tools(), OPEN)).json(), { ok: true, total: 300, gifts: 1 });
  assert.deepEqual(await (await handleDonation(post({ amount: 300, requestId: id(1) }), env, tools(), OPEN)).json(), { ok: true, total: 300, gifts: 1 });
  assert.deepEqual(await (await handleDonation(post({ amount: 50, requestId: id(2) }), env, tools(), OPEN)).json(), { ok: true, total: 350, gifts: 2 });
  assert.ok(DB.seen.every(row => !JSON.stringify(row).includes('nickname')));
});

test('donation box rejects bad amounts, other sites, floods and a missing database', async () => {
  assert.equal(DONATION_MAX, 1_000_000_000);
  const env = { DB: fakeDb() };
  for (const body of [{ amount: 0, requestId: id(3) }, { amount: 1.5, requestId: id(3) }, { amount: DONATION_MAX + 1, requestId: id(3) }, { amount: '10', requestId: id(3) }, { amount: 10, requestId: 'x' }]) assert.equal((await handleDonation(post(body), env, tools(), OPEN)).status, 400);
  assert.equal((await handleDonation(post({ amount: 10, requestId: id(4) }, 'https://other.example'), env, tools(), OPEN)).status, 403);
  assert.equal((await handleDonation(post({ amount: 10, requestId: id(4) }), env, tools(true), OPEN)).status, 429);
  assert.equal((await handleDonation(get(), {}, tools(), OPEN)).status, 503);
  assert.equal(env.DB.box.total, 0);
  assert.equal((await handleDonation(post({ amount: DONATION_MAX, requestId: id(5) }), env, tools(), OPEN)).status, 200);
  assert.equal(env.DB.box.total, 1_000_000_000);
  assert.equal((await handleDonation(post({ amount: 100_000_000, requestId: id(6) }), env, tools(), OPEN)).status, 200);
});

test('donation box stops taking berries after Christmas but still shows the total', async () => {
  const { DONATION_END } = await import('../worker/donation.js');
  const env = { DB: fakeDb() };
  await handleDonation(post({ amount: 70, requestId: id(9) }), env, tools(), DONATION_END - 1);
  const closed = await handleDonation(post({ amount: 5, requestId: id(10) }), env, tools(), DONATION_END);
  assert.equal(closed.status, 410);
  assert.deepEqual(await closed.json(), { error: '기부함은 크리스마스(12월 25일)까지만 열려 있었어요.', closed: true, total: 70, gifts: 1 });
  assert.deepEqual(await (await handleDonation(get(), env, tools(), DONATION_END + 1)).json(), { total: 70, gifts: 1 });
});
