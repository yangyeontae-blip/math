import type { Save, SchoolGrade } from './rules';
import {
  ensureFinanceSociology,
  gradeBandFor,
  MAX_LEDGER_ENTRIES,
  recordDecision,
  type GradeBand,
  type ReasonTag,
} from './finance-sociology';

export interface BudgetGoalTemplate {
  id: string;
  icon: string;
  name: string;
  desc: string;
  /** 학년군별 목표 금액 (동일 실습 코인 기준) */
  costByBand: Record<GradeBand, number>;
}

export interface BudgetPresetItem {
  id: string;
  kind: 'need' | 'want' | 'emergency' | 'save';
  label: string;
  desc: string;
  amountByBand: Record<GradeBand, number>;
  defaultReason: ReasonTag;
}

export interface LifeEventCard {
  id: string;
  icon: string;
  title: string;
  story: string;
  costByBand: Record<GradeBand, number>;
  lesson: string;
}

export const BUDGET_GOALS: readonly BudgetGoalTemplate[] = [
  {
    id: 'wood-desk',
    icon: '🪑',
    name: '따뜻한 원목 책상',
    desc: '내 방에서 책을 읽고 계획을 적는 작은 책상이에요.',
    costByBand: { low: 40, mid: 400, high: 4_000 },
  },
  {
    id: 'star-lamp',
    icon: '🪔',
    name: '별빛 독서 스탠드',
    desc: '저녁에도 눈이 편안하게 공부할 수 있는 등불이에요.',
    costByBand: { low: 50, mid: 500, high: 5_000 },
  },
  {
    id: 'class-planter',
    icon: '🪴',
    name: '우리 반 나눔 화분',
    desc: '친구들과 함께 물을 주며 가꾸는 교실 화분이에요.',
    costByBand: { low: 35, mid: 350, high: 3_500 },
  },
];

export const BUDGET_PRESET_ITEMS: readonly BudgetPresetItem[] = [
  {
    id: 'need-supplies',
    kind: 'need',
    label: '수업 준비물·공책',
    desc: '학교 생활에 꼭 필요한 물건이에요.',
    amountByBand: { low: 20, mid: 200, high: 2_000 },
    defaultReason: 'need',
  },
  {
    id: 'need-lunch',
    kind: 'need',
    label: '건강한 숲속 도시락',
    desc: '하루를 든든하게 보내기 위한 필수 먹거리예요.',
    amountByBand: { low: 15, mid: 150, high: 1_500 },
    defaultReason: 'need',
  },
  {
    id: 'emergency-pocket',
    kind: 'emergency',
    label: '비상금 주머니에 남겨 두기',
    desc: '갑작스러운 일에 대비하는 나의 안전망이에요.',
    amountByBand: { low: 20, mid: 200, high: 2_000 },
    defaultReason: 'safety-net',
  },
  {
    id: 'save-goal',
    kind: 'save',
    label: '목표 저축통에 모으기',
    desc: '정한 목표를 이루기 위해 차곡차곡 모아요.',
    amountByBand: { low: 25, mid: 250, high: 2_500 },
    defaultReason: 'future-goal',
  },
  {
    id: 'want-sticker',
    kind: 'want',
    label: '반짝이 유행 스티커',
    desc: '지금 당장 갖고 싶지만 꼭 필요하진 않은 물건이에요.',
    amountByBand: { low: 20, mid: 200, high: 2_000 },
    defaultReason: 'other',
  },
];

