import { existsSync } from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
import { newSave, validateSave } from '../src/rules.ts';
import { emptyFishing, validFishing } from '../src/fishing.ts';
import { ALL_PARTS, ALL_SEASONS, BAG_LIMIT, BIG_CATCH_BONUS, FEATURED_BONUS, FISH, POND_DAILY_CASTS, QUIZ_BONUS, SELL_DAILY_LIMIT, TIER_INFO, answerChangeQuiz, availableFish, castsLeftPond, changeQuiz, dayPartOf, featuredFish, fishById, fishOdds, fishPrice, isBigCatch, landFish, missCast, pondOf, reelSucceeded, releaseFish, rollFish, rollSize, rollWait, sellAll, sellFish, sellLeft, seasonOf, validPond } from '../src/pond.ts';

const D1 = '2026-12-16', D2 = '2026-12-17';
const lcg = (seed: number) => () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
const fresh = () => newSave('베리', 0, 3);

test('24 species with distinct ids; every season and time of day has at least 3 fish', () => {
  assert.equal(FISH.length, 24);
  assert.equal(new Set(FISH.map(f => f.id)).size, 24);
  assert.ok(FISH.every(f => /^[a-z]+$/.test(f.id)), 'ids are lowercase letters (matching art/fish/<id>.webp)');
  const tiers = (t: string) => FISH.filter(f => f.tier === t).length;
  assert.deepEqual([tiers('common'), tiers('uncommon'), tiers('rare'), tiers('legend')], [8, 7, 6, 3]);
  for (const season of ALL_SEASONS) for (const part of ALL_PARTS) {
    assert.ok(availableFish(season, part).length >= 3, `${season} ${part}`);
    assert.ok(Math.abs(fishOdds(season, part).reduce((a, o) => a + o.percent, 0) - 100) < 1, 'odds add up to ~100%');
  }
  assert.ok(FISH.every(f => f.minCm < f.maxCm && f.basePrice > 0));
  const legendAvg = ALL_SEASONS.flatMap(se => ALL_PARTS.map(pa => fishOdds(se, pa).filter(o => o.fish.tier === 'legend').reduce((a, o) => a + o.percent, 0)));
  assert.ok(legendAvg.reduce((a, b) => a + b, 0) / legendAvg.length < 0.8, 'legend chance stays about the same as before (~0.65%)');
  assert.ok(Math.max(...legendAvg) <= 1.5, 'no time slot is a legend farm');
  for (const f of FISH) assert.ok(existsSync(new URL(`../public/art/fish/${f.id}.webp`, import.meta.url)), `art for ${f.id}`);
});

test('season and time of day come from the calendar', () => {
  assert.equal(seasonOf(new Date(2026, 3, 1)), 'spring'); assert.equal(seasonOf(new Date(2026, 6, 1)), 'summer');
  assert.equal(seasonOf(new Date(2026, 9, 1)), 'autumn'); assert.equal(seasonOf(new Date(2026, 11, 16)), 'winter'); assert.equal(seasonOf(new Date(2027, 0, 5)), 'winter');
  assert.equal(dayPartOf(new Date(2026, 5, 1, 7)), 'morning'); assert.equal(dayPartOf(new Date(2026, 5, 1, 12)), 'day');
  assert.equal(dayPartOf(new Date(2026, 5, 1, 18)), 'dusk'); assert.equal(dayPartOf(new Date(2026, 5, 1, 23)), 'night'); assert.equal(dayPartOf(new Date(2026, 5, 1, 3)), 'night');
});

