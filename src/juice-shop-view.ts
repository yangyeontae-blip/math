import type { Save } from './rules';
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

export function showJuiceShop(s: Save, h: FinSocViewHooks): void {
  const fin = ensureFinanceSociology(s);
  const mood = currentJuiceMood(s);
  const left = juiceRunsRemaining(s);
  const latest = fin.juiceReceipts[0] ?? null;

  const priceButtons = (
    [
      [25, '25베리 · 알뜰 가격', '이익은 작아도 비 오는 날까지 꾸준히 잘 팔려요'],
      [35, '35베리 · 적정 가격', '손님도 기분 좋고 사장님도 알맞은 이익이 남아요'],
      [55, '55베리 · 높은 가격', '한 잔 이익은 크지만 손님이 안 사면 재고가 남아요!'],
    ] as const
  )
    .map(
      ([price, label, desc]) => `
        <button type="button" class="finsoc-card-btn" data-juice-price="${price}" ${left <= 0 || s.berries < JUICE_INGREDIENT_COST ? 'disabled' : ''}>
          <span class="finsoc-card-icon" aria-hidden="true">🧃</span>
          <strong>1잔 ${label}</strong>
          <small>${desc}</small>
          <span class="finsoc-pill">재료비 100베리 내고 팔아 보기</span>
        </button>
      `,
    )
    .join('');

  const receiptHtml = latest
    ? `<section class="finsoc-event-box" id="juice-receipt">
        <span class="finsoc-kicker">방금 정산한 영수증 · ${esc(latest.weatherLabel)}</span>
        <h3>🧾 5잔 중 <b>${latest.sold}잔</b> 팔렸어요! (1잔 ${n(latest.price)}베리)</h3>
        <p>
          손님에게 받은 돈 + 나눔 회수: <b>${n(latest.revenue)}베리</b><br>
          과일·컵 재료비(원가): <b>-${n(latest.cost)}베리</b><br>
          👉 내 지갑에 진짜 남은 순이익: <b class="${latest.profit >= 0 ? 'finsoc-pos' : 'finsoc-neg'}">${latest.profit >= 0 ? '+' : ''}${n(latest.profit)}베리</b>
        </p>
        <small>💡 받은 돈(매출)이 전부 내 돈이 아니라, 재료비(원가)를 빼야 진짜 남은 돈(순이익)이에요!</small>
      </section>`
    : '';

  h.open(
    `<section class="finsoc-paper">
      <header class="finsoc-head">
        <span class="finsoc-kicker">금융의 숲 · 곰돌이 마스터네</span>
        <h2>🧃 숲속 주스 가게 운영하기</h2>
        <p>내 베리 <b>🍓 ${n(JUICE_INGREDIENT_COST)}베리</b>로 딸기주스 <b>${JUICE_BATCH_CUPS}잔 재료</b>(1잔 원가 20베리)를 준비해 오늘 날씨에 맞는 가격으로 팔아 보세요! 남은 주스는 이웃 나눔으로 1잔당 ${JUICE_LEFTOVER_VALUE}베리만 돌려받아요.</p>
      </header>

      <div class="finsoc-wallet">
        <div><span>내 지갑 베리</span><strong>🍓 ${n(s.berries)}<small>베리</small></strong></div>
        <div><span>오늘 남은 장사 횟수</span><strong>${left}<small> / 3번</small></strong></div>
        <div><span>5잔 재료비(원가)</span><strong>100<small>베리 (1잔 20베리)</small></strong></div>
      </div>

      <article class="finsoc-case-detail">
        <span class="finsoc-pill">오늘의 숲 날씨와 손님 소식</span>
        <h3>${mood.icon} ${mood.title}</h3>
        <p>${mood.hint}</p>
        <label class="finsoc-note-field" for="juice-note">
          <span>왜 이 가격으로 정했나요? 한 줄 메모 (선택)</span>
          <input id="juice-note" type="text" maxlength="60" placeholder="예: 비가 와서 알뜰한 가격으로 다 팔기로 했어요">
        </label>
        <div class="finsoc-grid">${priceButtons}</div>
        ${s.berries < JUICE_INGREDIENT_COST ? '<p class="finsoc-soc-note">💡 지갑에 100베리가 부족하면 입구의 <b>🌱 새싹 지원소</b>에 들러 보세요!</p>' : ''}
      </article>

      ${receiptHtml}

      <div class="finsoc-footer-actions">
        ${h.back ? '<button type="button" class="secondary" data-finsoc-back>← 안내판으로</button>' : ''}
        <button type="button" class="secondary" data-close>금융의 숲으로 돌아가기</button>
      </div>
    </section>`,
    'finsoc-modal',
  );

  document.querySelectorAll<HTMLButtonElement>('[data-juice-price]').forEach(btn => {
    btn.onclick = () => {
      try {
        const price = Number(btn.dataset.juicePrice) as 25 | 35 | 55;
        const note = document.querySelector<HTMLInputElement>('#juice-note')?.value?.trim() || undefined;
        const res = runJuiceShopBatch(s, price, 'evidence', note);
        h.persist();
        h.refresh();
        const sign = res.receipt.profit >= 0 ? '+' : '';
        h.toast(`🧃 ${res.receipt.sold}잔 판매! 순이익 ${sign}${res.receipt.profit}베리가 지갑에 반영되었어요!`);
        showJuiceShop(s, h);
      } catch (e) {
        h.toast((e as Error).message);
      }
    };
  });

  const backBtn = document.querySelector<HTMLButtonElement>('[data-finsoc-back]');
  if (backBtn && h.back) backBtn.onclick = h.back;
}
