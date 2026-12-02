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
  targetActivity: 'ledger' | 'detective' | 'diversify' | 'coop';
  objective: string;
  sociologyFocus: string;
  prompts: readonly [string, string, string];
}

export const TEACHER_FINANCE_LESSONS: readonly TeacherFinanceLesson[] = [
  {
    id: 'lesson1-budget',
    order: 1,
    title: '1차시 · 공평한 출발선과 내 목표 장부',
    duration: '40분',
    targetActivity: 'ledger',
    objective: '동일한 실습 예산 안에서 필요·욕구·비상금·목표 저축을 구분하고 선택 이유를 설명해요.',
    sociologyFocus: '가정·배경 차이와 무관하게 공교육 안에서 보편적 예산 계획을 체험하고 생활 안전망(비상금)의 의미를 이해해요.',
    prompts: [
      '도입: 모두에게 똑같은 실습 예산이 주어졌을 때, 가장 먼저 챙겨야 할 지출은 무엇일까요?',
      '전개: 갑작스러운 우산 수리 같은 일이 생겼을 때, 비상금이 있는 경우와 없는 경우는 어떻게 달랐나요?',
      '성찰: 현실에서는 사람마다 출발 예산이 다를 수 있어요. 우리 교실과 사회는 어떤 안전망을 함께 만들면 좋을까요?',
    ],
  },
  {
    id: 'lesson2-critical',
    order: 2,
    title: '2차시 · 소문과 광고 가려내기 (비판적 금융문해력)',
    duration: '40분',
    targetActivity: 'detective',
    objective: '단위가격 비교, 과장 광고, 다크패턴, 정보 비대칭 사례에서 사실과 추측을 구별해요.',
    sociologyFocus: '상업적 마케팅과 정보 비대칭이 만드는 소비 불평등을 비판적으로 읽고 질문할 권리를 길러요.',
    prompts: [
      '도입: "오늘만 반값!", "지금 안 사면 품절!" 같은 문구를 보면 어떤 마음이 드나요?',
      '전개: 아침신문이나 상점 안내에서 숫자로 확인할 수 있는 사실과 확인되지 않은 추측은 어떻게 달랐나요?',
      '성찰: 판매자만 알고 있는 정보(정보 비대칭)가 있을 때, 소비자가 공정하게 묻고 확인할 수 있으려면 무엇이 필요할까요?',
    ],
  },
  {
    id: 'lesson3-safety',
    order: 3,
    title: '3차시 · 위험과 안전망 이해하기 (분산과 유동성)',
    duration: '40분',
    targetActivity: 'diversify',
    objective: '동일 예산 분산투자 실험과 은행 비상금 비교를 통해 변동성·최대 낙폭·유동성을 이해해요.',
    sociologyFocus: '수익률 서열 경쟁과 투기적 태도를 경계하고, 위험을 감당할 수 있는 범위와 생활 안전망을 먼저 세워요.',
    prompts: [
      '도입: 수익이 크게 날 수도 있지만 크게 잃을 수도 있는 선택 앞에서 우리는 무엇을 먼저 확인해야 할까요?',
      '전개: 한 가게에 집중했을 때와 세 가게에 나누었을 때, 가장 크게 떨어진 순간(최대 낙폭)은 얼마나 달랐나요?',
      '성찰: 생활비와 비상금까지 위험한 선택에 걸지 않아야 하는 이유를 친구에게 어떻게 설명할 수 있을까요?',
    ],
  },
  {
    id: 'lesson4-coop',
    order: 4,
    title: '4차시 · 우리 반 마을 협동조합 (공공성과 형평성)',
    duration: '40분',
    targetActivity: 'coop',
    objective: '제한된 공동 예산을 놓고 효율·형평·공공재의 우선순위를 숙의하고 선택 이유를 나눠요.',
    sociologyFocus: '금융을 개인 재테크에 가두지 않고, 공공 예산·금융 포용·공동체 정의를 함께 결정하는 시민 역량으로 확장해요.',
    prompts: [
      '도입: 세 가지 안건이 모두 좋은 일인데 예산은 하나뿐이라면, 어떤 기준으로 결정해야 할까요?',
      '전개: "빠른 길(효율)", "초보 지원소(형평)", "모두의 쉼터(공공재)" 중 내가 고른 이유와 다른 친구의 이유를 비교해 볼까요?',
      '성찰: 다수결로 결정된 뒤에도 소수 의견이나 처음 온 친구가 소외되지 않도록 어떤 보완 약속을 만들 수 있을까요?',
    ],
  },
];

export function lessonById(id: FinSocLessonId): TeacherFinanceLesson | null {
  return TEACHER_FINANCE_LESSONS.find(l => l.id === id) ?? null;
}

export function showTeacherFinanceGuide(
  s: Save,
  h: FinSocViewHooks & { openActivity: (kind: TeacherFinanceLesson['targetActivity']) => void },
): void {
  const fin = ensureFinanceSociology(s);
  const cards = TEACHER_FINANCE_LESSONS.map(l => {
    const active = fin.lessonId === l.id;
    return `
      <article class="finsoc-lesson-card ${active ? 'is-selected' : ''}">
        <header>
          <span class="finsoc-pill">${l.duration}${active ? ' · 오늘 수업 설정됨' : ''}</span>
          <h3>${l.title}</h3>
        </header>
        <p><b>학습 목표:</b> ${l.objective}</p>
        <p class="finsoc-soc-note"><b>교육사회학 포인트:</b> ${l.sociologyFocus}</p>
        <details class="finsoc-clue" ${active ? 'open' : ''}>
          <summary>💬 교사용 수업 발문 카드 (3단계)</summary>
          <ol>${l.prompts.map(p => `<li>${p}</li>`).join('')}</ol>
        </details>
        <div class="finsoc-inline-actions">
          <button type="button" class="${active ? 'secondary' : 'primary'}" data-set-lesson="${l.id}">${active ? '오늘 수업으로 지정됨 ✓' : '오늘 수업으로 지정'}</button>
          <button type="button" class="secondary" data-launch-lesson="${l.targetActivity}">이 차시 활동 열기 →</button>
        </div>
      </article>
    `;
  }).join('');

  h.open(
    `<section class="finsoc-paper">
      <header class="finsoc-head">
        <span class="finsoc-kicker">교사 주도 학교기반 금융교육 · 이동성 《금융교육사회학》 적용</span>
        <h2>🧑‍🏫 교사용 4차시 수업 가이드 & 발문 카드</h2>
        <p>외부 일회성 특강이나 수익률 경쟁 대신, 초등교사가 40분 수업 안에서 교육과정을 재구성해 운영할 수 있는 4차시 안내예요.</p>
      </header>
      <div class="finsoc-lesson-list">${cards}</div>
      <div class="finsoc-footer-actions">
        ${h.back ? '<button type="button" class="secondary" data-finsoc-back>← 금융교육 배움터</button>' : ''}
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
      h.toast('오늘의 금융교육 수업을 지정했어요!');
      showTeacherFinanceGuide(s, h);
    };
  });

  document.querySelectorAll<HTMLButtonElement>('[data-launch-lesson]').forEach(btn => {
    btn.onclick = () => h.openActivity(btn.dataset.launchLesson as TeacherFinanceLesson['targetActivity']);
  });

  const backBtn = document.querySelector<HTMLButtonElement>('[data-finsoc-back]');
  if (backBtn && h.back) backBtn.onclick = h.back;
}
