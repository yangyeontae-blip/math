import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newSave, validateSave, grantReward } from '../src/rules.ts';
import { castLine } from '../src/fishing.ts';
import {
  WORKSHOP_MAX_INGREDIENT, WORKSHOP_RECIPES, calculateBrewQuality, craftWorkshopPotion, recipeReadiness, grantWorkshopIngredient,
  claimDailyHerbPouch, dailyHerbPouchAvailable, workshopBookSummary, dropFishingIngredient, dropHuntingIngredient, validPotionWorkshop, ingredientDropText,
} from '../src/potion-workshop.ts';
import { generateWorkshopMathRecipe } from '../src/potion-workshop-math.ts';
import { stirHit } from '../src/potion-workshop-view.ts';

const now = new Date(2026, 11, 16, 12).getTime();
const stocked = () => { const s = newSave('공방', 0); const w = s.workshop!; w.orbs = 60; w.ingredients = { leaf: 10, berry: 10, pearl: 10, stardust: 10 }; return s; };

test('quality is deterministic: math first try + stir pass = 3, one of them = 2, else 1', () => {
  assert.equal(calculateBrewQuality({ mathSolved: true, mathWrongCount: 0, stirHits: 2 }), 3);
  assert.equal(calculateBrewQuality({ mathSolved: true, mathWrongCount: 0, stirHits: 0 }), 2);
  assert.equal(calculateBrewQuality({ mathSolved: true, mathWrongCount: 2, stirHits: 3 }), 2);
  assert.equal(calculateBrewQuality({ mathSolved: true, mathWrongCount: 1, stirHits: 1 }), 1);
  assert.equal(calculateBrewQuality({ mathSolved: false, mathWrongCount: 0, stirHits: 3 }), 1);
});

test('crafting spends orbs and ingredients, gives the potion and records the book', () => {
  const s = stocked(); const r = WORKSHOP_RECIPES.find(x => x.id === 5)!;
  const res = craftWorkshopPotion(s, 5, { mathSolved: true, mathWrongCount: 0, stirHits: 3 });
  assert.equal(res.quality, 3); assert.equal(res.isNewDiscovery, true); assert.equal(s.potions.stock[5], 1);
  assert.equal(s.workshop!.orbs, 60 - r.orbs + 1 > 60 ? 60 : 60 - r.orbs + 1);
  assert.equal(s.workshop!.ingredients!.pearl, 9); assert.equal(s.workshop!.ingredients!.stardust, 8);
  assert.deepEqual(s.workshop!.book![5], { count: 1, bestStars: 3 });
  const again = craftWorkshopPotion(s, 5, { mathSolved: true, mathWrongCount: 3, stirHits: 0 });
  assert.equal(again.isNewDiscovery, false); assert.deepEqual(s.workshop!.book![5], { count: 2, bestStars: 3 });
  assert.equal(workshopBookSummary(s).discovered, 1); assert.equal(workshopBookSummary(s).mastered, 1);
});

test('star 2 gives bonus berries, star 1 gives none, and shortages throw without losing anything', () => {
  const s = stocked(); const b = s.berries;
  craftWorkshopPotion(s, 0, { mathSolved: true, mathWrongCount: 0, stirHits: 0 }); assert.equal(s.berries, b + 20);
  craftWorkshopPotion(s, 0, { mathSolved: true, mathWrongCount: 1, stirHits: 0 }); assert.equal(s.berries, b + 20);
  const poor = newSave('빈손', 0); poor.workshop!.orbs = 8;
  assert.throws(() => craftWorkshopPotion(poor, 5, { mathSolved: true, mathWrongCount: 0, stirHits: 3 }), /재료/);
  assert.equal(poor.workshop!.orbs, 8); assert.equal(poor.potions.stock[5], 0); assert.equal(recipeReadiness(poor, 5).ready, false);
  const noOrb = stocked(); noOrb.workshop!.orbs = 0; assert.throws(() => craftWorkshopPotion(noOrb, 1, { mathSolved: true, mathWrongCount: 0, stirHits: 3 }), /지혜 구슬/);
});

