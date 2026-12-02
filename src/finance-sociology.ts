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
  shopTarget: 'outfit' | 'pet' | 'room' | 'potion';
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
    label: '똑똑한 가격·정보 읽기',
    icon: '🔍',
    desc: '단위가격과 숨은 비용을 계산하고 과장 광고를 가려내요.',
  },
  practice: {
    label: '차곡차곡 베리 계획',
    icon: '🎯',
    desc: '내 베리로 꿈 저금통을 채우고 주스 가게를 알뜰하게 운영해요.',
  },
  attitude: {
    label: '든든한 안전망 습관',
    icon: '🛡',
    desc: '갑작스러운 일에 대비해 비상금을 남기고 위험을 나누어요.',
  },
  civic: {
    label: '함께 가꾸는 우리 숲',
    icon: '🌳',
    desc: '모두를 위한 쉼터와 초보 친구 응원 시설을 함께 골라요.',
  },
};

export const REASON_LABELS: Record<ReasonTag, string> = {
  need: '꼭 필요한 곳이라서',
  'future-goal': '사고 싶은 목표를 이루려고',
  'safety-net': '갑작스러운 일에 대비하려고',
  fairness: '처음 온 친구도 함께 즐기길 바라서',
  evidence: '가격과 조건을 직접 비교해 봐서',
  'public-good': '우리 모두가 같이 쓰면 좋아서',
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
const VALID_SHOP_TARGETS = ['outfit', 'pet', 'room', 'potion'] as const;

export const MAX_JOURNAL_ENTRIES = 60;
export const MAX_EMERGENCY_BERRIES = 100_000;
export const MAX_WALLET_BERRIES = 1_000_000_000;
export const SEED_GRANT_AMOUNT = 300;
export const SEED_GRANT_THRESHOLD = 300;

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

/** 이전 버전의 실습 지갑 형태가 남아 있는 세이브도 안전하게 현재 구조로 정규화합니다. */
export function normalizeFinanceSociology(raw: unknown, grade: SchoolGrade = 3): FinanceSociologySave {
  if (validFinanceSociology(raw)) return raw;
  const base = emptyFinanceSociology(grade);
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return base;
  const r = raw as Record<string, unknown>;
  if (VALID_LESSONS.includes(r.lessonId as FinSocLessonId)) base.lessonId = r.lessonId as FinSocLessonId;
  if (Array.isArray(r.solvedCases)) {
    base.solvedCases = [...new Set(r.solvedCases.filter((x): x is string => typeof x === 'string' && x.length >= 1 && x.length <= 40))].slice(0, 100);
  }
  if (Array.isArray(r.paperChecks)) {
    base.paperChecks = [...new Set(r.paperChecks.filter((x): x is string => typeof x === 'string' && x.length >= 1 && x.length <= 40))].slice(0, 60);
  }
  if (typeof r.diversifyRuns === 'number' && Number.isSafeInteger(r.diversifyRuns) && r.diversifyRuns >= 0 && r.diversifyRuns <= 10_000) {
    base.diversifyRuns = r.diversifyRuns;
  }
  if (typeof r.bankSafetyChecked === 'boolean') base.bankSafetyChecked = r.bankSafetyChecked;
  if (Array.isArray(r.mathSolved)) {
    base.mathSolved = [...new Set(r.mathSolved.filter((x): x is string => typeof x === 'string' && x.length >= 1 && x.length <= 40))].slice(0, 100);
  }
  return base;
}

export function ensureFinanceSociology(target: { grade: SchoolGrade; finSoc?: FinanceSociologySave }): FinanceSociologySave {
  if (!target.finSoc || !validFinanceSociology(target.finSoc)) {
    target.finSoc = normalizeFinanceSociology(target.finSoc, target.grade);
  }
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
  const counts: Record<FinSocDomain, number> = {
    knowledge: fin.solvedCases.length + fin.paperChecks.length + fin.mathSolved.length,
    practice: fin.completedGoals.length + fin.juiceReceipts.length + (fin.dreamGoal ? 1 : 0),
    attitude: (fin.emergencyBerries > 0 ? 1 : 0) + (fin.emergencyTested ? 1 : 0) + fin.diversifyRuns + (fin.bankSafetyChecked ? 1 : 0),
    civic: fin.coopVotes.length,
  };
  const badges: CompetencyBadge[] = [
    {
      id: 'safety-keeper',
      icon: '🛡',
      title: '든든한 비상금 지킴이',
      desc: '새싹 지원소에서 비상금 주머니를 챙기거나 돌발 상황을 대비했어요.',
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
      desc: '재료비(원가)와 손님 반응을 살펴 주스 가게를 직접 운영했어요.',
      earned: fin.juiceReceipts.length >= 1,
    },
    {
      id: 'critical-detective',
      icon: '🕵️',
      title: '수상한 장터 명탐정',
      desc: '가짜 세일·확률 상자·숨은 비용 함정을 근거로 찾아냈어요.',
      earned: fin.solvedCases.length >= 1 || fin.paperChecks.length >= 1,
    },
    {
      id: 'risk-thinker',
      icon: '⚖️',
      title: '흔들림을 살피는 실험가',
      desc: '한 곳 집중과 나누어 담기의 흔들림 차이를 비교했어요.',
      earned: fin.diversifyRuns >= 1,
    },
    {
      id: 'coop-builder',
      icon: '🌳',
      title: '금융의 숲 협동 시민',
      desc: '모두의 나무 협동조합에서 우리 숲에 필요한 시설에 투표했어요.',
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

export function validFinanceSociology(value: unknown): value is FinanceSociologySave {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const f = value as Partial<FinanceSociologySave>;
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
    [f.paperChecks, 60],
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
