import type { Save } from './rules';
import { STOCKS, type MarketHistory } from './stock-market';
import { bankPrincipal } from './bank';
import { ensureFinanceSociology, recordDecision, type ReasonTag } from './finance-sociology';
import type { FinSocViewHooks } from './budget-ledger-view';

const n = (v: number) => v.toLocaleString('ko-KR');

/** 오프라인이거나 시세 서버 미연결 시에도 수업이 끊기지 않도록 제공하는 교육용 10회차 가격 흐름 예시. */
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

  // 전략 A: 한 가게 집중
  const singleQty = Math.floor(budget / Math.max(1, first[shopIdx]));
  const singleCash = budget - singleQty * first[shopIdx];
  const singleSeries = rows.map(r => singleCash + singleQty * r.prices[shopIdx]);

  // 전략 B: 세 가게 골고루 분산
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
    concentrated: summarize(`${STOCKS[shopIdx].name} 한 곳에 집중`, singleSeries),
    diversified: summarize('세 가게에 골고루 분산', divSeries),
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
  const shopButtons = STOCKS.map(
    (shop, i) =>
      `<button type="button" class="secondary ${i === focusShop ? 'is-selected' : ''}" data-div-shop="${i}" aria-pressed="${i === focusShop}">${shop.name} (${shop.min}~${shop.max})</button>`,
  ).join('');

  h.open(
    `<section class="finsoc-paper">
      <header class="finsoc-head">
        <span class="finsoc-kicker">학교기반 금융교육 · 3차시 · 위험과 분산</span>
        <h2>⚖️ 동일 예산 분산투자 실험실</h2>
        <p>모든 학생에게 똑같이 주어진 <b>1,000 실습 코인</b>으로 "한 가게 집중"과 "세 가게 골고루 분산"의 흔들림을 비교해요. 실제 베리는 쓰지 않아요.</p>
      </header>
      <div class="finsoc-inline-actions" role="group" aria-label="집중 비교할 가게 고르기">${shopButtons}</div>
      <div class="finsoc-compare-grid">
        <article class="finsoc-compare-card">
          <span class="finsoc-pill">전략 A · 집중</span>
          <h3>${sim.concentrated.label}</h3>
          <dl>
            <div><dt>출발 예산</dt><dd>${n(sim.concentrated.startValue)}코인</dd></div>
            <div><dt>마지막 평가액</dt><dd>${n(sim.concentrated.endValue)}코인</dd></div>
            <div><dt>가장 낮았을 때</dt><dd>${n(sim.concentrated.minValue)}코인</dd></div>
            <div><dt>최대 낙폭(흔들림)</dt><dd><b>-${sim.concentrated.maxDrawdownPct}%</b></dd></div>
          </dl>
        </article>
        <article class="finsoc-compare-card is-highlight">
          <span class="finsoc-pill">전략 B · 분산</span>
          <h3>${sim.diversified.label}</h3>
          <dl>
            <div><dt>출발 예산</dt><dd>${n(sim.diversified.startValue)}코인</dd></div>
            <div><dt>마지막 평가액</dt><dd>${n(sim.diversified.endValue)}코인</dd></div>
            <div><dt>가장 낮았을 때</dt><dd>${n(sim.diversified.minValue)}코인</dd></div>
            <div><dt>최대 낙폭(흔들림)</dt><dd><b>-${sim.diversified.maxDrawdownPct}%</b></dd></div>
          </dl>
        </article>
      </div>
      <section class="finsoc-reflect-bar">
        <p><b>🧭 성찰 질문:</b> 최종 숫자보다 <b>"가장 크게 떨어졌을 때(-${sim.concentrated.maxDrawdownPct}% vs -${sim.diversified.maxDrawdownPct}%) 내 마음이 버틸 수 있었는지"</b> 생각해 보고 기록해 보세요.</p>
        <label for="div-note"><span>실험을 보고 느낀 점 한 줄</span>
          <input id="div-note" type="text" maxlength="100" placeholder="예: 나누어 담으니 크게 떨어질 때 덜 불안해요">
        </label>
        <button type="button" class="primary" id="div-record">✍️ 위험 성찰 기록 남기기 (완료 ${fin.diversifyRuns}회)</button>
      </section>
      <div class="finsoc-footer-actions">
        ${h.back ? '<button type="button" class="secondary" data-finsoc-back>← 금융교육 배움터</button>' : ''}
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
      fin.diversifyRuns += 1;
      recordDecision(s, {
        activity: 'diversify',
        domain: 'attitude',
        choiceLabel: `분산 실험: ${STOCKS[focusShop].name} vs 3곳 분산`,
        reasonTag: 'safety-net' as ReasonTag,
        note,
        outcomeSummary: `최대 낙폭 비교: 집중 -${sim.concentrated.maxDrawdownPct}% / 분산 -${sim.diversified.maxDrawdownPct}%`,
      });
      h.persist();
      h.refresh();
      h.toast('위험과 분산에 대한 성찰을 기록했어요!');
      showDiversifyLab(s, h, history, focusShop);
    };
  }

  const backBtn = document.querySelector<HTMLButtonElement>('[data-finsoc-back]');
  if (backBtn && h.back) backBtn.onclick = h.back;
}

/** 기존 bank-view.ts를 수정하지 않고 은행 모달 안에 "비상금 vs 장기저축 안전망 비교" 안내를 덧씌웁니다. */
export function attachBankSafetyGuide(
  s: Save,
  hooks: { persist: () => void; refresh: () => void; toast: (m: string) => void; openLedger: () => void },
): void {
  const host = document.querySelector('.bank-paper .finance-content');
  if (!host || host.querySelector('.finsoc-bank-safety')) return;
  const fin = ensureFinanceSociology(s);
  const totalAssets = s.berries + bankPrincipal(s.bank);
  const liquidPct = totalAssets > 0 ? Math.round((s.berries / totalAssets) * 100) : 100;

  const box = document.createElement('details');
  box.className = 'finsoc-bank-safety finance-fold';
  box.innerHTML = `
    <summary>🛡 비상금 vs 장기저축 안전망 비교 <span>${fin.bankSafetyChecked ? '확인 완료 ✓' : '펼쳐서 살펴보기'}</span></summary>
    <div class="finsoc-bank-safety-body">
      <p>지금 바로 꺼내 쓸 수 있는 베리는 전체의 <b>${liquidPct}%</b> (${n(s.berries)}베리), 은행에 맡긴 원금은 <b>${n(bankPrincipal(s.bank))}베리</b>예요.</p>
      <ul>
        <li><b>비상금(바로 쓸 수 있는 돈):</b> 갑작스러운 우산 수리·준비물처럼 당장 필요한 일에 안전망이 돼요.</li>
        <li><b>예금·적금(기다리는 저축):</b> 만기까지 기다리면 이자가 붙지만, 중간에 깨면 이자가 없어요.</li>
      </ul>
      <p class="finsoc-soc-note">💡 모든 돈을 한꺼번에 묶어 두기보다, 생활에 필요한 비상금을 남긴 뒤 계획적으로 저축하는 습관이 중요해요.</p>
      <div class="finsoc-inline-actions">
        <button type="button" class="primary" data-bank-safety-ok>${fin.bankSafetyChecked ? '안전망 다짐 다시 기록하기' : '🛡 비상금을 먼저 챙기기로 다짐하기'}</button>
        <button type="button" class="secondary" data-bank-open-ledger>📒 내 목표 장부 열기</button>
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
        choiceLabel: '은행 안전망: 비상금과 장기저축 비교',
        reasonTag: 'safety-net',
        outcomeSummary: `가용 베리 비중 ${liquidPct}%를 확인하고 유동성 안전망의 의미를 정리했어요.`,
      });
      hooks.persist();
      hooks.refresh();
      hooks.toast('비상금 안전망 성찰을 기록했어요!');
      okBtn.textContent = '안전망 다짐 기록됨 ✓';
    };
  }
  const ledgerBtn = box.querySelector<HTMLButtonElement>('[data-bank-open-ledger]');
  if (ledgerBtn) ledgerBtn.onclick = hooks.openLedger;
}

/** 기존 stock-market-view.ts를 수정하지 않고 주식 거래소 모달 안에 "동일 예산 분산투자 실험실" 진입 버튼을 덧붙입니다. */
export function attachStockDiversifyBanner(
  openDiversifyLab: () => void,
): void {
  const host = document.querySelector('.stock-paper .finance-content');
  if (!host || host.querySelector('.finsoc-stock-banner')) return;
  const banner = document.createElement('aside');
  banner.className = 'finsoc-stock-banner';
  banner.innerHTML = `
    <div>
      <span class="finsoc-kicker">학교기반 금융교육 실험</span>
      <strong>⚖️ 베리를 쓰지 않고 "집중 vs 분산" 흔들림 비교해 보기</strong>
      <small>모두 똑같은 1,000 실습 코인으로 세 가게 분산 효과를 실험해요.</small>
    </div>
    <button type="button" class="secondary" data-open-diversify>실험실 열기</button>
  `;
  const leaveBtn = host.querySelector('.finance-leave');
  if (leaveBtn) leaveBtn.before(banner);
  else host.append(banner);
  const btn = banner.querySelector<HTMLButtonElement>('[data-open-diversify]');
  if (btn) btn.onclick = openDiversifyLab;
}
