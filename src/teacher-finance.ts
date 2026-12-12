import type { Save } from './rules';
import {
  ensureFinanceSociology,
  type FinSocLessonId,
} from './finance-sociology';
import type { FinSocViewHooks } from './budget-ledger-view';

export interface TeacherFinanceLesson {
  id: Exclude<FinSocLessonId, 'none'>;
  order: number;
  title: string;
  duration: string;
  targetBooth: 'seed' | 'goal' | 'juice' | 'detective' | 'coop';
  objective: string;
  classroomPoint: string;
  prompts: readonly [string, string, string];
}

export const TEACHER_FINANCE_LESSONS: readonly TeacherFinanceLesson[] = [
  {
    id: 'lesson1-budget',
    order: 1,
    title: '1차시 · 새싹 안전망과 내 꿈 저금통',
    duration: '40분',
    targetBooth: 'seed',
    objective: '비상금 주머니로 돌발 상황에 대비하고, 사고 싶은 목표를 정해 내 베리를 계획적으로 모아요.',
    classroomPoint: '출발 베리가 적은 학생도 새싹 지원금(300베리)으로 소외 없이 참여하며 생활 안전망의 중요성을 배워요.',
    prompts: [
      '도입: 사고 싶은 물건이 생겼을 때 가진 베리를 한 번에 다 쓰면 어떤 일이 생길까요?',
      '전개: 새싹 지원소의 비상금 주머니가 소나기 돌발 상황에서 어떤 역할을 했나요?',
      '성찰: 처음 시작하는 친구를 위해 마을에 기초 지원금을 두는 이유는 무엇일까요?',
    ],
  },
  {
    id: 'lesson2-critical',
    order: 2,
    title: '2차시 · 곰돌이 주스 가게와 수상한 장터 탐정',
    duration: '40분',
    targetBooth: 'detective',
    objective: '주스 가게에서 매출과 순이익의 차이를 체험하고, 가짜 할인·다크패턴·숨은 비용을 구별해요.',
    classroomPoint: '화려한 광고 문구 대신 단위가격과 전체 비용을 따져 보는 비판적 소비 습관을 길러요.',
    prompts: [
      '도입: 주스 5잔을 팔아 받은 돈이 전부 내 이익이 아닌 까닭은 무엇인가요?',
      '전개: "초특가 묶음", "10초 마감 뽑기 상자" 같은 광고에서 우리가 꼭 확인해야 할 숫자는 무엇이었나요?',
      '성찰: 판매자만 알고 있는 수리비처럼 숨겨진 조건이 있을 때 소비자는 어떤 질문을 해야 할까요?',
    ],
  },
  {
    id: 'lesson3-safety',
    order: 3,
    title: '3차시 · 다람쥐 촌장의 도토리 금고와 소나기',
    duration: '40분',
    targetBooth: 'seed',
    objective: '꿈 저금통과 비상금 금고를 비교하고, 소나기 사건으로 미리 남겨 두는 돈의 쓰임을 살펴요.',
    classroomPoint: '수익 등수 경쟁이 아니라 내가 감당할 수 있는 흔들림 범위와 안전망을 먼저 생각하게 해요.',
    prompts: [
      '도입: 모든 베리를 7일 예금이나 주식 한 가게에 전부 넣어 두면 갑자기 필요한 일이 생길 때 어떨까요?',
      '전개: 도토리 금고에 남겨 둔 100베리는 소나기가 왔을 때 어떤 도움이 되었나요?',
      '성찰: 생활비와 비상금은 절대 위험한 선택에 걸지 않아야 하는 이유를 친구에게 설명해 볼까요?',
    ],
  },
  {
    id: 'lesson4-coop',
    order: 4,
    title: '4차시 · 토끼 목수 공방 (우리 숲 함께 꾸미기)',
    duration: '40분',
    targetBooth: 'coop',
    objective: '오늘의 부탁으로 얻은 별을 모아 모두가 쓰는 벤치·가로등·선물 상자를 짓고 이유를 나눠요.',
    classroomPoint: '내 지갑 불리기를 넘어 모두의 쉼터·초보 응원 상자·가로등 중 공동체 우선순위를 숙의해요.',
    prompts: [
      '도입: 꽃길 벤치(모두의 쉼터), 초보 응원 상자(형평), 숲속 가로등(편의) 중 나는 무엇을 골랐나요?',
      '전개: 벤치와 가로등은 누가 함께 쓸 수 있나요? 별을 모아 무엇부터 짓고 싶나요?',
      '성찰: 나와 다른 시설을 고른 친구의 이유를 들어 보니 어떤 생각이 들었나요?',
    ],
  },
];

