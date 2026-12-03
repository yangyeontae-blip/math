import type { Save } from './rules';
import { financeArt } from './finance-sociology-art';
import { ensureFinanceSociology } from './finance-sociology';
import {
  DETECTIVE_REWARD_BERRIES,
  PAPER_CHECK_REWARD_BERRIES,
  casesForGrade,
  challengeCasesForGrade,
  dailyNewspaperCheck,
  hasClaimedNewspaperCheck,
  submitCriticalCase,
  submitNewspaperCheck,
} from './critical-finance';
import type { FinSocViewHooks } from './budget-ledger-view';

const esc = (v: string) =>
  v.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
const n = (v: number) => v.toLocaleString('ko-KR');

const BAND_LABEL = { low: '1~2학년', mid: '3~4학년', high: '5~6학년' } as const;

/** 부스 4: 🕵️ 수상한 장터 탐정단 (학년 맞춤 사건 + 별도 '더 도전하기') */
export function showCriticalDetective(s: Save, h: FinSocViewHooks, selectedId?: string): void {
  const fin = ensureFinanceSociology(s);
  const gradeCases = casesForGrade(s.grade);
  const challengeCases = challengeCasesForGrade(s.grade);
  const allSelectable = [...gradeCases, ...challengeCases];
  const active =
    allSelectable.find(c => c.id === selectedId) ??
    gradeCases.find(c => !fin.solvedCases.includes(c.id)) ??
    gradeCases[0];
  const isChallengeSelected = challengeCases.some(c => c.id === active.id);
  const alreadySolved = fin.solvedCases.includes(active.id);
  const gradeSolvedCount = gradeCases.filter(c => fin.solvedCases.includes(c.id)).length;

  const renderCasePills = (list: readonly typeof active[]) =>
    list
      .map(c => {
        const done = fin.solvedCases.includes(c.id);
        const current = c.id === active.id;
        return `<button type="button" class="finsoc-case-pill ${current ? 'is-selected' : ''} ${done ? 'is-done' : ''}" data-case-id="${c.id}" aria-pressed="${current}">
          <span>${c.icon} ${esc(c.title)}</span>
          <small>${BAND_LABEL[c.band]} · ${done ? '해결 완료 ✓' : `수당 +${DETECTIVE_REWARD_BERRIES}베리`}</small>
        </button>`;
      })
      .join('');

  const challengeSection = challengeCases.length
    ? `<details class="finsoc-clue" ${isChallengeSelected ? 'open' : ''}>
        <summary>🌟 더 도전하기 (상위 학년 사건 ${challengeCases.length}건 · 선택 활동)</summary>
        <p><small>${s.grade}학년 기본 진도에는 포함되지 않으며, 더 어려운 장터 사건을 풀어 보고 싶을 때만 열어 볼 수 있어요.</small></p>
        <div class="finsoc-case-list" role="list" data-challenge-cases>${renderCasePills(challengeCases)}</div>
      </details>`
    : '';

  h.open(
    `<section class="finsoc-paper finsoc-detective">
      <header class="finsoc-head">
        <div class="finsoc-header-art">${financeArt('detective')}</div>
        <span class="finsoc-kicker">금융의 숲 · 여우 탐정네 (${s.grade}학년 맞춤)</span>
        <h2>🕵️ 수상한 장터 탐정단</h2>
        <p>${s.grade}학년에 알맞은 장터 사건을 살펴보고 똑똑한 선택을 찾으면 <b>사건마다 탐정 수당 🍓 +${DETECTIVE_REWARD_BERRIES}베리</b>를 받아요! (내 지갑: 🍓 ${n(s.berries)}베리 · 내 학년 해결 ${gradeSolvedCount}/${gradeCases.length})</p>
      </header>

      <div class="finsoc-case-list" role="list" data-grade-cases>${renderCasePills(gradeCases)}</div>
      ${challengeSection}

      <article class="finsoc-case-detail">
        <header>
          <span class="finsoc-pill">${BAND_LABEL[active.band]} · ${esc(active.theme)} · ${alreadySolved ? '수당 수령 완료 ✓' : `첫 해결 수당 🍓 +${DETECTIVE_REWARD_BERRIES}베리`}</span>
          <h3>${active.icon} ${esc(active.title)}</h3>
        </header>

        <div class="finsoc-compare-grid">
          <div class="finsoc-compare-card">
            <span class="finsoc-kicker">장면 1</span>
            <p><b>${esc(active.stallA)}</b></p>
          </div>
          <div class="finsoc-compare-card">
            <span class="finsoc-kicker">장면 2</span>
            <p><b>${esc(active.stallB)}</b></p>
          </div>
        </div>

        <p class="finsoc-soc-note">🔎 <b>여우 탐정의 힌트:</b> ${esc(active.clue)}</p>
        <p class="finsoc-question"><b>Q. ${esc(active.question)}</b></p>

        <div class="finsoc-choices">
          ${active.choices
            .map(
              ch =>
                `<button type="button" class="secondary finsoc-choice-btn" data-choice-id="${ch.id}">${esc(ch.label)}</button>`,
            )
            .join('')}
        </div>
        <div id="detective-feedback" class="finsoc-feedback" role="status" aria-live="polite"></div>
      </article>

      <div class="finsoc-footer-actions">
        ${h.back ? '<button type="button" class="secondary" data-finsoc-back>← 안내판으로</button>' : ''}
        <button type="button" class="secondary" data-close>금융의 숲으로 돌아가기</button>
      </div>
    </section>`,
    'finsoc-modal',
  );

  document.querySelectorAll<HTMLButtonElement>('[data-case-id]').forEach(btn => {
    btn.onclick = () => showCriticalDetective(s, h, btn.dataset.caseId);
  });

  document.querySelectorAll<HTMLButtonElement>('[data-choice-id]').forEach(btn => {
    btn.onclick = () => {
      const res = submitCriticalCase(s, active.id, btn.dataset.choiceId!, 'evidence');
      const box = document.querySelector<HTMLElement>('#detective-feedback')!;
      box.className = `finsoc-feedback ${res.correct ? 'is-correct' : 'is-retry'}`;
      box.innerHTML = `<p><b>${
        res.correct
          ? res.rewardBerries
            ? `🎉 정답! 탐정 수당 🍓 +${res.rewardBerries}베리를 받았어요!`
            : '✅ 정답이에요!'
          : '🌱 아깝다! 다시 살펴볼까요?'
      }</b> ${esc(res.feedback)}</p><p class="finsoc-soc-note">💡 <b>기억하기:</b> ${esc(res.tip)}</p>`;
      if (res.correct) {
        h.persist();
        h.refresh();
        h.toast(res.rewardBerries ? `🕵️ 사건 해결! 🍓 +${res.rewardBerries}베리를 받았어요!` : '명탐정처럼 정확히 찾아냈어요!');
      }
    };
  });

  const backBtn = document.querySelector<HTMLButtonElement>('[data-finsoc-back]');
  if (backBtn && h.back) backBtn.onclick = h.back;
}

