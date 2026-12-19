import { OUTFITS, PETS, RIDES, type Save } from './rules';
import { bankPrincipal } from './bank';
import { awardSticker, addHeart, addStars, noteQuestEvent } from './forest-progress';
import {
  ensureFinanceSociology,
  kstDayNumber,
  MAX_EMERGENCY_BERRIES,
  MAX_WALLET_BERRIES,
  recordDecision,
  SEED_GRANT_AMOUNT,
  SEED_GRANT_THRESHOLD,
} from './finance-sociology';

export interface DreamGoalTemplate {
  id: string;
  icon: string;
  name: string;
  desc: string;
  targetBerries: number;
  shopTarget: 'outfit' | 'pet' | 'room' | 'potion' | 'ride';
  itemId?: number;
  artPath?: string;
  shopLabel: string;
}

/**
 * 실제 상점에서 바로 살 수 있는 물건·가격·그림과 연결된 꿈 저금통 목표 목록.
 * (기존 저장 파일의 예전 goalId도 LEGACY_GOAL_LOOKUP으로 호환됩니다.)
 */
export const DREAM_GOALS: readonly DreamGoalTemplate[] = [
  {
    id: 'goal-ride-scooter',
    icon: RIDES[10].icon,
    name: RIDES[10].name,
    desc: RIDES[10].desc,
    targetBerries: RIDES[10].price, // 300베리 (실제 라이딩 상점 가격)
    shopTarget: 'ride',
    itemId: 10,
    artPath: 'art/berry-items-v2/ride-10.svg',
    shopLabel: '라이딩 상점에서 사기',
  },
  {
    id: 'goal-pet-hamster',
    icon: PETS[0].icon,
    name: PETS[0].name,
    desc: PETS[0].desc,
    targetBerries: PETS[0].price, // 400베리 (실제 펫 상점 가격)
    shopTarget: 'pet',
    itemId: 0,
    artPath: 'art/berry-items-v2/pet-0.svg',
    shopLabel: '펫 상점에서 맞이하기',
  },
  {
    id: 'goal-outfit-acorn',
    icon: '🧥',
    name: OUTFITS[11].name,
    desc: OUTFITS[11].desc,
    targetBerries: OUTFITS[11].price, // 480베리 (실제 옷가게 가격)
    shopTarget: 'outfit',
    itemId: 11,
    artPath: 'art/berry-items-v2/outfit-11.svg',
    shopLabel: '옷가게에서 입어 보기',
  },
  {
    id: 'goal-pet-rabbit',
    icon: PETS[1].icon,
    name: PETS[1].name,
    desc: PETS[1].desc,
    targetBerries: PETS[1].price, // 700베리
    shopTarget: 'pet',
    itemId: 1,
    artPath: 'art/berry-items-v2/pet-1.svg',
    shopLabel: '펫 상점에서 맞이하기',
  },
  {
    id: 'goal-outfit-star',
    icon: '✨',
    name: OUTFITS[15].name,
    desc: OUTFITS[15].desc,
    targetBerries: OUTFITS[15].price, // 920베리
    shopTarget: 'outfit',
    itemId: 15,
    artPath: 'art/berry-items-v2/outfit-15.svg',
    shopLabel: '옷가게에서 입어 보기',
  },
  {
    id: 'goal-pet-cat',
    icon: PETS[2].icon,
    name: PETS[2].name,
    desc: PETS[2].desc,
    targetBerries: PETS[2].price, // 1,200베리
    shopTarget: 'pet',
    itemId: 2,
    artPath: 'art/berry-items-v2/pet-2.svg',
    shopLabel: '펫 상점에서 맞이하기',
  },
];

const LEGACY_DREAM_GOALS: readonly DreamGoalTemplate[] = [
  { id: 'goal-potion', icon: '🧪', name: '든든한 모험 물약 장만하기', desc: '모험 전에 필요한 회복·도움 물약을 내 힘으로 준비해요.', targetBerries: 300, shopTarget: 'potion', artPath: 'art/berry-items-v2/potion-2.svg', shopLabel: '물약 가게 구경하기' },
  { id: 'goal-outfit', icon: '👗', name: '멋진 새 옷 사 입기', desc: '상점거리 옷가게에서 마음에 드는 옷을 사기 위해 모아요.', targetBerries: 500, shopTarget: 'outfit', artPath: 'art/berry-items-v2/outfit-11.svg', shopLabel: '옷가게 구경하기' },
  { id: 'goal-room', icon: '🪑', name: '내 방 아늑한 가구 모으기', desc: '나의 집 방에 놓을 가구를 꾸며 봐요.', targetBerries: 1_000, shopTarget: 'room', shopLabel: '내 방 꾸미기 열기' },
  { id: 'goal-pet', icon: '🐾', name: '귀여운 펫 친구 맞이하기', desc: '함께 숲을 달리는 동물 친구를 만나기 위해 차곡차곡 모아요.', targetBerries: 1_500, shopTarget: 'pet', artPath: 'art/berry-items-v2/pet-2.svg', shopLabel: '펫 상점 구경하기' },
];

