import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const css = readFileSync(new URL('../src/navigation.css', import.meta.url), 'utf8');

test('이전 메뉴 버튼이 숨겨진 창은 빈 띠를 접어 칭호·내용을 가리지 않는다', () => {
  assert.match(css, /\.modal-navigation:has\(#modal-back\[hidden\]\)\{display:none\}/);
});

test('가방·명예의 전당 창의 이전 메뉴 띠는 투명하고 버튼만 눌린다', () => {
  assert.match(css, /#modal\.inventory-modal \.modal-navigation\{[^}]*background:transparent[^}]*pointer-events:none\}/);
  assert.match(css, /#modal\.inventory-modal \.modal-navigation button\{pointer-events:auto\}/);
});
