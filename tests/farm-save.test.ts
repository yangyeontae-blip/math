// 내 농장 저장 지키기(2026-12-22): 저장 칸, 저장 파일, 계정 보관을 오가도 농장이 그대로인지 봐요.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newSave, validateSave, type Save } from '../src/rules';
import { emptyFarm, farmStatus } from '../src/farm';
import { SafeSaveStore } from '../src/save-storage';
import { keepLocalFarm } from '../src/account-client';
// @ts-expect-error 서버 파일은 타입 선언이 없어요.
import { accountSave } from '../worker/accounts.js';
// @ts-expect-error 서버 파일은 타입 선언이 없어요.
import { openFile, sealFile } from '../worker/save-file.js';

const HOUR = Math.floor(Date.UTC(2026, 11, 22, 3) / 3_600_000);
const farmer = (): Save => { const s = newSave('농부', 0, 3); s.level = 60; s.berries = 12_345; s.farm = { land: 5, seeds: [1, 2, 3, 4], fruits: [10, 0, 5, 7], plots: [[80, 0, 5, HOUR], [80, 1, 4, HOUR], [3], [70, 2, 3, HOUR + 20], [60, 3, 1, HOUR]], picked: 321 }; return s; };
const wire = <T>(v: T): T => JSON.parse(JSON.stringify(v));

test('농장이 든 저장은 저장 칸에 썼다 읽어도 그대로다', () => {
  const box = new Map<string, string>(), storage = { getItem: (k: string) => box.get(k) ?? null, setItem: (k: string, v: string) => void box.set(k, v), removeItem: (k: string) => void box.delete(k) };
  const s = farmer(), store = new SafeSaveStore<Save>(() => storage, 'berry-forest-save-v1', validateSave); store.load();
  assert.equal(store.write(s), true); assert.deepEqual(new SafeSaveStore<Save>(() => storage, 'berry-forest-save-v1', validateSave).load()!.farm, s.farm);
});
test('농장이 없는 옛 저장은 다른 칸을 바꾸지 않고 빈 농장으로 열린다', () => {
  const old = wire(newSave('옛친구', 1, 4)); delete old.farm; old.berries = 777;
  const read = validateSave(wire(old)); assert.equal(read.berries, 777); assert.equal(farmStatus(read, HOUR * 3_600_000).empty, 12); assert.deepEqual({ ...read, farm: undefined }, { ...validateSave(wire(old)), farm: undefined });
});
test('저장 파일로 내려받고 불러와도 농장이 그대로다', async () => {
  const s = wire(farmer()), secret = 'test-only-save-file-secret-with-32-plus-chars', file = await sealFile(secret, { save: s, profileId: s.profileId, serial: 1, at: 1 });
  assert.deepEqual(validateSave((await openFile(secret, wire(file))).save).farm, s.farm);
});
test('계정 보관함은 농장 칸을 함께 보관한다', () => {
  const s = farmer(); assert.deepEqual(validateSave(wire(accountSave(wire(s)))).farm, s.farm);
  assert.deepEqual(newSave('새친구', 0).farm, emptyFarm()); // newSave에 칸이 없으면 서버가 버려요.
});
test('옛 계정 서버가 농장을 버렸으면 같은 모험의 이 기기 농장을 지킨다', () => {
  const local = farmer(), remote = wire(local); delete remote.farm;
  assert.deepEqual(keepLocalFarm(remote, local)!.farm, local.farm);
  const other = wire(newSave('다른친구', 0)); delete other.farm; assert.equal(keepLocalFarm(other, local)!.farm, undefined);
  const newer = wire(local); newer.farm!.picked = 400; assert.equal(keepLocalFarm(newer, local)!.farm!.picked, 400);
});
