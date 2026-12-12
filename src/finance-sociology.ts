import type { SchoolGrade } from './rules';

export type FinSocDomain = 'knowledge' | 'practice' | 'attitude' | 'civic';
export type GradeBand = 'low' | 'mid' | 'high';
export type FinSocLessonId =
  | 'none'
  | 'lesson1-budget'
  | 'lesson2-critical'
  | 'lesson3-safety'
  | 'lesson4-coop';
export type ReasonTag =
  | 'need'
  | 'future-goal'
  | 'safety-net'
  | 'fairness'
  | 'evidence'
  | 'public-good'
  | 'other';
export type DecisionActivity =
  | 'seed'
  | 'ledger'
  | 'juice'
  | 'detective'
  | 'newspaper'
  | 'diversify'
  | 'bank-safety'
  | 'coop'
  | 'math';

export type CoopBuildKind = 'flowers' | 'starter' | 'lanterns';
export type ForestResident = 'squirrel' | 'bear' | 'fox' | 'rabbit' | 'owl';
export interface QuestProgress { day: number; juice: number; saved: number; caseSolved: boolean; paper: boolean; bestPrice: boolean }
export const FOREST_QUEST_REWARD = 30;
export const BUILD_COST = { flowers: 2, lanterns: 3, starter: 4 } as const;
export const STICKER_IDS = ['berry-coin', 'acorn-vault', 'piggy-empty', 'piggy-full', 'juice-citrus', 'juice-berry', 'juice-blueberry', 'magnifier', 'clue-note', 'bench', 'street-lamp', 'gift-box', 'star-sticker'] as const;

export interface DecisionEntry {
  id: string;
  at: number;
  activity: DecisionActivity;
  domain: FinSocDomain;
  choiceLabel: string;
  reasonTag: ReasonTag;
  note?: string;
  outcomeSummary: string;
}

export interface DreamGoalState {
  goalId: string;
  targetName: string;
  targetBerries: number;
  savedBerries: number;
  shopTarget: 'outfit' | 'pet' | 'room' | 'potion' | 'ride';
  itemId?: number;
  notes: string[];
}

export interface JuiceReceipt {
  at: number;
  weatherLabel: string;
  price: number;
  sold: number;
  revenue: number;
  cost: number;
  profit: number;
}

export interface CoopVoteRecord {
  cycleId: string;
  optionId: CoopBuildKind;
  reasonTag: ReasonTag;
  donated: number;
  at: number;
}

export interface FinanceSociologySave {
  tutorialDone?: boolean;
  forestQuestDay?: number;
  forestQuestsDone?: number;
  questProgress?: QuestProgress;
  forestStars?: number;
  stickers?: string[];
  hearts?: Partial<Record<ForestResident, { n: number; day: number }>>;
  bestPriceWeathers?: ('hot' | 'breezy' | 'rainy')[];
  builtProps?: CoopBuildKind[];
  flowerBeds?: number;
  pendingShower?: boolean;
  lessonId: FinSocLessonId;
  /** 언제든 수수료 없이 꺼내 쓸 수 있는 내 진짜 비상금 베리 */
  emergencyBerries: number;
  /** 새싹 지원금을 마지막으로 받은 KST 날짜 번호 */
  lastSeedGrantDay: number;
  /** 돌발 상황 체험 완료 여부 */
  emergencyTested: boolean;
  /** 실제 상점 목표와 연결된 내 꿈 저금통 */
  dreamGoal: DreamGoalState | null;
  completedGoals: string[];
  /** 곰돌이 주스 가게 일일 운영 기록 */
  juiceDay: number;
  juiceRunsToday: number;
  juiceReceipts: JuiceReceipt[];
  /** 수상한 장터 탐정 해결 기록 */
  solvedCases: string[];
  paperChecks: string[];
  /** 오래된 신문 기록 정리 시 과거 날짜 중복 수령을 막는 기준일 (YYYY-MM-DD) */
  paperCheckWatermark?: string;
  /** 오래된 신문 기록이 정리되어도 누적 활동 수를 유지 */
  paperChecksTotal?: number;
  /** 주식 분산 실험 및 은행 안전망 비교 */
  diversifyRuns: number;
  bankSafetyChecked: boolean;
  /** 모두의 나무 협동조합 투표 및 나눔 베리 */
  coopChoice: CoopBuildKind | null;
  coopDonated: number;
  coopVotes: CoopVoteRecord[];
  /** 수학 연계 문제 해결 기록 */
  mathSolved: string[];
  /** 비서열 선택 이유 기록 */
  journal: DecisionEntry[];
}

