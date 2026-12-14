import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { readGrowth } from '../src/phone-growth';
import { placeLabel } from '../src/phone-hud';

const css = readFileSync(new URL('../src/phone-growth.css', import.meta.url), 'utf8');
const ts = readFileSync(new URL('../src/phone-growth.ts', import.meta.url), 'utf8');

test('내 성장: 화면 글에서 레벨·경험치·남은 경험치·베리를 읽어요', () => {
  const g = readGrowth('37', '경험치 900 / 1480', '128,450');
  assert.deepEqual(g, { level: 37, xp: 900, need: 1480, pct: 60.8, remain: 580, berries: 128450 });
  assert.equal(readGrowth('5', '', '0').need, 200, '글이 없으면 레벨×40');
  assert.equal(readGrowth('5', '경험치 0 / 200', '').berries, null, '베리 글이 없으면 칸을 숨겨요');
  assert.equal(readGrowth('2', '경험치 999 / 80', '1').pct, 100, '넘쳐도 100%');
  assert.equal(readGrowth('1', '경험치 79 / 80', '1').pct, 98.7, '반올림으로 100%가 되지 않게 내림');
});

test('내 성장: 새 서버 요청·새 저장 필드 없음, 화면 읽기 레이블과 버닝 칩 자리', () => {
  assert.ok(!/fetch\(|XMLHttpRequest|WebSocket|localStorage|getState\(/.test(ts), '화면 글만 읽어요');
  assert.match(ts, /role', 'dialog'/);
  assert.match(ts, /aria-modal', 'true'/);
  assert.match(ts, /role="progressbar"/);
  assert.match(ts, /opener\.focus/, '닫으면 메달로 초점이 돌아가요');
  assert.match(ts, /class="ph-growth-burn" hidden/, '버닝타임 칩은 지금 숨김');
  assert.ok(!/url\((['"]?)(https?:|\/\/)/.test(css));
  assert.match(css, /prefers-reduced-motion/);
});

test('위치 알약: 이름만(아이콘·설명 줄 빼고)', () => {
  const el = { childNodes: [
    { nodeType: 1, textContent: '❋' },
    { nodeType: 3, textContent: ' 베리숲 마을 ' },
    { nodeType: 1, textContent: '평화로운 오후' },
  ] } as unknown as Element;
  assert.equal(placeLabel(el), '베리숲 마을');
});
