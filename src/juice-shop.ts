import type { Save } from './rules';
import {
  ensureFinanceSociology,
  kstDayNumber,
  MAX_WALLET_BERRIES,
  recordDecision,
  type JuiceReceipt,
  type ReasonTag,
} from './finance-sociology';

export const JUICE_BATCH_CUPS = 5;
export const JUICE_INGREDIENT_COST = 100; // 1잔 원가 20베리
export const JUICE_DAILY_MAX_RUNS = 3;
export const JUICE_LEFTOVER_VALUE = 10; // 남은 잔 이웃 나눔 회수액

export interface JuiceWeatherMood {
  id: 'hot' | 'breezy' | 'rainy';
  icon: string;
  title: string;
  hint: string;
  /** 가격대(25 / 35 / 55)별 판매 잔 수 (총 5잔 기준) */
  soldByPrice: Record<25 | 35 | 55, number>;
}

export const JUICE_MOODS: readonly JuiceWeatherMood[] = [
  {
    id: 'hot',
    icon: '☀️',
    title: '햇살 쨍쨍 더운 날!',
    hint: '목마른 모험가들이 줄을 섰어요! 적당한 가격이나 조금 높은 가격에도 잘 팔려요.',
    soldByPrice: { 25: 5, 35: 5, 55: 3 },
  },
  {
    id: 'breezy',
    icon: '🌤',
    title: '산들바람 평화로운 날',
    hint: '산책 나온 손님들이 가격표를 꼼꼼히 비교해요. 너무 비싸면 발길을 돌려요!',
    soldByPrice: { 25: 5, 35: 4, 55: 1 },
  },
  {
    id: 'rainy',
    icon: '🌧',
    title: '보슬비 내리는 조용한 날',
    hint: '오늘은 지나가는 손님이 적어요. 알뜰한 가격으로 단골 손님을 모아 볼까요?',
    soldByPrice: { 25: 5, 35: 3, 55: 1 },
  },
];

export function currentJuiceMood(s: Save, now = Date.now()): JuiceWeatherMood {
  const fin = ensureFinanceSociology(s);
  const day = kstDayNumber(now);
  const runs = fin.juiceDay === day ? fin.juiceRunsToday : 0;
  return JUICE_MOODS[(day + runs) % JUICE_MOODS.length];
}

export function juiceRunsRemaining(s: Save, now = Date.now()): number {
  const fin = ensureFinanceSociology(s);
  const day = kstDayNumber(now);
  const used = fin.juiceDay === day ? fin.juiceRunsToday : 0;
  return Math.max(0, JUICE_DAILY_MAX_RUNS - used);
}

export function runJuiceShopBatch(
  s: Save,
  price: 25 | 35 | 55,
  reasonTag: ReasonTag = 'evidence',
  note?: string,
  now = Date.now(),
): { receipt: JuiceReceipt; leftoverBerries: number; remainingRuns: number } {
  if (![25, 35, 55].includes(price)) throw new Error('판매 가격을 골라 주세요.');
  const fin = ensureFinanceSociology(s);
  const day = kstDayNumber(now);
  if (fin.juiceDay !== day) {
    fin.juiceDay = day;
    fin.juiceRunsToday = 0;
  }
  if (fin.juiceRunsToday >= JUICE_DAILY_MAX_RUNS) {
    throw new Error('오늘 준비한 과일이 모두 끝났어요! 내일 다시 가게를 열어 봐요.');
  }
  if (s.berries < JUICE_INGREDIENT_COST) {
    throw new Error(`과일·컵 재료비 ${JUICE_INGREDIENT_COST}베리가 필요해요! 새싹 지원소에 들르거나 수학 문제를 풀어 베리를 모아 봐요.`);
  }

  const mood = currentJuiceMood(s, now);
  const sold = mood.soldByPrice[price];
  const unsold = JUICE_BATCH_CUPS - sold;
  const leftoverBerries = unsold * JUICE_LEFTOVER_VALUE;
  const salesRevenue = sold * price + leftoverBerries;
  const profit = salesRevenue - JUICE_INGREDIENT_COST;

  s.berries = Math.min(MAX_WALLET_BERRIES, s.berries - JUICE_INGREDIENT_COST + salesRevenue);
  fin.juiceRunsToday += 1;

  const receipt: JuiceReceipt = {
    at: now,
    weatherLabel: `${mood.icon} ${mood.title}`,
    price,
    sold,
    revenue: salesRevenue,
    cost: JUICE_INGREDIENT_COST,
    profit,
  };
  fin.juiceReceipts.unshift(receipt);
  if (fin.juiceReceipts.length > 20) fin.juiceReceipts.length = 20;

  recordDecision(s, {
    activity: 'juice',
    domain: 'practice',
    choiceLabel: `주스 가게: 1잔 ${price}베리 판매 (${mood.title})`,
    reasonTag,
    note,
    outcomeSummary: `5잔 중 ${sold}잔 판매 · 매출 ${salesRevenue} - 재료비 ${JUICE_INGREDIENT_COST} = 순이익 ${profit >= 0 ? '+' : ''}${profit}베리`,
  });

  return {
    receipt,
    leftoverBerries,
    remainingRuns: Math.max(0, JUICE_DAILY_MAX_RUNS - fin.juiceRunsToday),
  };
}