export const FIN_SOC_DOMAINS: Record<FinSocDomain, { label: string; icon: string; desc: string }> = {
  knowledge: {
    label: '값 똑똑하게 보기',
    icon: '🔍',
    desc: '1개 값을 계산하고 뻥 광고를 찾아내요.',
  },
  practice: {
    label: '차곡차곡 모으기',
    icon: '🎯',
    desc: '꿈 저금통을 채우고 주스 가게로 베리를 벌어요.',
  },
  attitude: {
    label: '든든한 비상금',
    icon: '🛡',
    desc: '급한 일에 쓸 베리를 남겨 두고, 한 곳에 다 걸지 않아요.',
  },
  civic: {
    label: '함께 가꾸는 우리 숲',
    icon: '🌳',
    desc: '모두가 쓰는 벤치·가로등·응원 상자를 골라요.',
  },
};

export const REASON_LABELS: Record<ReasonTag, string> = {
  need: '꼭 필요한 곳이라서',
  'future-goal': '사고 싶은 목표를 이루려고',
  'safety-net': '갑작스러운 일에 대비하려고',
  fairness: '처음 온 친구도 함께 즐기길 바라서',
  evidence: '값을 직접 비교해 봐서',
  'public-good': '다 같이 쓰면 좋아서',
  other: '내 생각으로 골랐어요',
};

export const VALID_LESSONS: readonly FinSocLessonId[] = [
  'none',
  'lesson1-budget',
  'lesson2-critical',
  'lesson3-safety',
  'lesson4-coop',
];

const VALID_DOMAINS: readonly FinSocDomain[] = ['knowledge', 'practice', 'attitude', 'civic'];
const VALID_REASONS: readonly ReasonTag[] = [
  'need',
  'future-goal',
  'safety-net',
  'fairness',
  'evidence',
  'public-good',
  'other',
];
const VALID_ACTIVITIES: readonly DecisionActivity[] = [
  'seed',
  'ledger',
  'juice',
  'detective',
  'newspaper',
  'diversify',
  'bank-safety',
  'coop',
  'math',
];
const VALID_COOP_KINDS: readonly CoopBuildKind[] = ['flowers', 'starter', 'lanterns'];
const VALID_SHOP_TARGETS = ['outfit', 'pet', 'room', 'potion', 'ride'] as const;

export const MAX_JOURNAL_ENTRIES = 60;
export const MAX_PAPER_CHECKS = 60;
export const MAX_COOP_VOTES = 40;
export const MAX_EMERGENCY_BERRIES = 100_000;
export const MAX_WALLET_BERRIES = 1_000_000_000;
export const SEED_GRANT_AMOUNT = 300;
export const SEED_GRANT_THRESHOLD = 300;

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function extractPaperCheckDate(entry: string): string | null {
  const idx = entry.indexOf(':');
  const candidate = idx > 0 ? entry.slice(0, idx) : entry;
  return ISO_DATE_RE.test(candidate) ? candidate : null;
}

export function prunePaperChecks(
  entries: readonly string[],
  existingWatermark?: string,
  existingTotal?: number,
): { paperChecks: string[]; paperCheckWatermark?: string; paperChecksTotal?: number } {
  const unique = [...new Set(entries.filter(x => isShortString(x, 1, 40)))];
  let watermark = existingWatermark && ISO_DATE_RE.test(existingWatermark) ? existingWatermark : undefined;
  let total = Math.max(unique.length, existingTotal ?? 0);

  while (unique.length > MAX_PAPER_CHECKS) {
    // 가장 오래된 날짜 기록부터 정리하고 기준일(watermark)을 갱신해 과거 보상 재수령을 차단합니다.
    let oldestIdx = 0;
    let oldestDate = extractPaperCheckDate(unique[0]);
    for (let i = 1; i < unique.length; i++) {
      const d = extractPaperCheckDate(unique[i]);
      if (d !== null && (oldestDate === null || d < oldestDate)) {
        oldestDate = d;
        oldestIdx = i;
      }
    }
    const [evicted] = unique.splice(oldestIdx, 1);
    const evictedDate = extractPaperCheckDate(evicted);
    if (evictedDate && (!watermark || evictedDate > watermark)) {
      watermark = evictedDate;
    }
  }

  return {
    paperChecks: unique,
    ...(watermark ? { paperCheckWatermark: watermark } : {}),
    ...(total > unique.length ? { paperChecksTotal: Math.min(100_000, total) } : existingTotal !== undefined ? { paperChecksTotal: Math.min(100_000, total) } : {}),
  };
}

export function kstDayNumber(now = Date.now()): number {
  return Math.floor((now + 9 * 3_600_000) / 86_400_000);
}

export function gradeBandFor(grade: SchoolGrade): GradeBand {
  if (grade <= 2) return 'low';
  if (grade <= 4) return 'mid';
  return 'high';
}

export function emptyFinanceSociology(_grade: SchoolGrade = 3): FinanceSociologySave {
  return {
    lessonId: 'none',
    emergencyBerries: 0,
    lastSeedGrantDay: 0,
    emergencyTested: false,
    dreamGoal: null,
    completedGoals: [],
    juiceDay: 0,
    juiceRunsToday: 0,
    juiceReceipts: [],
    solvedCases: [],
    paperChecks: [],
    diversifyRuns: 0,
    bankSafetyChecked: false,
    coopChoice: null,
    coopDonated: 0,
    coopVotes: [],
    mathSolved: [],
    journal: [],
  };
}

