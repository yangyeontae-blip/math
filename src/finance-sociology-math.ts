import type { Save, SchoolGrade } from './rules';
import {
  answerCurriculumQuestion,
  curriculumWrongFeedback,
  type CurriculumQuestion,
} from './curriculum';
import { guardLeak } from './leak-guard';
import {
  ensureFinanceSociology,
  gradeBandFor,
  MAX_WALLET_BERRIES,
  recordDecision,
  type GradeBand,
} from './finance-sociology';

export const FIN_MATH_REWARD_BERRIES = 50;

export interface FinSocMathItem {
  id: string;
  band: GradeBand;
  curriculumLink: string;
  question: CurriculumQuestion;
}

const RAW_ITEMS: readonly FinSocMathItem[] = [
  {
    id: 'math-low-budget-add',
    band: 'low',
    curriculumLink: '1~2학년 · 덧셈과 뺄셈',
    question: {
      unit: 'addition',
      skill: '준비물 베리 더하기',
      prompt: '가진 100베리 중 연필에 30베리, 공책에 20베리를 썼어요. 모두 몇 베리를 썼을까요?',
      kind: 'number',
      answer: '50',
      visual: {
        kind: 'scene',
        items: [
          { icon: '✏️', label: '연필 30베리' },
          { icon: '📒', label: '공책 20베리' },
        ],
        caption: '꼭 필요한 준비물 값을 더해 봐요',
      },
      hints: [
        '연필 값과 공책 값을 함께 모아요.',
        '십의 자리 30과 20을 더해요.',
        '30 + 20 = 50베리예요.',
      ],
      explanation: '30 + 20 = 50베리예요! 남은 50베리는 비상금과 꿈 저금통에 넣을 수 있어요.',
    },
  },
  {
    id: 'math-low-picto',
    band: 'low',
    curriculumLink: '1~2학년 · 자료와 그래프',
    question: {
      unit: 'pictograph',
      skill: '협동조합 투표 그림그래프',
      prompt: '모두의 나무 협동조합 투표 결과예요. 🍓 한 개가 2표를 나타낼 때, "초보 응원 상자"는 모두 몇 표를 받았나요?',
      kind: 'number',
      answer: '8',
      visual: {
        kind: 'pictograph',
        icon: '🍓',
        value: 2,
        unitLabel: '표',
        rows: [
          { label: '꽃길 벤치', icons: 3 },
          { label: '초보 응원 상자', icons: 4 },
          { label: '숲속 가로등', icons: 3 },
        ],
      },
      hints: [
        '초보 응원 상자 줄에 🍓 그림이 몇 개인지 세어 봐요.',
        '그림 1개가 2표를 나타내요.',
        '2표씩 4개이므로 2 × 4 = 8표예요.',
      ],
      explanation: '그림 4개 × 2표 = 8표예요!',
    },
  },
  {
    id: 'math-mid-unit-price',
    band: 'mid',
    curriculumLink: '3~4학년 · 나눗셈과 단위가격',
    question: {
      unit: 'division',
      skill: '1병당 가격 구하기',
      prompt: '사과주스 4병 묶음이 1,200베리예요. 1병당 가격은 몇 베리일까요?',
      kind: 'number',
      answer: '300',
      visual: {
        kind: 'scene',
        items: [
          { icon: '🧃', label: '1병' },
          { icon: '🧃', label: '2병' },
          { icon: '🧃', label: '3병' },
          { icon: '🧃', label: '4병' },
        ],
        caption: '전체 1,200베리를 4병으로 똑같이 나누어요',
      },
      hints: [
        '전체 가격을 병 수로 나누어 보세요.',
        '12 ÷ 4 = 3을 떠올려 1,200 ÷ 4를 계산해요.',
        '1,200 ÷ 4 = 300베리예요.',
      ],
      explanation: '1,200 ÷ 4 = 300베리예요! 1병당 가격을 구하면 묶음 광고에 속지 않아요.',
    },
  },
  {
    id: 'math-mid-bar-graph',
    band: 'mid',
    curriculumLink: '3~4학년 · 막대그래프',
    question: {
      unit: 'pictograph',
      skill: '베리 계획 막대그래프',
      prompt: '하루의 베리 계획 막대그래프예요. "비상금"과 "꿈 저금통"을 합하면 모두 몇 베리인가요?',
      kind: 'number',
      answer: '550',
      visual: {
        kind: 'bar-graph',
        labels: ['준비물', '비상금', '꿈 저금통', '간식'],
        values: [300, 200, 350, 150],
        unit: '베리',
      },
      hints: [
        '막대그래프에서 비상금과 꿈 저금통 숫자를 각각 읽어요.',
        '비상금은 200베리, 꿈 저금통은 350베리예요.',
        '200 + 350 = 550베리예요.',
      ],
      explanation: '200 + 350 = 550베리예요!',
    },
  },
  {
    id: 'math-high-ratio',
    band: 'high',
    curriculumLink: '5~6학년 · 비와 비율 · 백분율',
    question: {
      unit: 'pictograph',
      skill: '마을 예산 백분율 계산',
      prompt: '마을 협동 예산 10,000베리의 비율 그래프예요. "새싹 응원(30%)"에 쓰이는 금액은 몇 베리일까요?',
      kind: 'number',
      answer: '3000',
      visual: {
        kind: 'ratio-graph',
        mode: 'band',
        parts: [
          { label: '새싹 응원', percent: 30 },
          { label: '꽃길 벤치', percent: 45 },
          { label: '가로등', percent: 25 },
        ],
      },
      hints: [
        '전체 10,000베리의 30%를 구해요.',
        '10%가 1,000베리이므로 30%는 그 3배예요.',
        '10,000 × 0.3 = 3,000베리예요.',
      ],
      explanation: '10,000 × 30 / 100 = 3,000베리예요!',
    },
  },
  {
    id: 'math-high-expected',
    band: 'high',
    curriculumLink: '5~6학년 · 매출과 순이익 계산',
    question: {
      unit: 'multiplication',
      skill: '주스 가게 순이익 구하기',
      prompt: '곰돌이 주스 가게에서 1잔에 500베리씩 8잔을 팔았고, 과일과 컵 재료비로 총 2,600베리가 들었어요. 실제로 남긴 순이익은 몇 베리일까요?',
      kind: 'number',
      answer: '1400',
      visual: {
        kind: 'scene',
        items: [
          { icon: '🧃', label: '매출 500×8' },
          { icon: '🧾', label: '재료비 2,600' },
        ],
        caption: '받은 돈에서 재료비를 빼야 진짜 남은 이익이에요',
      },
      hints: [
        '먼저 8잔을 판 전체 매출을 곱셈으로 구해요.',
        '500 × 8 = 4,000베리에서 재료비 2,600베리를 빼요.',
        '4,000 − 2,600 = 1,400베리예요.',
      ],
      explanation: '500 × 8 − 2,600 = 1,400베리예요!',
    },
  },
];

