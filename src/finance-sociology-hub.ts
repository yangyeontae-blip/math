import type { Save } from './rules';
import {
  ensureFinanceSociology,
  summarizeCompetencies,
  type CoopBuildKind,
} from './finance-sociology';
import { showBudgetLedger, showSeedBooth, type FinSocViewHooks } from './budget-ledger-view';
import { showJuiceShop } from './juice-shop-view';
import { showCriticalDetective } from './critical-finance-view';
import { showCoopBudget } from './coop-budget-view';
import { showDiversifyLab } from './finance-labs-view';
import { showFinSocMath } from './finance-sociology-math-view';
import { lessonById, showTeacherFinanceGuide } from './teacher-finance';

export interface FinanceHubHooks extends FinSocViewHooks {
  inFinanceForest: () => boolean;
  enterForest: () => void;
  guideBooth: (booth: 'seed' | 'goal' | 'juice' | 'detective' | 'coop') => void;
  onCoopChanged: (choice: CoopBuildKind) => void;
  openReport: () => void;
}

const n = (v: number) => v.toLocaleString('ko-KR');

/** 금융의 숲 중앙 표지판 — 5개 체험 부스를 아이 눈높이에서 한눈에 안내합니다. */
export function showFinanceSociologyHub(s: Save, h: FinanceHubHooks): void {
  const fin = ensureFinanceSociology(s);
  const summary = summarizeCompetencies(fin);
  const activeLesson = lessonById(fin.lessonId);
  const inside = h.inFinanceForest();

  const subHooks: FinSocViewHooks = {
    open: h.open,
    persist: h.persist,
    refresh: h.refresh,
    toast: h.toast,
    goShop: h.goShop,
    back: () => showFinanceSociologyHub(s, h),
  };

  const openBooth = (booth: 'seed' | 'goal' | 'juice' | 'detective' | 'coop') => {
    if (booth === 'seed') showSeedBooth(s, subHooks);
    else if (booth === 'goal') showBudgetLedger(s, subHooks);
    else if (booth === 'juice') showJuiceShop(s, subHooks);
    else if (booth === 'detective') showCriticalDetective(s, subHooks);
    else showCoopBudget(s, { ...subHooks, onCoopChanged: h.onCoopChanged });
  };

  const lessonBanner = activeLesson
    ? `<aside class="finsoc-lesson-banner">
        <div>
          <span class="finsoc-kicker">오늘 선생님이 추천한 체험</span>
          <strong>${activeLesson.title}</strong>
          <small>${activeLesson.objective}</small>
        </div>
        <button type="button" class="primary" data-hub-open-booth="${activeLesson.targetBooth}">바로 해 보기</button>
      </aside>`
    : '';

  const booths = [
    {
      id: 'seed' as const,
      icon: '🌱',
      title: '새싹 지원소 · 비상금 금고',
      desc: '베리가 부족하면 씨앗 300베리를 받고, 비상금 주머니를 챙겨요!',
      status: `비상금 ${n(fin.emergencyBerries)}베리`,
    },
    {
      id: 'goal' as const,
      icon: '🎯',
      title: '내 꿈 저금통',
      desc: '사고 싶은 옷·펫·가구를 골라 내 베리를 모으면 +10% 응원 보너스!',
      status: fin.dreamGoal ? `${n(fin.dreamGoal.savedBerries)}/${n(fin.dreamGoal.targetBerries)}베리` : `달성 ${fin.completedGoals.length}회`,
    },
    {
      id: 'juice' as const,
      icon: '🧃',
      title: '곰돌이 주스 가게',
      desc: '100베리로 과일 재료를 사서 오늘 날씨에 맞는 값으로 직접 팔아 봐요!',
      status: `운영 ${fin.juiceReceipts.length}회`,
    },
    {
      id: 'detective' as const,
      icon: '🕵️',
      title: '수상한 장터 탐정단',
      desc: '가짜 세일·10초 뽑기 상자 함정을 찾으면 사건마다 +80베리 수당!',
      status: `해결 ${fin.solvedCases.length}건`,
    },
    {
      id: 'coop' as const,
      icon: '🌳',
      title: '모두의 나무 협동조합',
      desc: '꽃길 벤치 · 초보 응원 상자 · 가로등 중 투표하면 실제 3D 숲이 꾸며져요!',
      status: fin.coopChoice ? '내 숲 꾸미기 완료 ✓' : '투표 참여하기',
    },
  ];

  const cardsHtml = booths
    .map(
      b => `
        <article class="finsoc-booth-card">
          <div class="finsoc-booth-top">
            <span class="finsoc-card-icon" aria-hidden="true">${b.icon}</span>
            <div>
              <strong>${b.title}</strong>
              <span class="finsoc-pill">${b.status}</span>
            </div>
          </div>
          <p>${b.desc}</p>
          <div class="finsoc-inline-actions">
            ${inside ? `<button type="button" class="secondary" data-hub-walk="${b.id}">🧭 화살표 길 안내</button>` : ''}
            <button type="button" class="primary" data-hub-open-booth="${b.id}">바로 열기</button>
          </div>
        </article>
      `,
    )
    .join('');

  h.open(
    `<section class="finsoc-paper finsoc-hub">
      <header class="finsoc-head">
        <span class="finsoc-kicker">상점거리 옆 살아있는 경제 체험 숲</span>
        <h2>🌿 금융의 숲 안내판</h2>
        <p>내 진짜 <b>🍓 베리(${n(s.berries)}베리)</b>로 저금하고, 주스 가게를 열고, 가짜 할인을 찾아내며 우리 숲을 함께 가꾸어요!</p>
      </header>
      ${lessonBanner}
      ${
        !inside
          ? `<div class="finsoc-lesson-banner">
              <div><strong>🌿 3D 금융의 숲으로 직접 걸어 들어가 볼까요?</strong><small>다섯 동물 친구들의 부스를 직접 돌아다니며 체험할 수 있어요!</small></div>
              <button type="button" class="primary" id="hub-enter-forest">🌿 금융의 숲 입장하기</button>
            </div>`
          : ''
      }
      <div class="finsoc-grid">${cardsHtml}</div>
      <div class="finsoc-footer-actions">
        <button type="button" class="secondary" id="hub-open-math">📐 장터 수학 퀴즈 (+50베리)</button>
        <button type="button" class="secondary" id="hub-open-div">⚖️ 주식 나누어 담기 비교 (+40베리)</button>
        <button type="button" class="secondary" id="hub-open-report">📄 내 배지·기록 보기 (${summary.earnedCount}/${summary.badges.length})</button>
        ${s.teacherMode ? '<button type="button" class="secondary" id="hub-open-teacher">🧑‍🏫 교사용 4차시 가이드</button>' : ''}
        <button type="button" class="secondary" data-close>닫기</button>
      </div>
    </section>`,
    'finsoc-modal',
  );

  const enterBtn = document.querySelector<HTMLButtonElement>('#hub-enter-forest');
  if (enterBtn) enterBtn.onclick = h.enterForest;

  document.querySelectorAll<HTMLButtonElement>('[data-hub-walk]').forEach(btn => {
    btn.onclick = () => h.guideBooth(btn.dataset.hubWalk as 'seed' | 'goal' | 'juice' | 'detective' | 'coop');
  });

  document.querySelectorAll<HTMLButtonElement>('[data-hub-open-booth]').forEach(btn => {
    btn.onclick = () => openBooth(btn.dataset.hubOpenBooth as 'seed' | 'goal' | 'juice' | 'detective' | 'coop');
  });

  document.querySelector<HTMLButtonElement>('#hub-open-math')!.onclick = () => showFinSocMath(s, subHooks);
  document.querySelector<HTMLButtonElement>('#hub-open-div')!.onclick = () => showDiversifyLab(s, subHooks);
  document.querySelector<HTMLButtonElement>('#hub-open-report')!.onclick = h.openReport;
  const teacherBtn = document.querySelector<HTMLButtonElement>('#hub-open-teacher');
  if (teacherBtn) {
    teacherBtn.onclick = () => showTeacherFinanceGuide(s, { ...subHooks, openBooth });
  }
}