export function lessonById(id: FinSocLessonId): TeacherFinanceLesson | null {
  return TEACHER_FINANCE_LESSONS.find(l => l.id === id) ?? null;
}

export function showTeacherFinanceGuide(
  s: Save,
  h: FinSocViewHooks & { openBooth: (booth: TeacherFinanceLesson['targetBooth']) => void },
): void {
  if (!s.teacherMode) return;
  const fin = ensureFinanceSociology(s);
  const cards = TEACHER_FINANCE_LESSONS.map(l => {
    const active = fin.lessonId === l.id;
    return `
      <article class="finsoc-lesson-card ${active ? 'is-selected' : ''}">
        <header>
          <span class="finsoc-pill">${l.duration}${active ? ' · 오늘 수업 지정됨' : ''}</span>
          <h3>${l.title}</h3>
        </header>
        <p><b>수업 목표:</b> ${l.objective}</p>
        <p class="finsoc-soc-note"><b>수업 주안점:</b> ${l.classroomPoint}</p>
        <details class="finsoc-clue" ${active ? 'open' : ''}>
          <summary>💬 교실 토론 발문 카드 (3단계)</summary>
          <ol>${l.prompts.map(p => `<li>${p}</li>`).join('')}</ol>
        </details>
        <div class="finsoc-inline-actions">
          <button type="button" class="${active ? 'secondary' : 'primary'}" data-set-lesson="${l.id}">${active ? '오늘 수업 지정됨 ✓' : '오늘 수업으로 지정'}</button>
          <button type="button" class="secondary" data-launch-booth="${l.targetBooth}">체험 부스 바로 열기 →</button>
        </div>
      </article>
    `;
  }).join('');

  h.open(
    `<section class="finsoc-paper">
      <header class="finsoc-head">
        <span class="finsoc-kicker">교사용 수업 안내 · 금융의 숲 활용</span>
        <h2>🧑‍🏫 금융의 숲 4차시 수업 발문 가이드</h2>
        <p>상점거리 오른편 <b>🌿 금융의 숲</b>에서 아이들이 실제 베리로 체험한 내용을 40분 교실 토론으로 연결하는 선생님용 안내예요.</p>
      </header>
      <div class="finsoc-lesson-list">${cards}</div>
      <div class="finsoc-footer-actions">
        ${h.back ? '<button type="button" class="secondary" data-finsoc-back>← 안내판으로</button>' : ''}
        <button type="button" class="secondary" data-close>닫기</button>
      </div>
    </section>`,
    'finsoc-modal',
  );

  document.querySelectorAll<HTMLButtonElement>('[data-set-lesson]').forEach(btn => {
    btn.onclick = () => {
      fin.lessonId = btn.dataset.setLesson as FinSocLessonId;
      h.persist();
      h.refresh();
      h.toast('오늘의 금융의 숲 수업을 지정했어요!');
      showTeacherFinanceGuide(s, h);
    };
  });

  document.querySelectorAll<HTMLButtonElement>('[data-launch-booth]').forEach(btn => {
    btn.onclick = () => h.openBooth(btn.dataset.launchBooth as TeacherFinanceLesson['targetBooth']);
  });

  const backBtn = document.querySelector<HTMLButtonElement>('[data-finsoc-back]');
  if (backBtn && h.back) backBtn.onclick = h.back;
}
