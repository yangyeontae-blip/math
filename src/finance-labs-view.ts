import type { Save } from './rules';
import { STOCKS, type MarketHistory } from './stock-market';
import { bankPrincipal } from './bank';
import {
  ensureFinanceSociology,
  MAX_WALLET_BERRIES,
  recordDecision,
  type ReasonTag,
} from './finance-sociology';
import type { FinSocViewHooks } from './budget-ledger-view';

const n = (v: number) => v.toLocaleString('ko-KR');

export const SAMPLE_MARKET_HISTORY: readonly MarketHistory[] = [
  { at: 1, prices: [100, 100, 100] },
  { at: 2, prices: [102, 112, 130] },
  { at: 3, prices: [99, 95, 76] },
  { at: 4, prices: [101, 88, 58] },
  { at: 5, prices: [104, 104, 84] },
  { at: 6, prices: [103, 116, 122] },
  { at: 7, prices: [98, 92, 68] },
  { at: 8, prices: [105, 106, 94] },
  { at: 9, prices: [106, 114, 112] },
  { at: 10, prices: [104, 108, 96] },
];

export interface DiversifyStrategyResult {
  label: string;
  startValue: number;
  endValue: number;
  minValue: number;
  maxDrawdownPct: number;
  series: number[];
}

export function simulateDiversification(
  history: readonly MarketHistory[],
  focusShop: number,
  budget = 1_000,
): { concentrated: DiversifyStrategyResult; diversified: DiversifyStrategyResult } {
  const rows = history.length >= 2 ? history : SAMPLE_MARKET_HISTORY;
  const shopIdx = Math.max(0, Math.min(STOCKS.length - 1, Math.floor(focusShop)));
  const first = rows[0].prices;

  const singleQty = Math.floor(budget / Math.max(1, first[shopIdx]));
  const singleCash = budget - singleQty * first[shopIdx];
  const singleSeries = rows.map(r => singleCash + singleQty * r.prices[shopIdx]);

  const eachBudget = Math.floor(budget / STOCKS.length);
  const divQty = STOCKS.map((_, i) => Math.floor(eachBudget / Math.max(1, first[i])));
  const divSpent = divQty.reduce((sum, q, i) => sum + q * first[i], 0);
  const divCash = budget - divSpent;
  const divSeries = rows.map(r => divCash + divQty.reduce((sum, q, i) => sum + q * r.prices[i], 0));

  const summarize = (label: string, series: number[]): DiversifyStrategyResult => {
    let peak = series[0];
    let maxDd = 0;
    let minVal = series[0];
    for (const v of series) {
      if (v > peak) peak = v;
      if (v < minVal) minVal = v;
      const dd = peak > 0 ? ((peak - v) / peak) * 100 : 0;
      if (dd > maxDd) maxDd = dd;
    }
    return {
      label,
      startValue: series[0],
      endValue: series[series.length - 1],
      minValue: minVal,
      maxDrawdownPct: Math.round(maxDd),
      series,
    };
  };

  return {
    concentrated: summarize(`${STOCKS[shopIdx].name} 한 곳만 사기`, singleSeries),
    diversified: summarize('세 가게에 나누어 사기', divSeries),
  };
}

