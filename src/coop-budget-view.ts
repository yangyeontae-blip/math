import type { Save } from './rules';
import { readClassRoom } from './class-room';
import { ensureFinanceSociology, REASON_LABELS, type ReasonTag } from './finance-sociology';
import {
  COOP_CYCLE_ID,
  COOP_PROPOSALS,
  COOP_SHARED_BUDGET,
  castCoopVote,
  readCoopTally,
  type CoopOptionId,
} from './coop-budget';
import type { FinSocViewHooks } from './budget-ledger-view';

const esc = (v: string) =>
  v.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
const n = (v: number) => v.toLocaleString('ko-KR');

export function showCoopBudget(s: Save, h: FinSocViewHooks): void {
  const fin = ensureFinanceSociology(s);
  const storage = typeof localStorage !== 'undefined' ? localStorage : undefined;
  const classCode = (storage ? readClassRoom(storage) : '') || 'village';
  const myVote = fin.coopVotes.find(v => v.cycleId === COOP_CYCLE_ID) ?? null;
  const tally = readCoopTally(classCode, typeof localStorage !== 'undefined' ? localStorage : undefined);

  const reasonOptions = (['fairness', 'public-good', 'need', 'safety-net', 'other'] as const)
    .map(tag => `<option value="${tag}" ${myVote?.reasonTag === tag ? 'selected' : ''}>${REASON_LABELS[tag]}</option>`)
    .join('');

  const cardsHtml = COOP_PROPOSALS.map(p => {
    const votes = tally.votes[p.id];
    const pct = Math.round((votes / Math.max(1, tally.totalVotes)) * 100);
    const selected = myVote?.optionId === p.id;
    return `
      <article class="finsoc-coop-card ${selected ? 'is-selected' : ''}">
        <header>
          <span class="finsoc-pill">${p.axisLabel}</span>
          <h3>${p.icon} ${p.title}</h3>
        </header>
        <p>${p.summary}</p>
        <p class="finsoc-meta"><b>👍 가치:</b> ${p.sociologyPerspective}<br><b>⚖️ 아쉬운 점:</b> ${p.tradeoff}</p>
        <div class="finsoc-progress" aria-label="${p.title} 득표율 ${pct}%"><i style="width:${pct}%"></i></div>
        <div class="finsoc-coop-foot">
          <small>현재 의견 ${votes}표 (${pct}%)</small>
          <button type="button" class="${selected ? 'secondary' : 'primary'}" data-coop-vote="${p.id}">${selected ? '내가 고른 안건 ✓' : '이 안건에 투표하기'}</button>
        </div>
      </article>
    `;
  }).join('');

  const reasonSummary = Object.entries(tally.reasons)
    .filter(([, count]) => (count ?? 0) > 0)
    .sort((a, b) => (b[1] ?? 0) - (a[1] ?? 0))
    .map(([tag, count]) => `<span class="finsoc-pill">${REASON_LABELS[tag as ReasonTag] ?? tag}: ${count}명</span>`)
    .join('');

  h.open(
    `<section class="finsoc-paper">
      <header class="finsoc-head">
        <span class="finsoc-kicker">학교기반 금융교육 · 4차시 · 공공성과 금융 포용</span>
        <h2>🤝 우리 반 마을 협동조합</h2>
        <p>마을 공동 예산은 딱 <b>${n(COOP_SHARED_BUDGET)}베리</b>뿐이에요. 세 안건 모두 좋은 일이지만, 이번 학기에는 하나만 먼저 실행할 수 있어요. ${classCode !== 'village' ? `(학급 코드: ${esc(classCode)})` : '(마을 공동 숙의)'}</p>
      </header>
      <section class="finsoc-reflect-bar">
        <label for="coop-reason"><span>내가 가장 중요하게 생각하는 기준</span>
          <select id="coop-reason">${reasonOptions}</select>
        </label>
        <label for="coop-note"><span>학급 토론에서 나누고 싶은 한 줄 의견 (선택)</span>
          <input id="coop-note" type="text" maxlength="100" placeholder="예: 처음 온 친구도 함께 즐길 수 있어야 공정해요">
        </label>
      </section>
      <div class="finsoc-coop-grid">${cardsHtml}</div>
      <section class="finsoc-section">
        <h3>💬 우리 마을 친구들이 선택한 이유 분포</h3>
        <div class="finsoc-pill-row">${reasonSummary}</div>
        <p class="finsoc-soc-note">💡 <b>교실 토론 발문:</b> "효율(빠른 길)"과 "형평(초보 지원 안전망)", "공공성(모두의 쉼터)" 중 어느 하나가 절대 정답은 아니에요. 왜 서로 다른 기준을 선택했는지 친구의 이유를 들어 보세요.</p>
      </section>
      <div class="finsoc-footer-actions">
        ${h.back ? '<button type="button" class="secondary" data-finsoc-back>← 금융교육 배움터</button>' : ''}
        <button type="button" class="secondary" data-close>닫기</button>
      </div>
    </section>`,
    'finsoc-modal',
  );

  document.querySelectorAll<HTMLButtonElement>('[data-coop-vote]').forEach(btn => {
    btn.onclick = () => {
      const optionId = btn.dataset.coopVote as CoopOptionId;
      const reason = (document.querySelector<HTMLSelectElement>('#coop-reason')?.value as ReasonTag) || 'fairness';
      const note = document.querySelector<HTMLInputElement>('#coop-note')?.value?.trim() || undefined;
      try {
        const res = castCoopVote(
          s,
          optionId,
          reason,
          note,
          classCode,
          typeof localStorage !== 'undefined' ? localStorage : undefined,
        );
        h.persist();
        h.refresh();
        h.toast(`"${res.proposal.title}"에 소중한 의견과 이유를 남겼어요!`);
        showCoopBudget(s, h);
      } catch (e) {
        h.toast((e as Error).message);
      }
    };
  });

  const backBtn = document.querySelector<HTMLButtonElement>('[data-finsoc-back]');
  if (backBtn && h.back) backBtn.onclick = h.back;
}