export type FinanceRepairStatus =
  | 'valid'
  | 'initialized'
  | 'migrated-legacy-wallet'
  | 'repaired-non-asset'
  | 'unrecoverable-asset';

export interface FinanceRepairResult {
  status: FinanceRepairStatus;
  state: FinanceSociologySave | null;
  repairedFields: string[];
  message?: string;
}

/** 구형 실습 지갑(wallet) 기반 finSoc 구조인지 판별합니다. */
export function isLegacyPracticeWalletFinSoc(raw: unknown): boolean {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return false;
  const r = raw as Record<string, unknown>;
  return 'wallet' in r && !('emergencyBerries' in r) && !('dreamGoal' in r);
}

function isValidDreamGoalCore(g: unknown): g is Omit<DreamGoalState, 'notes'> & { notes?: unknown } {
  if (!g || typeof g !== 'object' || Array.isArray(g)) return false;
  const o = g as Record<string, unknown>;
  return (
    isShortString(o.goalId, 1, 40) &&
    isShortString(o.targetName, 1, 40) &&
    isInt(o.targetBerries, 50, 1_000_000) &&
    isInt(o.savedBerries, 0, 1_000_000) &&
    (VALID_SHOP_TARGETS as readonly string[]).includes(String(o.shopTarget)) &&
    (o.itemId === undefined || isInt(o.itemId, 0, 10_000))
  );
}

function isValidJuiceReceipt(r: unknown): r is JuiceReceipt {
  if (!r || typeof r !== 'object' || Array.isArray(r)) return false;
  const o = r as Record<string, unknown>;
  return (
    isInt(o.at, 0, Number.MAX_SAFE_INTEGER) &&
    isShortString(o.weatherLabel, 1, 40) &&
    isInt(o.price, 1, 10_000) &&
    isInt(o.sold, 0, 50) &&
    isInt(o.revenue, 0, 100_000) &&
    isInt(o.cost, 0, 100_000) &&
    isInt(o.profit, -100_000, 100_000)
  );
}

function isValidCoopVoteRecord(v: unknown): v is CoopVoteRecord {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return false;
  const o = v as Record<string, unknown>;
  return (
    isShortString(o.cycleId, 1, 40) &&
    VALID_COOP_KINDS.includes(o.optionId as CoopBuildKind) &&
    VALID_REASONS.includes(o.reasonTag as ReasonTag) &&
    isInt(o.donated, 0, 100_000) &&
    isInt(o.at, 0, Number.MAX_SAFE_INTEGER)
  );
}

function isValidDecisionEntry(j: unknown): j is DecisionEntry {
  if (!j || typeof j !== 'object' || Array.isArray(j)) return false;
  const o = j as Record<string, unknown>;
  return (
    isShortString(o.id, 1, 80) &&
    isInt(o.at, 0, Number.MAX_SAFE_INTEGER) &&
    VALID_ACTIVITIES.includes(o.activity as DecisionActivity) &&
    VALID_DOMAINS.includes(o.domain as FinSocDomain) &&
    isShortString(o.choiceLabel, 1, 80) &&
    VALID_REASONS.includes(o.reasonTag as ReasonTag) &&
    (o.note === undefined || isShortString(o.note, 1, 120)) &&
    isShortString(o.outcomeSummary, 1, 140)
  );
}

/**
 * 금융의 숲 하위 기록을 자산 손실 없이 검사·복구합니다.
 * - 구형 실습 지갑 형식: 실습 코인은 실제 베리로 환전하지 않고, 유효한 학습·성찰 기록만 승계합니다.
 * - 실제 베리 자산 필드(비상금·목표 저금통 원금·협동 나눔 누적)가 정상이고 비자산/로그 필드만 손상된 경우,
 *   자산을 100% 보존한 채 손상된 비자산 필드만 안전하게 정리합니다.
 * - 실제 베리 자산 필드 자체가 손상된 경우에는 절대 0으로 초기화하지 않고 'unrecoverable-asset'을 반환합니다.
 */