export const LIFE_EVENTS: readonly LifeEventCard[] = [
  {
    id: 'rain-umbrella',
    icon: '☔',
    title: '갑작스러운 소나기 · 우산 수리',
    story: '하교길에 바람이 세게 불어 우산살이 부러졌어요. 내일 비 소식이 있어 꼭 고쳐야 해요.',
    costByBand: { low: 15, mid: 150, high: 1_500 },
    lesson: '예상치 못한 지출은 누구에게나 생겨요. 미리 남겨 둔 비상금이 생활을 지켜 주는 안전망이 돼요.',
  },
  {
    id: 'group-materials',
    icon: '🎨',
    title: '모둠 프로젝트 공동 준비물',
    story: '우리 모둠이 함께 쓸 도화지와 색연필 비용을 공평하게 나누어 내기로 했어요.',
    costByBand: { low: 10, mid: 100, high: 1_000 },
    lesson: '혼자 다 사는 것보다 함께 나누면 부담이 줄어들고, 모두가 참여할 수 있어요.',
  },
  {
    id: 'flash-snack',
    icon: '🍭',
    title: '"오늘만 한정!" 반짝 간식 유혹',
    story: '상점 앞에서 "지금 안 사면 품절!"이라고 외치고 있어요. 배는 고프지 않지만 친구들이 구경하고 있어요.',
    costByBand: { low: 20, mid: 200, high: 2_000 },
    lesson: '시간을 재촉하는 광고를 볼 때는 잠시 멈추고, 내 목표와 꼭 필요한 지출을 먼저 떠올려 봐요.',
  },
];

export function goalCostFor(template: BudgetGoalTemplate, grade: SchoolGrade): number {
  return template.costByBand[gradeBandFor(grade)];
}

export function itemAmountFor(item: BudgetPresetItem, grade: SchoolGrade): number {
  return item.amountByBand[gradeBandFor(grade)];
}

export function eventCostFor(event: LifeEventCard, grade: SchoolGrade): number {
  return event.costByBand[gradeBandFor(grade)];
}

export function selectBudgetGoal(s: Save, goalId: string): void {
  const fin = ensureFinanceSociology(s);
  const template = BUDGET_GOALS.find(g => g.id === goalId);
  if (!template) throw new Error('목표를 찾지 못했어요.');
  const cost = goalCostFor(template, s.grade);
  fin.goal = {
    goalId: template.id,
    targetName: template.name,
    targetCost: cost,
    saved: 0,
    entries: [],
    eventsHandled: [],
  };
  recordDecision(s, {
    activity: 'ledger',
    domain: 'practice',
    choiceLabel: `목표 정하기: ${template.name}`,
    reasonTag: 'future-goal',
    outcomeSummary: `동일 실습 예산 ${fin.wallet.startingCoins.toLocaleString('ko-KR')}코인 안에서 ${cost.toLocaleString('ko-KR')}코인 목표를 세웠어요.`,
  });
}

export function recordLedgerAction(
  s: Save,
  kind: 'need' | 'want' | 'emergency' | 'save',
  label: string,
  amount: number,
  reasonTag: ReasonTag,
  note?: string,
): { message: string; goalReached: boolean } {
  const fin = ensureFinanceSociology(s);
  if (!fin.goal) throw new Error('먼저 내 목표 장부에서 목표를 골라 주세요.');
  if (!Number.isSafeInteger(amount) || amount < 1) throw new Error('금액은 1 이상의 정수로 적어 주세요.');
  if (amount > fin.wallet.balance) throw new Error('남은 실습 예산보다 큰 금액이에요. 계획을 다시 조정해 봐요.');
  const cleanLabel = label.trim().slice(0, 60);
  if (!cleanLabel) throw new Error('항목 이름을 적어 주세요.');

  fin.wallet.balance -= amount;
  if (kind === 'emergency') fin.wallet.emergencyReserve += amount;
  if (kind === 'save') fin.goal.saved += amount;

  fin.goal.entries.unshift({ at: Date.now(), kind, amount, label: cleanLabel });
  if (fin.goal.entries.length > MAX_LEDGER_ENTRIES) fin.goal.entries.length = MAX_LEDGER_ENTRIES;

  const goalReached = fin.goal.saved >= fin.goal.targetCost;
  const kindText =
    kind === 'need'
      ? '필요 지출'
      : kind === 'want'
        ? '욕구 지출'
        : kind === 'emergency'
          ? '비상금 안전망'
          : '목표 저축';
  const outcomeSummary = `${kindText} ${amount.toLocaleString('ko-KR')}코인 · 남은 예산 ${fin.wallet.balance.toLocaleString('ko-KR')}코인 · 비상금 ${fin.wallet.emergencyReserve.toLocaleString('ko-KR')}코인`;

  recordDecision(s, {
    activity: 'ledger',
    domain: kind === 'emergency' ? 'attitude' : 'practice',
    choiceLabel: `${kindText}: ${cleanLabel}`,
    reasonTag,
    note,
    outcomeSummary,
  });

  return {
    message: goalReached
      ? `🎉 목표 금액(${fin.goal.targetCost.toLocaleString('ko-KR')}코인)을 채웠어요! 계획을 지킨 점이 멋져요.`
      : `${kindText} ${amount.toLocaleString('ko-KR')}코인을 장부에 적었어요.`,
    goalReached,
  };
}

