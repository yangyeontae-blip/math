// 2026-12-14 금융의 숲을 닫은 뒤에도 옛 저장(v28, 금융 기록 포함)은 그대로 읽히고 지워지지 않아야 해요.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { newSave, validateSave } from '../src/rules';
import { claimSeedGrant, stashEmergencyBerries } from '../src/budget-ledger';
import { ensureFinanceSociology } from '../src/finance-sociology';
import { HUB_DESTINATIONS } from '../src/navigation';

test('금융 기록이 든 v28 저장을 불러와도 오류 없이 기록·베리가 그대로 남는다', () => {
  const now = Date.parse('2026-12-05T09:00:00+09:00');
  const s = newSave('숲친구', 0, 3); s.berries = 50;
  claimSeedGrant(s, now); stashEmergencyBerries(s, 100, '우산 대비');
  ensureFinanceSociology(s).journal.length; // 기록 칸이 있는지 확인
  const before = JSON.parse(JSON.stringify(s));
  const loaded = validateSave(JSON.parse(JSON.stringify(s)));
  assert.equal(loaded.version, 28);
  assert.equal(loaded.berries, before.berries);
  assert.deepEqual(loaded.finSoc, before.finSoc);
  assert.equal(loaded.finSoc!.emergencyBerries, 100);
});

test('지도·메뉴·공지 원본 코드에서 금융의 숲으로 가는 길이 없다', () => {
  const main = readFileSync(new URL('../src/main.ts', import.meta.url), 'utf8');
  const world = readFileSync(new URL('../src/world.ts', import.meta.url), 'utf8');
  for (const name of ['enterFinanceForest(', 'openFinanceHub', 'financeForestGate', 'finsoc-enter-forest', 'finance-sociology-hub', 'teacher-finance', 'financeSociologyReportHtml']) {
    assert.ok(!main.includes(name), `main.ts에 ${name}가 남아 있어요`);
  }
  assert.ok(!world.includes('financeForestGateModel'), 'world.ts에 금융의 숲 입구가 남아 있어요');
  assert.ok(HUB_DESTINATIONS.every(d => !`${d.title}${d.detail}`.includes('금융')));
});
