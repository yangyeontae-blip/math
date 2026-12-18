import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newSave, applyTeacherCode, TEACHER_CODE_HASH, SHINBI_STAR_PET_ID } from '../src/rules';
import { sha256Hex } from '../src/sha256';

// 이 테스트들은 "건드리면 안 되는 기존 동작"을 고정해요. 바꾸려면 CLAUDE.md의 Protected behaviors를 먼저 확인하고 사용자 허락을 받으세요.

test('protected: the classroom teacher code is still "teacher"', () => {
  assert.equal(TEACHER_CODE_HASH, sha256Hex('teacher'));
  const s = newSave('선생님', 0); applyTeacherCode(s, 'teacher');
  assert.equal(s.teacherMode, true); assert.equal(s.berries, 1_000_000);
});

test('protected: public level, money and star codes stay removed (teacher decision 2026-12-18)', () => {
  const s = newSave('아이', 0), before = structuredClone(s);
  for (const word of ['showmethemoney', 'greedisgood', 'levelup', 'levelup100', 'showmethemoney250', 'star', 'level37', 'yeontae123']) assert.throws(() => applyTeacherCode(s, word), /암호코드/);
  assert.deepEqual(s, before); assert.equal(s.teacherMode, false);
});

test('protected: wrong or differently-cased codes are rejected without changing the save', () => {
  const s = newSave('아이', 0), before = structuredClone(s);
  for (const word of ['Teacher', 'TEACHER', 'Levelup100', '', ' teacher']) assert.throws(() => applyTeacherCode(s, word), /암호코드/);
  assert.deepEqual(s, before);
});
