import test from 'node:test';
import assert from 'node:assert/strict';
import { CHAMPION_CACHE_KEY, championAppearance, parseChampionAppearance, parseChampionBoard, readChampionCache, writeChampionCache } from '../src/champion';
import { newSave } from '../src/rules';

test('champion uses public equipped appearance and never changes the save', () => {
  const save = newSave('숲친구', 2, 3); save.outfit = 4; save.outfits[4] = 2; save.weapon = 1; save.weapons[1] = 3; save.hairstyle = 7; save.face = 5;
  const before = structuredClone(save), appearance = championAppearance(save);
  assert.deepEqual(appearance, { character: 2, outfit: 4, weapon: 1, outfitLevel: 2, weaponLevel: 3, hairstyle: 7, face: 5 });
  assert.deepEqual(parseChampionAppearance(appearance), appearance); assert.deepEqual(save, before);
  assert.equal(parseChampionAppearance({ ...appearance, weaponLevel: 10 })?.weaponLevel, 10);
  for (const bad of [{ ...appearance, character: 99 }, { ...appearance, face: -1 }, { ...appearance, outfit: NaN }, { ...appearance, hairstyle: .5 }, { ...appearance, weaponLevel: 11 }, { ...appearance, outfitLevel: 3 }]) assert.equal(parseChampionAppearance(bad), null);
});
test('champion distinguishes empty boards from invalid replies and supports old servers and tied ranks', () => {
  const first = { rank: 1, nickname: '융', level: 1200, berries: 999, id: 'private', updatedAt: 1 };
  assert.deepEqual(parseChampionBoard({ metric: 'level', entries: [first, { ...first, nickname: '꽃친구' }, { ...first, nickname: '별친구', rank: 3 }] }), [
    { rank: 1, nickname: '융', level: 1200 }, { rank: 1, nickname: '꽃친구', level: 1200 }, { rank: 3, nickname: '별친구', level: 1200 },
  ]);
  assert.deepEqual(parseChampionBoard({ metric: 'level', entries: [] }), []);
  for (const bad of [null, {}, { metric: 'berries', entries: [first] }, { metric: 'level', entries: [{}] }, { metric: 'level', entries: [{ ...first, nickname: '<script>' }] }, { metric: 'level', entries: [{ ...first, rank: 2 }] }]) assert.equal(parseChampionBoard(bad), null);
});
test('champion cache is independent, validated and survives denied storage', () => {
  const entries = [{ rank: 1, nickname: '융', level: 1200 }], map = new Map<string, string>();
  const storage = { getItem: (k: string) => map.get(k) ?? null, setItem: (k: string, v: string) => { map.set(k, v); } };
  writeChampionCache(storage, entries); assert.deepEqual([...map.keys()], [CHAMPION_CACHE_KEY]); assert.deepEqual(readChampionCache(storage), entries);
  map.set(CHAMPION_CACHE_KEY, 'broken'); assert.deepEqual(readChampionCache(storage), []);
  assert.deepEqual(readChampionCache({ getItem: () => { throw Error('denied'); } }), []);
  assert.doesNotThrow(() => writeChampionCache({ setItem: () => { throw Error('full'); } }, entries));
});