export function repairFinanceSociology(raw: unknown, grade: SchoolGrade = 3): FinanceRepairResult {
  if (raw === undefined) {
    return { status: 'initialized', state: emptyFinanceSociology(grade), repairedFields: [] };
  }
  if (validFinanceSociology(raw)) {
    return { status: 'valid', state: { ...raw, ...repairForestFields(raw) }, repairedFields: [] };
  }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return {
      status: 'unrecoverable-asset',
      state: null,
      repairedFields: [],
      message: '금융 기록 형식이 손상되어 안전을 위해 초기화하지 않고 원본을 보존했어요.',
    };
  }

  const r = raw as Record<string, unknown>;
  const base = emptyFinanceSociology(grade);
  const repairedFields: string[] = [];

  if (isLegacyPracticeWalletFinSoc(r)) {
    // 구형 실습 지갑에서 승계하는 범위: 유효한 수업 설정, 탐정·신문·수학 해결 기록, 분산·안전망 확인, 협동 선택, 성찰 장부.
    // 구형 실습 코인(wallet.balance, wallet.emergencyReserve 등)은 실제 베리로 환전하지 않습니다.
    if (VALID_LESSONS.includes(r.lessonId as FinSocLessonId)) base.lessonId = r.lessonId as FinSocLessonId;
    if (Array.isArray(r.solvedCases)) {
      base.solvedCases = [...new Set(r.solvedCases.filter((x): x is string => isShortString(x, 1, 40)))].slice(0, 100);
    }
    if (Array.isArray(r.paperChecks)) {
      const pruned = prunePaperChecks(r.paperChecks.filter((x): x is string => typeof x === 'string'));
      base.paperChecks = pruned.paperChecks;
      if (pruned.paperCheckWatermark) base.paperCheckWatermark = pruned.paperCheckWatermark;
      if (pruned.paperChecksTotal !== undefined) base.paperChecksTotal = pruned.paperChecksTotal;
    }
    if (isInt(r.diversifyRuns, 0, 10_000)) base.diversifyRuns = r.diversifyRuns;
    if (typeof r.bankSafetyChecked === 'boolean') base.bankSafetyChecked = r.bankSafetyChecked;
    if (Array.isArray(r.mathSolved)) {
      base.mathSolved = [...new Set(r.mathSolved.filter((x): x is string => isShortString(x, 1, 40)))].slice(0, 100);
    }
    if (r.coopChoice === null || VALID_COOP_KINDS.includes(r.coopChoice as CoopBuildKind)) {
      base.coopChoice = (r.coopChoice as CoopBuildKind | null) ?? null;
    }
    if (Array.isArray(r.coopVotes)) {
      base.coopVotes = r.coopVotes.filter(isValidCoopVoteRecord).slice(-MAX_COOP_VOTES);
    }
    if (Array.isArray(r.journal)) {
      base.journal = r.journal.filter(isValidDecisionEntry).slice(0, MAX_JOURNAL_ENTRIES);
    }
    return {
      status: 'migrated-legacy-wallet',
      state: Object.assign(base, repairForestFields(base)),
      repairedFields: ['wallet'],
      message: '이전 실습 지갑 기록에서 학습·성찰 기록만 승계했어요. (실습 코인은 실제 베리로 환전되지 않아요.)',
    };
  }

  // 실제 베리 자산 필드 무결성 우선 검사 — 자산 필드가 손상되었으면 절대 0으로 덮어쓰지 않음
  if (r.emergencyBerries !== undefined) {
    if (!isInt(r.emergencyBerries, 0, MAX_EMERGENCY_BERRIES)) {
      return {
        status: 'unrecoverable-asset',
        state: null,
        repairedFields: ['emergencyBerries'],
        message: '비상금 자산 기록이 손상되어 자동 초기화하지 않고 원본을 보존했어요.',
      };
    }
    base.emergencyBerries = r.emergencyBerries;
  }

  if (r.dreamGoal !== undefined && r.dreamGoal !== null) {
    if (!isValidDreamGoalCore(r.dreamGoal)) {
      return {
        status: 'unrecoverable-asset',
        state: null,
        repairedFields: ['dreamGoal'],
        message: '꿈 저금통 자산 기록이 손상되어 자동 초기화하지 않고 원본을 보존했어요.',
      };
    }
    const rawNotes = r.dreamGoal.notes;
    const cleanNotes = Array.isArray(rawNotes)
      ? rawNotes.filter((n): n is string => isShortString(n, 1, 80)).slice(0, 30)
      : [];
    if (!Array.isArray(rawNotes) || cleanNotes.length !== rawNotes.length) {
      repairedFields.push('dreamGoal.notes');
    }
    base.dreamGoal = {
      goalId: r.dreamGoal.goalId,
      targetName: r.dreamGoal.targetName,
      targetBerries: r.dreamGoal.targetBerries,
      savedBerries: r.dreamGoal.savedBerries,
      shopTarget: r.dreamGoal.shopTarget,
      ...(r.dreamGoal.itemId !== undefined ? { itemId: r.dreamGoal.itemId } : {}),
      notes: cleanNotes,
    };
  }

  if (r.coopDonated !== undefined) {
    if (!isInt(r.coopDonated, 0, 10_000_000)) {
      return {
        status: 'unrecoverable-asset',
        state: null,
        repairedFields: ['coopDonated'],
        message: '협동조합 나눔 기록이 손상되어 자동 초기화하지 않고 원본을 보존했어요.',
      };
    }
    base.coopDonated = r.coopDonated;
  }

  // 일일 제한 및 완료 기록 보존
  if (isInt(r.lastSeedGrantDay, 0, 1_000_000)) base.lastSeedGrantDay = r.lastSeedGrantDay;
  else if (r.lastSeedGrantDay !== undefined) repairedFields.push('lastSeedGrantDay');

  if (typeof r.emergencyTested === 'boolean') base.emergencyTested = r.emergencyTested;
  else if (r.emergencyTested !== undefined) repairedFields.push('emergencyTested');

  if (Array.isArray(r.completedGoals)) {
    const clean = [...new Set(r.completedGoals.filter((id): id is string => isShortString(id, 1, 40)))].slice(0, 50);
    if (clean.length !== r.completedGoals.length) repairedFields.push('completedGoals');
    base.completedGoals = clean;
  } else if (r.completedGoals !== undefined) {
    repairedFields.push('completedGoals');
  }

  if (isInt(r.juiceDay, 0, 1_000_000)) base.juiceDay = r.juiceDay;
  else if (r.juiceDay !== undefined) repairedFields.push('juiceDay');

  if (isInt(r.juiceRunsToday, 0, 10)) base.juiceRunsToday = r.juiceRunsToday;
  else if (r.juiceRunsToday !== undefined) repairedFields.push('juiceRunsToday');

  if (Array.isArray(r.juiceReceipts)) {
    const clean = r.juiceReceipts.filter(isValidJuiceReceipt).slice(0, 30);
    if (clean.length !== r.juiceReceipts.length) repairedFields.push('juiceReceipts');
    base.juiceReceipts = clean;
  } else if (r.juiceReceipts !== undefined) {
    repairedFields.push('juiceReceipts');
  }

  // 비자산 교육·로그 필드 안전 정리
  if (VALID_LESSONS.includes(r.lessonId as FinSocLessonId)) base.lessonId = r.lessonId as FinSocLessonId;
  else if (r.lessonId !== undefined) repairedFields.push('lessonId');

  if (Array.isArray(r.solvedCases)) {
    const clean = [...new Set(r.solvedCases.filter((x): x is string => isShortString(x, 1, 40)))].slice(0, 100);
    if (clean.length !== r.solvedCases.length) repairedFields.push('solvedCases');
    base.solvedCases = clean;
  } else if (r.solvedCases !== undefined) {
    repairedFields.push('solvedCases');
  }

  const existingWatermark = typeof r.paperCheckWatermark === 'string' && ISO_DATE_RE.test(r.paperCheckWatermark) ? r.paperCheckWatermark : undefined;
  const existingTotal = isInt(r.paperChecksTotal, 0, 100_000) ? r.paperChecksTotal : undefined;
  if (Array.isArray(r.paperChecks)) {
    const pruned = prunePaperChecks(
      r.paperChecks.filter((x): x is string => typeof x === 'string'),
      existingWatermark,
      existingTotal,
    );
    if (pruned.paperChecks.length !== r.paperChecks.length) repairedFields.push('paperChecks');
    base.paperChecks = pruned.paperChecks;
    if (pruned.paperCheckWatermark) base.paperCheckWatermark = pruned.paperCheckWatermark;
    if (pruned.paperChecksTotal !== undefined) base.paperChecksTotal = pruned.paperChecksTotal;
  } else {
    if (r.paperChecks !== undefined) repairedFields.push('paperChecks');
    if (existingWatermark) base.paperCheckWatermark = existingWatermark;
    if (existingTotal !== undefined) base.paperChecksTotal = existingTotal;
  }

  if (isInt(r.diversifyRuns, 0, 10_000)) base.diversifyRuns = r.diversifyRuns;
  else if (r.diversifyRuns !== undefined) repairedFields.push('diversifyRuns');

  if (typeof r.bankSafetyChecked === 'boolean') base.bankSafetyChecked = r.bankSafetyChecked;
  else if (r.bankSafetyChecked !== undefined) repairedFields.push('bankSafetyChecked');

  if (r.coopChoice === null || VALID_COOP_KINDS.includes(r.coopChoice as CoopBuildKind)) {
    base.coopChoice = (r.coopChoice as CoopBuildKind | null) ?? null;
  } else if (r.coopChoice !== undefined) {
    repairedFields.push('coopChoice');
  }

  if (Array.isArray(r.coopVotes)) {
    const clean = r.coopVotes.filter(isValidCoopVoteRecord).slice(-MAX_COOP_VOTES);
    if (clean.length !== r.coopVotes.length) repairedFields.push('coopVotes');
    base.coopVotes = clean;
  } else if (r.coopVotes !== undefined) {
    repairedFields.push('coopVotes');
  }

  if (Array.isArray(r.mathSolved)) {
    const clean = [...new Set(r.mathSolved.filter((x): x is string => isShortString(x, 1, 40)))].slice(0, 100);
    if (clean.length !== r.mathSolved.length) repairedFields.push('mathSolved');
    base.mathSolved = clean;
  } else if (r.mathSolved !== undefined) {
    repairedFields.push('mathSolved');
  }

  if (Array.isArray(r.journal)) {
    const clean = r.journal.filter(isValidDecisionEntry).slice(0, MAX_JOURNAL_ENTRIES);
    if (clean.length !== r.journal.length) repairedFields.push('journal');
    base.journal = clean;
  } else if (r.journal !== undefined) {
    repairedFields.push('journal');
  }

  return {
    status: 'repaired-non-asset',
    state: Object.assign(base, repairForestFields(r)),
    repairedFields,
    message: `금융 자산은 모두 보존하고 손상된 보조 기록(${repairedFields.join(', ') || '형식'})만 정리했어요.`,
  };
}

