import type { Save } from './rules';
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
  shopTarget: 'outfit' | 'pet' | 'room' | 'potion';
  shopLabel: string;
}

export const DREAM_GOALS: readonly DreamGoalTemplate[] = [
  {
    id: 'goal-potion',
    icon: '🧪',
    name: '든든한 모험 물약 장만하기',
    desc: '모험 전에 필요한 회복·도움 물약을 내 힘으로 준비해요.',
    targetBerries: 300,
    shopTarget: 'potion',
    shopLabel: '물약 가게 구경하기',
  },
  {
    id: 'goal-outfit',
    icon: '👗',
    name: '멋진 새 옷 사 입기',
    desc: '상점거리 옷가게에서 마음에 드는 옷을 사기 위해 모아요.',
    targetBerries: 500,
    shopTarget: 'outfit',
    shopLabel: '옷가게 구경하기',
  },
  {
    id: 'goal-room',
    icon: '🪑',
    name: '내 방 아늑한 가구 모으기',
    desc: '나의 집 방에 놓을 책상·의자·화분을 장만해요.',
    targetBerries: 1_000,
    shopTarget: 'room',
    shopLabel: '내 방 꾸미기 열기',
  },
  {
    id: 'goal-pet',
    icon: '🐾',
    name: '귀여운 펫 친구 맞이하기',
    desc: '함께 숲을 달리는 동물 친구를 만나기 위해 차곡차곡 모아요.',
    targetBerries: 1_500,
    shopTarget: 'pet',
    shopLabel: '펫 오두막 구경하기',
  },
];

export function canClaimSeedGrant(s: Save, now = Date.now()): { eligible: boolean; reason: string } {
  const fin = ensureFinanceSociology(s);
  const today = kstDayNumber(now);
  const totalBerries = s.berries + fin.emergencyBerries + (fin.dreamGoal?.savedBerries ?? 0);
  if (fin.lastSeedGrantDay >= today) {
    return { eligible: false, reason: '오늘은 이미 새싹 씨앗 베리를 받았어요. 내일 다시 들러 주세요!' };
  }
  if (totalBerries >= SEED_GRANT_THRESHOLD) {
    return {
      eligible: false,
      reason: `지금 가진 베리(${totalBerries.toLocaleString('ko-KR')}베리)가 이미 든든해요! 새싹 지원금은 300베리보다 적은 친구가 처음 시작할 수 있도록 돕는 마을 약속이에요.`,
    };
  }
  return { eligible: true, reason: '베리가 아직 부족하네요! 금융의 숲 체험을 바로 시작할 수 있도록 300베리를 응원해 줄게요.' };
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
      choiceLabel: '돌발 소나기 대비: 비상금 덕분에 든든하게 해결!',
      reasonTag: 'safety-net',
      outcomeSummary: '비상금 100베리 이상을 미리 챙겨 둔 덕분에 당황하지 않고 칭찬 보너스 +50베리를 받았어요.',
    });
    return {
      prepared: true,
      message: '☔ 갑자기 소나기가 내렸지만 비상금 주머니에 100베리 이상 모아 둔 덕분에 계획이 흔들리지 않았어요! 다람쥐 촌장이 준비성 칭찬 선물 🍓 +50베리를 주었어요!',
    };
  }
  if (prepared) {
    return {
      prepared: true,
      message: '☔ 비상금 주머니가 든든해서 갑작스러운 일에도 전혀 걱정 없어요!',
    };
  }
  return {
    prepared: false,
    message: '☔ 앗! 갑자기 우산 수리비 100베리가 필요한데 비상금 주머니가 비어 있어요. 위에서 비상금 주머니에 100베리를 먼저 넣어 둔 뒤 다시 눌러 보세요!',
  };
}

export function chooseDreamGoal(s: Save, goalId: string): void {
  const fin = ensureFinanceSociology(s);
  if (fin.dreamGoal && fin.dreamGoal.savedBerries > 0) {
    s.berries = Math.min(MAX_WALLET_BERRIES, s.berries + fin.dreamGoal.savedBerries);
  }
  const tpl = DREAM_GOALS.find(g => g.id === goalId);
  if (!tpl) throw new Error('목표를 찾지 못했어요.');
  fin.dreamGoal = {
    goalId: tpl.id,
    targetName: tpl.name,
    targetBerries: tpl.targetBerries,
    savedBerries: 0,
    shopTarget: tpl.shopTarget,
    notes: [],
  };
  recordDecision(s, {
    activity: 'ledger',
    domain: 'practice',
    choiceLabel: `꿈 저금통 목표: ${tpl.name}`,
    reasonTag: 'future-goal',
    outcomeSummary: `목표 금액 ${tpl.targetBerries.toLocaleString('ko-KR')}베리를 향해 진짜 베리 모으기를 시작했어요.`,
  });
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

export function claimDreamGoal(s: Save): { principal: number; bonus: number; shopTarget: DreamGoalState['shopTarget'] } {
  const fin = ensureFinanceSociology(s);
  const g = fin.dreamGoal;
  if (!g) throw new Error('진행 중인 꿈 저금통이 없어요.');
  if (g.savedBerries < g.targetBerries) throw new Error('아직 목표 금액을 다 채우지 못했어요!');

  const firstTime = !fin.completedGoals.includes(g.goalId);
  const bonus = firstTime ? Math.min(200, Math.floor(g.targetBerries * 0.1)) : 0;
  if (firstTime) fin.completedGoals.push(g.goalId);

  const principal = g.savedBerries;
  const shopTarget = g.shopTarget;
  s.berries = Math.min(MAX_WALLET_BERRIES, s.berries + principal + bonus);
  fin.dreamGoal = null;

  recordDecision(s, {
    activity: 'ledger',
    domain: 'practice',
    choiceLabel: `꿈 저금통 달성! (${g.targetName})`,
    reasonTag: 'future-goal',
    outcomeSummary: `모은 원금 ${principal.toLocaleString('ko-KR')}베리${bonus ? ` + 응원 장학금 ${bonus}베리` : ''}를 지갑으로 받았어요!`,
  });

  return { principal, bonus, shopTarget };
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
