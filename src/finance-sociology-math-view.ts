import type { Save } from './rules';
import { financeArt } from './finance-sociology-art';
import { curriculumVisualHtml } from './curriculum-visual';
import { ensureFinanceSociology } from './finance-sociology';
import {
  FIN_MATH_REWARD_BERRIES,
  challengeMathItemsForGrade,
  checkFinSocMathAnswer,
  mathItemsForGrade,
} from './finance-sociology-math';
import type { FinSocViewHooks } from './budget-ledger-view';

const esc = (v: string) =>
  v.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
const n = (v: number) => v.toLocaleString('ko-KR');

export function showFinSocMath(s: Save, h: FinSocViewHooks, selectedId?: string): void {
  const fin = ensureFinanceSociology(s);
  const gradeItems = mathItemsForGrade(s.grade);
  const challengeItems = challengeMathItemsForGrade(s.grade);
  const allSelectable = [...gradeItems, ...challengeItems];
  const active =
    allSelectable.find(i => i.id === selectedId) ??
    gradeItems.find(i => !fin.mathSolved.includes(i.id)) ??
    gradeItems[0];
  const isChallengeSelected = challengeItems.some(i => i.id === active.id);
  const gradeSolvedCount = gradeItems.filter(i => fin.mathSolved.includes(i.id)).length;

  const renderPills = (list: readonly typeof active[]) =>
    list
      .map(i => {
        const done = fin.mathSolved.includes(i.id);
        const current = i.id === active.id;
        return `<button type="button" class="finsoc-case-pill ${current ? 'is-selected' : ''} ${done ? 'is-done' : ''}" data-fsmath-id="${i.id}" aria-pressed="${current}">
          <span>📐 ${esc(i.question.skill)}</span>
          <small>${esc(i.curriculumLink)} · ${done ? '완료 ✓' : `+${FIN_MATH_REWARD_BERRIES}베리`}</small>
        </button>`;
      })
      .join('');

  const challengeSection = challengeItems.length
    ? `<details class="finsoc-clue" ${isChallengeSelected ? 'open' : ''}>
        <summary>🌟 더 도전하기 (상위 학년 문제 ${challengeItems.length}개 · 선택 활동)</summary>
        <p><small>${s.grade}학년 기본 목록에는 섞이지 않아요. 더 높은 학년 문제를 미리 구경하고 싶을 때만 열어 보세요.</small></p>
        <div class="finsoc-case-list" role="list" data-challenge-math>${renderPills(challengeItems)}</div>
      </details>`
    : '';

  const visual = curriculumVisualHtml(active.question.visual);

  h.open(
    `<section class="finsoc-paper finsoc-math">
      <header class="finsoc-head">
        <div class="finsoc-header-art">${financeArt('math')}</div>
        <span class="finsoc-kicker">금융의 숲 · ${s.grade}학년 맞춤 장터 수학</span>
        <h2>📐 수학으로 푸는 장터 퀴즈</h2>
        <p>${s.grade}학년 수준에 맞는 생활 경제 수학을 풀면 <b>문제당 🍓 +${FIN_MATH_REWARD_BERRIES}베리</b>를 받아요! (내 지갑: 🍓 ${n(s.berries)}베리 · 내 학년 해결 ${gradeSolvedCount}/${gradeItems.length})</p>
      </header>
      <div class="finsoc-case-list" role="list" data-grade-math>${renderPills(gradeItems)}</div>
      ${challengeSection}
      <article class="finsoc-case-detail">
        <span class="finsoc-pill">${esc(active.curriculumLink)}</span>
        <h3>${esc(active.question.skill)}</h3>
        ${visual ? `<div class="finsoc-math-visual">${visual}</div>` : ''}
        <p class="finsoc-question"><b>${esc(active.question.prompt)}</b></p>
        <div class="finsoc-math-input">
          <input id="fsmath-answer" type="number" inputmode="numeric" placeholder="숫자로 답을 적어 보세요" aria-label="장터 수학 정답 입력">
          <button type="button" class="primary" id="fsmath-submit">확인하기</button>
        </div>
        <details class="finsoc-clue"><summary>💡 힌트 보기</summary><ol>${active.question.hints.slice(0, 2).map(hint => `<li>${esc(hint)}</li>`).join('')}</ol></details>
        <div id="fsmath-feedback" class="finsoc-feedback" role="status" aria-live="polite"></div>
      </article>
      <div class="finsoc-footer-actions">
        ${h.back ? '<button type="button" class="secondary" data-finsoc-back>← 안내판으로</button>' : ''}
        <button type="button" class="secondary" data-close>금융의 숲으로 돌아가기</button>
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
      h.toast(res.rewardBerries ? `📐 정답! 🍓 +${res.rewardBerries}베리를 받았어요!` : '정답이에요!');
    }
  };

  const submitBtn = document.querySelector<HTMLButtonElement>('#fsmath-submit');
  if (submitBtn) submitBtn.onclick = submit;
  const input = document.querySelector<HTMLInputElement>('#fsmath-answer');
  if (input) input.onkeydown = e => { if (e.key === 'Enter') submit(); };

  const backBtn = document.querySelector<HTMLButtonElement>('[data-finsoc-back]');
  if (backBtn && h.back) backBtn.onclick = h.back;
}
