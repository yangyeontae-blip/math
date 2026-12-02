import type { Save } from './rules';
import {
  ensureFinanceSociology,
  REASON_LABELS,
  resetPracticeWallet,
  type ReasonTag,
} from './finance-sociology';
import {
  BUDGET_GOALS,
  BUDGET_PRESET_ITEMS,
  LIFE_EVENTS,
  budgetBreakdown,
  eventCostFor,
  goalCostFor,
  itemAmountFor,
  recordLedgerAction,
  resolveLifeEvent,
  selectBudgetGoal,
} from './budget-ledger';

export interface FinSocViewHooks {
  open: (html: string, cls?: string) => void;
  persist: () => void;
  refresh: () => void;
  toast: (msg: string) => void;
  back?: () => void;
}

const esc = (v: string) =>
  v.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
const n = (v: number) => v.toLocaleString('ko-KR');

const KIND_BADGE: Record<string, string> = {
  need: '필요',
  want: '욕구',
  emergency: '비상금',
  save: '목표 저축',
  income: '수입',
};

export function showBudgetLedger(s: Save, h: FinSocViewHooks): void {
  const fin = ensureFinanceSociology(s);
  const bd = budgetBreakdown(s);
  const goal = fin.goal;
  const pct = (v: number) => Math.max(0, Math.min(100, Math.round((v / Math.max(1, bd.starting)) * 100)));

  const walletStrip = `
    <div class="finsoc-wallet" aria-label="동일 출발선 실습 지갑">
      <div><span>학급 공통 출발 예산</span><strong>${n(bd.starting)}<small>코인</small></strong></div>
      <div><span>남은 실습 예산</span><strong>${n(bd.balance)}<small>코인</small></strong></div>
      <div><span>🛡 비상금 안전망</span><strong>${n(bd.emergency)}<small>코인</small></strong></div>
    </div>
    <p class="finsoc-equity-note">이 활동은 사냥 베리와 분리된 <b>모두 같은 출발선 예산</b>으로 진행해요. 수익 경쟁이 아니라, 꼭 필요한 지출과 안전망을 지키며 이유 있게 선택하는 연습이에요.</p>
  `;

  if (!goal) {
    const goalCards = BUDGET_GOALS.map(
      g => `
        <button type="button" class="finsoc-card-btn" data-ledger-goal="${g.id}">
          <span class="finsoc-card-icon" aria-hidden="true">${g.icon}</span>
          <strong>${g.name}</strong>
          <small>${g.desc}</small>
          <span class="finsoc-pill">목표 ${n(goalCostFor(g, s.grade))}코인</span>
        </button>
      `,
    ).join('');

    h.open(
      `<section class="finsoc-paper">
        <header class="finsoc-head">
          <span class="finsoc-kicker">학교기반 금융교육 · 1차시</span>
          <h2>📒 내 목표 장부</h2>
          <p>먼저 이번 수업에서 이루고 싶은 작은 목표를 하나 골라 보세요.</p>
        </header>
        ${walletStrip}
        <div class="finsoc-grid">${goalCards}</div>
        <div class="finsoc-footer-actions">
          ${h.back ? '<button type="button" class="secondary" data-finsoc-back>← 금융교육 배움터</button>' : ''}
          <button type="button" class="secondary" data-close>닫기</button>
        </div>
      </section>`,
      'finsoc-modal',
    );

    document.querySelectorAll<HTMLButtonElement>('[data-ledger-goal]').forEach(btn => {
      btn.onclick = () => {
        try {
          selectBudgetGoal(s, btn.dataset.ledgerGoal!);
          h.persist();
          h.refresh();
          h.toast('목표를 정했어요! 이제 예산을 나누어 계획해 봐요.');
          showBudgetLedger(s, h);
        } catch (e) {
          h.toast((e as Error).message);
        }
      };
    });
    const backBtn = document.querySelector<HTMLButtonElement>('[data-finsoc-back]');
    if (backBtn && h.back) backBtn.onclick = h.back;
    return;
  }

  const goalPct = Math.min(100, Math.round((goal.saved / Math.max(1, goal.targetCost)) * 100));
  const reasonOptions = (['need', 'future-goal', 'safety-net', 'fairness', 'evidence', 'other'] as const)
    .map(tag => `<option value="${tag}">${REASON_LABELS[tag]}</option>`)
    .join('');

  const presetsHtml = BUDGET_PRESET_ITEMS.map(item => {
    const amt = itemAmountFor(item, s.grade);
    return `
      <button type="button" class="finsoc-preset-btn" data-preset-id="${item.id}" ${amt > bd.balance ? 'disabled' : ''}>
        <span class="finsoc-tag finsoc-tag-${item.kind}">${KIND_BADGE[item.kind]}</span>
        <strong>${item.label}</strong>
        <small>${item.desc}</small>
        <b>${n(amt)}코인</b>
      </button>
    `;
  }).join('');

  const nextEvent = LIFE_EVENTS.find(e => !goal.eventsHandled.includes(e.id));
  const eventCost = nextEvent ? eventCostFor(nextEvent, s.grade) : 0;
  const eventBox = nextEvent
    ? `
      <section class="finsoc-event-box">
        <span class="finsoc-kicker">예기치 않은 생활 사건</span>
        <h3>${nextEvent.icon} ${nextEvent.title}</h3>
        <p>${nextEvent.story} <b>(필요 금액: ${n(eventCost)}코인)</b></p>
        <div class="finsoc-inline-actions">
          <button type="button" class="primary" data-event-mode="emergency" ${bd.emergency < eventCost ? 'disabled' : ''}>🛡 비상금으로 해결</button>
          <button type="button" class="secondary" data-event-mode="balance">남은 예산·저축에서 해결</button>
          ${nextEvent.id === 'flash-snack' ? '<button type="button" class="primary" data-event-mode="skip">✋ 잠시 멈추고 사지 않기</button>' : ''}
        </div>
        <small class="finsoc-hint">${bd.emergency < eventCost ? '비상금이 부족해요. 평소에 비상금을 조금 남겨 두면 이런 순간에 흔들리지 않아요.' : '미리 모아 둔 비상금으로 계획이 무너지지 않게 지킬 수 있어요!'}</small>
      </section>
    `
    : `<p class="finsoc-done-banner">✨ 이번 수업의 생활 사건 3가지를 모두 스스로 고민해 해결했어요!</p>`;

  const entriesHtml = goal.entries.length
    ? `<ul class="finsoc-entry-list">${goal.entries
        .slice(0, 10)
        .map(
          e =>
            `<li><span class="finsoc-tag finsoc-tag-${e.kind}">${KIND_BADGE[e.kind] ?? e.kind}</span><span>${esc(e.label)}</span><b>${n(e.amount)}코인</b></li>`,
        )
        .join('')}</ul>`
    : '<p class="finsoc-empty">아직 장부에 적은 기록이 없어요. 아래 항목을 눌러 첫 계획을 적어 보세요.</p>';

  h.open(
    `<section class="finsoc-paper">
      <header class="finsoc-head">
        <span class="finsoc-kicker">학교기반 금융교육 · 내 목표 장부</span>
        <h2>📒 목표: ${esc(goal.targetName)}</h2>
        <p>목표 저축 <b>${n(goal.saved)} / ${n(goal.targetCost)}코인</b> (${goalPct}%)</p>
        <div class="finsoc-progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${goalPct}">
          <i style="width:${goalPct}%"></i>
        </div>
      </header>
      ${walletStrip}
      <div class="finsoc-bar-legend" aria-label="예산 배분 비율">
        <span>필요 ${pct(bd.need)}%</span>
        <span>비상금 ${pct(bd.emergency)}%</span>
        <span>저축 ${pct(bd.saved)}%</span>
        <span>욕구 ${pct(bd.want)}%</span>
        <span>남음 ${pct(bd.balance)}%</span>
      </div>
      <section class="finsoc-reflect-bar">
        <label for="ledger-reason"><span>이 선택을 하는 이유</span>
          <select id="ledger-reason">${reasonOptions}</select>
        </label>
        <label for="ledger-note"><span>한 줄 생각 남기기 (선택)</span>
          <input id="ledger-note" type="text" maxlength="100" placeholder="예: 비가 올 수 있어서 비상금을 먼저 남겼어요">
        </label>
      </section>
      <section class="finsoc-section">
        <h3>예산 나누기</h3>
        <div class="finsoc-preset-grid">${presetsHtml}</div>
      </section>
      ${eventBox}
      <section class="finsoc-section">
        <h3>최근 장부 기록</h3>
        ${entriesHtml}
      </section>
      <div class="finsoc-footer-actions">
        <button type="button" class="secondary" id="ledger-reset">🔄 동일 예산으로 새 계획 세우기</button>
        ${h.back ? '<button type="button" class="secondary" data-finsoc-back>← 금융교육 배움터</button>' : ''}
        <button type="button" class="secondary" data-close>닫기</button>
      </div>
    </section>`,
    'finsoc-modal',
  );

  const getReason = () => (document.querySelector<HTMLSelectElement>('#ledger-reason')?.value as ReasonTag) || 'other';
  const getNote = () => document.querySelector<HTMLInputElement>('#ledger-note')?.value?.trim() || undefined;

  document.querySelectorAll<HTMLButtonElement>('[data-preset-id]').forEach(btn => {
    btn.onclick = () => {
      const item = BUDGET_PRESET_ITEMS.find(p => p.id === btn.dataset.presetId);
      if (!item) return;
      try {
        const res = recordLedgerAction(
          s,
          item.kind,
          item.label,
          itemAmountFor(item, s.grade),
          getReason() || item.defaultReason,
          getNote(),
        );
        h.persist();
        h.refresh();
        h.toast(res.message);
        showBudgetLedger(s, h);
      } catch (e) {
        h.toast((e as Error).message);
      }
    };
  });

  if (nextEvent) {
    document.querySelectorAll<HTMLButtonElement>('[data-event-mode]').forEach(btn => {
      btn.onclick = () => {
        try {
          const mode = btn.dataset.eventMode as 'emergency' | 'balance' | 'skip';
          const msg = resolveLifeEvent(s, nextEvent.id, mode, getReason(), getNote());
          h.persist();
          h.refresh();
          h.toast(msg);
          showBudgetLedger(s, h);
        } catch (e) {
          h.toast((e as Error).message);
        }
      };
    });
  }

  const resetBtn = document.querySelector<HTMLButtonElement>('#ledger-reset');
  if (resetBtn) {
    resetBtn.onclick = () => {
      resetPracticeWallet(s);
      h.persist();
      h.refresh();
      h.toast('실습 예산을 처음 출발선으로 되돌렸어요.');
      showBudgetLedger(s, h);
    };
  }
  const backBtn = document.querySelector<HTMLButtonElement>('[data-finsoc-back]');
  if (backBtn && h.back) backBtn.onclick = h.back;
}
