import type { Save } from './rules';
import {
  ensureFinanceSociology,
  FIN_SOC_DOMAINS,
  summarizeCompetencies,
  type FinSocDomain,
} from './finance-sociology';
import { showBudgetLedger, type FinSocViewHooks } from './budget-ledger-view';
import { showCriticalDetective } from './critical-finance-view';
import { showCoopBudget } from './coop-budget-view';
import { showDiversifyLab } from './finance-labs-view';
import { showFinSocMath } from './finance-sociology-math-view';
import { lessonById, showTeacherFinanceGuide } from './teacher-finance';

export interface FinanceHubHooks extends FinSocViewHooks {
  openBank: () => void;
  openStocks: () => void;
  openNotices: () => void;
  openReport: () => void;
}

const n = (v: number) => v.toLocaleString('ko-KR');

export function showFinanceSociologyHub(s: Save, h: FinanceHubHooks): void {
  const fin = ensureFinanceSociology(s);
  const summary = summarizeCompetencies(fin);
  const activeLesson = lessonById(fin.lessonId);
  const subHooks: FinSocViewHooks = {
    open: h.open,
    persist: h.persist,
    refresh: h.refresh,
    toast: h.toast,
    back: () => showFinanceSociologyHub(s, h),
  };

  const openByKind = (kind: 'ledger' | 'detective' | 'diversify' | 'coop') => {
    if (kind === 'ledger') showBudgetLedger(s, subHooks);
    else if (kind === 'detective') showCriticalDetective(s, subHooks);
    else if (kind === 'diversify') showDiversifyLab(s, subHooks);
    else showCoopBudget(s, subHooks);
  };

  const domainPills = (['knowledge', 'practice', 'attitude', 'civic'] as readonly FinSocDomain[])
    .map(d => `<span class="finsoc-pill">${FIN_SOC_DOMAINS[d].icon} ${FIN_SOC_DOMAINS[d].label} · ${summary.counts[d]}</span>`)
    .join('');

  const lessonBanner = activeLesson
    ? `<aside class="finsoc-lesson-banner">
        <div>
          <span class="finsoc-kicker">선생님이 지정한 오늘의 수업</span>
          <strong>${activeLesson.title} (${activeLesson.duration})</strong>
          <small>${activeLesson.objective}</small>
        </div>
        <button type="button" class="primary" data-hub-launch-lesson>바로 시작하기</button>
      </aside>`
    : '';

  const badgesHtml = summary.badges
    .map(
      b => `<div class="finsoc-badge-card ${b.earned ? 'is-earned' : ''}">
        <span aria-hidden="true">${b.icon}</span>
        <div><strong>${b.title}</strong><small>${b.desc}</small></div>
      </div>`,
    )
    .join('');

  h.open(
    `<section class="finsoc-paper finsoc-hub">
      <header class="finsoc-head">
        <span class="finsoc-kicker">학교기반 금융교육사회학 · 함께 배우는 숲속 경제</span>
        <h2>🏫 금융교육 배움터</h2>
        <p>누가 돈을 가장 많이 버는지 겨루는 곳이 아니에요. <b>모두 같은 출발선 예산</b>으로 계획·근거·안전망·공공성을 함께 배우고 선택의 이유를 기록해요.</p>
      </header>
      ${lessonBanner}
      <div class="finsoc-wallet">
        <div><span>학급 공통 실습 예산</span><strong>${n(fin.wallet.startingCoins)}<small>코인</small></strong></div>
        <div><span>남은 실습 예산</span><strong>${n(fin.wallet.balance)}<small>코인</small></strong></div>
        <div><span>🛡 비상금 안전망</span><strong>${n(fin.wallet.emergencyReserve)}<small>코인</small></strong></div>
      </div>
      <div class="finsoc-pill-row">${domainPills}</div>
      <div class="finsoc-grid">
        <button type="button" class="finsoc-card-btn" data-hub-go="ledger">
          <span class="finsoc-card-icon" aria-hidden="true">📒</span>
          <strong>1차시 · 내 목표 장부</strong>
          <small>필요·욕구·비상금·저축을 나누고 생활 사건에 대비해요.</small>
          <span class="finsoc-pill">${fin.goal ? `목표 진행 중 (${n(fin.goal.saved)}/${n(fin.goal.targetCost)})` : '새 계획 세우기'}</span>
        </button>
        <button type="button" class="finsoc-card-btn" data-hub-go="detective">
          <span class="finsoc-card-icon" aria-hidden="true">🔍</span>
          <strong>2차시 · 비판적 경제 탐정</strong>
          <small>단위가격·과장광고·정보 비대칭·다크패턴을 근거로 판별해요.</small>
          <span class="finsoc-pill">해결 ${fin.solvedCases.length}건</span>
        </button>
        <button type="button" class="finsoc-card-btn" data-hub-go="diversify">
          <span class="finsoc-card-icon" aria-hidden="true">⚖️</span>
          <strong>3차시 · 분산투자 실험실</strong>
          <small>동일 예산으로 한 곳 집중 vs 세 곳 분산의 흔들림을 비교해요.</small>
          <span class="finsoc-pill">성찰 ${fin.diversifyRuns}회</span>
        </button>
        <button type="button" class="finsoc-card-btn" data-hub-go="coop">
          <span class="finsoc-card-icon" aria-hidden="true">🤝</span>
          <strong>4차시 · 마을 협동조합</strong>
          <small>공동 예산에서 효율·형평(안전망)·공공재를 숙의 투표해요.</small>
          <span class="finsoc-pill">${fin.coopVotes.length ? '투표 참여 완료 ✓' : '학급 숙의 참여'}</span>
        </button>
        <button type="button" class="finsoc-card-btn" data-hub-go="math">
          <span class="finsoc-card-icon" aria-hidden="true">📐</span>
          <strong>수학으로 읽는 생활 금융</strong>
          <small>${s.grade}학년 교과서 수학으로 단위가격·예산 그래프를 풀어요.</small>
          <span class="finsoc-pill">해결 ${fin.mathSolved.length}문제</span>
        </button>
        <button type="button" class="finsoc-card-btn" data-hub-go="guide">
          <span class="finsoc-card-icon" aria-hidden="true">🧑‍🏫</span>
          <strong>교사용 4차시 발문 가이드</strong>
          <small>40분 수업 목표, 교육사회학 포인트, 3단계 토론 발문 카드.</small>
          <span class="finsoc-pill">${s.teacherMode ? '교사 모드 활성' : '수업 안내 보기'}</span>
        </button>
      </div>
      <section class="finsoc-section">
        <h3>🌱 금융역량 발자국 (${summary.earnedCount}/${summary.badges.length})</h3>
        <div class="finsoc-badge-grid">${badgesHtml}</div>
      </section>
      <div class="finsoc-footer-actions">
        <button type="button" class="secondary" data-hub-go="bank">🏦 베리 은행 (비상금 비교)</button>
        <button type="button" class="secondary" data-hub-go="stocks">🏡 숲속 주식 거래소</button>
        <button type="button" class="secondary" data-hub-go="notices">🗞 아침신문 읽기</button>
        <button type="button" class="secondary" data-hub-go="report">📄 성찰 리포트 보기</button>
        <button type="button" class="secondary" data-close>닫기</button>
      </div>
    </section>`,
    'finsoc-modal',
  );

  const launchLesson = document.querySelector<HTMLButtonElement>('[data-hub-launch-lesson]');
  if (launchLesson && activeLesson) {
    launchLesson.onclick = () => openByKind(activeLesson.targetActivity);
  }

  document.querySelectorAll<HTMLButtonElement>('[data-hub-go]').forEach(btn => {
    btn.onclick = () => {
      const target = btn.dataset.hubGo;
      if (target === 'ledger') showBudgetLedger(s, subHooks);
      else if (target === 'detective') showCriticalDetective(s, subHooks);
      else if (target === 'diversify') showDiversifyLab(s, subHooks);
      else if (target === 'coop') showCoopBudget(s, subHooks);
      else if (target === 'math') showFinSocMath(s, subHooks);
      else if (target === 'guide') showTeacherFinanceGuide(s, { ...subHooks, openActivity: openByKind });
      else if (target === 'bank') h.openBank();
      else if (target === 'stocks') h.openStocks();
      else if (target === 'notices') h.openNotices();
      else if (target === 'report') h.openReport();
    };
  });
}
