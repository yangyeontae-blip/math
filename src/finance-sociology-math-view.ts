import type { Save } from './rules';
import { curriculumVisualHtml } from './curriculum-visual';
import { ensureFinanceSociology } from './finance-sociology';
import { checkFinSocMathAnswer, mathItemsForGrade } from './finance-sociology-math';
import type { FinSocViewHooks } from './budget-ledger-view';

const esc = (v: string) =>
  v.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));

export function showFinSocMath(s: Save, h: FinSocViewHooks, selectedId?: string): void {
  const fin = ensureFinanceSociology(s);
  const items = mathItemsForGrade(s.grade);
  const active = items.find(i => i.id === selectedId) ?? items.find(i => !fin.mathSolved.includes(i.id)) ?? items[0];

  const pills = items
    .map(i => {
      const done = fin.mathSolved.includes(i.id);
      const current = i.id === active.id;
      return `<button type="button" class="finsoc-case-pill ${current ? 'is-selected' : ''} ${done ? 'is-done' : ''}" data-fsmath-id="${i.id}" aria-pressed="${current}">
        <span>📐 ${esc(i.question.skill)}</span>
        <small>${esc(i.curriculumLink)}${done ? ' · 해결 ✓' : ''}</small>
      </button>`;
    })
    .join('');

  const visual = curriculumVisualHtml(active.question.visual);

  h.open(
    `<section class="finsoc-paper">
      <header class="finsoc-head">
        <span class="finsoc-kicker">수학 교과 연계 · 학교기반 금융교육</span>
        <h2>📐 수학으로 읽는 생활 금융</h2>
        <p>교과서 수학(덧셈·나눗셈·그래프·백분율)을 우리 생활 예산과 공공 예산에 바로 써 봐요. (해결 ${fin.mathSolved.length}/${items.length})</p>
      </header>
      <div class="finsoc-case-list" role="list">${pills}</div>
      <article class="finsoc-case-detail">
        <span class="finsoc-pill">${esc(active.curriculumLink)}</span>
        <h3>${esc(active.question.skill)}</h3>
        ${visual ? `<div class="finsoc-math-visual">${visual}</div>` : ''}
        <p class="finsoc-question"><b>${esc(active.question.prompt)}</b></p>
        <div class="finsoc-math-input">
          <input id="fsmath-answer" type="number" inputmode="numeric" placeholder="답을 숫자로 적어 주세요" aria-label="금융수학 정답 입력">
          <button type="button" class="primary" id="fsmath-submit">확인하기</button>
        </div>
        <details class="finsoc-clue"><summary>💡 힌트 보기</summary><ol>${active.question.hints.slice(0, 2).map(hint => `<li>${esc(hint)}</li>`).join('')}</ol></details>
        <div id="fsmath-feedback" class="finsoc-feedback" role="status" aria-live="polite"></div>
      </article>
      <div class="finsoc-footer-actions">
        ${h.back ? '<button type="button" class="secondary" data-finsoc-back>← 금융교육 배움터</button>' : ''}
        <button type="button" class="secondary" data-close>닫기</button>
      </div>
    </section>`,
    'finsoc-modal',
  );

  document.querySelectorAll<HTMLButtonElement>('[data-fsmath-id]').forEach(btn => {
    btn.onclick = () => showFinSocMath(s, h, btn.dataset.fsmathId);
  });

  const submit = () => {
    const input = document.querySelector<HTMLInputElement>('#fsmath-answer');
    const val = input?.value.trim() ?? '';
    if (!val) {
      h.toast('답을 먼저 적어 주세요.');
      return;
    }
    const res = checkFinSocMathAnswer(s, active.id, val);
    const box = document.querySelector<HTMLElement>('#fsmath-feedback')!;
    box.className = `finsoc-feedback ${res.correct ? 'is-correct' : 'is-retry'}`;
    box.textContent = res.message;
    if (res.correct) {
      h.persist();
      h.refresh();
      h.toast('금융수학 문제를 해결했어요!');
    }
  };

  const submitBtn = document.querySelector<HTMLButtonElement>('#fsmath-submit');
  if (submitBtn) submitBtn.onclick = submit;
  const input = document.querySelector<HTMLInputElement>('#fsmath-answer');
  if (input) input.onkeydown = e => { if (e.key === 'Enter') submit(); };

  const backBtn = document.querySelector<HTMLButtonElement>('[data-finsoc-back]');
  if (backBtn && h.back) backBtn.onclick = h.back;
}