/** 이전 버전의 실습 지갑 형태가 남아 있는 세이브도 자산 손실 없이 안전하게 현재 구조로 정규화합니다. */
export function normalizeFinanceSociology(raw: unknown, grade: SchoolGrade = 3): FinanceSociologySave {
  const result = repairFinanceSociology(raw, grade);
  if (result.state) return result.state;
  throw new Error(result.message ?? '금융 자산 기록을 안전하게 복구할 수 없어 원본을 보존했어요.');
}

export function ensureFinanceSociology(target: { grade: SchoolGrade; finSoc?: FinanceSociologySave }): FinanceSociologySave {
  if (target.finSoc && validFinanceSociology(target.finSoc)) {
    if (!target.finSoc.builtProps && target.finSoc.coopChoice) target.finSoc.builtProps = [target.finSoc.coopChoice];
    return target.finSoc;
  }
  const result = repairFinanceSociology(target.finSoc, target.grade);
  if (!result.state) {
    // 자산 필드가 손상된 경우 target.finSoc을 0으로 덮어쓰지 않고 원본을 보존한 채 오류를 알립니다.
    throw new Error(result.message ?? '금융 자산 기록을 안전하게 복구할 수 없어 원본을 보존했어요.');
  }
  target.finSoc = result.state;
  return target.finSoc;
}

