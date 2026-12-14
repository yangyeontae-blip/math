import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// 2026-12-14 선생님 폰 캡처(배움의 홀 겹침) 뒤 정한 실내·장소 화면 쌓기 규칙을 지켜요.
const hud = readFileSync(new URL('../src/phone-hud.css', import.meta.url), 'utf8');
const growth = readFileSync(new URL('../src/phone-growth.css', import.meta.url), 'utf8');
const ts = readFileSync(new URL('../src/phone-hud.ts', import.meta.url), 'utf8');

test('실내 아래 쌓기: 스킬 막대는 행동 단추 위 8px(3층), 말풍선은 그 위 8px', () => {
  assert.match(hud, /--ph-l3:calc\(var\(--ph-sb\) \+ var\(--ph-lift\) \+ var\(--ph-touch-h\) \+ 8px\)/);
  assert.match(hud, /\.academy-bar\.career-exploration-bar\{[^}]*bottom:var\(--ph-l3\)!important/);
  // 12/13 고침(끼운 스킬이 없으면 빈 판 숨김)을 덮어쓰지 않아요.
  assert.match(hud, /\.academy-bar\.career-exploration-bar:is\(\[hidden\],\.is-empty\)\{display:none!important\}/);
  assert.match(hud, /\.talk-bubble\{bottom:calc\(var\(--ph-l3\) \+ 64px\)!important\}/);
  // '← 중앙 광장'은 떠 있는 단추가 아니라 독의 칸이에요.
  assert.match(hud, /\.phone-dock #plaza-return\{--ph-cap:'광장'/);
});

test('장소 안내 카드와 알림: 알림은 카드의 실제 아래 끝 + 8px', () => {
  assert.match(growth, /#hud:has\(\.location-pill\.is-announcing\) ~ #toast\{top:var\(--ph-island-b,/);
  assert.match(ts, /--ph-island-b', `\$\{Math\.ceil\(top \+ place\.offsetHeight \+ 8\)\}px`/);
  assert.match(ts, /removeProperty\('--ph-island-b'\)/);
});

test('사냥·수련 중: 장소 안내 카드 숨김, 알림은 체력 판 아래, 물약은 스킬 칸 옆', () => {
  assert.match(hud, /#hud\.has-career-combat \.location-pill\.is-announcing\{display:none!important\}/);
  assert.match(hud, /#hud\.has-career-combat ~ #toast\{top:calc\(var\(--ph-st\) \+ 152px\)!important\}/);
  assert.match(hud, /\.career-supplies\{right:calc\(14px \+ 2 \* 56px \+ 8px \+ 8px\)!important/);
});
