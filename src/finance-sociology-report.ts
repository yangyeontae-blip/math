import type { Save } from './rules';
import {
  ensureFinanceSociology,
  FIN_SOC_DOMAINS,
  REASON_LABELS,
  summarizeCompetencies,
  type FinSocDomain,
} from './finance-sociology';

const esc = (v: string) =>
  v.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
const n = (v: number) => v.toLocaleString('ko-KR');

/** 기존 src/report.ts를 수정하지 않고 학습 리포트 화면·인쇄물에 추가하는 비서열형 금융교육사회학 성찰 리포트. */
export function financeSociologyReportHtml(s: Save): string {
  const fin = ensureFinanceSociology(s);
  const summary = summarizeCompetencies(fin);
  const domains: readonly FinSocDomain[] = ['knowledge', 'practice', 'attitude', 'civic'];

  const domainRows = domains
    .map(d => {
      const info = FIN_SOC_DOMAINS[d];
      const count = summary.counts[d];
      return `<tr>
        <td>${info.icon} ${info.label}</td>
        <td><b>${count}회</b></td>
        <td>${count >= 2 ? '고르게 실천 중' : count === 1 ? '첫 경험 시작' : '다음 수업에서 체험해 봐요'}</td>
      </tr>`;
    })
    .join('');

  const badgesHtml = summary.badges
    .map(
      b =>
        `<span class="finsoc-report-badge ${b.earned ? 'is-earned' : ''}">${b.icon} ${b.title}${b.earned ? ' ✓' : ''}</span>`,
    )
    .join('');

  const journalRows = fin.journal.length
    ? `<ul class="finsoc-report-journal">${fin.journal
        .slice(0, 8)
        .map(
          entry => `<li>
            <b>${esc(entry.choiceLabel)}</b>
            <span>(${REASON_LABELS[entry.reasonTag]})</span>
            <small>${esc(entry.outcomeSummary)}${entry.note ? ` · 학생 한 줄: "${esc(entry.note)}"` : ''}</small>
          </li>`,
        )
        .join('')}</ul>`
    : '<p class="report-empty">아직 금융교육 배움터에서 남긴 성찰 기록이 없어요. 상점거리나 지도의 "금융교육 배움터"에서 첫 활동을 시작해 보세요.</p>';

  const coaching =
    summary.earnedCount >= 4
      ? '지식·계획·위험 성찰·공동체 참여를 균형 있게 실천하고 있어요. 다음에는 친구와 선택 이유의 차이를 이야기로 나누어 보세요.'
      : fin.wallet.emergencyReserve > 0
        ? '비상금 안전망을 스스로 챙긴 점이 훌륭해요. 이제 비판적 경제 탐정이나 마을 협동조합 활동으로 시야를 넓혀 보세요.'
        : '수익 크기보다 "왜 그렇게 결정했는지"를 말로 표현하는 연습이 중요해요. 내 목표 장부에서 비상금을 남겨 보는 활동부터 추천해요.';

  return `
    <article class="report-sheet finsoc-report-sheet">
      <header class="report-head">
        <div>
          <p class="report-kicker">학교기반 금융교육사회학 · 비서열 성찰 기록</p>
          <h2>${esc(s.nickname)}의 금융역량과 선택의 이유</h2>
          <p>${s.grade}학년 · 동일 실습 예산 ${n(fin.wallet.startingCoins)}코인 (남은 예산 ${n(fin.wallet.balance)} · 비상금 ${n(fin.wallet.emergencyReserve)})</p>
        </div>
        <div class="report-score">
          <strong>${summary.earnedCount}/${summary.badges.length}</strong>
          <span>금융역량 발자국</span>
        </div>
      </header>
      <div class="report-summary">
        <div><small>탐정·신문 읽기</small><strong>${fin.solvedCases.length + fin.paperChecks.length}건</strong></div>
        <div><small>분산·안전망 성찰</small><strong>${fin.diversifyRuns + (fin.bankSafetyChecked ? 1 : 0)}회</strong></div>
        <div><small>협동조합 참여</small><strong>${fin.coopVotes.length}회</strong></div>
        <div><small>선택 이유 기록</small><strong>${summary.totalReflections}건</strong></div>
      </div>
      <section class="report-section">
        <h3>4대 금융역량 균형 (등수 없이 성장 과정만 살펴봐요)</h3>
        <table class="report-table">
          <thead><tr><th>역량 영역</th><th>참여 기록</th><th>안내</th></tr></thead>
          <tbody>${domainRows}</tbody>
        </table>
      </section>
      <section class="report-section">
        <h3>금융역량 발자국</h3>
        <div class="finsoc-report-badges">${badgesHtml}</div>
      </section>
      <section class="report-section">
        <h3>최근 선택과 이유 기록</h3>
        ${journalRows}
      </section>
      <section class="report-section">
        <h3>선생님·보호자 함께 이야기하기</h3>
        <p>${coaching}</p>
        <p><small>이 기록은 수익 순위나 등수를 매기지 않으며, 브라우저에만 저장되고 외부로 전송되지 않아요.</small></p>
      </section>
    </article>
  `;
}
