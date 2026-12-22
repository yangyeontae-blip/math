import assert from 'node:assert/strict';
import test from 'node:test';
import { newSave, validateSave } from '../src/rules.ts';
import { DONATION_MAX, DONATION_PRESETS, applyDonation, donationError, donationOf } from '../src/donation.ts';
import { DONATION_TITLE_STEPS, TITLES, activeTitle, renderTitle, selectTitle, titleAvailable, titleDefinition, titleEffect, titleTheme } from '../src/titles.ts';
import { PLAZA_TITLE_CATALOG, compatibleTitleProfile, parsePlazaProfile, titleCatalogOf } from '../src/plaza-protocol.ts';
import { plazaProfile } from '../src/plaza-identity.ts';

const star = () => titleDefinition('donation-star')!, blessing = () => titleDefinition('donation-blessing')!;
const given = (n: number) => { const s = newSave('나눔', 0, 3); donationOf(s).given = n; return s; };

test('donation titles unlock exactly at 50,000,000 and 100,000,000 cumulative berries', () => {
  assert.equal(star().name, '나눔의 별빛'); assert.equal(blessing().name, '융의 축복');
  for (const [n, a, b] of [[49_999_999, false, false], [50_000_000, true, false], [99_999_999, true, false], [100_000_000, true, true]] as const) {
    const s = given(n); assert.deepEqual([titleAvailable(s, star()), titleAvailable(s, blessing())], [a, b], String(n));
  }
  assert.deepEqual(DONATION_TITLE_STEPS.map(x => x.at), [50_000_000, 100_000_000]);
  assert.equal(new Set(TITLES.map(t => t.id)).size, TITLES.length);
  assert.equal(titleAvailable(newSave('나눔', 0, 3), titleDefinition('donation-together')!), false);
});

test('cumulative gifts across several donations unlock the title and berries are not required afterwards', () => {
  const s = newSave('나눔', 0, 3); s.berries = 100_000_000;
  applyDonation(s, 30_000_000); assert.equal(titleAvailable(s, star()), false);
  applyDonation(s, 20_000_000); assert.equal(titleAvailable(s, star()), true); assert.equal(s.berries, 50_000_000);
  applyDonation(s, 50_000_000); assert.equal(titleAvailable(s, blessing()), true); assert.equal(s.berries, 0);
});

test('max donation follows the held berries and the presets include 10M, 50M and 100M', () => {
  const OPEN = Date.parse('2026-12-20T12:00:00+09:00'); // 기부함이 열려 있던 날
  assert.equal(DONATION_MAX, 1_000_000_000);
  assert.ok([10_000_000, 50_000_000, 100_000_000].every(v => DONATION_PRESETS.includes(v)));
  assert.ok(DONATION_PRESETS.every(v => v <= DONATION_MAX));
  const s = newSave('나눔', 0, 3); s.berries = 100_000_000;
  assert.equal(donationError(s, 100_000_000, OPEN), '');
  assert.match(donationError(s, 100_000_001, OPEN), /1개 모자라요/);
  assert.match(donationError(s, DONATION_MAX + 1, OPEN), /한 번에/);
});

test('selecting, switching and clearing donation titles; locked ones are refused and drop out when the record is gone', () => {
  const s = given(50_000_000);
  selectTitle(s, 'donation-star'); assert.equal(activeTitle(s)?.id, 'donation-star');
  assert.throws(() => selectTitle(s, 'donation-blessing'), /아직 사용할 수 없는/);
  assert.equal(s.selectedTitleId, 'donation-star');
  donationOf(s).given = 100_000_000; selectTitle(s, 'donation-blessing'); assert.equal(activeTitle(s)?.name, '융의 축복');
  assert.deepEqual([titleEffect(s).attack, titleEffect(s).berries], [1, 1]);
  selectTitle(s, null); assert.equal(activeTitle(s), null);
  selectTitle(s, 'donation-blessing'); donationOf(s).given = 0; assert.equal(activeTitle(s), null);
});

test('saves round trip, old saves are untouched, and the schema version stays 28', () => {
  const s = given(100_000_000); selectTitle(s, 'donation-blessing');
  const back = validateSave(JSON.parse(JSON.stringify(s)))!;
  assert.equal(back.version, 28); assert.equal(back.selectedTitleId, 'donation-blessing'); assert.equal(activeTitle(back)?.id, 'donation-blessing');
  const old = JSON.parse(JSON.stringify(newSave('나루', 1, 3))); delete old.donation;
  const loaded = validateSave(old)!; assert.equal(loaded.version, 28); assert.equal(titleAvailable(loaded, star()), false);
  assert.ok(validateSave({ ...JSON.parse(JSON.stringify(newSave('나루', 1, 3))), donation: { given: 1e12, gifts: 5 } }));
});

test('plaza shows the donation titles to peers that know catalog 6 and hides them from older ones', () => {
  assert.equal(PLAZA_TITLE_CATALOG, 7); assert.equal(titleCatalogOf(6), 6); assert.equal(titleCatalogOf(7), 7);
  const s = given(100_000_000); selectTitle(s, 'donation-blessing');
  const p = plazaProfile(s)!; assert.equal(p.selectedTitleId, 'donation-blessing');
  assert.equal(compatibleTitleProfile(p, 6).selectedTitleId, 'donation-blessing');
  assert.equal(compatibleTitleProfile(p, 5).selectedTitleId, null);
  assert.ok(parsePlazaProfile(compatibleTitleProfile(p, 5)));
  assert.equal(parsePlazaProfile(p)?.selectedTitleId, 'donation-blessing');
});

test('title markup carries a theme for the effect styles, with a fixed six sparks', () => {
  assert.equal(titleTheme(star()), 'gift'); assert.equal(titleTheme(blessing()), 'blessing');
  for (const t of [star(), blessing()]) { const html = renderTitle(t); assert.match(html, new RegExp('data-title-id="' + t.id + '"')); assert.equal((html.match(/--spark:/g) ?? []).length, 6); }
});
