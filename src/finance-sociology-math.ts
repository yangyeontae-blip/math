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
  recordDecision,
  type GradeBand,
} from './finance-sociology';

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
      skill: '예산 덧셈',
      prompt: '실습 예산 100코인 중 연필에 30코인, 공책에 20코인을 썼어요. 모두 몇 코인을 썼을까요?',
      kind: 'number',
      answer: '50',
      visual: {
        kind: 'scene',
        items: [
          { icon: '✏️', label: '연필 30' },
          { icon: '📒', label: '공책 20' },
        ],
        caption: '꼭 필요한 준비물 가격을 더해 봐요',
      },
      hints: [
        '연필 값과 공책 값을 함께 모아요.',
        '십의 자리 30과 20을 더해요.',
        '30 + 20 = 50코인이에요.',
      ],
      explanation: '30 + 20 = 50코인이에요. 남은 50코인은 비상금과 목표 저축에 나눌 수 있어요.',
    },
  },
  {
    id: 'math-low-picto',
    band: 'low',
    curriculumLink: '1~2학년 · 자료와 그래프',
    question: {
      unit: 'pictograph',
      skill: '공공 예산 그림그래프',
      prompt: '우리 반 협동조합 투표 결과예요. 🪙 한 개가 2표를 나타낼 때, "초보 지원소"는 모두 몇 표를 받았나요?',
      kind: 'number',
      answer: '8',
      visual: {
        kind: 'pictograph',
        icon: '🪙',
        value: 2,
        unitLabel: '표',
        rows: [
          { label: '빠른 길', icons: 3 },
          { label: '초보 지원소', icons: 4 },
          { label: '공동 쉼터', icons: 3 },
        ],
      },
      hints: [
        '초보 지원소 줄에 🪙 그림이 몇 개 있는지 세어 봐요.',
        '그림 1개가 2표를 나타내요.',
        '2표씩 4개이므로 2 × 4 = 8표예요.',
      ],
      explanation: '그림 4개 × 2표 = 8표예요. 그래프로 보면 친구들의 의견을 공정하게 비교할 수 있어요.',
    },
  },
  {
    id: 'math-mid-unit-price',
    band: 'mid',
    curriculumLink: '3~4학년 · 나눗셈과 단위가격',
    question: {
      unit: 'division',
      skill: '단위가격 계산',
      prompt: '사과주스 4병 묶음이 1,200코인이에요. 1병당 가격은 몇 코인일까요?',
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
        caption: '전체 1,200코인을 4병으로 똑같이 나누어요',
      },
      hints: [
        '전체 가격을 병 수로 나누어 보세요.',
        '12 ÷ 4 = 3을 떠올려 1,200 ÷ 4를 계산해요.',
        '1,200 ÷ 4 = 300코인이에요.',
      ],
      explanation: '1,200 ÷ 4 = 300코인이에요. 단위가격을 계산하면 묶음 할인 착시에 속지 않아요.',
    },
  },
  {
    id: 'math-mid-bar-graph',
    band: 'mid',
    curriculumLink: '3~4학년 · 막대그래프',
    question: {
      unit: 'pictograph',
      skill: '생활 예산 막대그래프',
      prompt: '하루의 1,000코인 예산 막대그래프예요. "비상금"과 "목표 저축"을 합하면 모두 몇 코인인가요?',
      kind: 'number',
      answer: '550',
      visual: {
        kind: 'bar-graph',
        labels: ['필요', '비상금', '목표 저축', '욕구'],
        values: [300, 200, 350, 150],
        unit: '코인',
      },
      hints: [
        '막대그래프에서 비상금과 목표 저축의 값을 각각 읽어요.',
        '비상금은 200코인, 목표 저축은 350코인이에요.',
        '200 + 350 = 550코인이에요.',
      ],
      explanation: '200 + 350 = 550코인이에요. 미래 목표와 안전망을 함께 챙기는 균형 잡힌 예산이에요.',
    },
  },
  {
    id: 'math-high-ratio',
    band: 'high',
    curriculumLink: '5~6학년 · 비와 비율 · 백분율',
    question: {
      unit: 'pictograph',
      skill: '예산 백분율 계산',
      prompt: '마을 공동 예산 10,000코인의 비율 그래프예요. "안전망 지원(30%)"에 배정된 금액은 몇 코인일까요?',
      kind: 'number',
      answer: '3000',
      visual: {
        kind: 'ratio-graph',
        mode: 'band',
        parts: [
          { label: '안전망', percent: 30 },
          { label: '공동 쉼터', percent: 45 },
          { label: '편의 길', percent: 25 },
        ],
      },
      hints: [
        '전체 예산 10,000코인의 30%를 구해요.',
        '10%가 1,000코인이므로 30%는 그 3배예요.',
        '10,000 × 0.3 = 3,000코인이에요.',
      ],
      explanation: '10,000 × 30 / 100 = 3,000코인이에요. 백분율로 공공 예산의 우선순위를 정확히 읽을 수 있어요.',
    },
  },
  {
    id: 'math-high-expected',
    band: 'high',
    curriculumLink: '5~6학년 · 비율과 합리적 판단',
    question: {
      unit: 'multiplication',
      skill: '숨은 비용과 순이익',
      prompt: '주스 1잔에 500코인씩 8잔을 팔았고, 재료비와 컵 비용으로 총 2,600코인이 들었어요. 실제로 남은 순이익은 몇 코인일까요?',
      kind: 'number',
      answer: '1400',
      visual: {
        kind: 'scene',
        items: [
          { icon: '🍋', label: '매출 500×8' },
          { icon: '🧾', label: '비용 2,600' },
        ],
        caption: '매출에서 비용을 빼야 실제 순이익이 나와요',
      },
      hints: [
        '먼저 8잔을 판 전체 매출을 곱셈으로 구해요.',
        '500 × 8 = 4,000코인에서 비용 2,600코인을 빼요.',
        '4,000 − 2,600 = 1,400코인이에요.',
      ],
      explanation: '500 × 8 − 2,600 = 1,400코인이에요. 겉으로 받은 돈과 실제 남는 돈을 구분해야 해요.',
    },
  },
];

export const FIN_SOC_MATH_ITEMS: readonly FinSocMathItem[] = RAW_ITEMS.map(item => ({
  ...item,
  question: guardLeak(item.question),
}));

export function mathItemsForGrade(grade: SchoolGrade): FinSocMathItem[] {
  const band = gradeBandFor(grade);
  return [
    ...FIN_SOC_MATH_ITEMS.filter(i => i.band === band),
    ...FIN_SOC_MATH_ITEMS.filter(i => i.band !== band),
  ];
}

export function checkFinSocMathAnswer(
  s: Save,
  itemId: string,
  submitted: string,
): { correct: boolean; message: string } {
  const item = FIN_SOC_MATH_ITEMS.find(i => i.id === itemId);
  if (!item) throw new Error('문제를 찾지 못했어요.');
  const fin = ensureFinanceSociology(s);
  const correct = answerCurriculumQuestion(item.question, submitted);
  if (correct) {
    if (!fin.mathSolved.includes(item.id)) {
      fin.mathSolved.push(item.id);
      recordDecision(s, {
        activity: 'math',
        domain: 'knowledge',
        choiceLabel: `금융수학: ${item.question.skill}`,
        reasonTag: 'evidence',
        outcomeSummary: `${item.curriculumLink} 단원 계산으로 생활 금융 문제를 해결했어요.`,
      });
    }
    return { correct: true, message: `✅ 정답이에요! ${item.question.explanation}` };
  }
  return { correct: false, message: curriculumWrongFeedback(item.question, submitted) };
}
