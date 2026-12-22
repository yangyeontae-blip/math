import test from 'node:test';
import assert from 'node:assert/strict';
import { SafeSaveStore } from '../src/save-storage';
import { newSave, validateSave, battleRewardReason, grantReward, rewardFor, practiceQuestion, type Save } from '../src/rules';
import { expeditionUnlocked, expeditionPreparation, startExpedition } from '../src/expedition';
import { DONATION_MAX, donationAllAmount, donationError, applyDonation } from '../src/donation';
import { sortedNotices, VILLAGE_NOTICES } from '../src/notices';

test('같은 레벨·XP의 다른 창은 이름·주식·베리 변경과 더 높은 새 성장을 덮어쓰지 않는다', () => {
  const data = new Map<string, string>();
  const storage = { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => { data.set(k, v); } };
  const older = (a: Save, b: Save) => a.profileId === b.profileId && (a.level < b.level || a.level === b.level && a.xp < b.xp);
  const a = new SafeSaveStore(() => storage, 'game', validateSave, older);
  const b = new SafeSaveStore(() => storage, 'game', validateSave, older);
  const base = newSave('모험가', 0); base.level = 52; base.berries = 1000;
  a.write(base); const old = a.load()!, current = b.load()!;
  current.nickname = '새별'; current.berries = 500;
  // 시세 손익과 별개인 실제 보유량도 같은 XP에서 달라질 수 있어요.
  current.market.holdings[0] = { quantity: 6, cost: 600 };
  assert.equal(b.write(current), true);
  const latest = storage.getItem('game');
  assert.equal(a.write(old), false); assert.equal(a.status, 'stale');
  old.level = 53; assert.equal(a.write(old), false);
  assert.equal(storage.getItem('game'), latest);
  assert.equal(validateSave(JSON.parse(latest!)).market.holdings[0].quantity, 6);
  assert.equal(a.write(old, Date.now(), { force: true }), true);
});
test('체크포인트나 빈 기록을 읽은 창도 다른 창이 새로 저장하면 자동 덮어쓰지 않는다', () => {
  for (const recovered of [false, true]) {
    const base = newSave('모험가', 0), data = new Map<string, string>();
    if (recovered) data.set('game-checkpoint', JSON.stringify(base));
    const storage = { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => { data.set(k, v); } };
    const a = new SafeSaveStore(() => storage, 'game', validateSave, () => false);
    a.load(); const changed = structuredClone(base); changed.nickname = '새별'; storage.setItem('game', JSON.stringify(changed));
    assert.equal(a.write(base), false); assert.equal(a.status, 'stale');
    assert.equal(validateSave(JSON.parse(storage.getItem('game')!)).nickname, '새별');
  }
});
test('쉬움 곱셈·나눗셈 반복은 물약이 있어도 보상이 없고 보통·저학년 정상 연습 보상은 유지한다', () => {
  for (const grade of [3, 4, 5, 6] as const) for (const op of ['multiplication', 'division'] as const) {
    const s = newSave('모험가', 0, grade); s.level = 51;
    s.potions.berryMultiplier = 3; s.potions.berryUntil = 10000;
    s.potions.xpMultiplier = 4; s.potions.xpUntil = 10000;
    const q = practiceQuestion(op, 0, undefined, s.level, grade);
    for (let i = 0; i < 20; i++) {
      const eligible = !battleRewardReason(s, q, false, 0);
      const r = grantReward(s, 0, true, 0, eligible);
      assert.equal(r.berries, 0); assert.equal(r.xp, 0); assert.equal(r.score, 0);
    }
    assert.equal(s.level, 51); assert.equal(s.berries, 0);
    assert.equal(battleRewardReason(s, q, false, 1), null);
    assert.ok(rewardFor(s, 0, true, 0).berries > 0);
  }
  const younger = newSave('모험가', 0, 2), q = practiceQuestion('multiplication', 0);
  assert.equal(battleRewardReason(younger, q, false, 0), null);
  const s = newSave('모험가', 0); s.level = 51;
  while (s.level === 51) grantReward(s, 0, true);
  assert.ok(s.level > 51);
});
test('별빛 원정은 나눗셈 학습 이후 열리고 저학년에게 자기 학습 지도를 안내한다', () => {
  for (const grade of [1, 2, 3, 4, 5, 6] as const) {
    const s = newSave('모험가', 0, grade);
    assert.equal(expeditionUnlocked(s), false);
    if (grade < 3) assert.match(expeditionPreparation(s), /배운 내용에 맞는 숲/);
    else assert.match(expeditionPreparation(s), /0\/10단계/);
    s.journey.maps.slice(1).forEach(m => { m.cleared = true; });
    assert.equal(expeditionUnlocked(s), grade >= 3);
    if (grade < 3) { assert.equal(startExpedition(s), false); s.teacherMode = true; assert.equal(expeditionUnlocked(s), false); }
    else { assert.equal(startExpedition(s), true); assert.equal(s.expedition.active!.gateQuestion.operation ?? 'division', 'division'); }
  }
});
test('한꺼번에 기부할 금액도 보유량·한 번 한도·기간 검증을 지킨다', () => {
  const s = newSave('모험가', 0), now = Date.parse('2026-12-12T00:00:00+09:00');
  for (const berries of [0, 17, 1397, DONATION_MAX, DONATION_MAX + 99]) {
    s.berries = berries; const amount = donationAllAmount(s);
    assert.equal(amount, Math.min(berries, DONATION_MAX));
    if (!berries) { assert.ok(donationError(s, amount, now)); continue; }
    assert.equal(donationError(s, amount, now), ''); applyDonation(s, amount);
    assert.equal(s.berries, berries - amount);
  }
  assert.ok(donationError(s, 1, Date.parse('2026-12-26T00:00:00+09:00')));
});
test('새 저장 안내는 맨 위에 고정되고 공지 ID가 겹치지 않는다', () => {
  assert.equal(sortedNotices().filter(n => !/^((update|sorry-hall)-2026-12-14|cheat-warning-2026-12-18|(arena-rule|save-file)-2026-12-20|(new-year|farm|home)-2026-12-22)$/.test(n.id))[0].id, 'move-2027-01-01');
  const top = sortedNotices().filter(n => !/^((update|sorry-hall)-2026-12-14|cheat-warning-2026-12-18|(arena-rule|save-file)-2026-12-20|(new-year|farm|home)-2026-12-22)$/.test(n.id))[1];
  assert.equal(top.id, 'save-help-2026-12-12'); assert.equal(top.publishedAt, '2026-12-12'); assert.equal(top.pinned, true);
  assert.equal(new Set(VILLAGE_NOTICES.map(n => n.id)).size, VILLAGE_NOTICES.length);
  for (const label of ['설정과 저장', '저장 파일 내려받기', '의견 보내기', '사이트 데이터', '시크릿']) assert.ok(top.body.includes(label));
});
