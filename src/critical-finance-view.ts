import type { Save } from './rules';
import { ensureFinanceSociology, gradeBandFor, REASON_LABELS, type ReasonTag } from './finance-sociology';
import {
  casesForGrade,
  dailyNewspaperCheck,
  submitCriticalCase,
  submitNewspaperCheck,
} from './critical-finance';
import type { FinSocViewHooks } from './budget-ledger-view';

const esc = (v: string) =>
  v.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));

const BAND_LABEL = { low: '1~2학년 추천', mid: '3~4학년 추천', high: '5~6학년 추천' } as const;

export function showCriticalDetective(s: Save, h: FinSocViewHooks, selectedId?: string): void {
  const fin = ensureFinanceSociology(s);
  const all = casesForGrade(s.grade);
  const myBand = gradeBandFor(s.grade);
  const active = all.find(c => c.id === selectedId) ?? all.find(c => !fin.solvedCases.includes(c.id)) ?? all[0];
  const solvedCount = fin.solvedCases.length;

  const listHtml = all
    .map(c => {
      const done = fin.solvedCases.includes(c.id);
      const current = c.id === active.id;
      return `<button type="button" class="finsoc-case-pill ${current ? 'is-selected' : ''} ${done ? 'is-done' : ''}" data-case-id="${c.id}" aria-pressed="${current}">
        <span>${c.icon} ${esc(c.title)}</span>
        <small>${BAND_LABEL[c.band]}${done ? ' · 해결 ✓' : ''}</small>
      </button>`;
    })
    .join('');

  const reasonOptions = (['evidence', 'need', 'fairness', 'safety-net', 'other'] as const)
    .map(tag => `<option value="${tag}">${REASON_LABELS[tag]}</option>`)
    .join('');

  h.open(
    `<section class="finsoc-paper">
      <header class="finsoc-head">
        <span class="finsoc-kicker">학교기반 금융교육 · 2차시 · 비판적 금융문해력</span>
        <h2>🔍 비판적 경제 탐정 의뢰</h2>
        <p>광고·소문·가격 착시·정보 비대칭 속에서 근거를 찾아 합리적으로 판단해요. (${s.grade}학년 · ${BAND_LABEL[myBand]} 우선 · 해결 ${solvedCount}/${all.length})</p>
      </header>
      <div class="finsoc-case-list" role="list">${listHtml}</div>
      <article class="finsoc-case-detail">
        <header>
          <span class="finsoc-pill">${esc(active.theme)} · ${BAND_LABEL[active.band]}</span>
          <h3>${active.icon} ${esc(active.title)}</h3>
          <small>의뢰인: ${esc(active.npc)}</small>
        </header>
        <p class="finsoc-story">${esc(active.story)}</p>
        <details class="finsoc-clue"><summary>🔎 탐정 단서 펼치기</summary><p>${esc(active.clue)}</p></details>
        <p class="finsoc-question"><b>${esc(active.question)}</b></p>
        <div class="finsoc-reflect-inline">
          <label for="detective-reason"><span>판단 기준</span><select id="detective-reason">${reasonOptions}</select></label>
          <label for="detective-note"><span>내 근거 한 줄 (선택)</span><input id="detective-note" type="text" maxlength="100" placeholder="예: 1병당 가격을 나누어 비교했어요"></label>
        </div>
        <div class="finsoc-choices">
          ${active.choices
            .map(ch => `<button type="button" class="secondary finsoc-choice-btn" data-choice-id="${ch.id}">${esc(ch.label)}</button>`)
            .join('')}
        </div>
        <div id="detective-feedback" class="finsoc-feedback" role="status" aria-live="polite"></div>
      </article>
      <div class="finsoc-footer-actions">
        ${h.back ? '<button type="button" class="secondary" data-finsoc-back>← 금융교육 배움터</button>' : ''}
        <button type="button" class="secondary" data-close>닫기</button>
      </div>
    </section>`,
    'finsoc-modal',
  );

  document.querySelectorAll<HTMLButtonElement>('[data-case-id]').forEach(btn => {
    btn.onclick = () => showCriticalDetective(s, h, btn.dataset.caseId);
  });

  document.querySelectorAll<HTMLButtonElement>('[data-choice-id]').forEach(btn => {
    btn.onclick = () => {
      const reason = (document.querySelector<HTMLSelectElement>('#detective-reason')?.value as ReasonTag) || 'evidence';
      const note = document.querySelector<HTMLInputElement>('#detective-note')?.value?.trim() || undefined;
      const res = submitCriticalCase(s, active.id, btn.dataset.choiceId!, reason, note);
      const box = document.querySelector<HTMLElement>('#detective-feedback')!;
      box.className = `finsoc-feedback ${res.correct ? 'is-correct' : 'is-retry'}`;
      box.innerHTML = `<p><b>${res.correct ? '✅ 근거를 정확히 찾아냈어요!' : '🌱 다시 한 번 생각해 볼까요?'}</b> ${esc(res.feedback)}</p><p class="finsoc-soc-note">💡 <b>금융교육사회학 한 줄:</b> ${esc(res.sociologyNote)}</p>`;
      if (res.correct) {
        h.persist();
        h.refresh();
        h.toast('탐정 의뢰를 해결하고 판단 근거를 기록했어요!');
      }
    };
  });

  const backBtn = document.querySelector<HTMLButtonElement>('[data-finsoc-back]');
  if (backBtn && h.back) backBtn.onclick = h.back;
}

/** 베리숲 아침신문 아래에 붙는 "소문일까, 근거일까?" 1분 비판적 읽기 위젯(기존 forest-newspaper.ts 무변경). */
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
      <span class="finsoc-kicker">신문과 함께하는 1분 비판적 읽기</span>
      <h4>🔎 소문일까, 근거일까?</h4>
      <blockquote>${esc(check.statement)}</blockquote>
      <div class="finsoc-inline-actions">
        <button type="button" class="secondary" data-paper-pick="fact">📘 확인된 사실(근거)</button>
        <button type="button" class="secondary" data-paper-pick="hype">📣 과장·추측(소문)</button>
        <button type="button" class="secondary" data-open-detective>🔍 경제 탐정 더 풀어 보기</button>
      </div>
      <p class="finsoc-paper-result" role="status" aria-live="polite">${alreadyDone ? '✅ 오늘의 비판적 읽기를 마쳤어요!' : '문장을 읽고 근거인지 과장인지 골라 보세요.'}</p>
    </div>
  `;

  container.querySelectorAll<HTMLButtonElement>('[data-paper-pick]').forEach(btn => {
    btn.onclick = () => {
      const picked = btn.dataset.paperPick as 'fact' | 'hype';
      const res = submitNewspaperCheck(s, dateKey, picked);
      const out = container.querySelector<HTMLElement>('.finsoc-paper-result');
      if (out) out.textContent = (res.correct ? '✅ ' : '🌱 ') + res.feedback;
      if (res.correct) {
        hooks.persist();
        hooks.refresh();
        hooks.toast('아침신문 비판적 읽기 기록을 남겼어요!');
      }
    };
  });

  const detBtn = container.querySelector<HTMLButtonElement>('[data-open-detective]');
  if (detBtn) detBtn.onclick = hooks.openDetective;
}
