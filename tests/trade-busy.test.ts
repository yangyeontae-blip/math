import test, { type TestContext } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { mountTrade, tradeAvailable } from '../src/trade-view';
import { mountTradeDialog } from '../src/trade-dialog';
import { newSave } from '../src/rules';
import { PlazaClient } from '../src/plaza-client';
import { plazaProfile } from '../src/plaza-identity';

// 네이티브 dialog의 열림·닫힘과 버튼 이벤트만 대체해 실제 수신/거절 함수를 실행해요.
// 렌더링·포커스·모바일 화면 배치는 이 시험의 확인 범위가 아니에요.
class ElementStub {
  onclick: (() => void) | null = null;
  textContent = ''; disabled = false;
  addEventListener() {}
}
class DialogStub {
  id = ''; className = ''; open = false; opens = 0; closes = 0;
  elements = new Map<string, ElementStub>();
  listeners = new Map<string, (event: { preventDefault: () => void }) => void>();
  private html = '';
  set innerHTML(html: string) {
    this.html = html; this.elements.clear();
    for (const match of html.matchAll(/id="([^"]+)"/g)) this.elements.set('#' + match[1], new ElementStub());
  }
  get innerHTML() { return this.html; }
  setAttribute() {}
  addEventListener(name: string, listener: (event: { preventDefault: () => void }) => void) { this.listeners.set(name, listener); }
  showModal() { this.open = true; this.opens++; }
  close() { this.open = false; this.closes++; }
}
const idle = { inTradeArea: true, modalOpen: false, bubbleOpen: false, battling: false, paused: false };
const invite = { type: 'trade-invite' as const, tradeId: 'request-1', from: { nickname: '모험가' } };

function fixture(t: TestContext, context = { ...idle }) {
  const main = new DialogStub(); main.id = 'modal'; main.open = context.modalOpen;
  main.innerHTML = '<input id="answer"><div id="question">풀던 문제</div>';
  const answer = main.elements.get('#answer')!; answer.textContent = '12';
  const dialogs = [main];
  const doc = {
    createElement: () => new DialogStub(),
    body: { append: (dialog: DialogStub) => dialogs.push(dialog) },
    querySelector: (selector: string) => selector === 'dialog[open]' ? dialogs.find(d => d.open) ?? null
      : dialogs.flatMap(d => [...d.elements]).find(([id]) => id === selector)?.[1] ?? null,
    querySelectorAll: () => [],
  };
  for (const [key, value] of Object.entries({ document: doc, localStorage: { getItem: () => null } })) {
    const before = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, { configurable: true, value });
    t.after(() => { if (before) Object.defineProperty(globalThis, key, before); else Reflect.deleteProperty(globalThis, key); });
  }
  const s = newSave('모험가', 0), saved = structuredClone(s);
  const progress = { scene: context.inTradeArea ? 'plaza' : 'forest', round: 3, question: { answer: 12 }, hints: 2 };
  const progressBefore = structuredClone(progress), sent: Record<string, unknown>[] = [];
  let paused = context.paused, forceAvailable = false, writes = 0;
  const modal = mountTradeDialog({ paused: () => paused, setPaused: value => { paused = value; },
    keepPaused: () => main.open || context.bubbleOpen,
    cancel: () => desk.dismiss() });
  const desk = mountTrade({ state: () => s,
    available: () => forceAvailable || tradeAvailable({ ...context, modalOpen: main.open || modal.isOpen, paused }),
    send: message => { sent.push(message); return true; }, open: modal.open, close: modal.close,
    persist: () => { writes++; }, refresh: () => {}, toast: () => {} });
  return { main, dialogs, modal, desk, sent, s,
    force: () => { forceAvailable = true; },
    assertPreserved() {
      assert.deepEqual(s, saved); assert.deepEqual(progress, progressBefore); assert.equal(writes, 0);
      assert.equal(main.open, context.modalOpen); assert.equal(main.closes, 0);
      assert.equal(main.elements.get('#answer'), answer); assert.equal(answer.textContent, '12');
      assert.equal(paused, context.paused);
    },
  };
}

for (const [name, context] of [
  ['시합장 대련', { ...idle, modalOpen: true, battling: true, paused: true }],
  ['신비의 대련장 시작 전 대기(안내 창)', { ...idle, modalOpen: true, paused: true }],
  ['친구 대전 상대 기다리는 중(대전 창)', { ...idle, modalOpen: true, paused: true }],
  ['일반 수학숲', { ...idle, inTradeArea: false, modalOpen: true, battling: true, paused: true }],
  ['별너머 심화숲', { ...idle, inTradeArea: false, modalOpen: true }],
  ['커리큘럼 활동', { ...idle, modalOpen: true, battling: true }],
  ['사냥 중 실시간 전투', { ...idle, inTradeArea: false }],
  ['보스 문제', { ...idle, modalOpen: true }],
  ['별빛 원정', { ...idle, inTradeArea: false, battling: true }],
  ['이야기 모험 문제', { ...idle, modalOpen: true }],
  ['대화 말풍선', { ...idle, bubbleOpen: true }],
  ['그 밖의 열린 모달', { ...idle, modalOpen: true }],
  ['문제 전환 중', { ...idle, battling: true }],
  ['일시 정지 중', { ...idle, paused: true }],
] as const) {
  test(`${name}: 거래 요청을 열지 않고 기존 거절로 응답하며 문제·저장을 보존한다`, t => {
    const f = fixture(t, { ...context });
    f.desk.receive(invite);
    assert.equal(f.modal.isOpen, false); assert.equal(f.dialogs[1].opens, 0);
    // 2026-12-14: 바쁜 동안의 자동 거절은 '지금 받지 않아요(refused)' 사유를 함께 보내요.
    assert.deepEqual(f.sent, [{ type: 'trade-reply', tradeId: invite.tradeId, accept: false, reason: 'refused' }]);
    f.desk.receive({ type: 'trade-closed', tradeId: invite.tradeId, reason: 'refused' });
    f.assertPreserved();
  });
}

