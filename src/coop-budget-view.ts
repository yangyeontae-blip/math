import type { Save } from './rules';
import { financeArt } from './finance-sociology-art';
import { readClassRoom } from './class-room';
import { ensureFinanceSociology, REASON_LABELS, type CoopBuildKind, type ReasonTag } from './finance-sociology';
import { COOP_PROPOSALS, COOP_RESIDENT_SAMPLE_OPINIONS, castCoopVote, readCoopTally } from './coop-budget';
import type { FinSocViewHooks } from './budget-ledger-view';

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
          ${amt === 0 ? '무료 선택 (0베리)' : `🍓 +${amt}베리 나눔 기록 보태기`}
        </button>`,
    )
    .join('');

  const reasonOptions = (['public-good', 'fairness', 'need', 'other'] as const)
    .map(tag => `<option value="${tag}">${REASON_LABELS[tag]}</option>`)
    .join('');

  const cardsHtml = COOP_PROPOSALS.map(p => {
    const votes = tally.votes[p.id];
    const pct = tally.totalVotes > 0 ? Math.round((votes / tally.totalVotes) * 100) : 0;
    const active = fin.coopChoice === p.id;
    return `
      <article class="finsoc-coop-card ${active ? 'is-selected' : ''}">
        <header>
          <span class="finsoc-pill">${p.tag}${active ? ' · 지금 내 숲에 설치됨 ✓' : ''}</span>
          <h3>${p.icon} ${p.title}</h3>
        </header>
        <p>${p.summary}</p>
        <p class="finsoc-soc-note">✨ ${p.worldEffect}</p>
        <div class="finsoc-progress" aria-label="${p.title} 이 기기 선택 비율 ${pct}%"><i style="width:${pct}%"></i></div>
        <div class="finsoc-coop-foot">
          <small>이 기기 선택 ${votes}표${tally.totalVotes > 0 ? ` (${pct}%)` : ''}</small>
          <button type="button" class="${active ? 'secondary' : 'primary'}" data-coop-vote="${p.id}">
            ${active ? (selectedDonate > 0 ? `${selectedDonate}베리 보태며 유지` : '지금 설치됨 · 이유 수정') : '내 숲에 이 시설 놓기'}
          </button>
        </div>
      </article>
    `;
  }).join('');

  const sampleOpinionsHtml = COOP_RESIDENT_SAMPLE_OPINIONS.map(
    op => `<li><b>${op.npc}:</b> “${op.quote}”</li>`,
  ).join('');

  h.open(
    `<section class="finsoc-paper finsoc-coop">
      <header class="finsoc-head">
        <div class="finsoc-header-art">${financeArt('coop')}</div>
        <span class="finsoc-kicker">금융의 숲 · 내 숲 꾸미기 체험 (부엉이 의장네)</span>
        <h2>🌳 내 숲 꾸미기 체험 · 모두의 나무</h2>
        <p>우리 숲에 어떤 공공 시설이 필요할지 직접 고르고, <b>지금 이 기기의 3D 금융의 숲</b>에 바로 꾸며 보는 개인 체험이에요. (내 지갑: 🍓 ${n(s.berries)}베리 · 내가 보탠 나눔 기록: ${n(fin.coopDonated)}베리)</p>
      </header>

      <p class="finsoc-soc-note">ℹ️ <b>안내:</b> 이 선택은 다른 친구 기기와 합산되는 서버 투표가 아니라, <b>내 기기에서 내 금융의 숲을 꾸미며 이유를 생각해 보는 개인 체험</b>이에요. 선택을 바꾸면 이전 표는 빠지고 새 시설로 바뀌어요.</p>

      <div class="finsoc-coop-grid">${cardsHtml}</div>

      <article class="finsoc-case-detail">
        <h3>고른 이유와 자발적 나눔 베리 (선택 사항)</h3>
        <div class="finsoc-inline-actions">${donateButtons}</div>
        <p class="finsoc-hint-small">💡 <b>0베리 무료 선택</b>과 <b>나눔 베리(10·50·100베리)</b> 모두 설치되는 시설과 1표의 무게는 똑같아요. 나눔 베리는 내 지갑에서 차감되어 내 숲 가꾸기 나눔 기록에 남는 자발적 참여 체험이에요.</p>
        <div class="finsoc-reflect-inline" style="margin-top:8px">
          <label for="coop-reason"><span>고른 이유</span><select id="coop-reason">${reasonOptions}</select></label>
          <label for="coop-note"><span>내 생각 한 줄 (선택)</span><input id="coop-note" type="text" maxlength="60" placeholder="예: 누구나 무료로 쉴 수 있는 꽃벤치가 좋아요!"></label>
        </div>
      </article>

      <details class="finsoc-clue">
        <summary>💬 가상 숲속 주민들의 의견 예시 보기 (실제 친구 투표 아님)</summary>
        <p><small>아래는 수업에서 함께 이야기해 보기 위한 가상 주민 예시이며, 이 기기 선택 집계에는 들어가지 않아요.</small></p>
        <ul class="finsoc-entry-list">${sampleOpinionsHtml}</ul>
      </details>

      <p class="finsoc-equity-note">📝 이 기기 체험 기록: 선택 <b>${tally.totalVotes}표</b> · 내가 보탠 나눔 기록 <b>🍓 ${n(tally.berriesPooled)}베리</b></p>

      <div class="finsoc-footer-actions">
        ${h.back ? '<button type="button" class="secondary" data-finsoc-back>← 안내판으로</button>' : ''}
        <button type="button" class="secondary" data-close>내 금융의 숲에서 바뀐 모습 보기</button>
      </div>
    </section>`,
    'finsoc-modal',
  );

  let busy = false;

  document.querySelectorAll<HTMLButtonElement>('[data-coop-donate]').forEach(btn => {
    btn.onclick = () => showCoopBudget(s, h, Number(btn.dataset.coopDonate));
  });

  document.querySelectorAll<HTMLButtonElement>('[data-coop-vote]').forEach(btn => {
    btn.onclick = () => {
      if (busy) return;
      busy = true;
      document.querySelectorAll<HTMLButtonElement>('[data-coop-vote]').forEach(b => { b.disabled = true; });
      try {
        const optionId = btn.dataset.coopVote as CoopBuildKind;
        const reason = (document.querySelector<HTMLSelectElement>('#coop-reason')?.value as ReasonTag) || undefined;
        const note = document.querySelector<HTMLInputElement>('#coop-note')?.value?.trim() || undefined;
        const res = castCoopVote(s, optionId, selectedDonate, reason, note, classCode, storage);
        h.onCoopChanged?.(optionId);
        h.persist();
        h.refresh();
        h.toast(
          res.changedOption
            ? `🌳 내 숲에 "${res.proposal.title}"을(를) 설치했어요! 창을 닫고 둘러보세요.`
            : `🌳 "${res.proposal.title}" 선택 기록을 저장했어요!`,
        );
        showCoopBudget(s, h, 0);
      } catch (e) {
        busy = false;
        document.querySelectorAll<HTMLButtonElement>('[data-coop-vote]').forEach(b => { b.disabled = false; });
        h.toast((e as Error).message);
      }
    };
  });

  const backBtn = document.querySelector<HTMLButtonElement>('[data-finsoc-back]');
  if (backBtn && h.back) backBtn.onclick = h.back;
}
