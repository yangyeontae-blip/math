import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { feedbackError, sendFeedback, type FeedbackPayload } from '../src/feedback';
import { POSTBOX_KINDS, POSTBOX_REWARD, postboxRewardToday } from '../src/postbox';

const read = (path: string) => readFileSync(new URL('../' + path, import.meta.url), 'utf8');

// CSS와 Vite 환경값만 대체하고 실제 화면 함수·이벤트 핸들러를 실행한다. 렌더링 검사는 아니다.
function loadView(path: string, document: object, feedback: object, timers: ((callback: () => void) => void) = () => {}) {
  const source = read(path).replaceAll('import.meta.env.BASE_URL', '"/"');
  const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  const exports: Record<string, Function> = {};
  const require = (id: string) => id.endsWith('.css') ? {} : id === './postbox' ? { POSTBOX_KINDS, POSTBOX_REWARD } : feedback;
  new Function('exports', 'require', 'document', 'setTimeout', code)(exports, require, document, timers);
  return exports;
}

function elements() {
  const nodes = new Map<string, any>();
  const node = (id: string): any => {
    if (!nodes.has(id)) nodes.set(id, { value: '', checked: false, textContent: '', lastChild: { textContent: '' }, focus() {} });
    return nodes.get(id);
  };
  const kinds = POSTBOX_KINDS.map(k => ({ dataset: { kind: k.id }, setAttribute() {}, onclick: () => {} }));
  const root = { querySelector: node, querySelectorAll: () => kinds, classList: { add() {} }, isConnected: true };
  return { node, kinds, root };
}

test('우체통 화면에 기본 펼침 도움말 여섯 항목과 종류별 힌트·동의가 포함된다', () => {
  const { root } = elements(); let html = '';
  const view = loadView('src/postbox-view.ts', { querySelector: () => root }, {});
  view.showPostbox({ open: (value: string) => { html = value; }, close() {}, toast() {}, reward() {} });
  const help = html.match(/<details class="postbox-help" open>([\s\S]*?)<\/details>/)![1];
  assert.equal((help.match(/<p>/g) ?? []).length, 6);
  for (const phrase of ['이렇게 쓰면 좋아요', '어디서 무엇을 하다가 어떻게 됐는지', '종류를 맞게', '어떤 게 좋았는지', '조금만 조심해요', '베리·돌', '같은 글', '이름·학교·반·전화번호', '고마워요', '큰 힘', '하루 첫 편지', '50개', '진짜 의견']) assert.ok(help.includes(phrase), phrase);
  assert.ok(html.indexOf('postbox-help') < html.indexOf('class="postbox-kinds"'));
  assert.match(help, /tabindex="0" role="region" aria-label=/);
  assert.match(html, /id="postbox-consent"/);
  assert.deepEqual(POSTBOX_KINDS.map(k => [k.id, k.category]), [['bug', '오류 제보'], ['idea', '개선 제안'], ['love', '좋았던 점']]);
  assert.match(POSTBOX_KINDS[0].hint, /어느 화면.*무엇.*어떻게/);
});

