// 주소 하나로 모으기(1/1 이사 준비): 주소 가르기, 이사 시각, 옛 주소 저장을 건드리지 않는지.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {HOME_ADDRESS, KNOWN_ADDRESSES, MOVE_AT, addressLabel, addressStartHtml, classifyAddress, currentAddress, moveBypassed, moveScreenHtml, moveStarted, setMoveBypass} from '../src/home-address.ts';

test('정본 주소는 상수 하나이고 주소 4곳이 모두 표에 있어요', () => {
  assert.equal(HOME_ADDRESS, 'https://yeontae.com/berryforest/');
  assert.deepEqual(KNOWN_ADDRESSES.map(a => addressLabel(a.url)), ['yeontae.com/berryforest', 'yangyeontae-blip.github.io/math', 'berry-forest.yangyeontae.workers.dev', 'berry-forest-school.vercel.app']);
});

test('주소마다 새 집·옛 주소·기기 안을 가려요', () => {
  for (const href of ['https://yeontae.com/berryforest/', 'https://yeontae.com/berryforest', 'https://yeontae.com/berryforest/index.html', 'https://yeontae.com/berryforest/?x=1'])
    assert.deepEqual(classifyAddress(href), {kind: 'home', label: 'yeontae.com/berryforest'}, href);
  assert.deepEqual(classifyAddress('https://yangyeontae-blip.github.io/math/'), {kind: 'old', label: 'yangyeontae-blip.github.io/math'});
  assert.deepEqual(classifyAddress('https://berry-forest.yangyeontae.workers.dev/'), {kind: 'old', label: 'berry-forest.yangyeontae.workers.dev'});
  assert.deepEqual(classifyAddress('https://berry-forest-school.vercel.app/'), {kind: 'old', label: 'berry-forest-school.vercel.app'});
  // 같은 yeontae.com이어도 다른 길(예: 연태홈·수업 허브)은 베리숲 새 집이 아니에요.
  assert.equal(classifyAddress('https://yeontae.com/berryforestx/').kind, 'old');
  assert.equal(classifyAddress('https://yeontae.com/').kind, 'old');
  assert.equal(classifyAddress('http://127.0.0.1:4173/').kind, 'local');
  assert.equal(classifyAddress('capacitor://localhost/').kind, 'local');
  assert.equal(classifyAddress('capacitor://localhost/').label, '이 기기 앱');
});

test('이사는 한국 시각 2027-01-01 00:00부터예요', () => {
  assert.equal(MOVE_AT, Date.parse('2026-12-31T15:00:00Z'));
  assert.equal(moveStarted(MOVE_AT - 1), false);
  assert.equal(moveStarted(MOVE_AT), true);
  const old = {href: 'https://yangyeontae-blip.github.io/math/'};
  assert.equal(currentAddress(old, MOVE_AT - 1).moved, false);
  assert.equal(currentAddress(old, MOVE_AT).moved, true);
  assert.equal(currentAddress({href: HOME_ADDRESS}, MOVE_AT + 86400000).moved, false, '새 집은 이사 뒤에도 게임 그대로');
});

test('미리보기 값은 개발 서버에서만 받아요', () => {
  const before = Date.parse('2026-12-19T12:00:00+09:00');
  assert.deepEqual(currentAddress({href: 'http://127.0.0.1:4173/?bf-address=old'}, before), {kind: 'old', label: 'yangyeontae-blip.github.io/math', moved: false});
  assert.equal(currentAddress({href: 'http://127.0.0.1:4173/?bf-address=old&bf-now=2027-01-02'}, before).moved, true);
  assert.equal(currentAddress({href: 'http://127.0.0.1:4173/?bf-address=home&bf-now=2027-01-02'}, before).moved, false);
  // 실제 주소에서는 무시해요(아이가 주소 뒤에 붙여도 새 집이 옛 주소로 바뀌지 않아요).
  assert.equal(currentAddress({href: 'https://yeontae.com/berryforest/?bf-address=old&bf-now=2027-01-02'}, before).kind, 'home');
  assert.equal(currentAddress({href: 'https://yangyeontae-blip.github.io/math/?bf-now=2027-01-02'}, before).moved, false);
});

test('시작 화면 한 줄과 옛 주소 띠', () => {
  const home = addressStartHtml(classifyAddress(HOME_ADDRESS));
  assert.match(home, /이 주소에 저장돼요: <b>yeontae\.com\/berryforest<\/b>/);
  assert.doesNotMatch(home, /start-move-band/);
  const old = addressStartHtml(classifyAddress('https://berry-forest-school.vercel.app/'));
  assert.match(old, /이 주소에 저장돼요: <b>berry-forest-school\.vercel\.app<\/b>/);
  // 2026-12-20 선생님: 아이디 대신 저장 파일로 옮겨요.
  assert.match(old, /새 집으로 가기 전에 저장 파일을 받아 두어요/); assert.doesNotMatch(old, /아이디로 보관/);
  assert.match(old, /href="https:\/\/yeontae\.com\/berryforest\/"/);
  assert.match(addressStartHtml(classifyAddress('capacitor://localhost/')), /이 기기 앱/);
});

test('이사 안내 화면: 기록이 있으면 보관 버튼, 없으면 새 집 안내', () => {
  const info = classifyAddress('https://yangyeontae-blip.github.io/math/');
  const withSave = moveScreenHtml(info, {nickname: '<b>숲</b>', grade: 3, level: 74}, false);
  assert.match(withSave, /id="move-keep">이 기기 기록을 저장 파일로 내려받기/); assert.match(withSave, /저장 파일 불러오기/);
  assert.match(withSave, /Lv\.74/);
  assert.match(withSave, /지우지 않고 그대로/);
  assert.match(withSave, /&lt;b&gt;숲&lt;\/b&gt;/, '닉네임은 글자로만 보여요');
  assert.doesNotMatch(withSave, /<b>숲<\/b>/);
  const empty = moveScreenHtml(info, null, false);
  assert.doesNotMatch(empty, /id="move-keep"/);
  assert.match(empty, /저장된 모험이 없어요/);
  assert.match(moveScreenHtml(info, null, true), /읽지 못했어요[\s\S]*지우지 않고/);
});

test('오늘만 여기서 놀기 표시는 탭 저장소에만 남아요', () => {
  const m = new Map<string, string>();
  const store = {getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v)};
  assert.equal(moveBypassed(store), false);
  setMoveBypass(store);
  assert.equal(moveBypassed(store), true);
  assert.ok(![...m.keys()].some(k => k === 'berry-forest-save-v1'));
});

test('이사 안내 화면은 이 주소의 저장을 쓰거나 지우지 않아요', () => {
  const src = readFileSync(new URL('../src/main.ts', import.meta.url), 'utf8');
  const body = src.slice(src.indexOf('function showMoveScreen('), src.indexOf('async function begin('));
  assert.ok(body.length > 50);
  for (const word of ['persist', 'localStorage', 'removeItem', 'saveStore', 'begin(']) assert.ok(!body.includes(word), word);
  const mod = readFileSync(new URL('../src/home-address.ts', import.meta.url), 'utf8');
  assert.ok(!/localStorage|removeItem|clear\(/.test(mod));
});

test('한국 시각 23:59에서 00:01로 넘어가면 옛 주소만 이사 안내로 바뀐다',()=>{
 for(const {url:href} of KNOWN_ADDRESSES){
  assert.equal(currentAddress({href},Date.parse('2026-12-31T23:59:00+09:00')).moved,false);
  assert.equal(currentAddress({href},Date.parse('2027-01-01T00:01:00+09:00')).moved,href!==HOME_ADDRESS);
 }
});