export function resolveLifeEvent(
  s: Save,
  eventId: string,
  mode: 'emergency' | 'balance' | 'skip',
  reasonTag: ReasonTag,
  note?: string,
): string {
  const fin = ensureFinanceSociology(s);
  if (!fin.goal) throw new Error('먼저 내 목표 장부에서 목표를 골라 주세요.');
  const card = LIFE_EVENTS.find(e => e.id === eventId);
  if (!card) throw new Error('생활 사건을 찾지 못했어요.');
  if (fin.goal.eventsHandled.includes(eventId)) throw new Error('이미 해결한 생활 사건이에요.');

  const cost = eventCostFor(card, s.grade);
  let outcome = '';

  if (mode === 'skip') {
    if (eventId !== 'flash-snack') {
      throw new Error('이 일은 꼭 해결해야 해요. 비상금이나 남은 예산에서 지출 방법을 골라 주세요.');
    }
    outcome = '유혹을 잠시 멈추고 사지 않기로 결정해 예산을 지켰어요.';
  } else if (mode === 'emergency') {
    if (fin.wallet.emergencyReserve < cost) {
      throw new Error('비상금 주머니가 부족해요. 남은 예산으로 해결하거나 비상금을 먼저 모아 두는 연습을 해 봐요.');
    }
    fin.wallet.emergencyReserve -= cost;
    fin.goal.entries.unshift({ at: Date.now(), kind: 'need', amount: cost, label: `${card.title} (비상금)` });
    if (fin.goal.entries.length > MAX_LEDGER_ENTRIES) fin.goal.entries.length = MAX_LEDGER_ENTRIES;
    outcome = `비상금 ${cost.toLocaleString('ko-KR')}코인으로 생활을 흔들리지 않게 지켜 냈어요.`;
  } else {
    if (fin.wallet.balance < cost) {
      if (fin.goal.saved >= cost) {
        fin.goal.saved -= cost;
        outcome = `남은 예산과 비상금이 부족해 목표 저축에서 ${cost.toLocaleString('ko-KR')}코인을 꺼냈어요. 비상금의 역할을 체감했어요.`;
      } else {
        throw new Error('예산과 저축이 모두 부족해요. 실습 예산을 초기화하고 비상금을 먼저 남기는 계획을 세워 봐요.');
      }
    } else {
      fin.wallet.balance -= cost;
      outcome = `남은 예산에서 ${cost.toLocaleString('ko-KR')}코인을 썼어요.`;
    }
    fin.goal.entries.unshift({ at: Date.now(), kind: 'need', amount: cost, label: card.title });
    if (fin.goal.entries.length > MAX_LEDGER_ENTRIES) fin.goal.entries.length = MAX_LEDGER_ENTRIES;
  }

  fin.goal.eventsHandled.push(eventId);
  recordDecision(s, {
    activity: 'ledger',
    domain: 'attitude',
    choiceLabel: `생활 사건: ${card.title}`,
    reasonTag,
    note,
    outcomeSummary: outcome,
  });

  return `${outcome} ${card.lesson}`;
}

export function budgetBreakdown(s: Save): {
  starting: number;
  need: number;
  want: number;
  emergency: number;
  saved: number;
  balance: number;
} {
  const fin = ensureFinanceSociology(s);
  const entries = fin.goal?.entries ?? [];
  const sum = (k: 'need' | 'want') => entries.filter(e => e.kind === k).reduce((a, b) => a + b.amount, 0);
  return {
    starting: fin.wallet.startingCoins,
    need: sum('need'),
    want: sum('want'),
    emergency: fin.wallet.emergencyReserve,
    saved: fin.goal?.saved ?? 0,
    balance: fin.wallet.balance,
  };
}