test('우체통 안내를 추가해도 동의·실패·재시도·중복 전송 차단과 성공 후 하루 첫 보상만 유지한다', async () => {
  const { root, node, kinds } = elements(), callbacks: (() => void)[] = [], requests: FeedbackPayload[] = [];
  let fail = true, resolveRequest: (() => void) | undefined;
  const fetcher = (async (_url: unknown, init: RequestInit) => {
    requests.push(JSON.parse(init.body as string));
    if (fail) throw Error('offline');
    await new Promise<void>(resolve => { resolveRequest = resolve; });
    return Response.json({ ok: true, stored: true });
  }) as typeof fetch;
  const view = loadView('src/postbox-view.ts', { querySelector: () => root }, {
    feedbackError, sendFeedback: (payload: FeedbackPayload) => sendFeedback(payload, fetcher),
  }, callback => { callbacks.push(callback); });
  const data = new Map<string, string>();
  const storage = { getItem: (key: string) => data.get(key) ?? null, setItem: (key: string, value: string) => { data.set(key, value); } };
  let berries = 0, closed = 0, now = new Date(2026, 11, 12, 9);
  view.showPostbox({ open() {}, close() { closed++; }, toast() {}, reward(amount: number) { if (postboxRewardToday(storage, now)) berries += amount; } });
  const message = node('#postbox-message'), consent = node('#postbox-consent'), send = node('#postbox-send');
  message.value = '상점 간판의 글자가 잘 보여서 좋아요.'; message.oninput();
  await send.onclick(); assert.equal(requests.length, 0); assert.match(node('#postbox-result').textContent, /동의/);
  consent.checked = true; consent.onchange();
  await send.onclick(); assert.equal(requests.length, 1); assert.equal(berries, 0); assert.equal(callbacks.length, 0);
  fail = false;
  const pending = send.onclick(); await send.onclick();
  assert.equal(requests.length, 2); assert.equal(send.disabled, true);
  resolveRequest!(); await pending;
  assert.equal(requests[0].requestId, requests[1].requestId);
  assert.deepEqual(Object.keys(requests[1]).sort(), ['category', 'consent', 'message', 'requestId']);
  assert.equal(requests[1].category, '오류 제보'); assert.equal(requests[1].consent, true);
  assert.equal(berries, 0); callbacks.shift()!(); assert.equal(berries, 50); assert.equal(closed, 1);
  for (const nextDay of [false, true]) {
    if (nextDay) now = new Date(2026, 11, 13, 9);
    kinds[2].onclick();
    message.value = '동물들이 귀여워서 모험이 즐거워요.'; message.oninput();
    consent.checked = true; consent.onchange();
    const sending = send.onclick(); resolveRequest!(); await sending; callbacks.shift()!();
    assert.equal(berries, nextDay ? 100 : 50);
    assert.equal(requests.at(-1)!.category, '좋았던 점');
  }
  assert.equal(POSTBOX_REWARD, 50);
  assert.match(read('src/main.ts'), /if \(state && postboxRewardToday\(localStorage\)\) \{ state\.berries \+= berries; persist\(\)/);
});

test('기존 의견 화면에도 구체적인 상황·분류·응원 안내와 개인정보·동의가 함께 남는다', () => {
  const { root, node } = elements(); let html = '';
  const view = loadView('src/feedback-view.ts', { querySelector: (selector: string) => selector === '#feedback-form' ? root : node(selector) }, { FEEDBACK_CATEGORIES: ['오류 제보', '개선 제안', '좋았던 점'] });
  view.showFeedback((value: string) => { html = value; }, () => '', () => {});
  for (const phrase of ['종류에 맞게', '어디서 무엇을 하다 어떻게', '같은 글', '응원', '힘이 돼요', '이름·학교·학급·연락처']) assert.ok(html.includes(phrase), phrase);
  assert.match(html, /id="feedback-consent" type="checkbox" required/);
});

test('360×640 우체통은 도움말만 높이를 제한하고 입력·전송 공간과 넘침 스크롤을 확보한다', t => {
  const css = read('src/postbox.css');
  const compact = css.slice(css.indexOf('@media (max-width:620px) and (max-height:700px)'));
  const help = Number(compact.match(/\.postbox-help-lines\{max-height:(\d+)px/)![1]);
  const input = Number(compact.match(/\.postbox-write textarea\{height:(\d+)px/)![1]);
  const send = Number(compact.match(/\.postbox-send\{[^}]*min-height:(\d+)px/)![1]);
  assert.match(css, /\.postbox-help-lines\{[^}]*overflow:auto/);
  assert.match(compact, /#modal\.postbox-modal\{max-height:calc\(100dvh - 20px\);overflow:auto\}/);
  assert.match(compact, /#postbox-result:empty\{display:none\}/);
  assert.ok(input >= 90 && send >= 44);
  // 표준 글자 크기의 제목(2줄), 도움말 머리·테두리, 종류(2줄), 공개 안내·동의(각 2줄) 예산.
  const budget = 24 + 64 + (help + 34) + 64 + (input + 4) + 54 + 50 + (send + 10);
  assert.ok(budget <= 640 - 20, `예상 상자 높이 ${budget}`);
  t.diagnostic(`360×640 상자 예산 ${budget}px / 한도 620px. 글꼴·확대·키보드·실제 줄바꿈은 브라우저 검증 대상.`);
});
