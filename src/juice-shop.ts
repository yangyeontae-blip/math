import type { Save } from './rules';
import { awardSticker, addHeart, noteQuestEvent, noteBestPrice } from './forest-progress';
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
    hint: '목마른 손님이 줄 섰어요! 비싸도 잘 팔려요.',
    soldByPrice: { 25: 5, 35: 5, 55: 3 },
  },
  {
    id: 'breezy',
    icon: '🌤',
    title: '산들바람 평화로운 날',
    hint: '손님들이 값을 꼼꼼히 봐요.',
    soldByPrice: { 25: 5, 35: 4, 55: 1 },
  },
  {
    id: 'rainy',
    icon: '🌧',
    title: '보슬비 내리는 조용한 날',
    hint: '손님이 적어요. 싸게 팔면 어떨까요?',
    soldByPrice: { 25: 5, 35: 3, 55: 1 },
  },
];

export function bestPricesFor(mood: JuiceWeatherMood): (25|35|55)[] {
  const prices = [25,35,55] as const;
  const net = (p:25|35|55) => mood.soldByPrice[p]*p+(5-mood.soldByPrice[p])*JUICE_LEFTOVER_VALUE-JUICE_INGREDIENT_COST;
  const best = Math.max(...prices.map(net));
  return prices.filter(p=>net(p)===best);
}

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
): { receipt: JuiceReceipt; leftoverBerries: number; remainingRuns: number; isBestPrice: boolean } {
  if (![25, 35, 55].includes(price)) throw new Error('판매 가격을 골라 주세요.');
  const fin = ensureFinanceSociology(s);
  const day = kstDayNumber(now);
  if (fin.juiceDay !== day) {
    fin.juiceDay = day;
    fin.juiceRunsToday = 0;
  }
  if (fin.juiceRunsToday >= JUICE_DAILY_MAX_RUNS) {
    throw new Error('오늘 과일을 다 썼어요. 내일 또 와요!');
  }
  if (s.berries < JUICE_INGREDIENT_COST) {
    throw new Error('재료값 100베리가 필요해요. 도토리 금고에 가 볼까요?');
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

  const isBestPrice = bestPricesFor(mood).includes(price);
  noteQuestEvent(s,'juice',now);
  if(isBestPrice) noteBestPrice(s,mood.id,now);
  awardSticker(s,{hot:'juice-citrus',breezy:'juice-berry',rainy:'juice-blueberry'}[mood.id]);
  if(profit>0) awardSticker(s,'berry-coin');
  addHeart(s,'bear',now);
  recordDecision(s, {
    activity: 'juice',
    domain: 'practice',
    choiceLabel: `주스 가게: 1잔 ${price}베리 판매 (${mood.title})`,
    reasonTag,
    note,
    outcomeSummary: `5잔 중 ${sold}잔 팔림 · 판 돈 ${salesRevenue} - 재료값 ${JUICE_INGREDIENT_COST} = 남은 돈 ${profit >= 0 ? '+' : ''}${profit}베리`,
  });

  return {
    receipt,
    isBestPrice,
    leftoverBerries,
    remainingRuns: Math.max(0, JUICE_DAILY_MAX_RUNS - fin.juiceRunsToday),
  };
}
