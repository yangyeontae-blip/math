import { test } from 'node:test';
import assert from 'node:assert/strict';
import { restoreStartChoices, supportsForest } from '../src/start-session';

test('숲은 WebGL 2 화면을 만들고 연결이 살아 있을 때만 열려요', () => {
  assert.equal(supportsForest(null), false);
  assert.equal(supportsForest({ lost: true }), false);
  assert.equal(supportsForest({ lost: false }), true);
});

test('다시 열면 별명과 학년, 친구를 함께 돌려줘요', () => {
  for (const choices of [{ nickname: '', grade: 1, character: 0 }, { nickname: '숲친구', grade: 6, character: 3 }]) {
    assert.deepEqual(restoreStartChoices(JSON.stringify(choices), 4), choices);
  }
});

test('깨진 글이나 범위를 벗어난 선택은 무시해요', () => {
  for (const raw of [null, '{', 'null', '{}']) assert.equal(restoreStartChoices(raw, 4), null);
  for (const change of [{ grade: 0 }, { grade: 7 }, { grade: '3' }, { character: -1 }, { character: 4 },
    { character: 1.5 }, { nickname: 1 }, { nickname: '12345678901' }]) {
    assert.equal(restoreStartChoices(JSON.stringify({ nickname: '별', grade: 3, character: 1, ...change }), 4), null);
  }
});
