import assert from 'node:assert/strict';
import test from 'node:test';
import { newSave, WEAPONS, OUTFITS, PETS, RIDES, POTIONS, WEAPON_UPGRADES } from '../src/rules.ts';
import { fishingOf, MATH_CARDS, TIERS } from '../src/fishing.ts';
import { resale, resaleList, resaleUnit, RESALE_RATES } from '../src/resale.ts';

const save = () => { const s = newSave('베리', 0, 3); s.berries = 100; s.weapons[2] = 2; s.outfits[1] = 0; s.pets[0] = true; s.rides[0] = true; s.potions.stock[0] = 3; return s; };

test('되팔기 값은 원가의 일부이고 강화에 쓴 베리도 일부만 돌려받는다', () => {
  const s = save();
  assert.equal(resaleUnit(s, 'weapon', 2), Math.floor(WEAPONS[2].price * RESALE_RATES.weapon + (WEAPON_UPGRADES[0] + WEAPON_UPGRADES[1]) * 0.25));
  assert.equal(resaleUnit(s, 'outfit', 1), Math.floor(OUTFITS[1].price * 0.4));
  assert.equal(resaleUnit(s, 'pet', 0), Math.floor(PETS[0].price * 0.4));
  assert.equal(resaleUnit(s, 'ride', 0), Math.floor(RIDES[0].price * 0.4));
  assert.equal(resaleUnit(s, 'potion', 0), Math.floor(POTIONS[0].price * 0.3));
});

test('사고팔기로 베리를 불릴 수 없다: 모든 것을 사 온 값보다 적게 받는다', () => {
  const s = newSave('베리', 0, 3);
  WEAPONS.forEach((w, i) => { if (i) assert.ok(resaleUnit(s, 'weapon', i) < w.price, w.name); });
  OUTFITS.forEach((o, i) => { if (i) assert.ok(resaleUnit(s, 'outfit', i) < o.price); });
  PETS.forEach((p, i) => assert.ok(resaleUnit(s, 'pet', i) < p.price));
  RIDES.forEach((r, i) => assert.ok(resaleUnit(s, 'ride', i) < r.price));
  POTIONS.forEach((p, i) => assert.ok(resaleUnit(s, 'potion', i) < p.price));
  // 강화까지 해서 팔아도 쓴 돈보다 적다
  s.weapons[5] = 10; const spent = WEAPONS[5].price + WEAPON_UPGRADES.reduce((a, b) => a + b, 0);
  assert.ok(resaleUnit(s, 'weapon', 5) < spent);
});

test('쓰고 있는 것·기본 장비·모험 보상 장비는 팔 수 없고 이유를 알려 준다', () => {
  const s = save(); s.weapon = 2; s.pet = 0; s.ride = 0; s.outfit = 1;
  s.weapons[30] = 0; // 월드2 모험 보상 무기(27~35)
  const list = resaleList(s);
  const by = (k: string) => list.find(e => e.key === k)!;
  for (const k of ['weapon:2', 'outfit:1', 'pet:0', 'ride:0', 'weapon:0', 'outfit:0', 'weapon:30']) assert.ok(by(k).locked, k);
  assert.throws(() => resale(s, 'weapon', 2), /들고 있어서/);
  assert.throws(() => resale(s, 'weapon', 30), /모험 보상/);
  assert.throws(() => resale(s, 'weapon', 0), /기본 장비/);
  assert.equal(s.berries, 100);
  assert.ok(2 in s.weapons);
});

test('장비·펫을 팔면 가방에서 빠지고 베리가 들어온다. 없는 것·두 번째 판매는 막힌다', () => {
  const s = save();
  const r = resale(s, 'weapon', 2);
  assert.equal(s.berries, 100 + r.berries); assert.equal(s.weapons[2], undefined);
  assert.throws(() => resale(s, 'weapon', 2), /가방에 없는/);
  resale(s, 'pet', 0); assert.equal(s.pets[0], undefined);
  assert.throws(() => resale(s, 'pet', 9999), /가방에 없는|팔 수 없는/);
});

test('물약은 개수를 정해 팔고 가진 것보다 많이는 못 판다', () => {
  const s = save();
  assert.throws(() => resale(s, 'potion', 0, 4), /3개/);
  assert.throws(() => resale(s, 'potion', 0, 0), /팔 수 없는/);
  const r = resale(s, 'potion', 0, 2);
  assert.equal(r.berries, 2 * Math.floor(POTIONS[0].price * 0.3)); assert.equal(s.potions.stock[0], 1);
  assert.equal(resaleList(s).some(e => e.key === 'potion:1'), false);
});

test('낚시 카드는 겹친 장만 팔고 도감에는 한 장이 남는다', () => {
  const s = save(); const f = fishingOf(s); const card = MATH_CARDS[0]; f.cards[card.id] = 3;
  const entry = resaleList(s).find(e => e.key === 'card:0')!;
  assert.equal(entry.count, 2);
  const r = resale(s, 'card', 0, 2);
  assert.equal(r.berries, 2 * Math.floor(TIERS[card.tier].berries * 0.5)); assert.equal(f.cards[card.id], 1);
  assert.throws(() => resale(s, 'card', 0), /가방에 없는/);
});

test('옛 저장(fishing·potions 없는 모양)도 목록이 만들어진다', () => {
  const s = save(); delete (s as { fishing?: unknown }).fishing;
  assert.ok(resaleList(s).length >= 4);
});
