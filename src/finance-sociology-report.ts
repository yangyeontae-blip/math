import type { Save } from './rules';
import { financeArt } from './finance-sociology-art';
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
        <td>${count >= 2 ? '고르게 참여 중' : count === 1 ? '첫 체험 완료' : '금융의 숲에서 체험해 봐요'}</td>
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
            <small>${esc(entry.outcomeSummary)}${entry.note ? ` · 나의 메모: "${esc(entry.note)}"` : ''}</small>
          </li>`,
        )
        .join('')}</ul>`
    : '<p class="report-empty">아직 금융의 숲 체험 기록이 없어요. 상점거리 오른편의 "🌿 금융의 숲" 아치문으로 들어가 첫 체험을 시작해 보세요.</p>';

  const coaching =
    summary.earnedCount >= 4
      ? '비상금 챙기기·목표 모으기·광고 분별·협동조합 투표를 고르게 경험했어요. 어떤 선택이 가장 기억에 남았는지 함께 이야기 나눠 보세요.'
      : fin.emergencyBerries > 0
        ? '비상금 주머니에 베리를 따로 챙겨 둔 점이 아주 멋져요! 이제 주스 가게나 수상한 장터 탐정단도 체험해 보세요.'
        : '누가 베리를 많이 가졌는지보다 "왜 그렇게 결정했는지" 이유를 말해 보는 것이 중요해요. 새싹 지원소와 내 꿈 저금통부터 시작해 보세요.';

  return `
    <article class="report-sheet finsoc-report-sheet">
      <header class="report-head">
        <div class="finsoc-report-art">${financeArt('report')}</div>
        <div>
          <p class="report-kicker">🌿 금융의 숲 경제 체험 · 등수 없는 성장 기록</p>
          <h2>${esc(s.nickname)}의 베리 생활과 선택 기록</h2>
          <p>${s.grade}학년 · 비상금 주머니 ${n(fin.emergencyBerries)}베리 · 꿈 저금통 달성 ${fin.completedGoals.length}회 · 주스 가게 ${fin.juiceReceipts.length}회</p>
        </div>
        <div class="report-score">
          <strong>${summary.earnedCount}/${summary.badges.length}</strong>
          <span>금융의 숲 배지</span>
        </div>
      </header>
      <div class="report-summary">
        <div><small>장터 탐정·신문</small><strong>${fin.solvedCases.length + fin.paperChecks.length}건</strong></div>
        <div><small>꿈 저금·주스 가게</small><strong>${fin.completedGoals.length + fin.juiceReceipts.length}회</strong></div>
        <div><small>비상금·분산 실험</small><strong>${(fin.emergencyBerries > 0 ? 1 : 0) + fin.diversifyRuns}회</strong></div>
        <div><small>나무 협동조합</small><strong>${fin.coopVotes.length}회</strong></div>
      </div>
      <section class="report-section">
        <h3>4가지 경제 습관 발자국 (수익 등수 없이 과정만 살펴봐요)</h3>
        <table class="report-table">
          <thead><tr><th>영역</th><th>체험 기록</th><th>안내</th></tr></thead>
          <tbody>${domainRows}</tbody>
        </table>
      </section>
      <section class="report-section">
        <h3>모은 배지</h3>
        <div class="finsoc-report-badges">${badgesHtml}</div>
      </section>
      <section class="report-section">
        <h3>나의 선택과 이유 기록</h3>
        ${journalRows}
      </section>
      <section class="report-section">
        <h3>선생님·보호자와 함께 이야기해요</h3>
        <p>${coaching}</p>
      </section>
    </article>
  `;
}
