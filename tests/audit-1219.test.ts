// 2026-12-19 코드 감사 3건: 보존 실패 시 덮어쓰기 막기 / 두 탭 새 모험 대조 / 전직 수련 판정 통일.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SafeSaveStore } from '../src/save-storage';
import { newSave, validateSave, battleRewardReason, careerTrialCounts, type Save } from '../src/rules';

const KEY = 'berry-forest-save-v1';
function memory(failCopies = false) {
  const map = new Map<string, string>();
  return { map, getItem: (k: string) => map.get(k) ?? null, setItem: (k: string, v: string) => { if (failCopies && k.includes('-unreadable')) throw new Error('quota'); map.set(k, String(v)); }, removeItem: (k: string) => { map.delete(k); } };
}
const older = (a: Save, b: Save) => a.profileId === b.profileId && a.level < b.level;
const open = (m: ReturnType<typeof memory>) => new SafeSaveStore<Save>(() => m, KEY, validateSave, older);

test('1. when the unreadable original cannot be copied, nothing overwrites it', () => {
  const m = memory(true), broken = '{"version":28,"level":';
  m.map.set(KEY, broken);
  const store = open(m);
  assert.equal(store.load(), null);
  assert.equal(store.preservedUnreadable, null);
  assert.equal(store.status, 'blocked');
  assert.equal(store.write(newSave('새친구', 0)), false);
  assert.equal(store.status, 'blocked');
  assert.equal(m.getItem(KEY), broken);
  assert.equal(store.currentRaw(), broken);
});

test('1. a checkpoint recovery with a failed copy also leaves the original alone', () => {
  const good = memory(), s = newSave('복구친구', 0), first = open(good);
  first.write(s, 0); s.level = 9; first.write(s, 40_000);
  const m = memory(true); for (const [k, v] of good.map) m.map.set(k, v);
  m.map.set(KEY, '{"version":28,');
  const store = open(m); assert.equal(store.load()?.nickname, '복구친구');
  assert.equal(store.write(newSave('덮기', 0)), false); assert.equal(m.getItem(KEY), '{"version":28,');
});

test('1. when the copy succeeds, saving still works as before', () => {
  const m = memory(); m.map.set(KEY, '{broken'); const store = open(m); store.load();
  assert.ok(store.preservedUnreadable); assert.equal(store.write(newSave('새친구', 0)), true); assert.equal(store.status, 'saved');
});

test('2. a new adventure sees that another tab saved after this tab loaded', () => {
  const m = memory(), a = open(m), b = open(m);
  assert.equal(a.load(), null); b.load();
  assert.equal(a.changedSinceLoad(), false);
  b.write(newSave('다른탭', 1));
  assert.equal(a.changedSinceLoad(), true); // 지금 읽은 저장이 없었는데 다른 탭이 만들었어요.
  const c = open(m); c.load(); const t = newSave('다른탭', 1); c.write(t, 0);
  assert.equal(c.changedSinceLoad(), false);
  const d = open(m); d.write({ ...t, berries: 777 } as Save, 1);
  assert.equal(c.changedSinceLoad(), true);
});

test('2. an own write does not count as another tab, and a known broken original is not "changed"', () => {
  const m = memory(), a = open(m); a.load(); a.write(newSave('나', 0));
  assert.equal(a.changedSinceLoad(), false);
  const n = memory(); n.map.set(KEY, '{x'); const s = open(n); s.load(); assert.equal(s.changedSinceLoad(), false);
});

const main = readFileSync(new URL('../src/main.ts', import.meta.url), 'utf8');
test('2. main checks the loaded state before a fresh adventure overwrites it', () => {
  assert.match(main, /async function begin\(s: Save, fresh: boolean, imported = false\) \{\n  if \(fresh && saveStore\.changedSinceLoad\(\)\) \{ showStaleLock\(\); return; \}/);
  assert.match(main, /\$\('#new-game'\)\.onclick = \(\) => \{\n    if \(saveStore\.changedSinceLoad\(\)\) \{ showStaleLock\(\); return; \}/);
});

test('1. main stops the game with a child-friendly message when saving is blocked', () => {
  assert.ok(main.includes('기록을 지키려고 저장을 멈췄어요'));
  assert.match(main, /saveStore\.status === 'blocked'/);
});

test('3. the career trial uses the same eligibility in the forest and the arena', () => {
  const third = newSave('수련', 0, 3), q = { operation: 'multiplication', dividend: 120, divisor: 12, answer: 10 } as never;
  assert.equal(careerTrialCounts(third, q, true), false);
  assert.equal(careerTrialCounts(third, q, false), battleRewardReason(third, q, false) === null);
  assert.equal(careerTrialCounts(third, q, false, 0), false);
  assert.match(main, /career\.recordMathAnswer\('arena'\)/);
  assert.match(main, /career\.recordMathAnswer\('forest'\)/);
  const call = main.slice(main.indexOf("recordLearningResolution(b.encounter.question.operation ?? 'division', !!b.missedCurrent")-1200, main.indexOf("recordLearningResolution(b.encounter.question.operation ?? 'division', !!b.missedCurrent"));
  assert.match(call, /trialOk=careerTrialCounts\(state[^\n]*if\(trialOk\)career\.recordMathAnswer\('arena'\)[^\n]*stage>0&&trialOk\)career\.recordMathAnswer\('forest'\)/);
  const ui = readFileSync(new URL('../src/career-ui.ts', import.meta.url), 'utf8');
  assert.ok(!ui.includes('틀리면 다시 풀어도 되고 힌트도 쓸 수 있어요. 정답을 맞히면 한 문제로 세요.'));
  assert.ok(ui.includes('힌트를 쓰거나 너무 쉬운 연습 문제는 세지 않아요'));
});