export function showDiversifyLab(
  s: Save,
  h: FinSocViewHooks,
  history: readonly MarketHistory[] = SAMPLE_MARKET_HISTORY,
  focusShop = 2,
): void {
  const fin = ensureFinanceSociology(s);
  const sim = simulateDiversification(history, focusShop, 1_000);
  const firstBonus = fin.diversifyRuns === 0 ? 40 : 0;
  const shopButtons = STOCKS.map(
    (shop, i) =>
      `<button type="button" class="secondary ${i === focusShop ? 'is-selected' : ''}" data-div-shop="${i}" aria-pressed="${i === focusShop}">${shop.name} (${shop.min}~${shop.max}베리)</button>`,
  ).join('');

  h.open(
    `<section class="finsoc-paper">
      <header class="finsoc-head">
        <span class="finsoc-kicker">숲속 주식 거래소 · 나누어 담기 비교</span>
        <h2>⚖️ 한 곳 몰아 사기 vs 나누어 사기</h2>
        <p>만약 똑같이 <b>1,000베리</b>를 가지고 있었다면, 한 가게만 샀을 때와 세 가게에 나누어 샀을 때 얼마나 크게 흔들렸을까요? (내 베리는 줄어들지 않아요!)</p>
      </header>
      <div class="finsoc-inline-actions" role="group" aria-label="비교할 가게 고르기">${shopButtons}</div>
      <div class="finsoc-compare-grid">
        <article class="finsoc-compare-card">
          <span class="finsoc-pill">방법 A · 한 곳만</span>
          <h3>${sim.concentrated.label}</h3>
          <dl>
            <div><dt>출발 금액</dt><dd>${n(sim.concentrated.startValue)}베리</dd></div>
            <div><dt>마지막 금액</dt><dd>${n(sim.concentrated.endValue)}베리</dd></div>
            <div><dt>제일 떨어졌을 때</dt><dd>${n(sim.concentrated.minValue)}베리</dd></div>
            <div><dt>제일 크게 떨어진 폭</dt><dd><b>-${sim.concentrated.maxDrawdownPct}%</b></dd></div>
          </dl>
        </article>
        <article class="finsoc-compare-card is-highlight">
          <span class="finsoc-pill">방법 B · 나누어 담기</span>
          <h3>${sim.diversified.label}</h3>
          <dl>
            <div><dt>출발 금액</dt><dd>${n(sim.diversified.startValue)}베리</dd></div>
            <div><dt>마지막 금액</dt><dd>${n(sim.diversified.endValue)}베리</dd></div>
            <div><dt>제일 떨어졌을 때</dt><dd>${n(sim.diversified.minValue)}베리</dd></div>
            <div><dt>제일 크게 떨어진 폭</dt><dd><b>-${sim.diversified.maxDrawdownPct}%</b></dd></div>
          </dl>
        </article>
      </div>
      <section class="finsoc-reflect-bar">
        <p><b>🧭 생각해 보기:</b> 한 곳에 다 걸면 <b>-${sim.concentrated.maxDrawdownPct}%</b>까지 뚝 떨어질 수 있지만, 나누어 담으면 <b>-${sim.diversified.maxDrawdownPct}%</b>로 흔들림이 훨씬 줄어들어요!</p>
        <label for="div-note"><span>느낀 점 한 줄 적기 (선택)</span>
          <input id="div-note" type="text" maxlength="80" placeholder="예: 나누어 담으니까 덜 불안해요!">
        </label>
        <button type="button" class="primary" id="div-record">
          ${firstBonus ? `✍️ 느낀 점 남기고 연구 장학금 🍓 +${firstBonus}베리 받기` : `✍️ 느낀 점 기록하기 (완료 ${fin.diversifyRuns}회)`}
        </button>
      </section>
      <div class="finsoc-footer-actions">
        ${h.back ? '<button type="button" class="secondary" data-finsoc-back>← 안내판으로</button>' : ''}
        <button type="button" class="secondary" data-close>닫기</button>
      </div>
    </section>`,
    'finsoc-modal',
  );

  document.querySelectorAll<HTMLButtonElement>('[data-div-shop]').forEach(btn => {
    btn.onclick = () => showDiversifyLab(s, h, history, Number(btn.dataset.divShop));
  });

  const recordBtn = document.querySelector<HTMLButtonElement>('#div-record');
  if (recordBtn) {
    recordBtn.onclick = () => {
      const note = document.querySelector<HTMLInputElement>('#div-note')?.value?.trim() || undefined;
      if (fin.diversifyRuns === 0) {
        s.berries = Math.min(MAX_WALLET_BERRIES, s.berries + 40);
      }
      fin.diversifyRuns += 1;
      recordDecision(s, {
        activity: 'diversify',
        domain: 'attitude',
        choiceLabel: `나누어 담기 비교: ${STOCKS[focusShop].name} vs 3곳 분산`,
        reasonTag: 'safety-net' as ReasonTag,
        note,
        outcomeSummary: `최대 하락폭 비교: 한 곳 -${sim.concentrated.maxDrawdownPct}% / 세 곳 분산 -${sim.diversified.maxDrawdownPct}%`,
      });
      h.persist();
      h.refresh();
      h.toast(firstBonus ? '⚖️ 연구 장학금 🍓 +40베리를 받았어요!' : '느낀 점을 기록했어요!');
      showDiversifyLab(s, h, history, focusShop);
    };
  }

  const backBtn = document.querySelector<HTMLButtonElement>('[data-finsoc-back]');
  if (backBtn && h.back) backBtn.onclick = h.back;
}