export const FIN_SOC_MATH_ITEMS: readonly FinSocMathItem[] = RAW_ITEMS.map(item => ({
  ...item,
  question: guardLeak(item.question),
}));

/** 선택 학년에 맞는 기본 장터 수학 문제만 반환합니다. */
export function mathItemsForGrade(grade: SchoolGrade): FinSocMathItem[] {
  const band = gradeBandFor(grade);
  return FIN_SOC_MATH_ITEMS.filter(i => i.band === band);
}

/** 더 도전하기(상위 학년군) 문제를 별도로 반환합니다. */
export function challengeMathItemsForGrade(grade: SchoolGrade): FinSocMathItem[] {
  const band = gradeBandFor(grade);
  const rank: Record<GradeBand, number> = { low: 0, mid: 1, high: 2 };
  return FIN_SOC_MATH_ITEMS.filter(i => rank[i.band] > rank[band]);
}

export function checkFinSocMathAnswer(
  s: Save,
  itemId: string,
  submitted: string,
): { correct: boolean; rewardBerries: number; message: string } {
  const item = FIN_SOC_MATH_ITEMS.find(i => i.id === itemId);
  if (!item) throw new Error('문제를 찾지 못했어요.');
  const fin = ensureFinanceSociology(s);
  const correct = answerCurriculumQuestion(item.question, submitted);
  if (correct) {
    let rewardBerries = 0;
    if (!fin.mathSolved.includes(item.id)) {
      fin.mathSolved.push(item.id);
      rewardBerries = FIN_MATH_REWARD_BERRIES;
      s.berries = Math.min(MAX_WALLET_BERRIES, s.berries + rewardBerries);
      recordDecision(s, {
        activity: 'math',
        domain: 'knowledge',
        choiceLabel: `생활 금융 수학: ${item.question.skill}`,
        reasonTag: 'evidence',
        outcomeSummary: `${item.curriculumLink} 문제를 풀어 +${rewardBerries}베리를 받았어요!`,
      });
    }
    return {
      correct: true,
      rewardBerries,
      message: `${rewardBerries ? `🎉 정답! 보너스 🍓 +${rewardBerries}베리! ` : '✅ 정답이에요! '}${item.question.explanation}`,
    };
  }
  return { correct: false, rewardBerries: 0, message: curriculumWrongFeedback(item.question, submitted) };
}
