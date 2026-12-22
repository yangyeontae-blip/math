// 2026-12-19 학생 의견 ① 저장 지키기: 읽지 못한 원본 보존, 다른 창 잠금, 불러오기 안내 문구, 운영자 전용 불러오기.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SafeSaveStore, UNREADABLE_LIMIT } from '../src/save-storage';
import { newSave, validateSave, type Save } from '../src/rules';
import { VILLAGE_NOTICES as NOTICES } from '../src/notices';

const KEY = 'berry-forest-save-v1';
function memory() { const map = new Map<string, string>(); return { map, getItem: (k: string) => map.get(k) ?? null, setItem: (k: string, v: string) => { map.set(k, String(v)); }, removeItem: (k: string) => { map.delete(k); } }; }
const older = (a: Save, b: Save) => a.profileId === b.profileId && a.level < b.level;
const open = (m: ReturnType<typeof memory>) => new SafeSaveStore<Save>(() => m, KEY, validateSave, older);
const unreadableKeys = (m: ReturnType<typeof memory>) => [...m.map.keys()].filter(k => k.startsWith(KEY + '-unreadable-'));

test('an unreadable save is copied to its own key before a new adventure can overwrite it', () => {
  const m = memory(), broken = JSON.stringify({ ...newSave('74레벨친구', 0), level: 'not-a-number' });
  m.setItem(KEY, broken);
  const store = open(m);
  assert.equal(store.load(), null); assert.equal(store.status, 'error');
  assert.ok(store.preservedUnreadable); assert.match(store.preservedUnreadable!.key, /^berry-forest-save-v1-unreadable-\d+$/);
  assert.equal(m.getItem(store.preservedUnreadable!.key), broken);
  // 새 모험의 첫 저장이 원래 키를 덮어도 지켜 둔 원본은 그대로예요.
  assert.equal(store.write(newSave('새친구', 1)), true);
  assert.equal(JSON.parse(m.getItem(KEY)!).nickname, '새친구');
  assert.equal(m.getItem(store.preservedUnreadable!.key), broken);
  assert.equal(store.unreadableRaw(store.preservedUnreadable!), broken);
});

test('broken JSON is preserved too, and reopening the same broken save does not make duplicates', () => {
  const m = memory(); m.setItem(KEY, '{broken');
  open(m).load(); open(m).load(); open(m).load();
  assert.equal(unreadableKeys(m).length, 1);
  assert.equal(open(m).unreadableCopies().length, 1);
});

test('at most three unreadable copies are kept (newest three), the save key and format stay the same', () => {
  const m = memory();
  for (let i = 0; i < 5; i++) { m.setItem(KEY, `{broken-${i}`); open(m).load(); }
  const keys = unreadableKeys(m);
  assert.equal(UNREADABLE_LIMIT, 3); assert.equal(keys.length, 3);
  assert.deepEqual(keys.map(k => m.getItem(k)).sort(), ['{broken-2', '{broken-3', '{broken-4']);
  assert.ok(m.map.has(KEY)); // 원래 키는 건드리지 않아요.
});

test('when the checkpoint rescues the game, the unreadable original is still preserved', () => {
  const m = memory(), store = open(m), s = newSave('복구친구', 0);
  store.write(s, 0); s.level = 9; store.write(s, 40_000); // 두 번째 저장이 첫 기록을 직전 사본으로 남겨요.
  m.setItem(KEY, '{"version":28,"level":');
  const again = open(m), loaded = again.load();
  assert.equal(again.status, 'recovered'); assert.equal(loaded?.nickname, '복구친구');
  assert.equal(m.getItem(again.preservedUnreadable!.key), '{"version":28,"level":');
});

test('readable saves and empty storage never create unreadable copies', () => {
  const m = memory(); open(m).load(); m.setItem(KEY, JSON.stringify(newSave('정상', 0))); open(m).load();
  assert.equal(unreadableKeys(m).length, 0); assert.equal(m.getItem(KEY + '-unreadable'), null);
});

test('a storage without removeItem still works (copies stay, nothing throws)', () => {
  const map = new Map<string, string>(), plain = { getItem: (k: string) => map.get(k) ?? null, setItem: (k: string, v: string) => { map.set(k, v); } };
  for (let i = 0; i < 4; i++) { map.set(KEY, `{x${i}`); const st = new SafeSaveStore<Save>(() => plain, KEY, validateSave); assert.equal(st.load(), null); assert.ok(st.preservedUnreadable); }
  assert.equal(JSON.parse(map.get(KEY + '-unreadable')!).length, 3);
});

test('a stale tab still refuses to write (the lock screen is what changes)', () => {
  const m = memory(), a = open(m), b = open(m), s = newSave('두창', 0);
  a.write(s); a.load(); b.load(); s.level = 5; b.write(structuredClone(s)); s.level = 3; s.berries = 99;
  assert.equal(a.write(s), false); assert.equal(a.status, 'stale'); assert.equal(JSON.parse(m.getItem(KEY)!).level, 5);
});

const main = readFileSync(new URL('../src/main.ts', import.meta.url), 'utf8');
const account = readFileSync(new URL('../src/account-view.ts', import.meta.url), 'utf8');

