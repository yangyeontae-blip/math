import type { Save } from './rules';
import { financeArt, financeResident } from './finance-sociology-art';
import {
  ensureFinanceSociology,
  summarizeCompetencies,
  type CoopBuildKind,
} from './finance-sociology';
import { canClaimSeedGrant } from './budget-ledger';
import { juiceRunsRemaining } from './juice-shop';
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

const esc = (v: string) =>
  v.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
const n = (v: number) => v.toLocaleString('ko-KR');

/** 금융의 숲 중앙 표지판 — '지금 할 일 하나'와 핵심 자산을 첫 화면에 간결히 보여 줍니다. */
export function showFinanceSociologyHub(s: Save, h: FinanceHubHooks): void {
  const fin = ensureFinanceSociology(s);
  const summary = summarizeCompetencies(fin);
  const activeLesson = lessonById(fin.lessonId);
  const inside = h.inFinanceForest();
  const seedEligible = canClaimSeedGrant(s).eligible;
  const juiceLeft = juiceRunsRemaining(s);
  const goalPercent = fin.dreamGoal ? Math.min(100, Math.round(fin.dreamGoal.savedBerries / Math.max(1, fin.dreamGoal.targetBerries) * 100)) : 0;
  const questPercent = fin.dreamGoal ? goalPercent : Math.round(summary.earnedCount / Math.max(1, summary.badges.length) * 100);

  const subHooks: FinSocViewHooks = {
    open: h.open,
    persist: h.persist,
    refresh: h.refresh,
    toast: h.toast,
    goShop: h.goShop,
    back: () => showFinanceSociologyHub(s, h),
    openGoal: () => showBudgetLedger(s, subHooks),
    openJuice: () => showJuiceShop(s, subHooks),
  };

  const openBooth = (booth: 'seed' | 'goal' | 'juice' | 'detective' | 'coop') => {
    if (booth === 'seed') showSeedBooth(s, subHooks);
    else if (booth === 'goal') showBudgetLedger(s, subHooks);
    else if (booth === 'juice') showJuiceShop(s, subHooks);
    else if (booth === 'detective') showCriticalDetective(s, subHooks);
    else showCoopBudget(s, { ...subHooks, onCoopChanged: h.onCoopChanged });
  };

  // 지금 할 일 하나 추천: 실제 물건 목표 → 장사로 벌기 → 저축 → 구매 흐름 연결
  const nextAction: {
    booth: 'seed' | 'goal' | 'juice' | 'detective' | 'coop';
    kicker: string;
    title: string;
    desc: string;
    cta: string;
  } = activeLesson
    ? {
        booth: activeLesson.targetBooth,
        kicker: '오늘 선생님이 추천한 활동',
        title: activeLesson.title,
        desc: activeLesson.objective,
        cta: '바로 시작하기',
      }
    : seedEligible
      ? {
          booth: 'seed',
          kicker: '지금 할 일 · 첫 시작',
          title: '🌱 새싹 지원소에서 첫걸음 베리 받기',
          desc: '전체 자산이 300베리 미만인 친구에게 첫 시작 300베리를 드려요.',
          cta: '지원소 열기',
        }
      : !fin.dreamGoal
        ? {
            booth: 'goal',
            kicker: '지금 할 일 · 목표 정하기',
            title: '🎯 갖고 싶은 실제 물건 하나 정하기',
            desc: '반짝 킥보드·딸기 햄찌·도토리 숲지기 중 사고 싶은 물건을 저금통 목표로 골라요.',
            cta: '물건 고르기',
          }
        : fin.dreamGoal.savedBerries >= fin.dreamGoal.targetBerries
          ? {
              booth: 'goal',
              kicker: '지금 할 일 · 목표 달성!',
              title: `🎉 "${fin.dreamGoal.targetName}" 사러 가기`,
              desc: '목표 베리를 다 모았어요! 저금통을 열고 바로 상점에서 구매해 보세요.',
              cta: '저금통 열기',
            }
          : juiceLeft > 0 && s.berries >= 100
            ? {
                booth: 'juice',
                kicker: `목표까지 ${n(fin.dreamGoal.targetBerries - fin.dreamGoal.savedBerries)}베리 남음`,
                title: '🧃 곰돌이 주스 가게 열고 베리 모으기',
                desc: `오늘 ${juiceLeft}번 더 장사해서 "${fin.dreamGoal.targetName}" 살 베리를 모아 봐요.`,
                cta: '주스 가게 열기',
              }
            : {
                booth: 'coop',
                kicker: '지금 할 일 · 내 숲 가꾸기',
                title: '🌳 내 금융의 숲 시설 꾸며 보기',
                desc: '꽃길 벤치·응원 상자·가로등 중 하나를 골라 3D 숲을 직접 꾸며요.',
                cta: '숲 꾸미기 열기',
              };

  const booths = [
    {
      id: 'goal' as const,
      icon: '🎯',
      title: '내 꿈 저금통',
      short: fin.dreamGoal ? `${esc(fin.dreamGoal.targetName)} 모으는 중` : '사고 싶은 실제 물건 정하기',
      status: fin.dreamGoal ? `${n(fin.dreamGoal.savedBerries)}/${n(fin.dreamGoal.targetBerries)}` : `달성 ${fin.completedGoals.length}회`,
    },
    {
      id: 'juice' as const,
      icon: '🧃',
      title: '곰돌이 주스 가게',
      short: '날씨 보고 가격 정해 장사하기',
      status: `오늘 ${juiceLeft}/3회 남음`,
    },
    {
      id: 'seed' as const,
      icon: '🌱',
      title: '새싹 지원소 · 비상금',
      short: '비상금 보관 & 소나기 대비',
      status: `비상금 ${n(fin.emergencyBerries)}`,
    },
    {
      id: 'detective' as const,
      icon: '🕵️',
      title: '장터 탐정단',
      short: `${s.grade}학년 맞춤 가짜 세일 찾기`,
      status: `해결 ${fin.solvedCases.length}건`,
    },
    {
      id: 'coop' as const,
      icon: '🌳',
      title: '내 숲 꾸미기',
      short: '내 3D 숲에 쉼터·가로등 놓기',
      status: fin.coopChoice ? '설치 완료 ✓' : '무료 선택',
    },
  ];

  const cardsHtml = booths
    .map(
      b => `
        <article class="finsoc-booth-card is-compact finsoc-tile finsoc-tile-${b.id}">
          <div class="finsoc-tile-art">${financeResident(b.id)}</div>
          <div class="finsoc-booth-top">
            <span class="finsoc-card-icon finsoc-tile-icon" aria-hidden="true">${b.icon}</span>
            <div class="finsoc-booth-meta">
              <strong>${b.title}</strong>
              <small>${b.short}</small>
              <span class="finsoc-pill">${b.status}</span>
            </div>
          </div>
          <div class="finsoc-inline-actions">
            <button type="button" class="primary" data-hub-open-booth="${b.id}">열기</button>
            ${inside ? `<button type="button" class="secondary" data-hub-walk="${b.id}" title="3D 화살표 길 안내">🧭 길 안내</button>` : ''}
          </div>
        </article>
      `,
    )
    .join('');

  h.open(
    `<section class="finsoc-paper finsoc-hub">
      <header class="finsoc-head">
        <span class="finsoc-kicker">상점거리 옆 생활 경제 마을</span>
        <h2>🌿 금융의 숲</h2>
        <div class="finsoc-wallet is-tight">
          <div>${financeArt('wallet')}<span>내 지갑</span><strong>🍓 ${n(s.berries)}</strong></div>
          <div>${financeArt('emergency')}<span>비상금</span><strong>🛡 ${n(fin.emergencyBerries)}</strong></div>
          <div>${financeArt('goal', goalPercent, 'hub-wallet')}<span>꿈 저금통</span><strong>${fin.dreamGoal ? `${n(fin.dreamGoal.savedBerries)}/${n(fin.dreamGoal.targetBerries)}` : '목표 없음'}</strong></div>
        </div>
      </header>

      <aside class="finsoc-lesson-banner is-spotlight">
        <div class="finsoc-quest-art">${financeArt(nextAction.booth, goalPercent, 'hub-quest')}</div>
        <div class="finsoc-quest-body">
          <span class="finsoc-kicker">${esc(nextAction.kicker)}</span>
          <strong>${esc(nextAction.title)}</strong>
          <small>${esc(nextAction.desc)}</small>
          <div class="finsoc-quest-progress"><div class="finsoc-progress" role="progressbar" aria-label="${esc(fin.dreamGoal?.targetName ?? '금융의 숲 배지')}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${questPercent}"><i style="width:${questPercent}%"></i></div><span aria-hidden="true">${questPercent}%</span></div>
        </div>
        <button type="button" class="primary" data-hub-open-booth="${nextAction.booth}">${nextAction.cta}</button>
      </aside>

      ${
        !inside
          ? `<div class="finsoc-lesson-banner">
              <div><strong>🌿 3D 금융의 숲으로 직접 걸어 들어가기</strong><small>동물 주민 부스를 돌아다니며 체험해요.</small></div>
              <button type="button" class="primary" id="hub-enter-forest">🌿 입장하기</button>
            </div>`
          : ''
      }

      <div class="finsoc-grid is-compact-grid">${cardsHtml}</div>

      <details class="finsoc-clue">
        <summary>📚 더 해 보기 · 금융 배움 안내 (${summary.earnedCount}/${summary.badges.length} 배지)</summary>
        <p><small>갖고 싶은 실제 물건 정하기 → 주스 장사·모험으로 벌기 → 저금통 채우기 → 상점에서 직접 구매해 꾸미기 순서로 베리 생활을 경험해요.</small></p>
        <div class="finsoc-footer-actions" style="margin-top:8px">
          <button type="button" class="secondary" id="hub-open-math">📐 ${s.grade}학년 장터 수학 퀴즈</button>
          <button type="button" class="secondary" id="hub-open-div">⚖️ 주식 나누어 담기 비교</button>
          <button type="button" class="secondary" id="hub-open-report">📄 내 배지·선택 기록</button>
          ${s.teacherMode ? '<button type="button" class="secondary" id="hub-open-teacher">🧑‍🏫 교사용 4차시 가이드</button>' : ''}
        </div>
      </details>

      <div class="finsoc-footer-actions">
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