export function attachBankSafetyGuide(
  s: Save,
  hooks: { persist: () => void; refresh: () => void; toast: (m: string) => void; openSeedBooth: () => void },
): void {
  const host = document.querySelector('.bank-paper .finance-content');
  if (!host || host.querySelector('.finsoc-bank-safety')) return;
  const fin = ensureFinanceSociology(s);
  const totalAssets = s.berries + fin.emergencyBerries + bankPrincipal(s.bank);
  const readyBerries = s.berries + fin.emergencyBerries;
  const liquidPct = totalAssets > 0 ? Math.round((readyBerries / totalAssets) * 100) : 100;

  const box = document.createElement('details');
  box.className = 'finsoc-bank-safety finance-fold';
  box.innerHTML = `
    <summary>🛡 바로 쓸 비상금 vs 기다리는 예·적금 <span>${fin.bankSafetyChecked ? '확인 완료 ✓' : '펼쳐서 보기'}</span></summary>
    <div class="finsoc-bank-safety-body">
      <p>지금 바로 꺼내 쓸 수 있는 베리(지갑+비상금)는 전체의 <b>${liquidPct}%</b> (${n(readyBerries)}베리), 은행에 맡긴 원금은 <b>${n(bankPrincipal(s.bank))}베리</b>예요.</p>
      <ul>
        <li><b>비상금 주머니(금융의 숲 새싹 지원소):</b> 이자는 없지만 갑자기 필요할 때 손해 없이 바로 꺼내 써요.</li>
        <li><b>은행 예금·적금:</b> 7일을 기다리면 이자가 붙지만, 중간에 해지하면 이자를 못 받아요.</li>
      </ul>
      <div class="finsoc-inline-actions">
        <button type="button" class="primary" data-bank-safety-ok>${fin.bankSafetyChecked ? '다짐 완료 ✓' : '🛡 비상금을 먼저 남기기로 약속하기'}</button>
        <button type="button" class="secondary" data-bank-open-seed>🌱 비상금 금고 열기</button>
      </div>
    </div>
  `;
  const leaveBtn = host.querySelector('.finance-leave');
  if (leaveBtn) leaveBtn.before(box);
  else host.append(box);

  const okBtn = box.querySelector<HTMLButtonElement>('[data-bank-safety-ok]');
  if (okBtn) {
    okBtn.onclick = () => {
      fin.bankSafetyChecked = true;
      recordDecision(s, {
        activity: 'bank-safety',
        domain: 'attitude',
        choiceLabel: '은행에서 비상금과 예·적금 차이 익히기',
        reasonTag: 'safety-net',
        outcomeSummary: `바로 쓸 수 있는 베리 비중(${liquidPct}%)을 확인했어요.`,
      });
      hooks.persist();
      hooks.refresh();
      hooks.toast('비상금 습관 약속을 기록했어요!');
      okBtn.textContent = '다짐 완료 ✓';
    };
  }
  const seedBtn = box.querySelector<HTMLButtonElement>('[data-bank-open-seed]');
  if (seedBtn) seedBtn.onclick = hooks.openSeedBooth;
}

export function attachStockDiversifyBanner(openDiversifyLab: () => void): void {
  const host = document.querySelector('.stock-paper .finance-content');
  if (!host || host.querySelector('.finsoc-stock-banner')) return;
  const banner = document.createElement('aside');
  banner.className = 'finsoc-stock-banner';
  banner.innerHTML = `
    <div>
      <span class="finsoc-kicker">주식이 처음이라면 먼저 해 보세요!</span>
      <strong>⚖️ 한 가게 몰아 사기 vs 세 가게 나누어 사기 비교</strong>
      <small>내 베리를 쓰지 않고 흔들림 차이를 눈으로 확인해요 (+40베리 연구 장학금)</small>
    </div>
    <button type="button" class="secondary" data-open-diversify>비교 실험 열기</button>
  `;
  const leaveBtn = host.querySelector('.finance-leave');
  if (leaveBtn) leaveBtn.before(banner);
  else host.append(banner);
  const btn = banner.querySelector<HTMLButtonElement>('[data-open-diversify]');
  if (btn) btn.onclick = openDiversifyLab;
}