export function findDreamGoalTemplate(goalId: string): DreamGoalTemplate | undefined {
  return DREAM_GOALS.find(g => g.id === goalId) ?? LEGACY_DREAM_GOALS.find(g => g.id === goalId);
}

export function isDreamGoalItemOwned(s: Save, tpl: DreamGoalTemplate): boolean {
  if (tpl.itemId === undefined) return false;
  if (tpl.shopTarget === 'ride') return Boolean(s.rides?.[tpl.itemId]);
  if (tpl.shopTarget === 'pet') return Boolean(s.pets?.[tpl.itemId]);
  if (tpl.shopTarget === 'outfit') return s.outfits?.[tpl.itemId] !== undefined;
  return false;
}

export interface FinancialAssetBreakdown {
  wallet: number;
  emergency: number;
  dreamSaved: number;
  bank: number;
  /** 주식 자산은 오프라인·온라인 일관성과 조작 방지를 위해 보유 주식의 매수 원금 기준으로 합산합니다. */
  stocksCost: number;
  total: number;
}

export function totalFinancialAssets(s: Save): FinancialAssetBreakdown {
  const fin = ensureFinanceSociology(s);
  const wallet = s.berries;
  const emergency = fin.emergencyBerries;
  const dreamSaved = fin.dreamGoal?.savedBerries ?? 0;
  const bank = s.bank ? bankPrincipal(s.bank) : 0;
  const stocksCost = s.market?.holdings
    ? s.market.holdings.reduce((sum, h) => sum + (h?.cost ?? 0), 0)
    : 0;
  return {
    wallet,
    emergency,
    dreamSaved,
    bank,
    stocksCost,
    total: wallet + emergency + dreamSaved + bank + stocksCost,
  };
}

export function canClaimSeedGrant(s: Save, now = Date.now()): { eligible: boolean; reason: string; assets: FinancialAssetBreakdown } {
  const fin = ensureFinanceSociology(s);
  const today = kstDayNumber(now);
  const assets = totalFinancialAssets(s);
  if (fin.lastSeedGrantDay >= today) {
    return {
      eligible: false,
      reason: '오늘은 이미 새싹 씨앗 베리를 받았어요. 내일 다시 들러 주세요!',
      assets,
    };
  }
  if (assets.total >= SEED_GRANT_THRESHOLD) {
    const parts: string[] = [];
    if (assets.wallet > 0) parts.push(`지갑 ${assets.wallet.toLocaleString('ko-KR')}`);
    if (assets.emergency > 0) parts.push(`비상금 ${assets.emergency.toLocaleString('ko-KR')}`);
    if (assets.dreamSaved > 0) parts.push(`저금통 ${assets.dreamSaved.toLocaleString('ko-KR')}`);
    if (assets.bank > 0) parts.push(`은행 ${assets.bank.toLocaleString('ko-KR')}`);
    if (assets.stocksCost > 0) parts.push(`주식 ${assets.stocksCost.toLocaleString('ko-KR')}`);
    const detail = parts.length ? ` (${parts.join(' · ')})` : '';
    return {
      eligible: false,
      reason: `내 베리가 모두 ${assets.total.toLocaleString('ko-KR')}베리${detail}라 넉넉해요! 씨앗 선물은 베리가 모두 합쳐 300보다 적은 친구만 받아요.`,
      assets,
    };
  }
  return {
    eligible: true,
    reason: '지갑·저금통·은행·주식을 다 합쳐도 300베리가 안 되네요! 씨앗 선물 300베리를 줄게요.',
    assets,
  };
}