test('the stale state opens a blocking reload screen instead of a one-time toast', () => {
  assert.ok(main.includes("if (saveStore.status === 'stale' && !staleSaveError) showStaleLock();"));
  assert.ok(!main.includes('덮어쓰기를 멈췄어요. 현재 기록을 파일로 보관하고'));
  assert.match(main, /function showStaleLock\(\)[\s\S]*?world\?\.setActive\(false\)[\s\S]*?showModal\(\)[\s\S]*?location\.reload\(\)/);
  assert.match(main, /lock\.addEventListener\('cancel', e => e\.preventDefault\(\)\)/);
});

test('a new adventure over a preserved unreadable save asks once more', () => {
  assert.match(main, /else if \(saveStore\.preservedUnreadable\) confirmAction\('정말 새 모험을 시작할까요\?'/);
  assert.ok(main.includes('선생님께 알려 주세요'));
});

test('no player-facing text still tells children to load a save file (5 places from the design)', () => {
  for (const phrase of ['저장 파일을 불러오거나', '보관함이나 저장 파일을 열어요', '저장 파일을 불러올 수 있어요']) assert.ok(!main.includes(phrase), phrase);
  assert.ok(!account.includes('기존 불러오기로 복원'));
  const move = NOTICES.find(n => n.id === 'move-2027-01-01')!;
  // 2026-12-20 선생님 결정으로 이사는 아이디 대신 저장 파일로 옮겨요(불러오기가 서버 확인으로 다시 열림).
  assert.ok(move.title.includes('저장 파일')); assert.ok(!move.title.includes('아이디로'));
});

test('save-file import: operators as before (old plain files too), players only through the server (2026-12-20)', () => {
  const handler = main.slice(main.indexOf("$<HTMLInputElement>('#import-file').onchange"));
  const operator = handler.indexOf('if (plaza.operatorActive()) {'), open = handler.indexOf('opened = await openSaveFile(parsed);'), refuse = handler.indexOf("if (opened.kind !== 'ok') { refuseImport(opened.kind); return; }", open), load = handler.indexOf('void begin(incoming, false, true)', refuse);
  assert.ok(operator > 0 && open > operator && refuse > open && load > refuse, 'player path must open through the server before loading');
  // 운영자는 옛 평문 파일도 그대로(봉인 경고 포함), 잠근 파일은 운영자 토큰으로 서버가 풀어요.
  assert.match(handler, /openSaveFile\(parsed, \{ operatorToken: plaza\.operatorToken\(\) \}\)/);
  assert.match(handler, /const old = openSealedFile\(parsed\); incoming = validateSave\(old\.value\)/);
  assert.match(main, /if\(plaza\.operatorActive\(\)\)\{const load=document\.createElement\('button'\);[^}]*id='operator-import'/);
  assert.match(main, /load\.id='player-import';load\.textContent='저장 파일 불러오기'/);
  for (const text of ['파일 내용이 바뀌어서 불러올 수 없어요. 선생님께 보여 주세요.', '더 최근 파일이 있어요. 가장 최근에 받은 파일을 불러와 주세요.', '인터넷이 연결되면 다시 불러와 주세요.']) assert.ok(main.includes(text), text);
});

test('downloads are only the server-locked file; no plain save file is made any more (2026-12-20)', () => {
  const exporter = main.slice(main.indexOf('async function exportSave()'), main.indexOf('function confirmAction('));
  assert.match(exporter, /const packed = await packSaveFile\(operatorCheckpoint\(s\)\);/);
  assert.match(exporter, /if \(!packed\) \{ toast\('[^']*인터넷이 연결되면 다시 눌러 주세요\.'\); return; \}/);
  assert.match(exporter, /new Blob\(\[JSON\.stringify\(packed\.file\)\]/);
  assert.ok(!/sealExport|JSON\.stringify\(operatorCheckpoint/.test(main), '평문 저장 파일을 만드는 길이 남아 있으면 안 돼요');
  assert.ok(!account.includes('id="account-register"'), '아이 화면에서 새 아이디 만들기는 닫혀요');
  assert.ok(account.includes('아이디는 부모님 동의가 필요해서 이제 저장 파일을 써요.'));
  assert.ok(account.includes('id="account-import"') && account.includes('id="account-login"'));
});

test('열린 창이 읽을 수 없는 새 판 기록으로 바뀌면 덮지 않는다', () => {
  const m = memory(), s = newSave('시험', 0);
  m.setItem(KEY, JSON.stringify(s));
  const old = open(m); old.load();
  const newer = JSON.stringify({...s, version: 29, level: 74});
  m.setItem(KEY, newer);
  assert.equal(old.write({...s, level: 52}), false);
  assert.equal(old.status, 'stale');
  assert.equal(m.getItem(KEY), newer);
});

test('공간 부족으로 원본 사본을 못 만들면 강제 불러오기도 멈춘다', () => {
  const m = memory(), raw = '{'.repeat(50000);
  m.setItem(KEY, raw);
  m.setItem = (k, v) => { if (k !== KEY) throw Error('quota'); m.map.set(k,v); };
  const store = open(m); store.load();
  assert.equal(store.write(newSave('시험',0), Date.now(), {force:true}), false);
  assert.equal(store.status, 'blocked');
  assert.equal(m.getItem(KEY), raw);
});
