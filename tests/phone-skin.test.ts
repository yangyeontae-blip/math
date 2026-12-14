import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PHONE_ICONS, PH_PALETTE, PH_INK, phoneIconSvg, phoneIconUrl } from '../src/phone-icons';
import { parseCount, rollValue } from '../src/phone-hud';

const css = readFileSync(new URL('../src/phone-skin.css', import.meta.url), 'utf8');

test('폰 아이콘 한 벌: 같은 격자·선 굵기·선색, 채움은 팔레트 색만', () => {
  const allowed = new Set<string>([...Object.values(PH_PALETTE), PH_INK].map(c => c.toLowerCase()));
  for (const [name, body] of Object.entries(PHONE_ICONS)) {
    const svg = phoneIconSvg(name as keyof typeof PHONE_ICONS);
    assert.match(svg, /viewBox="0 0 24 24"/, name);
    assert.match(svg, /stroke-width="1\.8" stroke-linecap="round" stroke-linejoin="round"/, name);
    for (const m of body.matchAll(/(?:fill|stroke)="(#[0-9a-fA-F]{3,8})"/g)) assert.ok(allowed.has(m[1].toLowerCase()), `${name}: 팔레트 밖 색 ${m[1]}`);
    assert.ok(!/<image|href=|url\(/.test(body), `${name}: 외부 그림을 부르면 안 돼요`);
    assert.ok(phoneIconUrl(name as keyof typeof PHONE_ICONS).startsWith('url("data:image/svg+xml,'), name);
  }
});

test('스킨이 쓰는 아이콘 변수는 모두 아이콘 한 벌에 있어요', () => {
  const used = new Set(Array.from(css.matchAll(/var\(--ph-i-([a-z]+)\)/g), m => m[1]));
  for (const name of used) assert.ok(name in PHONE_ICONS, `없는 아이콘 --ph-i-${name}`);
  for (const must of ['bag', 'map', 'gear', 'talk', 'jump', 'attack', 'berry', 'home', 'compass', 'friends', 'chat', 'more', 'close']) assert.ok(used.has(must), `독·행동 단추 아이콘 ${must}`);
});

test('스킨: 외부 요청 없음, 글자 위계 3단, 눌림 0.12초', () => {
  assert.ok(!/url\((['"]?)(https?:|\/\/)/.test(css), '외부 주소를 부르면 안 돼요');
  assert.match(css, /--ph-t1:800 16px\/22px/);
  assert.match(css, /--ph-t2:700 14px\/20px/);
  assert.match(css, /--ph-t3:700 11px\/14px/);
  assert.match(css, /transform \.12s/);
  const stripped = css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'/g, '');
  let depth = 0; for (const ch of stripped) { if (ch === '{') depth++; if (ch === '}') depth--; assert.ok(depth >= 0); }
  assert.equal(depth, 0, '괄호 짝');
});

test('베리 숫자 굴리기: 글 읽기와 끝값', () => {
  assert.equal(parseCount('128,450'), 128450);
  assert.equal(parseCount(''), null);
  assert.equal(parseCount('베리'), null);
  assert.equal(rollValue(100, 200, 0), 100);
  assert.equal(rollValue(100, 200, 1), 200);
  assert.equal(rollValue(100, 200, 5), 200);
  assert.ok(rollValue(100, 200, 0.5) > 150, '앞에서 빠르고 끝에서 천천히');
  assert.equal(rollValue(500, 300, 1), 300);
});