export function claimSeedGrant(s: Save, now = Date.now()): number {
  const check = canClaimSeedGrant(s, now);
  if (!check.eligible) throw new Error(check.reason);
  const fin = ensureFinanceSociology(s);
  fin.lastSeedGrantDay = kstDayNumber(now);
  s.berries = Math.min(MAX_WALLET_BERRIES, s.berries + SEED_GRANT_AMOUNT);
  recordDecision(s, {
    activity: 'seed',
    domain: 'civic',
    choiceLabel: '새싹 지원소: 첫걸음 씨앗 300베리 받기',
    reasonTag: 'fairness',
    outcomeSummary: `누구나 금융의 숲 체험을 시작할 수 있도록 씨앗 ${SEED_GRANT_AMOUNT}베리를 지원받았어요.`,
  });
  return SEED_GRANT_AMOUNT;
}

export function stashEmergencyBerries(s: Save, amount: number, note?: string): void {
  const fin = ensureFinanceSociology(s);
  if (!Number.isSafeInteger(amount) || amount < 10) throw new Error('비상금은 10베리 이상으로 넣어 주세요.');
  if (amount > s.berries) throw new Error('지갑에 있는 베리보다 많아요.');
  if (fin.emergencyBerries + amount > MAX_EMERGENCY_BERRIES) {
    throw new Error(`비상금 주머니에는 ${MAX_EMERGENCY_BERRIES.toLocaleString('ko-KR')}베리까지 보관할 수 있어요.`);
  }
  s.berries -= amount;
  fin.emergencyBerries += amount;
  addHeart(s,'squirrel');
  if(fin.emergencyBerries>=100) { awardSticker(s,'acorn-vault'); if(!fin.emergencyTested) fin.pendingShower=true; }
  recordDecision(s, {
    activity: 'seed',
    domain: 'attitude',
    choiceLabel: `비상금 주머니에 ${amount.toLocaleString('ko-KR')}베리 따로 챙기기`,
    reasonTag: 'safety-net',
    note,
    outcomeSummary: `비상금 주머니 ${fin.emergencyBerries.toLocaleString('ko-KR')}베리 확보 · 언제든 수수료 없이 꺼낼 수 있어요.`,
  });
}

export function withdrawEmergencyBerries(s: Save, amount?: number): number {
  const fin = ensureFinanceSociology(s);
  const target = amount ?? fin.emergencyBerries;
  if (!Number.isSafeInteger(target) || target < 1 || target > fin.emergencyBerries) {
    throw new Error('꺼낼 비상금이 없어요.');
  }
  fin.emergencyBerries -= target;
  s.berries = Math.min(MAX_WALLET_BERRIES, s.berries + target);
  return target;
}

export function testUmbrellaEmergency(s: Save): { prepared: boolean; message: string } {
  const fin = ensureFinanceSociology(s);
  const prepared = fin.emergencyBerries >= 100;
  if (!fin.emergencyTested && prepared) {
    fin.emergencyTested = true;
    s.berries = Math.min(MAX_WALLET_BERRIES, s.berries + 50);
    recordDecision(s, {
      activity: 'seed',
      domain: 'attitude',
      choiceLabel: '갑자기 소나기: 비상금으로 해결!',
      reasonTag: 'safety-net',
      outcomeSummary: '비상금을 미리 넣어 둔 덕분에 칭찬 선물 +50베리를 받았어요.',
    });
    return {
      prepared: true,
      message: '☔ 갑자기 소나기! 그래도 비상금이 있어서 우산을 바로 고쳤어요. 밤톨 촌장이 칭찬 선물 🍓 +50베리를 줬어요!',
    };
  }
  if (prepared) {
    return {
      prepared: true,
      message: '☔ 비상금이 든든해서 걱정 없어요!',
    };
  }
  return {
    prepared: false,
    message: '☔ 앗! 우산 고치는 데 100베리가 필요한데 비상금이 모자라요. 위에서 100베리를 먼저 넣고 다시 눌러 봐요!',
  };
}

export function chooseDreamGoal(s: Save, goalId: string): void {
  const tpl = findDreamGoalTemplate(goalId);
  if (!tpl) throw new Error('목표를 찾지 못했어요.');
  const fin = ensureFinanceSociology(s);
  if (fin.dreamGoal && fin.dreamGoal.savedBerries > 0) {
    s.berries = Math.min(MAX_WALLET_BERRIES, s.berries + fin.dreamGoal.savedBerries);
  }
  awardSticker(s,'piggy-empty'); addHeart(s,'squirrel');
  fin.dreamGoal = {
    goalId: tpl.id,
    targetName: tpl.name,
    targetBerries: tpl.targetBerries,
    savedBerries: 0,
    shopTarget: tpl.shopTarget,
    ...(tpl.itemId !== undefined ? { itemId: tpl.itemId } : {}),
    notes: [],
  };
  recordDecision(s, {
    activity: 'ledger',
    domain: 'practice',
    choiceLabel: `꿈 저금통 목표: ${tpl.name}`,
    reasonTag: 'future-goal',
    outcomeSummary: `실제 상점 가격 ${tpl.targetBerries.toLocaleString('ko-KR')}베리를 목표로 저금을 시작했어요.`,
  });
}