export function recordDecision(
  target: { grade: SchoolGrade; finSoc?: FinanceSociologySave },
  input: Omit<DecisionEntry, 'id' | 'at'> & { at?: number },
): DecisionEntry {
  const fin = ensureFinanceSociology(target);
  const cleanNote = input.note?.trim().slice(0, 120);
  const entry: DecisionEntry = {
    id: `${input.activity}-${Date.now()}-${fin.journal.length}`,
    at: input.at ?? Date.now(),
    activity: input.activity,
    domain: input.domain,
    choiceLabel: input.choiceLabel.trim().slice(0, 80),
    reasonTag: input.reasonTag,
    ...(cleanNote ? { note: cleanNote } : {}),
    outcomeSummary: input.outcomeSummary.trim().slice(0, 140),
  };
  fin.journal.unshift(entry);
  if (fin.journal.length > MAX_JOURNAL_ENTRIES) {
    fin.journal.length = MAX_JOURNAL_ENTRIES;
  }
  return entry;
}

export interface CompetencyBadge {
  id: string;
  icon: string;
  title: string;
  desc: string;
  earned: boolean;
}

export interface CompetencySummary {
  counts: Record<FinSocDomain, number>;
  totalReflections: number;
  badges: CompetencyBadge[];
  earnedCount: number;
}

export function summarizeCompetencies(fin: FinanceSociologySave): CompetencySummary {
  const paperCount = Math.max(fin.paperChecks.length, fin.paperChecksTotal ?? 0);
  const counts: Record<FinSocDomain, number> = {
    knowledge: fin.solvedCases.length + paperCount + fin.mathSolved.length,
    practice: fin.completedGoals.length + fin.juiceReceipts.length + (fin.dreamGoal ? 1 : 0),
    attitude: (fin.emergencyBerries > 0 ? 1 : 0) + (fin.emergencyTested ? 1 : 0) + fin.diversifyRuns + (fin.bankSafetyChecked ? 1 : 0),
    civic: Math.max(fin.coopVotes.length, (fin.builtProps?.length??(fin.coopChoice?1:0))+(fin.flowerBeds??0)),
  };
  const badges: CompetencyBadge[] = [
    {
      id: 'safety-keeper',
      icon: '🛡',
      title: '든든한 비상금 지킴이',
      desc: '비상금 주머니를 채우고 소나기에 대비했어요.',
      earned: fin.emergencyBerries > 0 || fin.emergencyTested || fin.bankSafetyChecked,
    },
    {
      id: 'dream-saver',
      icon: '🎯',
      title: '꿈 저금통 실천가',
      desc: '사고 싶은 목표를 정하고 내 베리를 차곡차곡 모았어요.',
      earned: fin.completedGoals.length >= 1 || (fin.dreamGoal?.savedBerries ?? 0) >= 50,
    },
    {
      id: 'juice-maker',
      icon: '🧃',
      title: '슬기로운 주스 사장님',
      desc: '재료값과 손님을 보고 주스를 팔아 봤어요.',
      earned: fin.juiceReceipts.length >= 1,
    },
    {
      id: 'critical-detective',
      icon: '🕵️',
      title: '수상한 장터 명탐정',
      desc: '가짜 세일, 뽑기 상자, 숨은 값을 찾아냈어요.',
      earned: fin.solvedCases.length >= 1 || fin.paperChecks.length >= 1,
    },
    {
      id: 'risk-thinker',
      icon: '⚖️',
      title: '나눠 사기 실험가',
      desc: '한 가게만 살 때와 나눠 살 때를 비교했어요.',
      earned: fin.diversifyRuns >= 1,
    },
    {
      id: 'coop-builder',
      icon: '🌳',
      title: '숲 꾸미기 시민',
      desc: '모두를 위한 시설을 골라 숲을 꾸몄어요.',
      earned: fin.coopChoice !== null,
    },
  ];
  return {
    counts,
    totalReflections: fin.journal.length,
    badges,
    earnedCount: badges.filter(b => b.earned).length,
  };
}

