import test from 'node:test';
import assert from 'node:assert/strict';
import { mountTrade } from '../src/trade-view';
import { newSave } from '../src/rules';

// 12/20 선생님 "한쪽이 확정하면 더 이상 움직여지지 않는 버그": 상대가 먼저 확정하면 서버는 내 제안 변경을 받지 않는다.
// 화면에만 남은(아직 안 보낸) 고침이 실제 거래와 어긋나지 않게, 확정이 걸리면 화면을 서버의 내 제안으로 되돌리고
// 확정 버튼은 제안을 다시 보내지 않고 확정만 보낸다.
class El { value = ''; disabled = false; textContent = ''; innerHTML = ''; onclick: (() => void) | null = null; addEventListener() {} }
function harness() {
  let els = new Map<string, El>();
  const doc = {
    querySelector: (sel: string) => els.get(sel) ?? null,
    querySelectorAll: (sel: string) => sel === '#trade-mine input' ? [els.get('#trade-berries')].filter(Boolean) : [],
  };
  Object.defineProperty(globalThis, 'document', { configurable: true, value: doc });
  const sent: Record<string, unknown>[] = [], toasts: string[] = [];
  const s = newSave('모험가', 0); s.berries = 10000;
  const desk = mountTrade({ state: () => s, available: () => true, send: m => { sent.push(m); return true; },
    open: html => { els = new Map(); for (const m of html.matchAll(/id="([^"]+)"/g)) els.set('#' + m[1], new El());
      const v = /id="trade-berries"[^>]*value="(\d+)"/.exec(html); if (v) els.get('#trade-berries')!.value = v[1]; },
    close: () => {}, persist: () => {}, refresh: () => {}, toast: t => toasts.push(t) });
  return { desk, sent, toasts, el: (id: string) => els.get(id)! };
}
const state = (mine: number, myLock: boolean, theirLock: boolean) => ({ type: 'trade-state' as const, tradeId: 't1', partner: { nickname: '친구' },
  mine: { berries: mine, items: [] }, theirs: { berries: 0, items: [] }, myLock, theirLock });

test('상대가 먼저 확정하면 보내지 못한 내 고침은 화면에서 되돌리고 알려 준다', () => {
  const h = harness();
  h.desk.receive(state(100, false, false));
  h.el('#trade-berries').value = '500';          // 아직 서버로 안 간 고침
  h.desk.receive(state(100, false, true));       // 그 사이 상대가 확정
  assert.equal(h.el('#trade-berries').value, '100');
  assert.ok(h.toasts.some(t => t.includes('되돌렸어요')));
  assert.equal(h.el('#trade-berries').disabled, true);
});

test('상대가 확정한 뒤 내 확정은 제안을 다시 보내지 않고 확정만 보낸다', () => {
  const h = harness();
  h.desk.receive(state(100, false, false));
  h.desk.receive(state(100, false, true));
  h.sent.length = 0;
  h.el('#trade-lock').onclick!();
  assert.deepEqual(h.sent.map(m => m.type), ['trade-lock']);
});

test('아무도 확정하지 않았으면 확정 때 최신 제안을 먼저 보낸다(기존 동작)', () => {
  const h = harness();
  h.desk.receive(state(0, false, false));
  h.el('#trade-berries').value = '300';
  h.el('#trade-lock').onclick!();
  assert.deepEqual(h.sent.map(m => m.type), ['trade-offer', 'trade-lock']);
});
