import type { Save } from './rules';
import { financeArt, financeWeather } from './finance-sociology-art';
import { ensureFinanceSociology } from './finance-sociology';
import {
  JUICE_BATCH_CUPS,
  JUICE_INGREDIENT_COST,
  JUICE_LEFTOVER_VALUE,
  currentJuiceMood,
  juiceRunsRemaining,
  runJuiceShopBatch,
} from './juice-shop';
import type { FinSocViewHooks } from './budget-ledger-view';

const esc = (v: string) =>
  v.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
const n = (v: number) => v.toLocaleString('ko-KR');

const FLAVORS = [
  { id: 'berry', icon: '🍓', name: '숲딸기 주스' },
  { id: 'apple', icon: '🍎', name: '아삭사과 주스' },
  { id: 'lemon', icon: '🍋', name: '꿀레몬 주스' },
] as const;

const CUSTOMER_CUES = {
  hot: { visitors: '🐿 🐰 🦊 🐻 🐥', bubble: '“목이 너무 말라요! 시원한 주스 한 잔 바로 주세요!”' },
  breezy: { visitors: '🐿 🐰 🦉', bubble: '“산책하다 들렀어요. 가격이 적당하면 기분 좋게 살게요!”' },
  rainy: { visitors: '🐸 🐢', bubble: '“비가 와서 손님이 적네요. 알뜰한 가격이면 단골이 들를 거예요.”' },
} as const;

