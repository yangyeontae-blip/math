import assert from 'node:assert/strict';
import test from 'node:test';
import { newSave, potionEffects, grantMathQuestionXp, usePotion, validateSave, POTIONS } from '../src/rules.ts';
import { DAILY_HERO_CAP, HERO_PITY, LEGEND_PITY, MATH_CARDS, castLine, fishingOf, pickTier, validFishing, CARD_LIFE } from '../src/fishing.ts';
import { CARD_EFFECTS, MILESTONES, PERK_CAPS, effectValue, equippedIds, nextMilestone, scholarBonus, slotCount, toggleEquip } from '../src/scholar-perks.ts';

const rich = () => { const s = newSave('베리', 0, 3); s.berries = 1_000_000; return s; };
const own = (s: ReturnType<typeof rich>, n: number) => { MATH_CARDS.slice(0, n).forEach(c => { fishingOf(s).cards[c.id] = 1; }); };
const seq = (...values: number[]) => { let i = 0; return () => values[i++] ?? 0; };

test('every card has a unique effect entry and life years', () => {
  for (const c of MATH_CARDS) { assert.ok(CARD_EFFECTS[c.id], c.id); assert.ok(CARD_LIFE[c.id], c.id); assert.ok(effectValue(c) > 0); }
  assert.equal(Object.keys(CARD_EFFECTS).length, 24);
});

test('collection milestones unlock at 5, 10, 20, 24 and slots grow 1 → 2 → 3', () => {
  assert.deepEqual(MILESTONES.map(m => m.count), [5, 10, 20, 24]);
  assert.deepEqual([0, 4, 5, 9, 10, 19, 20, 24].map(slotCount), [1, 1, 1, 1, 2, 2, 3, 3]);
  assert.equal(nextMilestone(4)?.count, 5); assert.equal(nextMilestone(24), null);
  const s = rich();
  assert.deepEqual(scholarBonus(s), { xp: 0, berry: 0, speed: 0, fish: 0, craft: 0 });
  own(s, 4); assert.equal(scholarBonus(s).xp, 0);
  own(s, 5); assert.equal(scholarBonus(s).xp, .02);
  own(s, 10); assert.equal(scholarBonus(s).berry, .02);
  own(s, 20); assert.equal(scholarBonus(s).speed, .03); assert.equal(scholarBonus(s).fish, .05);
  own(s, 24); assert.equal(scholarBonus(s).craft, .05);
});

test('equipping is limited by slots, needs an owned card, and a topic effect only works in its unit', () => {
  const s = rich(); own(s, 5);
  assert.throws(() => toggleEquip(s, 'gauss'), /아직 없는/);
  const first = MATH_CARDS[0].id, second = MATH_CARDS[1].id;
  assert.equal(toggleEquip(s, first), true);
  assert.throws(() => toggleEquip(s, second), /가득/);
  assert.deepEqual(equippedIds(s), [first]);
  assert.equal(toggleEquip(s, first), false);
  // 가우스: 덧셈 문제에서만 경험치 +8%
  fishingOf(s).cards.gauss = 1; toggleEquip(s, 'gauss');
  assert.equal(scholarBonus(s, 'addition').xp, .02 + .08);
  assert.equal(scholarBonus(s, 'multiplication').xp, .02);
  assert.equal(scholarBonus(s).xp, .02);
});

test('combined bonuses never pass the caps', () => {
  const s = rich(); own(s, 24);
  for (const id of ['gauss', 'archimedes', 'pythagoras']) fishingOf(s).equipped = [...(fishingOf(s).equipped ?? []), id];
  fishingOf(s).equipped = ['gauss', 'archimedes', 'ramanujan'];
  const b = scholarBonus(s, 'addition');
  for (const k of Object.keys(b) as (keyof typeof b)[]) assert.ok(b[k] <= PERK_CAPS[k], k);
  assert.equal(b.xp, PERK_CAPS.xp);
});

test('saved equipped cards the player no longer owns, or beyond the slots, are ignored', () => {
  const s = rich(); own(s, 3);
  fishingOf(s).equipped = ['gauss', MATH_CARDS[0].id, MATH_CARDS[1].id];
  assert.deepEqual(equippedIds(s), [MATH_CARDS[0].id]);
});

