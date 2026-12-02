import type { Save } from './rules';
import { ensureFinanceSociology } from './finance-sociology';
import {
  DETECTIVE_REWARD_BERRIES,
  PAPER_CHECK_REWARD_BERRIES,
  casesForGrade,
  dailyNewspaperCheck,
  submitCriticalCase,
  submitNewspaperCheck,
} from './critical-finance';
import type { FinSocViewHooks } from './budget-ledger-view';

const esc = (v: string) =>
  v.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
const n = (v: number) => v.toLocaleString('ko-KR');

const BAND_LABEL = { low: '쉬움', mid: '보통', high: '도전' } as const;

/** 부스 4: 🕵️ 수상한 장터 탐정단 (두 가판대 비교 & 실제 +80베리 탐정 수당) */
export function showCriticalDetective(s: Save, h: FinSocViewHooks, selectedId?: string): void {
  const fin = ensureFinanceSociology(s);
  const all = casesForGrade(s.grade);
  const active = all.find(c => c.id === selectedId) ?? all.find(c => !fin.solvedCases.includes(c.id)) ?? all[0];
  const alreadySolved = fin.solvedCases.includes(active.id);

  const listHtml = all
    .map(c => {
      const done = fin.solvedCases.includes(c.id);
      const current = c.id === active.id;
      return `<button type="button" class="finsoc-case-pill ${current ? 'is-selected' : ''} ${done ? 'is-done' : ''}" data-case-id="${c.id}" aria-pressed="${current}">
        <span>${c.icon} ${esc(c.title)}</span>
        <small>${BAND_LABEL[c.band]} · ${done ? '해결 완료 ✓' : `수당 +${DETECTIVE_REWARD_BERRIES}베리`}</small>
      </button>`;
    })
    .join('');

  h.open(
    `<section class="finsoc-paper">
      <header class="finsoc-head">
        <span class="finsoc-kicker">금융의 숲 · 여우 탐정네</span>
        <h2>🕵️ 수상한 장터 탐정단</h2>
        <p>가짜 세일·확률 상자·숨은 수리비 함정에 속지 않고 똑똑한 선택을 찾으면 <b>사건마다 탐정 수당 🍓 +${DETECTIVE_REWARD_BERRIES}베리</b>를 받아요! (내 지갑: 🍓 ${n(s.berries)}베리 · 해결 ${fin.solvedCases.length}/${all.length})</p>
      </header>

      <div class="finsoc-case-list" role="list">${listHtml}</div>

      <article class="finsoc-case-detail">
        <header>
          <span class="finsoc-pill">${esc(active.theme)} · ${alreadySolved ? '수당 수령 완료 ✓' : `첫 해결 보너스 🍓 +${DETECTIVE_REWARD_BERRIES}베리`}</span>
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
  const alreadyDone = fin.paperChecks.includes(`${dateKey}:${check.id}`);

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