/** 베리숲 아침신문 아래에 붙는 1분 사실 vs 소문 퀴즈 (+20베리 보상). */
export function mountNewspaperCriticalBox(
  container: HTMLElement,
  s: Save,
  hooks: { persist: () => void; refresh: () => void; toast: (m: string) => void; openDetective: () => void },
): void {
  const dateKey = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Seoul' });
  const check = dailyNewspaperCheck(dateKey);
  const fin = ensureFinanceSociology(s);
  const alreadyDone = hasClaimedNewspaperCheck(fin, dateKey, check.id);

  container.innerHTML = `
    <div class="finsoc-paper-check">
      <span class="finsoc-kicker">신문 읽고 베리 받기 · 하루 1번 +${PAPER_CHECK_REWARD_BERRIES}베리</span>
      <h4>🔎 소문일까, 확인된 사실일까?</h4>
      <blockquote>${esc(check.statement)}</blockquote>
      <div class="finsoc-inline-actions">
        <button type="button" class="secondary" data-paper-pick="fact">📘 기록으로 확인되는 사실</button>
        <button type="button" class="secondary" data-paper-pick="hype">📣 과장된 소문·추측</button>
        <button type="button" class="secondary" data-open-detective>🕵️ 장터 탐정단 가기</button>
      </div>
      <p class="finsoc-paper-result" role="status" aria-live="polite">${alreadyDone ? '✅ 오늘의 신문 퀴즈 보상을 이미 받았어요!' : '맞히면 🍓 20베리를 선물해요!'}</p>
    </div>
  `;

  container.querySelectorAll<HTMLButtonElement>('[data-paper-pick]').forEach(btn => {
    btn.onclick = () => {
      const picked = btn.dataset.paperPick as 'fact' | 'hype';
      const res = submitNewspaperCheck(s, dateKey, picked);
      const out = container.querySelector<HTMLElement>('.finsoc-paper-result');
      if (out) {
        out.textContent =
          (res.correct ? (res.rewardBerries ? `🎉 +${res.rewardBerries}베리! ` : '✅ ') : '🌱 ') + res.feedback;
      }
      if (res.correct) {
        hooks.persist();
        hooks.refresh();
        if (res.rewardBerries) hooks.toast(`🗞 신문 사실 구별 성공! 🍓 +${res.rewardBerries}베리!`);
      }
    };
  });

  const detBtn = container.querySelector<HTMLButtonElement>('[data-open-detective]');
  if (detBtn) detBtn.onclick = hooks.openDetective;
}