const isInt = (v: unknown, min: number, max: number): v is number =>
  typeof v === 'number' && Number.isSafeInteger(v) && v >= min && v <= max;

const isShortString = (v: unknown, min: number, max: number): v is string =>
  typeof v === 'string' && v.length >= min && v.length <= max;

const residents = ['squirrel', 'bear', 'fox', 'rabbit', 'owl'] as const;
function repairForestFields(raw: object): Partial<FinanceSociologySave> {
  const r = raw as Record<string, unknown>;
  const clean: Partial<FinanceSociologySave> = {};
  for (const [key, max] of [['forestQuestDay', Number.MAX_SAFE_INTEGER], ['forestQuestsDone', 100000], ['forestStars', 999], ['flowerBeds', 5]] as const) {
    const v = r[key];
    clean[key] = typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.min(max, Math.floor(v))) : 0;
  }
  clean.tutorialDone = r.tutorialDone === true;
  clean.pendingShower = r.pendingShower === true;
  clean.stickers = Array.isArray(r.stickers) ? [...new Set(r.stickers.filter((x): x is string => (STICKER_IDS as readonly unknown[]).includes(x)))] : [];
  clean.builtProps = Array.isArray(r.builtProps) ? [...new Set(r.builtProps.filter((x): x is CoopBuildKind => VALID_COOP_KINDS.includes(x as CoopBuildKind)))] : VALID_COOP_KINDS.includes(r.coopChoice as CoopBuildKind) ? [r.coopChoice as CoopBuildKind] : [];
  clean.bestPriceWeathers = Array.isArray(r.bestPriceWeathers) ? [...new Set(r.bestPriceWeathers.filter((x): x is 'hot' | 'breezy' | 'rainy' => ['hot','breezy','rainy'].includes(x as string)))] : [];
  clean.hearts = {};
  if (r.hearts && typeof r.hearts === 'object') for (const who of residents) {
    const h = (r.hearts as Record<string, {n?: unknown; day?: unknown}>)[who];
    if (h && typeof h === 'object') clean.hearts[who] = { n: typeof h.n === 'number' && Number.isFinite(h.n) ? Math.max(0, Math.min(5, Math.floor(h.n))) : 0, day: isInt(h.day,0,Number.MAX_SAFE_INTEGER) ? h.day : 0 };
  }
  if (validQuestProgress(r.questProgress)) clean.questProgress = r.questProgress;
  return clean;
}
function validQuestProgress(q: unknown): q is QuestProgress {
  if (!q || typeof q !== 'object') return false;
  const p = q as QuestProgress;
  return isInt(p.day,0,Number.MAX_SAFE_INTEGER) && isInt(p.juice,0,100000) && isInt(p.saved,0,Number.MAX_SAFE_INTEGER) && typeof p.caseSolved === 'boolean' && typeof p.paper === 'boolean' && typeof p.bestPrice === 'boolean';
}
function validForestFields(f: Partial<FinanceSociologySave>): boolean {
  for (const [key,max] of [['forestQuestDay',Number.MAX_SAFE_INTEGER],['forestQuestsDone',100000],['forestStars',999],['flowerBeds',5]] as const) if (f[key] !== undefined && !isInt(f[key],0,max)) return false;
  for (const key of ['tutorialDone','pendingShower'] as const) if (f[key] !== undefined && typeof f[key] !== 'boolean') return false;
  if (f.questProgress !== undefined && !validQuestProgress(f.questProgress)) return false;
  for (const [key, allowed] of [['stickers',STICKER_IDS],['builtProps',VALID_COOP_KINDS],['bestPriceWeathers',['hot','breezy','rainy']]] as const) {
    const a = f[key];
    if (a !== undefined && (!Array.isArray(a) || a.some(x => !(allowed as readonly string[]).includes(x)) || new Set(a).size !== a.length)) return false;
  }
  if (f.hearts !== undefined) {
    if (!f.hearts || typeof f.hearts !== 'object' || Array.isArray(f.hearts)) return false;
    for (const [who,h] of Object.entries(f.hearts)) if (!(residents as readonly string[]).includes(who) || !h || !isInt(h.n,0,5) || !isInt(h.day,0,Number.MAX_SAFE_INTEGER)) return false;
  }
  return true;
}

