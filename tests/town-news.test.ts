import test from 'node:test';
import assert from 'node:assert/strict';
import { newSave } from '../src/rules';
import { BANK_DAY, bankPayout, startBank, paySavings } from '../src/bank';
import { BANK_TIPS, BANK_SMALL_NEWS, bankNewsForDay, bankSubscriptionSummary, townNewsHtml } from '../src/town-news';

const start = Date.parse('2026-12-12T12:00:00+09:00');
test('은행 소식은 한국 날짜마다 결정적으로 순환하고 쉬운 게임 용어로 안내한다', () => {
  const boundary = Date.parse('2026-12-13T00:00:00+09:00');
  assert.deepEqual(bankNewsForDay(start), bankNewsForDay(boundary - 1));
  assert.notDeepEqual(bankNewsForDay(boundary - 1), bankNewsForDay(boundary));
  assert.deepEqual(bankNewsForDay(start), bankNewsForDay(start + BANK_DAY * BANK_TIPS.length));
  assert.equal(new Set(Array.from({ length: BANK_SMALL_NEWS.length }, (_, i) => bankNewsForDay(start + i * BANK_DAY).news)).size, BANK_SMALL_NEWS.length);
  const all = BANK_TIPS.join(' ') + BANK_SMALL_NEWS.join(' ');
  for (const rule of ['3%', '5%', '1,000,000베리', '142,857베리', '24시간', '벌금', '원금']) assert.ok(all.includes(rule));
  assert.doesNotMatch(all, /\d원|투자|추천 상품/);
});
test('예금 가입·만기 일수와 이자는 은행 지급 규칙과 같고 통장을 바꾸지 않는다', () => {
  const s = newSave('모험가', 0); s.berries = 1000;
  assert.match(bankSubscriptionSummary(s, start), /아직 가입한 통장이 없어요/);
  startBank(s, 'deposit', 101, start);
  const before = structuredClone(s.bank), end = s.bank.deposit!.endsAt;
  assert.match(bankSubscriptionSummary(s, start), /만기까지 7일 · 예상 이자 3베리/);
  assert.match(bankSubscriptionSummary(s, end - 1), /만기까지 1일/);
  assert.match(bankSubscriptionSummary(s, end), /만기가 되었어요 · 이자 3베리/);
  assert.equal(bankPayout(s.bank, 'deposit', end)!.interest, 3);
  assert.deepEqual(s.bank, before);
});
test('미완납 적금은 날짜를 단정하지 않고 모두 납입할 때의 이자를 표시한다', () => {
  const s = newSave('모험가', 0); s.berries = 10000;
  startBank(s, 'savings', 101, start);
  const before = structuredClone(s.bank);
  assert.match(bankSubscriptionSummary(s, start + 20 * BANK_DAY), /1\/7번.*앞으로 6번.*만기 날짜는 7번 모으면.*35베리/);
  assert.deepEqual(s.bank, before);
  // 늦게 넣어도 벌금 없이 실제 마지막 납입 다음 날로 안내해요.
  for (let i = 1; i < 7; i++) paySavings(s, start + (i + 10) * BANK_DAY);
  const end = s.bank.savings!.endsAt;
  assert.match(bankSubscriptionSummary(s, end - BANK_DAY), /만기까지 1일 · 예상 이자 35베리/);
  assert.match(bankSubscriptionSummary(s, end), /이자 35베리/);
  assert.equal(bankPayout(s.bank, 'savings', end)!.interest, 35);
  assert.match(townNewsHtml(s, start), /은행 이자·금리 소식.*오늘의 은행 팁.*내 가입 현황.*오늘의 작은 소식/);
});