/** '목표까지 한 번에 넣기' 버튼이 넣을 양: 목표까지 남은 베리와 지갑 중 작은 쪽이에요. 목표가 없거나 이미 다 모았으면 0. */
export function dreamGoalAllAmount(s: Save): number {
  const g = ensureFinanceSociology(s).dreamGoal;
  if (!g) return 0;
  return Math.max(0, Math.min(g.targetBerries - g.savedBerries, s.berries));
}

export function saveIntoDreamGoal(s: Save, amount: number, note?: string): { reached: boolean; saved: number; target: number } {
  const fin = ensureFinanceSociology(s);
  const g = fin.dreamGoal;
  if (!g) throw new Error('먼저 이루고 싶은 목표를 골라 주세요.');
  if (!Number.isSafeInteger(amount) || amount < 10) throw new Error('10베리 이상부터 저금할 수 있어요.');
  const needed = Math.max(0, g.targetBerries - g.savedBerries);
  const actual = Math.min(amount, needed > 0 ? needed : amount);
  if (actual > s.berries) throw new Error('지갑에 있는 베리가 부족해요. 수학 문제를 풀거나 나무를 흔들어 베리를 모아 봐요!');

  s.berries -= actual;
  g.savedBerries += actual;
  noteQuestEvent(s,'saved',Date.now(),actual); addHeart(s,'squirrel');
  const cleanNote = note?.trim().slice(0, 60);
  if (cleanNote) {
    g.notes.unshift(cleanNote);
    if (g.notes.length > 15) g.notes.length = 15;
  }

  recordDecision(s, {
    activity: 'ledger',
    domain: 'practice',
    choiceLabel: `꿈 저금통 +${actual.toLocaleString('ko-KR')}베리`,
    reasonTag: 'future-goal',
    note: cleanNote,
    outcomeSummary: `${g.targetName}: ${g.savedBerries.toLocaleString('ko-KR')} / ${g.targetBerries.toLocaleString('ko-KR')}베리 모음`,
  });

  return { reached: g.savedBerries >= g.targetBerries, saved: g.savedBerries, target: g.targetBerries };
}

export function claimDreamGoal(s: Save): { principal: number; bonus: number; shopTarget: DreamGoalState['shopTarget']; itemId?: number } {
  const fin = ensureFinanceSociology(s);
  const g = fin.dreamGoal;
  if (!g) throw new Error('진행 중인 꿈 저금통이 없어요.');
  if (g.savedBerries < g.targetBerries) throw new Error('아직 목표 금액을 다 채우지 못했어요!');

  const firstTime = !fin.completedGoals.includes(g.goalId);
  const bonus = firstTime ? Math.min(200, Math.floor(g.targetBerries * 0.1)) : 0;
  if (firstTime) { fin.completedGoals.push(g.goalId); addStars(s,2); }
  awardSticker(s,'piggy-full'); addHeart(s,'squirrel');

  const principal = g.savedBerries;
  const shopTarget = g.shopTarget;
  const tpl = findDreamGoalTemplate(g.goalId);
  const itemId = g.itemId ?? tpl?.itemId;
  s.berries = Math.min(MAX_WALLET_BERRIES, s.berries + principal + bonus);
  fin.dreamGoal = null;

  recordDecision(s, {
    activity: 'ledger',
    domain: 'practice',
    choiceLabel: `꿈 저금통 달성! (${g.targetName})`,
    reasonTag: 'future-goal',
    outcomeSummary: `모은 원금 ${principal.toLocaleString('ko-KR')}베리${bonus ? ` + 응원 보너스 ${bonus}베리` : ''}를 지갑으로 받아 상점으로 이동해요.`,
  });

  return { principal, bonus, shopTarget, ...(itemId !== undefined ? { itemId } : {}) };
}

export function cancelDreamGoal(s: Save): number {
  const fin = ensureFinanceSociology(s);
  const g = fin.dreamGoal;
  if (!g) return 0;
  const refund = g.savedBerries;
  s.berries = Math.min(MAX_WALLET_BERRIES, s.berries + refund);
  fin.dreamGoal = null;
  return refund;
}

type DreamGoalState = NonNullable<ReturnType<typeof ensureFinanceSociology>['dreamGoal']>;
