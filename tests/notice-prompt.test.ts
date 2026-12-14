import test from 'node:test';
import assert from 'node:assert/strict';
import {shouldPromptNotice, markNoticesRead, resetNoticePromptSession, newestNoticeId, NOTICE_READ_KEY} from '../src/notice-prompt.ts';
import type {VillageNotice} from '../src/notices.ts';
const n = (id: string, publishedAt: string, pinned = false): VillageNotice => ({id, title: id, publishedAt, body: '', pinned});
const mem = () => { const m = new Map<string, string>(); return {getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v)}; };
test('읽지 않은 공지가 있으면 안내하고, 없으면 안 한다', () => {
  resetNoticePromptSession();
  const store = mem();
  assert.equal(shouldPromptNotice(store, [n('a', '2026-12-01')]), true);
  assert.equal(shouldPromptNotice(store, []), false);
});
test('읽은 뒤 재접속하면 안 뜨고, 새 공지가 올라오면 다시 뜬다', () => {
  const store = mem(); const old = [n('a', '2026-12-01')];
  markNoticesRead(store, old);
  assert.equal(store.getItem(NOTICE_READ_KEY), 'a');
  assert.equal(shouldPromptNotice(store, old), false);
  const next = [...old, n('b', '2026-12-14')];
  assert.equal(newestNoticeId(next), 'b');
  assert.equal(shouldPromptNotice(store, next), true);
  markNoticesRead(store, next);
  assert.equal(shouldPromptNotice(store, next), false);
});
test('저장소를 못 써도 오류 없이 동작한다', () => {
  const broken = {getItem: () => { throw new Error('x'); }, setItem: () => { throw new Error('x'); }};
  assert.equal(shouldPromptNotice(broken, [n('a', '2026-12-01')]), true);
  assert.doesNotThrow(() => markNoticesRead(broken, [n('a', '2026-12-01')]));
});