test('한가한 광장에서는 기존 요청/수락 버튼을 보여 주고, 거절은 거래 창만 닫는다', t => {
  const f = fixture(t);
  f.desk.receive(invite);
  assert.equal(f.modal.isOpen, true);
  assert.ok(f.dialogs[1].elements.has('#trade-accept'));
  f.dialogs[1].elements.get('#trade-decline')!.onclick!();
  assert.equal(f.modal.isOpen, false);
  assert.deepEqual(f.sent, [{ type: 'trade-reply', tradeId: invite.tradeId, accept: false }]);
  f.assertPreserved();
});

test('예외적으로 문제 위에 요청 창이 떠도 거절은 입력·문제·장면·일시 정지를 보존한다', t => {
  const f = fixture(t, { ...idle, modalOpen: true, battling: true, paused: true });
  f.force(); f.desk.receive(invite);
  f.dialogs[1].elements.get('#trade-decline')!.onclick!();
  assert.equal(f.modal.isOpen, false); f.assertPreserved();
});

test('요청 창의 Escape도 일반 거절로 응답하고 문제 창을 닫지 않는다', t => {
  const f = fixture(t, { ...idle, modalOpen: true, paused: true });
  f.force(); f.desk.receive(invite);
  let prevented = false;
  f.dialogs[1].listeners.get('cancel')!({ preventDefault: () => { prevented = true; } });
  assert.equal(prevented, true); assert.equal(f.modal.isOpen, false);
  assert.equal(f.sent[0].accept, false); f.assertPreserved();
});

test('문제를 연 뒤 늦게 온 거래 승인은 창을 열지 않고 기존 취소로 정리한다', t => {
  const f = fixture(t, { ...idle, modalOpen: true, battling: true, paused: true });
  f.desk.receive({ type: 'trade-state', tradeId: 'late-accept' });
  assert.deepEqual(f.sent, [{ type: 'trade-cancel', tradeId: 'late-accept' }]);
  assert.equal(f.modal.isOpen, false); f.assertPreserved();
});

test('수락 뒤 정상 거래 창은 열리고 서버 종료 응답으로 거래 창만 닫힌다', t => {
  const f = fixture(t);
  f.desk.receive(invite); f.dialogs[1].elements.get('#trade-accept')!.onclick!();
  assert.equal(f.sent[0].accept, true);
  f.desk.receive({ type: 'trade-state', tradeId: invite.tradeId });
  assert.equal(f.modal.isOpen, true); assert.ok(f.dialogs[1].elements.has('#trade-mine'));
  f.desk.receive({ type: 'trade-closed', tradeId: invite.tradeId, reason: 'cancelled' });
  assert.equal(f.modal.isOpen, false); f.assertPreserved();
});

test('서버 종료/만료로 요청 창이 닫혀도 문제 상태에 손대지 않는다', t => {
  const f = fixture(t, { ...idle, modalOpen: true, paused: true });
  f.force(); f.desk.receive(invite);
  f.desk.receive({ type: 'trade-closed', tradeId: invite.tradeId, reason: 'expired' });
  assert.equal(f.modal.isOpen, false); f.assertPreserved();
});

test('PlazaClient의 실제 거래 수신 전달도 문제 중에는 차단된다', t => {
  const f = fixture(t, { ...idle, modalOpen: true, battling: true, paused: true });
  const socket = { readyState: 1, onopen: null as (() => void) | null,
    onmessage: null as ((e: { data: string }) => void) | null,
    onclose: null, onerror: null, send() {}, close() {} };
  const client = new PlazaClient('wss://plaza.example', { trade: f.desk.receive,
    status() {}, player() {}, leave() {}, clear() {}, emote() {} }, () => socket as unknown as WebSocket);
  client.sync(true, plazaProfile(f.s), { x: 0, y: 0, z: 8, angle: 0 }); socket.onopen!();
  socket.onmessage!({ data: JSON.stringify({ type: 'welcome', room: 'central-plaza-v1',
    id: '00000000-0000-4000-8000-000000000001', players: [] }) });
  socket.onmessage!({ data: JSON.stringify(invite) });
  assert.equal(f.sent[0].accept, false); assert.equal(f.modal.isOpen, false); f.assertPreserved(); client.stop();
});

test('실제 연결은 장면·모달·말풍선·전투·정지를 판정하고 거래 전용 닫기를 사용한다', () => {
  const main = readFileSync(new URL('../src/main.ts', import.meta.url), 'utf8');
  const binding = main.slice(main.indexOf('const tradeDesk='), main.indexOf('// 레벨 숫자가'));
  for (const flag of ['world.isPublicPlaza', 'world.isPublicMarket', '!world.partyScene', "document.querySelector('dialog[open]')", 'bubbleOpen()', '!!battle||!!curriculumRun', 'world?.paused']) assert.ok(binding.includes(flag), flag);
  assert.match(binding, /open:tradeDialog.open,close:tradeDialog.close/);
  assert.doesNotMatch(binding, /open:openModal|close:closeModal/);
  const world = readFileSync(new URL('../src/world.ts', import.meta.url), 'utf8');
  for (const name of ['isPublicPlaza', 'isPublicMarket']) {
    const getter = world.match(new RegExp(`get ${name}\\(\\)\\{([^}]+)\\}`))![1];
    for (const flag of ['this.active', '!this.inHunting', '!this.inAstralStudy', '!this.inTraining']) assert.ok(getter.includes(flag), `${name}: ${flag}`);
  }
});