test('catch distribution follows the weights and only uses fish that live in that season and time', () => {
  const rnd = lcg(7), counts: Record<string, number> = {};
  for (let i = 0; i < 20000; i++) { const f = rollFish('summer', 'night', rnd); counts[f.id] = (counts[f.id] ?? 0) + 1; }
  const allowed = new Set(availableFish('summer', 'night').map(f => f.id));
  assert.ok(Object.keys(counts).every(id => allowed.has(id)));
  for (const { fish, percent } of fishOdds('summer', 'night')) assert.ok(Math.abs((counts[fish.id] ?? 0) / 200 - percent) < 1.5, `${fish.id} ${counts[fish.id]} vs ${percent}`);
  assert.ok(!counts.goldencarp, 'golden carp needs morning or dusk');
  const morning: Record<string, number> = {}; for (let i = 0; i < 20000; i++) { const f = rollFish('winter', 'morning', rnd); morning[f.id] = (morning[f.id] ?? 0) + 1; }
  assert.ok((morning.goldencarp ?? 0) > 0 && (morning.goldencarp ?? 0) < 400, 'legend is rare but possible');
  assert.equal(rollFish('spring', 'day', () => 0).id, availableFish('spring', 'day')[0].id);
});

test('sizes stay inside the species range and the middle is the most common', () => {
  const rnd = lcg(3), carp = fishById('carp')!;
  let mid = 0, big = 0;
  for (let i = 0; i < 5000; i++) { const cm = rollSize(carp, rnd); assert.ok(cm >= carp.minCm && cm <= carp.maxCm); if (cm > 45 && cm < 55) mid++; if (isBigCatch({ id: 'carp', cm })) big++; }
  assert.ok(mid > 1000 && big < 400 && big > 20);
  assert.equal(rollSize(carp, () => 0), 30); assert.equal(rollSize(carp, () => 1), 70);
});

test('price grows with size, big catches and the daily star fish pay more', () => {
  const star = featuredFish(D1), other = FISH.find(f => f.id !== star.id && f.id !== 'carp')!;
  assert.equal(fishPrice({ id: 'carp', cm: 30 }, D1) , Math.round(60 * 0.5 * (star.id === 'carp' ? FEATURED_BONUS : 1)));
  assert.ok(fishPrice({ id: other.id, cm: other.maxCm }, D1) > fishPrice({ id: other.id, cm: other.minCm }, D1) * 2);
  const f = fishById('crucian')!, mid = f.minCm + (f.maxCm - f.minCm) / 2;
  const base = f.basePrice * 1, notStar = (id: string) => featuredFish(D1).id !== id;
  if (notStar('crucian')) { assert.equal(fishPrice({ id: 'crucian', cm: mid }, D1), Math.round(base)); assert.equal(fishPrice({ id: 'crucian', cm: f.maxCm }, D1), Math.round(f.basePrice * 1.5 * BIG_CATCH_BONUS)); }
  assert.equal(featuredFish(D1).id, featuredFish(D1).id);
  assert.ok(Object.keys(TIER_INFO).every(t => TIER_INFO[t as keyof typeof TIER_INFO].windowMs >= 800));
  const prices = FISH.map(x => fishPrice({ id: x.id, cm: x.maxCm }, '2026-01-01')); assert.ok(Math.max(...prices) < 2500);
});

test('landing a fish fills the book (new, record), the bag, and counts the cast', () => {
  const s = fresh(), crucian = fishById('crucian')!;
  const a = landFish(s, crucian, 15, D1);
  assert.ok(a.fresh && !a.newRecord && a.kept);
  const b = landFish(s, crucian, 20, D1);
  assert.ok(!b.fresh && b.newRecord);
  const c = landFish(s, crucian, 13, D1);
  assert.ok(!c.newRecord);
  const p = pondOf(s);
  assert.deepEqual(p.book.crucian, { n: 3, maxCm: 20 }); assert.equal(p.bag.length, 3); assert.equal(p.casts, 3); assert.equal(p.total, 3);
  assert.equal(castsLeftPond(s, D1), POND_DAILY_CASTS - 3);
  assert.equal(castsLeftPond(s, D2), POND_DAILY_CASTS);
  assert.equal(validFishing(s.fishing), true);
});

