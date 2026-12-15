import assert from 'node:assert/strict';
import {test} from 'node:test';
import {newSave, grantMathQuestionXp, huntingRewardFor} from '../src/rules';
import {TITLES, TITLE_BONUS_CAPS, titleBonus, titleStatsFor, totalTitleFame, titleAvailable, selectTitle, unseenUnlockedTitles, initSeenTitles, markTitlesSeen, titleMedalPath, titleFramePath, TITLE_CATEGORIES, titleMatchesCategory} from '../src/titles';
import {rollTier} from '../src/fishing';

const mem = () => { const m = new Map<string, string>(); return {getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, v); }}; };

test('every title has data: category, rarity, medal art, fame and capped stats', () => {
  assert.equal(new Set(TITLES.map(t => t.id)).size, TITLES.length);
  for (const t of TITLES) {
    assert.ok(t.flavor.length > 5 && t.requirement && t.fame > 0, t.id);
    assert.match(titleMedalPath(t.medal), /art\/titles\/medal-[a-z]+\.webp$/);
    assert.match(titleFramePath(t.rarity), /art\/titles\/frame-[a-z]+\.webp$/);
    const b = titleStatsFor(t);
    assert.ok(b.berries - 1 <= TITLE_BONUS_CAPS.berries + 1e-9 && b.xp - 1 <= TITLE_BONUS_CAPS.xp + 1e-9 && b.moveSpeed - 1 <= TITLE_BONUS_CAPS.moveSpeed + 1e-9 && b.fishingRareBonus <= TITLE_BONUS_CAPS.fishingRareBonus + 1e-9, t.id);
    assert.ok(b.attack - 1 <= TITLE_BONUS_CAPS.attack + 1e-9, t.id);
  }
  for (const c of TITLE_CATEGORIES.filter(c => c.id !== 'all')) assert.ok(TITLES.some(t => titleMatchesCategory(t, c.id)), c.id + ' tab is not empty');
});

test('only the one equipped, unlocked title applies; no title means exactly the old numbers', () => {
  const s = newSave('칭호', 0);
  assert.deepEqual([titleBonus(s).berries, titleBonus(s).xp, titleBonus(s).moveSpeed, titleBonus(s).fishingRareBonus], [1, 1, 1, 0]);
  s.level = 100; selectTitle(s, 'level-100');
  const b = titleBonus(s);
  assert.ok(b.attack > 1 && b.berries > 1 && b.berries <= 1.03 && b.moveSpeed <= 1.02);
  s.level = 10; assert.equal(titleBonus(s).berries, 1, 'a title that is no longer earned grants nothing');
});

test('learning rewards and hunting rewards use the title bonus, capped small', () => {
  const plain = newSave('가', 0), titled = newSave('나', 0);
  for (const s of [plain, titled]) { s.level = 100; s.xp = 0; s.berries = 0; }
  titled.selectedTitleId = 'level-100';
  const a = grantMathQuestionXp(plain, 12, 1_000), b = grantMathQuestionXp(titled, 12, 1_000);
  assert.ok(b.berries >= a.berries && b.berries <= Math.ceil(a.berries * 1.03) + 1);
  assert.ok(b.xp >= a.xp && b.xp <= a.xp * 1.03 + 1);
  const h0 = huntingRewardFor(plain, 0, 1_000), h1 = huntingRewardFor(titled, 0, 1_000);
  assert.ok(h1.berries >= h0.berries && h1.berries <= Math.ceil(h0.berries * 1.2));
});

test('fishing rare bonus shifts odds a little and never past the cap', () => {
  const seq = (n: number) => () => n;
  assert.equal(rollTier(seq(0.2)), 'common');
  const count = (bonus: number) => { let rare = 0; for (let i = 0; i < 1000; i++) if (rollTier(() => (i + .5) / 1000, bonus) !== 'common') rare++; return rare; };
  const base = count(0), plus = count(0.03), over = count(0.9);
  assert.ok(plus > base && plus - base <= 31);
  assert.equal(over, plus, 'bonus is clamped to the cap');
});

test('fame sums unlocked titles only; unseen tracking uses its own key and never mutates the save', () => {
  const s = newSave('명성', 0), store = mem();
  assert.equal(totalTitleFame(s), TITLES.filter(t => titleAvailable(s, t)).reduce((n, t) => n + t.fame, 0));
  initSeenTitles(s, store); assert.equal(unseenUnlockedTitles(s, store).length, 0);
  s.level = 100; const before = JSON.stringify(s);
  const fresh = unseenUnlockedTitles(s, store).map(t => t.id);
  assert.ok(fresh.includes('level-50') && fresh.includes('level-100'));
  markTitlesSeen(s, store); assert.equal(unseenUnlockedTitles(s, store).length, 0);
  assert.equal(JSON.stringify(s), before);
});
