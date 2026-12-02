import type { Save } from './rules';
import { readClassRoom } from './class-room';
import { ensureFinanceSociology, REASON_LABELS, type CoopBuildKind, type ReasonTag } from './finance-sociology';
import { COOP_PROPOSALS, castCoopVote, readCoopTally } from './coop-budget';
import type { FinSocViewHooks } from './budget-ledger-view';

const esc = (v: string) =>
  v.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
const n = (v: number) => v.toLocaleString('ko-KR');

export function showCoopBudget(
  s: Save,
  h: FinSocViewHooks & { onCoopChanged?: (choice: CoopBuildKind) => void },
  selectedDonate = 0,
): void {
  const fin = ensureFinanceSociology(s);
  const storage = typeof localStorage !== 'undefined' ? localStorage : undefined;
  const classCode = (storage ? readClassRoom(storage) : '') || 'village';
  const tally = readCoopTally(classCode, storage);

  const donateButtons = ([0, 10, 50, 100] as const)
    .map(
      amt =>
        `<button type="button" class="secondary ${selectedDonate === amt ? 'is-selected' : ''}" data-coop-donate="${amt}" ${amt > s.berries ? 'disabled' : ''} aria-pressed="${selectedDonate === amt}">
          ${amt === 0 ? '무료 1표 투표 (0베리)' : `🍓 +${amt}베리 보태며 투표`}
        </button>`,
    )
    .join('');

  const reasonOptions = (['public-good', 'fairness', 'need', 'other'] as const)
    .map(tag => `<option value="${tag}">${REASON_LABELS[tag]}</option>`)
    .join('');

  const cardsHtml = COOP_PROPOSALS.map(p => {
    const votes = tally.votes[p.id];
    const pct = Math.round((votes / Math.max(1, tally.totalVotes)) * 100);
    const active = fin.coopChoice === p.id;
    return `
      <article class="finsoc-coop-card ${active ? 'is-selected' : ''}">
        <header>
          <span class="finsoc-pill">${p.tag}${active ? ' · 지금 내 숲에 설치됨 ✓' : ''}</span>
          <h3>${p.icon} ${p.title}</h3>
        </header>
        <p>${p.summary}</p>
        <p class="finsoc-soc-note">✨ ${p.worldEffect}</p>
        <div class="finsoc-progress" aria-label="${p.title} ${pct}%"><i style="width:${pct}%"></i></div>
        <div class="finsoc-coop-foot">
          <small>의견 ${votes}표 (${pct}%)</small>
          <button type="button" class="${active ? 'secondary' : 'primary'}" data-coop-vote="${p.id}">
            ${active ? '다시 선택·꾸미기 ✓' : '이 시설 세우기!'}
          </button>
        </div>
      </article>
    `;
  }).join('');

  h.open(
    `<section class="finsoc-paper">
      <header class="finsoc-head">
        <span class="finsoc-kicker">금융의 숲 · 부엉이 의장네</span>
        <h2>🌳 모두의 나무 협동조합</h2>
        <p>베리가 많든 적든 <b>누구나 똑같이 소중한 1표</b>를 가져요! 우리 숲에 먼저 세우고 싶은 시설을 고르면 <b>실제 3D 금융의 숲에 바로 나타나요!</b> (내 지갑: 🍓 ${n(s.berries)}베리 · 내가 보탠 나눔: ${n(fin.coopDonated)}베리)</p>
      </header>

      <article class="finsoc-case-detail">
        <h3>① 함께 보탤 나눔 베리 고르기 (0베리도 투표 가능!)</h3>
        <div class="finsoc-inline-actions">${donateButtons}</div>
        <div class="finsoc-reflect-inline" style="margin-top:10px">
          <label for="coop-reason"><span>고른 이유</span><select id="coop-reason">${reasonOptions}</select></label>
          <label for="coop-note"><span>친구들에게 한 줄 의견 (선택)</span><input id="coop-note" type="text" maxlength="60" placeholder="예: 다 같이 쉴 수 있는 꽃벤치가 좋아요!"></label>
        </div>
      </article>

      <div class="finsoc-coop-grid">${cardsHtml}</div>

      <p class="finsoc-equity-note">🤝 지금까지 우리 마을이 함께 모은 협동 베리: <b>🍓 ${n(tally.berriesPooled)}베리</b> · 총 <b>${tally.totalVotes}표</b> 참여</p>

      <div class="finsoc-footer-actions">
        ${h.back ? '<button type="button" class="secondary" data-finsoc-back>← 안내판으로</button>' : ''}
        <button type="button" class="secondary" data-close>금융의 숲에서 바뀐 모습 보기</button>
      </div>
    </section>`,
    'finsoc-modal',
  );

  document.querySelectorAll<HTMLButtonElement>('[data-coop-donate]').forEach(btn => {
    btn.onclick = () => showCoopBudget(s, h, Number(btn.dataset.coopDonate));
  });

  document.querySelectorAll<HTMLButtonElement>('[data-coop-vote]').forEach(btn => {
    btn.onclick = () => {
      try {
        const optionId = btn.dataset.coopVote as CoopBuildKind;
        const reason = (document.querySelector<HTMLSelectElement>('#coop-reason')?.value as ReasonTag) || undefined;
        const note = document.querySelector<HTMLInputElement>('#coop-note')?.value?.trim() || undefined;
        const res = castCoopVote(s, optionId, selectedDonate, reason, note, classCode, storage);
        h.onCoopChanged?.(optionId);
        h.persist();
        h.refresh();
        h.toast(`🌳 "${res.proposal.title}" 설치 완료! 창을 닫고 금융의 숲을 둘러보세요!`);
        showCoopBudget(s, h, 0);
      } catch (e) {
        h.toast((e as Error).message);
      }
    };
  });

  const backBtn = document.querySelector<HTMLButtonElement>('[data-finsoc-back]');
  if (backBtn && h.back) backBtn.onclick = h.back;
}
