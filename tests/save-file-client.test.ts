// 2026-12-20 잠근 저장 파일(게임 쪽): 서버가 안 되면 평문 파일을 만들지 않고, 서버 판정을 아이 말로 옮기고, 거래 뒤 순번 올리기를 잊지 않아요.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { packSaveFile, openSaveFile, bumpSaveFile, flushPendingBumps, looksSealed, BUMP_KEY, BUMP_PENDING_KEY } from '../src/save-file';
const ID = '12345678-1234-1234-1234-123456789abc', TOKEN = 'e'.repeat(64);
const file = { berryforest: 1 as const, v: 2 as const, data: 'QUJD' };
const memory = () => { const m = new Map<string, string>(); return { m, getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, v); }, removeItem: (k: string) => { m.delete(k); } }; };
const answer = (body: unknown, status = 200) => (async () => Response.json(body, { status })) as unknown as typeof fetch;
const down = (async () => { throw new TypeError('offline'); }) as unknown as typeof fetch;

test('no internet or a broken server means no file at all (never a plain save)', async () => {
  assert.equal(await packSaveFile({ profileId: ID }, memory(), down), null);
  assert.equal(await packSaveFile({ profileId: ID }, memory(), answer({ error: 'x' }, 503)), null);
  assert.equal(await packSaveFile({ profileId: ID }, memory(), answer({ ok: true, file: { level: 3 }, serial: 1 })), null, '잠그지 않은 내용은 받지 않아요');
});

test('a packed file keeps the bump key for this character only', async () => {
  const store = memory(), r = await packSaveFile({ profileId: ID }, store, answer({ ok: true, file, serial: 4, bump: TOKEN }));
  assert.deepEqual(r, { file, serial: 4 });
  assert.deepEqual(JSON.parse(store.getItem(BUMP_KEY)!), { [ID]: TOKEN });
});

test('server answers become the kind the game shows to children', async () => {
  assert.deepEqual(await openSaveFile({ nickname: '옛파일' }, { fetcher: down }), { kind: 'plain' });
  assert.deepEqual(await openSaveFile(file, { fetcher: down, store: memory() }), { kind: 'offline' });
  assert.deepEqual(await openSaveFile(file, { fetcher: answer({ ok: false, reason: 'edited' }), store: memory() }), { kind: 'edited' });
  assert.deepEqual(await openSaveFile(file, { fetcher: answer({ ok: false, reason: 'stale' }), store: memory() }), { kind: 'stale' });
  assert.deepEqual(await openSaveFile(file, { fetcher: answer({ error: 'x' }, 403), operatorToken: TOKEN }), { kind: 'denied' });
  const store = memory(), ok = await openSaveFile(file, { fetcher: answer({ ok: true, save: { profileId: ID, nickname: '가져온' }, serial: 2, bump: TOKEN }), store });
  assert.equal(ok.kind, 'ok'); assert.deepEqual(JSON.parse(store.getItem(BUMP_KEY)!), { [ID]: TOKEN });
  assert.equal(looksSealed({ ...file }), true); assert.equal(looksSealed({ nickname: 'x' }), false);
});

test('after a trade the bump is sent; if offline it waits and is sent next time', async () => {
  const store = memory(); store.setItem(BUMP_KEY, JSON.stringify({ [ID]: TOKEN }));
  const sent: unknown[] = [], ok = (async (_u: URL, init: RequestInit) => { sent.push(JSON.parse(String(init.body))); return Response.json({ ok: true, serial: 3 }); }) as unknown as typeof fetch;
  assert.equal(await bumpSaveFile(ID, store, down), false);
  assert.deepEqual(JSON.parse(store.getItem(BUMP_PENDING_KEY)!), [ID]);
  await flushPendingBumps(store, ok);
  assert.deepEqual(sent, [{ profileId: ID, token: TOKEN }]); assert.equal(store.getItem(BUMP_PENDING_KEY), null);
  // 파일을 한 번도 받은 적 없는 캐릭터는 보낼 것이 없어요.
  assert.equal(await bumpSaveFile('aaaaaaaa-1234-1234-1234-123456789abc', store, ok), true); assert.equal(sent.length, 1);
});
