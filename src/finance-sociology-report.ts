import type { Save } from './rules';
import { forestStage } from './forest-progress';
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
      ? '비상금, 저금통, 탐정, 숲 꾸미기를 골고루 해 봤어요! 어떤 게 제일 기억에 남았나요?'
      : fin.emergencyBerries > 0
        ? '비상금을 챙겨 둔 거 정말 멋져요! 이제 주스 가게나 탐정단도 해 봐요.'
        : '베리가 많은 것보다 "왜 그렇게 골랐는지" 말할 수 있는 게 더 멋져요. 새싹 지원소와 꿈 저금통부터 해 봐요.';

  return `
    <article class="report-sheet finsoc-report-sheet">
      <header class="report-head">
        <div class="finsoc-report-art">${financeArt('report')}</div>
        <div>
          <p class="report-kicker">🌿 금융의 숲 · 나의 기록 (등수 없어요)</p>
          <h2>${esc(s.nickname)}의 베리 생활과 선택 기록</h2>
          <p>숲 부탁 ${fin.forestQuestsDone??0}회 · 스티커 ${fin.stickers?.length??0}/13 · ${forestStage(fin.stickers?.length??0)}</p>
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
        <div><small>비상금·나눠 사기 실험</small><strong>${(fin.emergencyBerries > 0 ? 1 : 0) + fin.diversifyRuns}회</strong></div>
        <div><small>톱톱이 목수 공방</small><strong>${summary.counts.civic}회</strong></div>
      </div>
      <section class="report-section">
        <h3>4가지 돈 습관 발자국</h3>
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