test('perks reach rewards: question xp, berries, potion length', () => {
  const plain = rich(), boosted = rich(); plain.level = boosted.level = 100; own(boosted, 24); fishingOf(boosted).equipped = ['gauss'];
  const a = grantMathQuestionXp(plain, 12, 0, 'addition'), b = grantMathQuestionXp(boosted, 12, 0, 'addition');
  assert.ok(b.xp > a.xp && Number.isInteger(b.xp)); assert.ok(b.berries > a.berries);
  assert.equal(potionEffects(plain, 0).berryMultiplier, 1); assert.equal(potionEffects(plain, 0).xpMultiplier, 1);
  assert.ok(potionEffects(boosted, 0).berryMultiplier > 1 && potionEffects(boosted, 0).berryPotion === 1);
  const id = POTIONS.findIndex(p => p.kind === 'xp'); plain.potions.stock[id] = 1; boosted.potions.stock[id] = 1;
  usePotion(plain, id, 0); usePotion(boosted, id, 0);
  assert.ok(boosted.potions.xpUntil > plain.potions.xpUntil);
});

test('rarity: hero pity at 30 casts, legend pity at 80, and hero-or-better is capped per day', () => {
  const f = fishingOf(rich());
  f.pityHero = HERO_PITY - 1; assert.equal(pickTier(f, () => 0), 'hero');
  f.pityHero = HERO_PITY - 2; assert.equal(pickTier(f, () => 0), 'common');
  f.pityLegend = LEGEND_PITY - 1; assert.equal(pickTier(f, () => 0), 'legend');
  f.pityLegend = 0; f.pityHero = 0; f.day = 'd'; f.heroToday = DAILY_HERO_CAP;
  assert.equal(pickTier(f, () => .97, 'd'), 'rare');
  assert.equal(pickTier(f, () => .97, 'next'), 'hero');
});

test('a pity legend prefers a card the player does not have, and counters reset', () => {
  const s = rich(), f = fishingOf(s);
  f.cards.archimedes = 1; f.cards.newton = 1; f.pityLegend = LEGEND_PITY - 1;
  const r = castLine(s, 'd', seq(0, 0, .99));
  assert.equal(r.card.id, 'gauss'); assert.equal(r.pity, true); assert.equal(f.pityLegend, 0); assert.equal(f.pityHero, 0);
  castLine(s, 'd', seq(0, 0, .99)); assert.equal(f.pityLegend, 1); assert.equal(f.pityHero, 1);
});

test('hero cards found today count toward the daily cap and reset the next day', () => {
  const s = rich(), f = fishingOf(s);
  for (let i = 0; i < DAILY_HERO_CAP; i++) castLine(s, 'd', seq(.97, 0, .99));
  assert.equal(f.heroToday, DAILY_HERO_CAP);
  assert.equal(castLine(s, 'd', seq(.97, 0, .99)).card.tier, 'rare');
  assert.equal(castLine(s, 'e', seq(.97, 0, .99)).card.tier, 'hero'); assert.equal(f.heroToday, 1);
});

test('fish bonus raises the berries paid per catch', () => {
  const plain = rich(), boosted = rich(); own(boosted, 20);
  assert.ok(castLine(boosted, 'd', seq(0, .99, .99)).berries >= castLine(plain, 'd', seq(0, .99, .99)).berries);
  const lucky = rich(); own(lucky, 20);
  assert.equal(castLine(lucky, 'd', seq(.998, .99, .99)).berries, Math.round(800 * 1.05));
});

test('old saves load and new optional fields are validated', () => {
  const s = newSave('베리', 0, 3);
  assert.equal(validateSave(JSON.parse(JSON.stringify(s))).version, 28);
  const f = { day: '', casts: 0, cards: { gauss: 1 }, pieces: 0, completed: false };
  assert.equal(validFishing({ ...f, equipped: ['gauss'], pityHero: 3, pityLegend: 9, heroToday: 1 }), true);
  assert.equal(validFishing({ ...f, equipped: ['nobody'] }), false);
  assert.equal(validFishing({ ...f, equipped: ['gauss', 'gauss'] }), false);
  assert.equal(validFishing({ ...f, pityHero: -1 }), false);
  assert.equal(validFishing({ ...f, heroToday: 1.5 }), false);
  const loaded = validateSave(JSON.parse(JSON.stringify({ ...s, fishing: { ...f, equipped: ['gauss'], pityHero: 5 } })));
  assert.deepEqual(loaded.fishing?.equipped, ['gauss']);
});