export function validFinanceSociology(value: unknown): value is FinanceSociologySave {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const f = value as Partial<FinanceSociologySave>;
  if (!validForestFields(f)) return false;
  if (!VALID_LESSONS.includes(f.lessonId as FinSocLessonId)) return false;
  if (
    !isInt(f.emergencyBerries, 0, MAX_EMERGENCY_BERRIES) ||
    !isInt(f.lastSeedGrantDay, 0, 1_000_000) ||
    typeof f.emergencyTested !== 'boolean'
  ) {
    return false;
  }

  if (f.dreamGoal !== null) {
    const g = f.dreamGoal;
    if (
      !g ||
      typeof g !== 'object' ||
      !isShortString(g.goalId, 1, 40) ||
      !isShortString(g.targetName, 1, 40) ||
      !isInt(g.targetBerries, 50, 1_000_000) ||
      !isInt(g.savedBerries, 0, 1_000_000) ||
      !(VALID_SHOP_TARGETS as readonly string[]).includes(g.shopTarget) ||
      (g.itemId !== undefined && !isInt(g.itemId, 0, 10_000)) ||
      !Array.isArray(g.notes) ||
      g.notes.length > 30 ||
      g.notes.some(n => !isShortString(n, 1, 80))
    ) {
      return false;
    }
  }

  if (
    !Array.isArray(f.completedGoals) ||
    f.completedGoals.length > 50 ||
    f.completedGoals.some(id => !isShortString(id, 1, 40)) ||
    new Set(f.completedGoals).size !== f.completedGoals.length
  ) {
    return false;
  }

  if (
    !isInt(f.juiceDay, 0, 1_000_000) ||
    !isInt(f.juiceRunsToday, 0, 10) ||
    !Array.isArray(f.juiceReceipts) ||
    f.juiceReceipts.length > 30 ||
    f.juiceReceipts.some(
      r =>
        !r ||
        typeof r !== 'object' ||
        !isInt(r.at, 0, Number.MAX_SAFE_INTEGER) ||
        !isShortString(r.weatherLabel, 1, 40) ||
        !isInt(r.price, 1, 10_000) ||
        !isInt(r.sold, 0, 50) ||
        !isInt(r.revenue, 0, 100_000) ||
        !isInt(r.cost, 0, 100_000) ||
        !isInt(r.profit, -100_000, 100_000),
    )
  ) {
    return false;
  }

  for (const [arr, limit] of [
    [f.solvedCases, 100],
    [f.paperChecks, MAX_PAPER_CHECKS],
    [f.mathSolved, 100],
  ] as const) {
    if (
      !Array.isArray(arr) ||
      arr.length > limit ||
      arr.some(id => !isShortString(id, 1, 40)) ||
      new Set(arr).size !== arr.length
    ) {
      return false;
    }
  }

  if (f.paperCheckWatermark !== undefined && (typeof f.paperCheckWatermark !== 'string' || !ISO_DATE_RE.test(f.paperCheckWatermark))) {
    return false;
  }
  if (f.paperChecksTotal !== undefined && !isInt(f.paperChecksTotal, f.paperChecks?.length ?? 0, 100_000)) {
    return false;
  }

  if (!isInt(f.diversifyRuns, 0, 10_000) || typeof f.bankSafetyChecked !== 'boolean') {
    return false;
  }
  if (f.coopChoice !== null && !VALID_COOP_KINDS.includes(f.coopChoice as CoopBuildKind)) {
    return false;
  }
  if (
    !isInt(f.coopDonated, 0, 10_000_000) ||
    !Array.isArray(f.coopVotes) ||
    f.coopVotes.length > 40 ||
    f.coopVotes.some(
      v =>
        !v ||
        typeof v !== 'object' ||
        !isShortString(v.cycleId, 1, 40) ||
        !VALID_COOP_KINDS.includes(v.optionId) ||
        !VALID_REASONS.includes(v.reasonTag) ||
        !isInt(v.donated, 0, 100_000) ||
        !isInt(v.at, 0, Number.MAX_SAFE_INTEGER),
    )
  ) {
    return false;
  }

  if (!Array.isArray(f.journal) || f.journal.length > MAX_JOURNAL_ENTRIES) return false;
  for (const j of f.journal) {
    if (
      !j ||
      typeof j !== 'object' ||
      !isShortString(j.id, 1, 80) ||
      !isInt(j.at, 0, Number.MAX_SAFE_INTEGER) ||
      !VALID_ACTIVITIES.includes(j.activity) ||
      !VALID_DOMAINS.includes(j.domain) ||
      !isShortString(j.choiceLabel, 1, 80) ||
      !VALID_REASONS.includes(j.reasonTag) ||
      (j.note !== undefined && !isShortString(j.note, 1, 120)) ||
      !isShortString(j.outcomeSummary, 1, 140)
    ) {
      return false;
    }
  }
  return true;
}
