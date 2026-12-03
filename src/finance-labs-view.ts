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
    '어떤 가게들을 어떻게 나누어 담았는지에 따라 결과가 달라질 수 있어요. 나누어 담는다고 항상 손실이나 흔들림이 줄어드는 것은 아니에요.';

  if (div < conc) {
    return {
      direction: 'smaller',
      diffPctPoints: diff,
      headline: `이번 예시에서는 나누어 담았을 때 최대 하락폭이 ${diff}%p 더 작았어요.`,
      explanation: `${shopName} 한 곳만 샀을 때(-${conc}%)보다 세 가게에 나누어 담았을 때(-${div}%) 크게 떨어진 폭이 줄었어요. 변동이 큰 가게의 흔들림을 다른 가게가 어느 정도 덜어 주었어요.`,
      principle,
    };
  }
  if (div === conc) {
    return {
      direction: 'equal',
      diffPctPoints: 0,
      headline: `이번 예시에서는 두 방법의 최대 하락폭이 -${div}%로 같았어요.`,
      explanation: `${shopName} 한 곳만 샀을 때(-${conc}%)와 세 가게에 나누어 담았을 때(-${div}%)의 최대 하락폭에 차이가 없었어요.`,
      principle,
    };
  }
  return {
    direction: 'larger',
    diffPctPoints: diff,
    headline: `이번 예시에서는 나누어 담았을 때 최대 하락폭이 오히려 ${diff}%p 더 컸어요!`,
    explanation: `${shopName} 한 곳만 샀을 때(-${conc}%)보다 세 가게에 나누어 담았을 때(-${div}%) 더 크게 떨어졌어요. 움직임이 작은 가게에 변동이 큰 가게를 섞으면 전체 흔들림이 커질 수도 있어요.`,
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
    ? '<p class="finsoc-soc-note" data-div-source="sample">📘 <b>학습용 가상 시세 예시</b>로 계산한 결과예요. 실제 거래소의 현재 시세나 미래 수익을 뜻하지 않아요.</p>'
    : '<p class="finsoc-soc-note" data-div-source="live">📊 <b>최근 숲속 주식 거래소 기록</b>으로 계산한 결과예요. 과거 기록이며, 앞으로의 가격을 보장하지 않아요.</p>';

  h.open(
    `<section class="finsoc-paper finsoc-lab">
      <header class="finsoc-head">
        <div class="finsoc-header-art">${financeArt('lab')}</div>
        <span class="finsoc-kicker">숲속 주식 거래소 · 나누어 담기 비교</span>
        <h2>⚖️ 한 곳 몰아 사기 vs 나누어 사기</h2>
        <p>똑같이 <b>1,000베리</b>로 가상 비교를 해 보며, 선택한 가게에 따라 흔들림이 어떻게 달라지는지 직접 확인해요. (내 베리는 줄어들지 않아요.)</p>
      </header>
      ${dataSourceBadge}
      <div class="finsoc-inline-actions" role="group" aria-label="비교할 가게 고르기">${shopButtons}</div>
      <div class="finsoc-compare-grid">
        <article class="finsoc-compare-card ${comparison.direction === 'larger' ? 'is-highlight' : ''}">
          <span class="finsoc-pill">방법 A · 한 곳만</span>
          <h3>${sim.concentrated.label}</h3>
          <dl>
            <div><dt>출발 금액</dt><dd>${n(sim.concentrated.startValue)}베리</dd></div>
            <div><dt>마지막 금액</dt><dd>${n(sim.concentrated.endValue)}베리</dd></div>
            <div><dt>제일 떨어졌을 때</dt><dd>${n(sim.concentrated.minValue)}베리</dd></div>
            <div><dt>제일 크게 떨어진 폭</dt><dd><b>-${sim.concentrated.maxDrawdownPct}%</b></dd></div>
          </dl>
        </article>
        <article class="finsoc-compare-card ${comparison.direction === 'smaller' ? 'is-highlight' : ''}">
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
      <section class="finsoc-reflect-bar" data-div-direction="${comparison.direction}">
        <div>
          <p><b>🧭 숫자 결과 살펴보기:</b> ${comparison.headline}</p>
          <p>${comparison.explanation}</p>
          <p><small>💡 ${comparison.principle}</small></p>
        </div>
        <label for="div-note"><span>느낀 점 한 줄 적기 (선택)</span>
          <input id="div-note" type="text" maxlength="80" placeholder="예: 섞어 담는 가게에 따라 흔들림이 달라져요!">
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
        choiceLabel: `나누어 담기 비교: ${shopName} vs 3곳 분산`,
        reasonTag: 'safety-net' as ReasonTag,
        note,
        outcomeSummary: `최대 하락폭 비교: 한 곳 -${sim.concentrated.maxDrawdownPct}% / 세 곳 분산 -${sim.diversified.maxDrawdownPct}%`,
      });
      h.persist();
      h.refresh();
      h.toast(firstBonus ? '⚖️ 연구 장학금 🍓 +40베리를 받았어요!' : '느낀 점을 기록했어요!');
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
