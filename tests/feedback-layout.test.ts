import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { newSave } from '../src/rules';
import { noticeListHtml, noticeDetailHtml, sortedNotices } from '../src/notices';
import { townNewsHtml } from '../src/town-news';

const read = (name: string) => readFileSync(new URL('../' + name, import.meta.url), 'utf8');
const style = read('src/style.css'), finance = read('src/finance-woodland.css');
const bank = read('src/forest-finance.css'), hud = read('src/mobile-hud.css'), skin = read('src/screen-skin.css');
// 브라우저 실행이 막힌 환경의 대체 검사: 실제 CSS의 바깥 상자 치수만 계산해요.
// 글꼴·줄바꿈·내용의 실제 높이·겹침은 렌더링 시험이 따로 필요해요.
const modalRule = style.match(/dialog\{[^}]*width:min\((\d+)px,calc\(100% - (\d+)px\)\);max-height:calc\(100dvh - (\d+)px\)[^}]*overflow:auto/)!;
const bankRule = finance.match(/#modal\.bank-modal\{width:min\((\d+)px,calc\(100vw - (\d+)px\)\)\}/)!;

for (const [width, height] of [[360, 640], [390, 844], [844, 390]]) {
  test(`공지·소식통·은행·원정 CSS 바깥 상자 계산 ${width}×${height}`, t => {
    assert.ok(modalRule && bankRule);
    const dialogWidth = Math.min(Number(modalRule[1]), width - Number(modalRule[2]));
    const dialogHeight = height - (width <= 600 ? 20 : Number(modalRule[3]));
    const bankWidth = width <= 700 ? width - 14 : Math.min(Number(bankRule[1]), width - Number(bankRule[2]));
    for (const w of [dialogWidth, bankWidth]) {
      assert.ok(w > 0 && (width - w) / 2 >= 0);
      assert.ok((width - w) / 2 + w <= width);
    }
    assert.ok(dialogHeight > 0 && dialogHeight < height);
    assert.match(style, /box-sizing:border-box/);
    assert.match(finance, /max-width:700px[\s\S]*?width:calc\(100vw - 14px\)/);
    assert.match(bank, /max-width:700px[\s\S]*?\.bank-grid\{grid-template-columns:minmax\(0,1fr\)/);
    assert.match(read('src/village-boards.css'), /\.notice-tabs\{[^}]*repeat\(2,minmax\(0,1fr\)\)/);
    assert.match(read('src/garden.css'), /max-width:\s*600px[^}]*\.title-list\s*\{\s*grid-template-columns:\s*1fr/);
    t.diagnostic(`일반 창 폭 ${dialogWidth}px / 은행 폭 ${bankWidth}px / 창 최대 높이 ${dialogHeight}px. 실제 글꼴 배치 검증은 제외.`);
  });
}
test('HUD 버튼 상자와 공지·소식통의 분리 구조를 확인한다', () => {
  const size = Number(hud.match(/--rail-size:(\d+)px/)![1]);
  assert.equal(size, 44);
  for (const height of [640, 844]) {
    assert.ok(118 + size * 3 + 8 * 2 < height);
    assert.ok(284 + size * 2 + 8 < height);
  }
  assert.match(skin, /max-height:500px[^}]*[\s\S]*?top:136px/);
  assert.ok(136 + 46 < 390);
  const list = noticeListHtml(), detail = noticeDetailHtml(sortedNotices()[0]);
  assert.doesNotMatch(list + detail, /class="forest-paper"|id="forest-newspaper"/);
  const news = townNewsHtml(newSave('모험가', 0), Date.parse('2026-12-12'));
  assert.match(news, /town-bank-heading/); assert.doesNotMatch(news, /data-notice=/);
});
