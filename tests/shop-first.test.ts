import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newSave, PETS } from '../src/rules';
import { dailyMissions, emptyDaily } from '../src/daily';
import { shopBudget } from '../src/shop-budget';
import { dawnShopBanner } from '../src/dawn-collection';
import { sortedNotices } from '../src/notices';

test('상점 안내는 기본 장비와 가진 물건을 빼고 부족한 베리만 알려 준다', () => {
  const s = newSave('새싹', 0);
  s.berries = 0;
  assert.match(shopBudget('weapon', s), /80베리 더/);
  assert.match(shopBudget('outfit', s), /40베리 더/);
  assert.match(shopBudget('ride', s), /300베리 더/);
  assert.match(shopBudget('pet', s), /400베리 더/);
  s.berries = 399;
  assert.match(shopBudget('pet', s), / 1베리 더/);
  s.berries++;
  assert.match(shopBudget('pet', s), /지금 살 수/);
  PETS.forEach((pet, id) => { if (pet.price === 400) s.pets[id] = true; });
  assert.match(shopBudget('pet', s), /300베리 더/);
  PETS.forEach((_, id) => { s.pets[id] = true; });
  assert.match(shopBudget('pet', s), /다 모았어요/);
});

test('상점에서 미션 보상을 읽을 때 기록을 바꾸거나 이미 받은 보상을 권하지 않는다', () => {
  const s = newSave('새싹', 0), date = '2026-12-13';
  s.berries = 0;
  s.daily = {...emptyDaily(), date, claimed:[true,false,false]};
  const before = JSON.stringify(s);
  const mission = dailyMissions(date)[1];
  assert.ok(shopBudget('pet', s, date).includes(mission.label + ') +' + mission.reward + '베리'));
  assert.equal(JSON.stringify(s), before);
  s.daily.claimed.fill(true);
  assert.match(shopBudget('pet', s, date), /미션 끝/);
  assert.match(shopBudget('pet', s, '2026-12-14'), /오늘의 미션\(문제/);
});

test('새 소식과 이사 공지는 쉬운 말로 안내하고 세 단계를 유지한다', () => {
  assert.match(dawnShopBanner('pet'), /새 친구 구경하기/);
  assert.match(dawnShopBanner('ride'), /새 탈것 구경하기/);
  const {body} = sortedNotices().find(n => n.id === 'move-2027-01-01')!;
  // 2026-12-20 선생님 "아이디는 복잡하고 부모님 동의가 필요해서 파일을 저장하라고": 이사는 저장 파일로 옮겨요.
  assert.match(body, /저장 파일로 옮겨요/);
  assert.doesNotMatch(body, /아이디 만들기/);
  assert.deepEqual(body.match(/^\d\./gm), ['1.', '2.', '3.']);
  assert.match(body, /1\. 지금 주소에서 .*「저장 파일 내려받기」.*\n2\. 새 주소.*\n3\. .*「저장 파일 불러오기」/);
  assert.match(body, /이미 아이디가 있는 친구는 새 주소에서 로그인해서 이어 해도 돼요/);
});