test('ingredients cap at 30, drops are capped, and the daily pouch works once a day', () => {
  const s = newSave('상한', 0);
  assert.equal(grantWorkshopIngredient(s, 'leaf', 99), WORKSHOP_MAX_INGREDIENT); assert.equal(grantWorkshopIngredient(s, 'leaf', 1), 0);
  assert.deepEqual(dropFishingIngredient(s, 'common').map(d => d.id), ['pearl']);
  assert.deepEqual(dropFishingIngredient(s, 'rare').map(d => d.id), ['pearl', 'stardust']);
  assert.deepEqual(dropHuntingIngredient(s, 1, 3).map(d => d.id), ['leaf', 'stardust'].filter(id => id !== 'leaf'));
  assert.equal(dailyHerbPouchAvailable(s, now), true);
  assert.ok(claimDailyHerbPouch(s, now).length > 0); assert.equal(dailyHerbPouchAvailable(s, now), false);
  assert.deepEqual(claimDailyHerbPouch(s, now), []); assert.equal(dailyHerbPouchAvailable(s, now + 86_400_000), true);
});

test('only rewarded (hint-free) battles and fishing drop ingredients', () => {
  const s = newSave('드롭', 0);
  const a = grantReward(s, 0, false, now, false); assert.deepEqual(a.ingredients, []);
  const b = grantReward(s, 0, false, now, true); assert.ok(b.ingredients.length >= 1);
  const total = (x: typeof s) => Object.values(x.workshop!.ingredients ?? {}).reduce((p, n) => p + (n ?? 0), 0);
  assert.equal(total(s), b.ingredients.reduce((p, d) => p + d.added, 0));
  const f = newSave('낚시', 0); f.berries = 100; const c = castLine(f, '2026-12-16', () => 0.01);
  assert.ok(c.ingredients.some(d => d.id === 'pearl')); assert.ok((f.workshop!.ingredients!.pearl ?? 0) >= 1);
});

test('old saves still load; new optional fields round-trip and bad ones are rejected', () => {
  const s = stocked(); craftWorkshopPotion(s, 0, { mathSolved: true, mathWrongCount: 0, stirHits: 3 });
  assert.deepEqual(validateSave(JSON.parse(JSON.stringify(s))), s);
  const old = JSON.parse(JSON.stringify(newSave('옛', 0))); old.workshop = { orbs: 3, date: '', bought: 0, brewed: 2 };
  assert.deepEqual(validateSave(old).workshop, { orbs: 3, date: '', bought: 0, brewed: 2 });
  assert.equal(validPotionWorkshop({ orbs: 0, date: '', bought: 0, brewed: 0, ingredients: { leaf: 31 } }), false);
  assert.equal(validPotionWorkshop({ orbs: 0, date: '', bought: 0, brewed: 0, ingredients: { rock: 1 } }), false);
  assert.equal(validPotionWorkshop({ orbs: 0, date: '', bought: 0, brewed: 0, book: { 0: { count: 1, bestStars: 4 } } }), false);
  assert.equal(validPotionWorkshop({ orbs: 0, date: '', bought: 0, brewed: 0, book: { 9: { count: 1, bestStars: 1 } } }), false);
});

test('every grade gets a workshop math recipe with a solvable question; stir timing zone', () => {
  for (const g of [1, 2, 3, 4, 5, 6] as const) for (const id of [0, 1, 2, 3, 4, 5]) {
    const m = generateWorkshopMathRecipe(g, id, 0); assert.ok(m.question.answer.length > 0); assert.equal(m.grade, g);
  }
  assert.equal(stirHit(0.5), true); assert.equal(stirHit(0.1), false); assert.equal(stirHit(0.33, true), true); assert.equal(stirHit(0.33, false), false);
});

test('drop text lists ingredient names, empty when nothing dropped', () => {
  assert.equal(ingredientDropText([]), ''); assert.equal(ingredientDropText(undefined), '');
  assert.equal(ingredientDropText([{ id: 'leaf', added: 1 }, { id: 'stardust', added: 1 }]), '재료 이슬 풀잎 +1 · 별빛 꽃가루 +1');
});
