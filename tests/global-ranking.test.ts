import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getGlobalPlayerId, parseGlobalRanks, reportGlobalRank, syncGlobalRank } from '../src/global-ranking.ts';
import { HALL_REPORT_MS } from '../src/hall.ts';

class MemoryStorage {
  values = new Map<string, string>();
  getItem(key: string) { return this.values.get(key) ?? null; }
  setItem(key: string, value: string) { this.values.set(key, value); }
}

test('global ranking parser keeps only safe top-fifty rows', () => {
  const parsed = parseGlobalRanks({ rankings: [
    { rank: 1, nickname: '별이', completed: 12, isMine: true },
    { rank: 0, nickname: '<script>', completed: -1, isMine: false },
  ] });
  assert.deepEqual(parsed, [{ rank: 1, nickname: '별이', completed: 12, isMine: true }]);
  assert.deepEqual(parseGlobalRanks({ rankings: 'wrong' }), []);
});

test('a device keeps one anonymous player id', () => {
  const storage = new MemoryStorage();
  const first = getGlobalPlayerId(storage as unknown as Storage), second = getGlobalPlayerId(storage as unknown as Storage);
  assert.equal(first, second); assert.match(first, /^[a-zA-Z0-9-]{16,64}$/);
});

test('unchanged global score is submitted once but rankings still refresh', async () => {
  const storage = new MemoryStorage(), calls: string[] = [], originalFetch = globalThis.fetch;
  globalThis.fetch = async (_input, init) => {
    calls.push(init?.method ?? 'GET');
    return new Response(JSON.stringify({ rankings: [{ rank: 1, nickname: '별이', completed: 3, isMine: true }] }), { status: 200, headers: { 'content-type': 'application/json' } });
  };
  try {
    await syncGlobalRank(storage as unknown as Storage, 'device-1234567890', '별이', 3);
    await syncGlobalRank(storage as unknown as Storage, 'device-1234567890', '별이', 3);
    assert.deepEqual(calls, ['POST', 'GET', 'GET']);
  } finally { globalThis.fetch = originalFetch; }
});

test('unchanged global scores heartbeat and a new session reports despite persisted sync metadata', async t => {
  const storage = new MemoryStorage(), calls: string[] = []; let now = Date.parse('2026-12-04T03:00:00Z');
  t.mock.method(Date, 'now', () => now);
  t.mock.method(globalThis, 'fetch', async (_input: unknown, init?: RequestInit) => {
    calls.push(init?.method ?? 'GET'); return new Response(JSON.stringify({ok: true}));
  });
  const report = () => reportGlobalRank(storage, 'device-1234567890', '별이', 3);
  await Promise.all([report(), report()]); assert.deepEqual(calls, ['POST']);
  now += HALL_REPORT_MS - 1; await report(); assert.equal(calls.length, 1);
  now++; await report(); assert.equal(calls.length, 2);
  const reconnected = {getItem: storage.getItem.bind(storage), setItem: storage.setItem.bind(storage)};
  await reportGlobalRank(reconnected, 'device-1234567890', '별이', 3); assert.equal(calls.length, 3);
  await reportGlobalRank(storage, 'device-no-score-123', '별이', 0); assert.equal(calls.length, 3);
});

test('failed heartbeat can retry and successful online activity survives denied local rank metadata', async t => {
  const storage = {getItem: () => null, setItem: () => {throw Error('denied');}}; let calls = 0;
  t.mock.method(globalThis, 'fetch', async () => {
    if (++calls === 1) throw Error('offline');
    return new Response(JSON.stringify({ok: true}));
  });
  await assert.rejects(reportGlobalRank(storage, 'device-1234567890', '별이', 3), /offline/);
  await assert.doesNotReject(reportGlobalRank(storage, 'device-1234567890', '별이', 3));
  assert.equal(calls, 2);
});
