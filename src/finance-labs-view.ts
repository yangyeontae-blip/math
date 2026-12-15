import type { Save } from './rules';
import { financeArt } from './finance-sociology-art';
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

export type DiversificationDirection = 'smaller' | 'equal' | 'larger';

export interface DiversificationComparison {
  direction: DiversificationDirection;
  diffPctPoints: number;
  headline: string;
  explanation: string;
  principle: string;
}

export function describeDiversificationComparison(
  sim: { concentrated: DiversifyStrategyResult; diversified: DiversifyStrategyResult },
  shopName: string,
): DiversificationComparison {
  const conc = sim.concentrated.maxDrawdownPct;
  const div = sim.diversified.maxDrawdownPct;
  const diff = Math.abs(conc - div);
  const principle =
    '어떤 가게를 섞느냐에 따라 결과가 달라져요. 나눠 산다고 늘 덜 떨어지는 건 아니에요.';

  if (div < conc) {
    return {
      direction: 'smaller',
      diffPctPoints: diff,
      headline: `이번엔 나눠 샀을 때 떨어진 만큼이 ${diff}% 더 작았어요. 덜 흔들렸네요!`,
      explanation: `${shopName}만 샀을 때는 가장 많이 ${conc}% 떨어졌고, 세 가게에 나눠 샀을 때는 ${div}%만 떨어졌어요. 많이 흔들리는 가게를 다른 가게가 받쳐 줬어요.`,
      principle,
    };
  }
  if (div === conc) {
    return {
      direction: 'equal',
      diffPctPoints: 0,
      headline: `이번엔 두 방법 모두 가장 많이 ${div}% 떨어져서 결과가 같았어요.`,
      explanation: `${shopName}만 샀을 때(${conc}%)와 나눠 샀을 때(${div}%) 떨어진 만큼이 똑같았어요.`,
      principle,
    };
  }
  return {
    direction: 'larger',
    diffPctPoints: diff,
    headline: `어라? 이번엔 나눠 샀을 때 떨어진 만큼이 오히려 ${diff}% 더 컸어요!`,
    explanation: `${shopName}만 샀을 때(${conc}%)보다 나눠 샀을 때(${div}%) 더 떨어졌어요. 얌전한 가게에 많이 흔들리는 가게를 섞으면 더 흔들릴 수도 있어요.`,
    principle,
  };
}