test('daily cast limit stops fishing and the next day starts fresh', () => {
  const s = fresh();
  for (let i = 0; i < POND_DAILY_CASTS; i++) { if (i % 2) missCast(s, D1); else landFish(s, fishById('minnow')!, 5, D1); if (pondOf(s).bag.length > 10) pondOf(s).bag.length = 0; }
  assert.equal(castsLeftPond(s, D1), 0);
  assert.throws(() => landFish(s, fishById('minnow')!, 5, D1), /내일/); assert.throws(() => missCast(s, D1), /내일/);
  landFish(s, fishById('minnow')!, 5, D2); assert.equal(pondOf(s).casts, 1);
});

test('a full bag releases new fish but still records them in the book', () => {
  const s = fresh();
  for (let i = 0; i < BAG_LIMIT; i++) pondOf(s).bag.push({ id: 'minnow', cm: 5 });
  const r = landFish(s, fishById('koi')!, 50, D1);
  assert.equal(r.kept, false); assert.equal(pondOf(s).bag.length, BAG_LIMIT); assert.ok(pondOf(s).book.koi);
  releaseFish(s, 0); assert.equal(pondOf(s).bag.length, BAG_LIMIT - 1);
  assert.throws(() => releaseFish(s, 99));
});

test('reeling in needs a bite and a tap inside the tier window', () => {
  const crucian = fishById('crucian')!, legend = fishById('goldencarp')!;
  assert.ok(reelSucceeded(1000, crucian)); assert.ok(!reelSucceeded(1600, crucian)); assert.ok(reelSucceeded(700, legend)); assert.ok(!reelSucceeded(900, legend)); assert.ok(!reelSucceeded(-1, crucian));
  const w = rollWait(() => 0), w2 = rollWait(() => 1); assert.ok(w >= 1500 && w2 <= 4500 && w < w2);
});

test('selling pays berries by price, is limited to 12 a day, and resets tomorrow', () => {
  const s = fresh(); s.berries = 100;
  for (let i = 0; i < 14; i++) pondOf(s).bag.push({ id: 'crucian', cm: 20 });
  const price = fishPrice({ id: 'crucian', cm: 20 }, D1);
  const r = sellFish(s, 0, D1);
  assert.equal(r.price, price); assert.equal(s.berries, 100 + price); assert.equal(pondOf(s).bag.length, 13); assert.equal(sellLeft(s, D1), 11);
  const all = sellAll(s, D1);
  assert.equal(all.count, 11); assert.equal(all.total, price * 11); assert.equal(s.berries, 100 + price * 12); assert.equal(pondOf(s).sold, SELL_DAILY_LIMIT);
  assert.equal(pondOf(s).bag.length, 2);
  assert.throws(() => sellFish(s, 0, D1), /12마리/); assert.throws(() => sellAll(s, D1), /12마리/);
  assert.equal(sellLeft(s, D2), SELL_DAILY_LIMIT);
  assert.equal(sellFish(s, 0, D2).price, fishPrice({ id: 'crucian', cm: 20 }, D2));
  assert.equal(pondOf(s).earned, fishPrice({ id: 'crucian', cm: 20 }, D2));
  assert.throws(() => sellFish(s, 50, D2), /찾지/);
});

test('sell all takes the most valuable fish first', () => {
  const s = fresh();
  pondOf(s).bag.push(...Array.from({ length: 12 }, () => ({ id: 'minnow', cm: 5 })), { id: 'koi', cm: 70 }, { id: 'goldencarp', cm: 60 });
  const goldPrice = fishPrice({ id: 'goldencarp', cm: 60 }, D1), koiPrice = fishPrice({ id: 'koi', cm: 70 }, D1);
  const r = sellAll(s, D1);
  assert.equal(r.count, 12); assert.ok(r.total >= goldPrice + koiPrice);
  assert.ok(!pondOf(s).bag.some(c => c.id === 'koi' || c.id === 'goldencarp'));
});

