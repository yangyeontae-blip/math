// 2026-12-18 저장 무결성 표시: 손으로 고친 저장을 알아채되, 정상 학생(옛 저장·옛 탭·파일 옮기기)은 경고받지 않게.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SafeSaveStore } from '../src/save-storage';
import { newSave, validateSave, type Save } from '../src/rules';
import { sealExport, openSealedFile, sealReport, checkSeal, SEAL_FILE_FIELD } from '../src/save-seal';

const KEY = 'berry-forest-save-v1';
function memory() { const map = new Map<string, string>(); return { map, getItem: (k: string) => map.get(k) ?? null, setItem: (k: string, v: string) => { map.set(k, String(v)); } }; }
const progress = (s: Save) => ({ level: s.level, berries: s.berries, profileId: s.profileId });
const open = (m: ReturnType<typeof memory>) => new SafeSaveStore<Save>(() => m, KEY, validateSave, undefined, progress);

test('an old save without a seal loads with no warning and gets sealed from then on', () => {
  const m = memory(), s = newSave('옛친구', 0); s.level = 74; m.setItem(KEY, JSON.stringify(s));
  const store = open(m); assert.equal(store.load()?.level, 74); assert.equal(store.seal, 'unsealed');
  assert.ok(m.map.has(KEY + '-seal'));
  const again = open(m); again.load(); assert.equal(again.seal, 'ok');
  assert.equal(sealReport(m, KEY, s.profileId), 'ok');
});

test('normal saving keeps the seal valid, and the save format itself is unchanged', () => {
  const m = memory(), store = open(m), s = newSave('친구', 1);
  assert.equal(store.write(s), true); s.level = 5; s.berries = 300; assert.equal(store.write(s), true);
  const raw = JSON.parse(m.getItem(KEY)!); assert.equal(raw.version, s.version); assert.equal(SEAL_FILE_FIELD in raw, false);
  const next = open(m); next.load(); assert.equal(next.seal, 'ok');
});

test('editing the stored save by hand (level 74 → 5000) is noticed and remembered for the hall report', () => {
  const m = memory(), store = open(m), s = newSave('클로버', 2); s.level = 74; store.write(s);
  const edited = JSON.parse(m.getItem(KEY)!); edited.level = 5000; edited.xp = 0; m.setItem(KEY, JSON.stringify(edited));
  const next = open(m); assert.equal(next.load()?.level, 5000); assert.equal(next.seal, 'edited');
  assert.equal(sealReport(m, KEY, s.profileId), 'edited');
  // 다시 저장해도 흔적은 14일 동안 남아요(그 뒤엔 'ok').
  const later = open(m); later.load(); assert.equal(later.seal, 'ok'); assert.equal(sealReport(m, KEY, s.profileId), 'edited');
  assert.equal(sealReport(m, KEY, s.profileId, Date.now() + 15 * 24 * 3600_000), 'ok');
});

test('an old tab writing a slightly different or older save is not treated as cheating', () => {
  const m = memory(), store = open(m), s = newSave('두창', 0); s.level = 120; s.berries = 50_000; store.write(s);
  // 옛 판 탭은 봉인을 모르고 저장만 해요: 조금 앞서거나 뒤처진 값.
  for (const [level, berries] of [[118, 40_000], [125, 60_000]]) {
    const other = JSON.parse(m.getItem(KEY)!); other.level = level; other.berries = berries; m.setItem(KEY, JSON.stringify(other));
    const next = open(m); next.load(); assert.equal(next.seal, 'ok', `${level}/${berries}`);
  }
  // 다른 캐릭터로 바뀐 경우도 경고 없이 새로 봉인해요.
  const another = newSave('새캐릭', 1); another.level = 9; m.setItem(KEY, JSON.stringify(another));
  assert.equal(checkSeal(m, KEY, m.getItem(KEY)!, progress(another)), 'unsealed');
});

test('downloaded files carry a seal; old files still import, edited files import with a warning flag', () => {
  const s = newSave('파일친구', 0); s.level = 30;
  const file = JSON.parse(JSON.stringify(sealExport(s), null, 2));
  const ok = openSealedFile(file); assert.equal(ok.state, 'ok'); assert.deepEqual(validateSave(ok.value), validateSave(s));
  assert.equal(SEAL_FILE_FIELD in (ok.value as object), false);
  const old = openSealedFile(JSON.parse(JSON.stringify(s))); assert.equal(old.state, 'unsealed'); assert.equal(validateSave(old.value).level, 30);
  const edited = { ...file, level: 2000 }; const r = openSealedFile(edited); assert.equal(r.state, 'edited'); assert.equal(validateSave(r.value).level, 2000);
  // 옛 게임(봉인을 모르는 판)도 덧붙은 칸이 있는 새 파일을 불러올 수 있어요.
  assert.equal(validateSave(file).level, 30);
});

test('markEdited after importing an edited file leaves a mark without blocking the save', () => {
  const m = memory(), store = open(m), s = newSave('불러온친구', 3); s.level = 900;
  assert.equal(store.write(s, Date.now(), { force: true }), true); store.markEdited(s);
  assert.equal(store.seal, 'edited'); assert.equal(sealReport(m, KEY, s.profileId), 'edited');
  const next = open(m); assert.equal(next.load()?.level, 900); assert.equal(next.seal, 'ok');
});