export function showDiversifyLab(
  s: Save,
  h: FinSocViewHooks,
  history: readonly MarketHistory[] = SAMPLE_MARKET_HISTORY,
  focusShop = 2,
  source: 'sample' | 'live' = history === SAMPLE_MARKET_HISTORY ? 'sample' : 'live',
): void {
  const fin = ensureFinanceSociology(s);
  const usingSample = source === 'sample' || history.length < 2;
  const sim = simulateDiversification(history, focusShop, 1_000);
  const shopName = STOCKS[Math.max(0, Math.min(STOCKS.length - 1, Math.floor(focusShop)))].name;
  const comparison = describeDiversificationComparison(sim, shopName);
  const firstBonus = fin.diversifyRuns === 0 ? 40 : 0;
  const shopButtons = STOCKS.map(
    (shop, i) =>
      `<button type="button" class="secondary ${i === focusShop ? 'is-selected' : ''}" data-div-shop="${i}" aria-pressed="${i === focusShop}">${shop.name} (${shop.min}~${shop.max}베리)</button>`,
  ).join('');

  const dataSourceBadge = usingSample
    ? '<p class="finsoc-soc-note" data-div-source="sample">📘 <b>연습용 가짜 가격</b>으로 해 본 거예요. 진짜 가격이 아니에요.</p>'
    : '<p class="finsoc-soc-note" data-div-source="live">📊 <b>숲속 주식 거래소의 지난 가격</b>으로 해 봤어요. 내일 가격은 아무도 몰라요.</p>';

  h.open(
    `<section class="finsoc-paper finsoc-lab">
      <header class="finsoc-head">
        <div class="finsoc-header-art">${financeArt('lab')}</div>
        <span class="finsoc-kicker">숲속 주식 거래소 · 실험실</span>
        <h2>⚖️ 한 가게만 살까, 나눠 살까?</h2>
        <p><b>1,000베리</b>가 있다고 생각하고 실험해요. 한 가게만 사면 어떻게 되고, 세 가게에 나눠 사면 어떻게 될까요? (진짜 내 베리는 안 줄어요!)</p>
      </header>
      ${dataSourceBadge}
      <div class="finsoc-inline-actions" role="group" aria-label="비교할 가게 고르기">${shopButtons}</div>
      <div class="finsoc-compare-grid">
        <article class="finsoc-compare-card ${comparison.direction === 'larger' ? 'is-highlight' : ''}">
          <span class="finsoc-pill">방법 A · 한 가게만</span>
          <h3>${sim.concentrated.label}</h3>
          <dl>
            <div><dt>처음</dt><dd>${n(sim.concentrated.startValue)}베리</dd></div>
            <div><dt>마지막</dt><dd>${n(sim.concentrated.endValue)}베리</dd></div>
            <div><dt>가장 낮을 때</dt><dd>${n(sim.concentrated.minValue)}베리</dd></div>
            <div><dt>가장 많이 떨어진 만큼</dt><dd><b>-${sim.concentrated.maxDrawdownPct}%</b></dd></div>
          </dl>
        </article>
        <article class="finsoc-compare-card ${comparison.direction === 'smaller' ? 'is-highlight' : ''}">
          <span class="finsoc-pill">방법 B · 세 가게에 나눠서</span>
          <h3>${sim.diversified.label}</h3>
          <dl>
            <div><dt>처음</dt><dd>${n(sim.diversified.startValue)}베리</dd></div>
            <div><dt>마지막</dt><dd>${n(sim.diversified.endValue)}베리</dd></div>
            <div><dt>가장 낮을 때</dt><dd>${n(sim.diversified.minValue)}베리</dd></div>
            <div><dt>가장 많이 떨어진 만큼</dt><dd><b>-${sim.diversified.maxDrawdownPct}%</b></dd></div>
          </dl>
        </article>
      </div>
      <section class="finsoc-reflect-bar" data-div-direction="${comparison.direction}">
        <div>
          <p><b>🧭 결과는?</b> ${comparison.headline}</p>
          <p>${comparison.explanation}</p>
          <p><small>💡 ${comparison.principle}</small></p>
        </div>
        <label for="div-note"><span>알게 된 점 한 줄 (안 써도 돼요)</span>
          <input id="div-note" type="text" maxlength="80" placeholder="예: 나눠 사니까 덜 떨어졌어요!">
        </label>
        <button type="button" class="primary" id="div-record">
          ${firstBonus ? `✍️ 한 줄 쓰고 실험 상 🍓 +${firstBonus}베리 받기` : `✍️ 한 줄 남기기 (${fin.diversifyRuns}번 했어요)`}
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
    btn.onclick = () => showDiversifyLab(s, h, history, Number(btn.dataset.divShop), source);
  });

  const recordBtn = document.querySelector<HTMLButtonElement>('#div-record');
  if (recordBtn) {
    recordBtn.onclick = () => {
      const note = document.querySelector<HTMLInputElement>('#div-note')?.value?.trim() || undefined;
      if (fin.diversifyRuns === 0) {
        s.berries = Math.min(MAX_WALLET_BERRIES, s.berries + 40);
      }
      fin.diversifyRuns = Math.min(10_000, fin.diversifyRuns + 1);
      recordDecision(s, {
        activity: 'diversify',
        domain: 'attitude',
        choiceLabel: `나눠 사기 실험: ${shopName}만 vs 세 가게`,
        reasonTag: 'safety-net' as ReasonTag,
        note,
        outcomeSummary: `가장 많이 떨어진 만큼: 한 가게 ${sim.concentrated.maxDrawdownPct}% / 세 가게 ${sim.diversified.maxDrawdownPct}%`,
      });
      h.persist();
      h.refresh();
      h.toast(firstBonus ? '⚖️ 실험 상 🍓 +40베리를 받았어요!' : '한 줄을 남겼어요!');
      showDiversifyLab(s, h, history, focusShop, source);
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
    <summary>🛡 바로 꺼내는 비상금 vs 기다리면 늘어나는 은행 <span>${fin.bankSafetyChecked ? '확인 완료 ✓' : '펼쳐서 보기'}</span></summary>
    <div class="finsoc-bank-safety-body">
      <p>지금 바로 쓸 수 있는 베리(지갑+비상금)는 <b>${n(readyBerries)}베리</b>예요. 내 베리 전부 중 <b>${liquidPct}%</b>예요. 은행에 맡긴 베리는 <b>${n(bankPrincipal(s.bank))}베리</b>예요.</p>
      <ul>
        <li><b>비상금 주머니:</b> 늘어나지는 않지만, 급할 때 바로 꺼내 쓸 수 있어요.</li>
        <li><b>은행에 맡기기:</b> 학교 가는 날 5일을 기다리면 베리가 조금 늘어나요(이자). 중간에 찾으면 늘어난 만큼은 못 받아요.</li>
      </ul>
      <div class="finsoc-inline-actions">
        <button type="button" class="primary" data-bank-safety-ok>${fin.bankSafetyChecked ? '다짐 완료 ✓' : '🛡 비상금부터 남기기로 약속!'}</button>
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
        choiceLabel: '비상금과 은행 맡기기 차이 알기',
        reasonTag: 'safety-net',
        outcomeSummary: `바로 쓸 수 있는 베리가 ${liquidPct}%인 걸 확인했어요.`,
      });
      hooks.persist();
      hooks.refresh();
      hooks.toast('비상금 약속을 남겼어요!');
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
      <span class="finsoc-kicker">주식이 처음이면 여기부터!</span>
      <strong>⚖️ 한 가게만 살까, 나눠 살까? 실험</strong>
      <small>내 베리는 그대로! 실험만 해도 +40베리</small>
    </div>
    <button type="button" class="secondary" data-open-diversify>실험하러 가기</button>
  `;
  const leaveBtn = host.querySelector('.finance-leave');
  if (leaveBtn) leaveBtn.before(banner);
  else host.append(banner);
  const btn = banner.querySelector<HTMLButtonElement>('[data-open-diversify]');
  if (btn) btn.onclick = openDiversifyLab;
}