export function showJuiceShop(s: Save, h: FinSocViewHooks, flavorId: 'berry' | 'apple' | 'lemon' = 'berry'): void {
  const fin = ensureFinanceSociology(s);
  const mood = currentJuiceMood(s);
  const left = juiceRunsRemaining(s);
  const latest = fin.juiceReceipts[0] ?? null;
  const flavor = FLAVORS.find(f => f.id === flavorId) ?? FLAVORS[0];
  const cue = CUSTOMER_CUES[mood.id];

  const flavorButtons = FLAVORS.map(
    f =>
      `<button type="button" class="secondary ${f.id === flavor.id ? 'is-selected' : ''}" data-juice-flavor="${f.id}" aria-pressed="${f.id === flavor.id}">${f.icon} ${f.name}</button>`,
  ).join('');

  const priceButtons = (
    [
      [25, '25베리 · 알뜰가', '1잔에 5베리 남아요 · 잘 팔려요'],
      [35, '35베리 · 적정가', '1잔에 15베리 남아요 · 딱 알맞아요'],
      [55, '55베리 · 높은 값', '1잔에 35베리 남아요 · 안 팔리면 남아요'],
    ] as const
  )
    .map(
      ([price, label, desc]) => `
        <button type="button" class="finsoc-card-btn" data-juice-price="${price}" ${left <= 0 || s.berries < JUICE_INGREDIENT_COST ? 'disabled' : ''}>
          <span class="finsoc-card-icon" aria-hidden="true">${flavor.icon}</span>
          <strong>1잔 ${label}</strong>
          <small>${desc}</small>
          <span class="finsoc-pill">이 값으로 팔기! (재료값 100베리)</span>
        </button>
      `,
    )
    .join('');

  const cupShelf = Array.from({ length: JUICE_BATCH_CUPS }, () => `<span class="finsoc-cup is-ready">${flavor.icon}</span>`).join('');

  const receiptHtml = latest
    ? (() => {
        const unsold = Math.max(0, JUICE_BATCH_CUPS - latest.sold);
        const directSales = latest.sold * latest.price;
        const leftoverRecovery = unsold * JUICE_LEFTOVER_VALUE;
        const visualCups = [
          ...Array.from({ length: latest.sold }, () => `<span class="finsoc-cup is-sold" title="판매됨">🧃<em>판매</em></span>`),
          ...Array.from({ length: unsold }, () => `<span class="finsoc-cup is-leftover" title="남은 주스 나눔">🧺<em>나눔</em></span>`),
        ].join('');
        const comparisonRows =
          fin.juiceReceipts.length >= 2
            ? `<details class="finsoc-clue" open>
                <summary>📊 지난 장사 영수증 보기 (${Math.min(fin.juiceReceipts.length, 5)}건)</summary>
                <div class="finsoc-receipt-table-wrap">
                  <table class="finsoc-receipt-table">
                    <thead><tr><th>날씨</th><th>가격</th><th>팔림/남음</th><th>남은 돈</th></tr></thead>
                    <tbody>${fin.juiceReceipts
                      .slice(0, 5)
                      .map(
                        r => `<tr>
                          <td>${esc(r.weatherLabel.split(' ')[0])}</td>
                          <td>${n(r.price)}베리</td>
                          <td>${r.sold}잔 / ${JUICE_BATCH_CUPS - r.sold}잔</td>
                          <td class="${r.profit >= 0 ? 'finsoc-pos' : 'finsoc-neg'}"><b>${r.profit >= 0 ? '+' : ''}${n(r.profit)}</b></td>
                        </tr>`,
                      )
                      .join('')}</tbody>
                  </table>
                </div>
              </details>`
            : '';

        return `<section class="finsoc-event-box" id="juice-receipt">
          <span class="finsoc-kicker">방금 장사 영수증 · ${esc(latest.weatherLabel)}</span>
          <h3>🧾 5잔 중 <b>${latest.sold}잔</b> 팔리고 <b>${unsold}잔</b> 남았어요! (1잔 ${n(latest.price)}베리)</h3>
          <div class="finsoc-cup-tray" aria-label="판매 ${latest.sold}잔, 남음 ${unsold}잔">${visualCups}</div>
          <dl class="finsoc-receipt-calc">
            <div><dt>손님에게 판 돈 (${latest.sold}잔 × ${n(latest.price)})</dt><dd>${n(directSales)}베리</dd></div>
            <div><dt>남은 주스 나눠 주고 받은 돈 (${unsold}잔 × ${JUICE_LEFTOVER_VALUE})</dt><dd>+${n(leftoverRecovery)}베리</dd></div>
            <div><dt>받은 돈 모두</dt><dd><b>${n(latest.revenue)}베리</b></dd></div>
            <div><dt>과일·컵 재료값</dt><dd class="finsoc-neg">-${n(latest.cost)}베리</dd></div>
            <div class="is-total"><dt>👉 내 지갑에 진짜 남은 돈 (이익)</dt><dd class="${latest.profit >= 0 ? 'finsoc-pos' : 'finsoc-neg'}"><b>${latest.profit >= 0 ? '+' : ''}${n(latest.profit)}베리</b></dd></div>
          </dl>
          ${
            fin.dreamGoal && latest.profit > 0 && h.openGoal
              ? `<div class="finsoc-inline-actions" style="margin-top:8px">
                  <button type="button" class="primary" id="juice-save-to-goal">🎯 번 베리를 "${esc(fin.dreamGoal.targetName)}" 저금통에 넣기</button>
                </div>`
              : ''
          }
          ${comparisonRows}
        </section>`;
      })()
    : '';

  h.open(
    `<section class="finsoc-paper finsoc-juice">
      <header class="finsoc-head">
        <div class="finsoc-header-art">${financeArt('juice')}</div>
        <span class="finsoc-kicker">금융의 숲 · 곰돌이 마스터네</span>
        <h2>🧃 곰돌이 주스 가게</h2>
        <p>오늘 날씨를 보고 주스 값을 정해요. <b>100베리</b>로 5잔을 만들어 팔아 봐요. 얼마에 팔아야 많이 남을까요?</p>
      </header>

      <div class="finsoc-wallet">
        <div><span>내 지갑 베리</span><strong>🍓 ${n(s.berries)}<small>베리</small></strong></div>
        <div><span>오늘 남은 장사</span><strong>${left}<small> / 3번</small></strong></div>
        <div><span>5잔 재료값</span><strong>100<small>베리 (1잔 20)</small></strong></div>
      </div>

      <article class="finsoc-case-detail">
        <span class="finsoc-pill">① 오늘 날씨 보기</span>
        <h3>${mood.icon} ${mood.title}</h3>
        <div class="finsoc-juice-scene">
          ${financeWeather(mood.id)}
          <div class="finsoc-visitors" aria-hidden="true">${cue.visitors}</div>
          <p><b>${cue.bubble}</b><br><small>${mood.hint}</small></p>
        </div>

        <div class="finsoc-juice-prep">
          <span class="finsoc-pill">② 주스 5잔 만들기 (재료값 100베리)</span>
          <div class="finsoc-inline-actions">${flavorButtons}</div>
          <div class="finsoc-cup-tray" aria-label="${flavor.name} 5잔 진열됨">${cupShelf}<small>${flavor.name} 5잔 준비 완료</small></div>
        </div>

        <span class="finsoc-pill">③ 값 정하고 팔기!</span>
        <div class="finsoc-grid">${priceButtons}</div>

        <details class="finsoc-clue">
          <summary>✍️ 왜 이 값으로 정했어요? (안 써도 돼요)</summary>
          <label class="finsoc-note-field" for="juice-note">
            <span>이 값으로 정한 까닭</span>
            <input id="juice-note" type="text" maxlength="60" placeholder="예: 비가 와서 알뜰한 가격으로 다 팔기로 했어요">
          </label>
        </details>
        ${s.berries < JUICE_INGREDIENT_COST ? '<p class="finsoc-soc-note">💡 재료값 100베리가 없나요? 입구의 <b>🌱 새싹 지원소</b>에 가 보거나 모험에서 베리를 모아 와요!</p>' : ''}
      </article>

      ${receiptHtml}

      <div class="finsoc-footer-actions">
        ${h.back ? '<button type="button" class="secondary" data-finsoc-back>← 안내판으로</button>' : ''}
        <button type="button" class="secondary" data-close>금융의 숲으로 돌아가기</button>
      </div>
    </section>`,
    'finsoc-modal',
  );

  document.querySelectorAll<HTMLButtonElement>('[data-juice-flavor]').forEach(btn => {
    btn.onclick = () => showJuiceShop(s, h, btn.dataset.juiceFlavor as 'berry' | 'apple' | 'lemon');
  });

  document.querySelectorAll<HTMLButtonElement>('[data-juice-price]').forEach(btn => {
    btn.onclick = () => {
      try {
        const price = Number(btn.dataset.juicePrice) as 25 | 35 | 55;
        const note = document.querySelector<HTMLInputElement>('#juice-note')?.value?.trim() || undefined;
        const res = runJuiceShopBatch(s, price, 'evidence', note);
        h.persist();
        h.refresh();
        const sign = res.receipt.profit >= 0 ? '+' : '';
        h.toast(`🧃 ${flavor.name} ${res.receipt.sold}잔 팔았어요! 남은 돈 ${sign}${res.receipt.profit}베리!`);
        showJuiceShop(s, h, flavor.id);
      } catch (e) {
        h.toast((e as Error).message);
      }
    };
  });

  const saveToGoalBtn = document.querySelector<HTMLButtonElement>('#juice-save-to-goal');
  if (saveToGoalBtn && h.openGoal) saveToGoalBtn.onclick = h.openGoal;

  const backBtn = document.querySelector<HTMLButtonElement>('[data-finsoc-back]');
  if (backBtn && h.back) backBtn.onclick = h.back;
}