test('average income per fish stays modest (about 20~110 berries) in every season and time', () => {
  const rnd = lcg(11);
  for (const season of ALL_SEASONS) for (const part of ALL_PARTS) {
    let sum = 0; const N = 4000;
    for (let i = 0; i < N; i++) { const f = rollFish(season, part, rnd); sum += fishPrice({ id: f.id, cm: rollSize(f, rnd) }, '2026-12-16'); }
    const avg = sum / N; assert.ok(avg > 15 && avg < 110, `${season} ${part} ${avg}`);
  }
});

test('change quiz is the same all day, has the right answer among 3 choices and pays once', () => {
  const q = changeQuiz(D1); assert.deepEqual(q, changeQuiz(D1)); assert.equal(q.answer, q.pay - q.cost); assert.ok(q.choices.includes(q.answer)); assert.equal(new Set(q.choices).size, q.choices.length); assert.ok(q.choices.every(v => v > 0));
  const s = fresh(); s.berries = 0;
  assert.throws(() => answerChangeQuiz(s, D1, q.answer), /하나 이상/);
  pondOf(s).bag.push({ id: 'crucian', cm: 20 }); sellFish(s, 0, D1); const after = s.berries;
  assert.equal(answerChangeQuiz(s, D1, q.answer), true); assert.equal(s.berries, after + QUIZ_BONUS);
  assert.throws(() => answerChangeQuiz(s, D1, q.answer), /이미/);
  const t = fresh(); pondOf(t).bag.push({ id: 'crucian', cm: 20 }); sellFish(t, 0, D1); const tb = t.berries;
  assert.equal(answerChangeQuiz(t, D1, q.answer + 1), false); assert.equal(t.berries, tb);
});

test('old saves without a pond stay valid; broken pond data is rejected', () => {
  const f = emptyFishing(); assert.equal(validFishing(f), true);
  const s = fresh(); delete (s.fishing as { pond?: unknown }).pond;
  const reopened = validateSave(JSON.parse(JSON.stringify(s)));
  assert.ok(reopened); assert.equal(pondOf(reopened!).bag.length, 0);
  assert.equal(validPond({ day: '', casts: 0, sold: 0, earned: 0, quiz: false, bag: [{ id: 'ghost', cm: 3 }], book: {}, total: 0 }), false);
  // 12/18 24종으로 늘기 전(10종) 도감도 그대로 열리고, 새 종은 미발견으로 남아요.
  const old10 = { day: '2026-12-17', casts: 3, sold: 0, earned: 0, quiz: false, bag: [{ id: 'koi', cm: 60 }], book: Object.fromEntries(['minnow', 'crucian', 'loach', 'carp', 'goldfish', 'catfish', 'trout', 'snakehead', 'koi', 'goldencarp'].map(id => [id, { n: 1, maxCm: fishById(id)!.maxCm }])), total: 10 };
  assert.equal(validPond(old10), true);
  const o = fresh(); (o.fishing as { pond?: unknown }).pond = old10; const back = validateSave(JSON.parse(JSON.stringify(o)));
  assert.ok(back); assert.equal(Object.keys(pondOf(back!).book).length, 10); assert.equal(pondOf(back!).book.mooncarp, undefined);
  assert.equal(validPond({ day: '', casts: 0, sold: 0, earned: 0, quiz: false, bag: [{ id: 'koi', cm: 500 }], book: {}, total: 0 }), false);
  assert.equal(validPond({ day: '', casts: 0, sold: 0, earned: 0, quiz: false, bag: [], book: { koi: { n: 0, maxCm: 50 } }, total: 0 }), false);
  landFish(s, fishById('koi')!, 50, D1); const again = validateSave(JSON.parse(JSON.stringify(s)));
  assert.ok(again); assert.deepEqual(pondOf(again!).book.koi, { n: 1, maxCm: 50 }); assert.equal(pondOf(again!).bag[0].id, 'koi');
});
