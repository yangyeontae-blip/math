import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

// 지도 창의 모든 버튼이 눌렀을 때 할 일을 갖고 있어야 해요(명예의 전당 버튼이 빠져 창이 안 열렸던 일의 재발 방지).
test('every button in the island map window has a click handler', () => {
  const src = readFileSync(new URL('../src/main.ts', import.meta.url), 'utf8');
  const start = src.indexOf('function openNavigation()'), end = src.indexOf('function openAdventureMap()');
  assert.ok(start > 0 && end > start);
  const body = src.slice(start, end);
  const ids = [...body.matchAll(/navButton\('(\w+)'/g)].map(m => m[1]);
  assert.ok(ids.includes('hall') && ids.length > 8);
  const actions = body.slice(body.lastIndexOf('navPage('));
  for (const id of ids) assert.match(actions, new RegExp(`[{,]\\s*${id}\\s*:`), `${id} has no handler`);
});
