// 새 집(yeontae.com)으로 이사해도 아이디 보관·의견·커뮤니티 서버가 그 주소를 받아 줘야 해요(12/19 실제 서버는 403이었어요).
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {handleAccounts} from '../worker/accounts.js';
import {KNOWN_ADDRESSES} from '../src/home-address.ts';

test('주소 4곳 모두 아이디 보관 서버 사전 요청을 통과해요', async () => {
  for (const a of KNOWN_ADDRESSES) {
    const origin = new URL(a.url).origin;
    const r = await handleAccounts(new Request('https://game.test/api/account/login', {method: 'OPTIONS', headers: {origin}}), {});
    assert.equal(r.status, 204, origin);
    assert.equal(r.headers.get('access-control-allow-origin'), origin);
  }
});

test('의견·커뮤니티 서버 허용 목록에도 새 집이 있어요', () => {
  for (const file of ['../worker/feedback.js', '../server/community.js', '../worker/index.js', '../realtime/index.mjs'])
    assert.match(readFileSync(new URL(file, import.meta.url), 'utf8'), /'https:\/\/yeontae\.com'/, file);
});
