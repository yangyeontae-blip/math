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
  | 'ledger'
  | 'detective'
  | 'newspaper'
  | 'diversify'
  | 'bank-safety'
  | 'coop'
  | 'math';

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

export interface PracticeWallet {
  sessionId: string;
  startingCoins: number;
  balance: number;
  emergencyReserve: number;
}

export interface BudgetLedgerEntry {
  at: number;
  kind: 'income' | 'need' | 'want' | 'emergency' | 'save';
  amount: number;
  label: string;
}

export interface BudgetGoalState {
  goalId: string;
  targetName: string;
  targetCost: number;
  saved: number;
  entries: BudgetLedgerEntry[];
  eventsHandled: string[];
}

export interface CoopVoteRecord {
  cycleId: string;
  optionId: 'efficiency' | 'equity' | 'public-good';
  reasonTag: ReasonTag;
  at: number;
}

export interface FinanceSociologySave {
  lessonId: FinSocLessonId;
  wallet: PracticeWallet;
  goal: BudgetGoalState | null;
  solvedCases: string[];
  paperChecks: string[];
  diversifyRuns: number;
  bankSafetyChecked: boolean;
  coopVotes: CoopVoteRecord[];
  mathSolved: string[];
  journal: DecisionEntry[];
}

export const FIN_SOC_DOMAINS: Record<FinSocDomain, { label: string; icon: string; desc: string }> = {
  knowledge: {
    label: '금융 지식·문해력',
    icon: '📘',
    desc: '단위가격, 근거와 소문 구분, 위험과 안전망의 원리를 이해해요.',
  },
  practice: {
    label: '합리적 금융 행위',
    icon: '📒',
    desc: '같은 출발선 예산 안에서 필요·욕구·비상금·목표 저축을 계획해요.',
  },
  attitude: {
    label: '성찰적 태도',
    icon: '🧭',
    desc: '선택 이유를 스스로 말하고, 흔들림과 불확실성을 차분히 돌아봐요.',
  },
  civic: {
    label: '공공성·시민 참여',
    icon: '🤝',
    desc: '효율과 형평, 공동의 안전망을 함께 고민하며 학급 예산에 참여해요.',
  },
};

export const REASON_LABELS: Record<ReasonTag, string> = {
  need: '꼭 필요한 지출이라서',
  'future-goal': '미래 목표를 이루기 위해',
  'safety-net': '갑작스러운 일에 대비하려고',
  fairness: '모두에게 공정한 기회를 주려고',
  evidence: '소문이 아니라 근거를 확인해서',
  'public-good': '우리 모두가 함께 쓰기 좋아서',
  other: '내 생각으로 결정했어요',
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
  'ledger',
  'detective',
  'newspaper',
  'diversify',
  'bank-safety',
  'coop',
  'math',
];
const VALID_LEDGER_KINDS = ['income', 'need', 'want', 'emergency', 'save'] as const;
const VALID_COOP_OPTIONS = ['efficiency', 'equity', 'public-good'] as const;

export const MAX_JOURNAL_ENTRIES = 60;
export const MAX_LEDGER_ENTRIES = 40;
export const MAX_PRACTICE_COINS = 1_000_000;

export function gradeBandFor(grade: SchoolGrade): GradeBand {
  if (grade <= 2) return 'low';
  if (grade <= 4) return 'mid';
  return 'high';
}

export function startingCoinsFor(grade: SchoolGrade): number {
  const band = gradeBandFor(grade);
  return band === 'low' ? 100 : band === 'mid' ? 1_000 : 10_000;
}

export function createPracticeWallet(grade: SchoolGrade = 3, sessionId = 'class-default'): PracticeWallet {
  const startingCoins = startingCoinsFor(grade);
  return {
    sessionId,
    startingCoins,
    balance: startingCoins,
    emergencyReserve: 0,
  };
}

export function emptyFinanceSociology(grade: SchoolGrade = 3): FinanceSociologySave {
  return {
    lessonId: 'none',
    wallet: createPracticeWallet(grade),
    goal: null,
    solvedCases: [],
    paperChecks: [],
    diversifyRuns: 0,
    bankSafetyChecked: false,
    coopVotes: [],
    mathSolved: [],
    journal: [],
  };
}

export function ensureFinanceSociology(target: { grade: SchoolGrade; finSoc?: FinanceSociologySave }): FinanceSociologySave {
  if (!target.finSoc) {
    target.finSoc = emptyFinanceSociology(target.grade);
  }
  return target.finSoc;
}

export function resetPracticeWallet(
  target: { grade: SchoolGrade; finSoc?: FinanceSociologySave },
  sessionId?: string,
): PracticeWallet {
  const fin = ensureFinanceSociology(target);
  const nextSession = (sessionId?.trim() || `session-${Date.now()}`).slice(0, 40);
  fin.wallet = createPracticeWallet(target.grade, nextSession);
  fin.goal = null;
  return fin.wallet;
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
    practice: (fin.goal?.entries.length ?? 0) + (fin.wallet.emergencyReserve > 0 ? 1 : 0),
    attitude: fin.diversifyRuns + (fin.bankSafetyChecked ? 1 : 0) + fin.journal.filter(j => Boolean(j.note)).length,
    civic: fin.coopVotes.length,
  };
  for (const entry of fin.journal) {
    counts[entry.domain] += 1;
  }
  const badges: CompetencyBadge[] = [
    {
      id: 'planner',
      icon: '📒',
      title: '계획하는 생활자',
      desc: '동일 실습 예산으로 내 목표 장부를 세우고 기록했어요.',
      earned: Boolean(fin.goal && fin.goal.entries.length >= 2),
    },
    {
      id: 'safety-keeper',
      icon: '🛡',
      title: '안전망 지킴이',
      desc: '비상금을 남겨 두거나 은행 안전망 비교를 마쳤어요.',
      earned: fin.wallet.emergencyReserve > 0 || fin.bankSafetyChecked,
    },
    {
      id: 'critical-reader',
      icon: '🔍',
      title: '근거 찾는 탐정',
      desc: '광고·소문·정보 비대칭 사례를 근거로 판별했어요.',
      earned: fin.solvedCases.length >= 2 || fin.paperChecks.length >= 1,
    },
    {
      id: 'risk-thinker',
      icon: '⚖️',
      title: '위험을 살피는 실험가',
      desc: '한 곳 집중과 분산투자의 흔들림 차이를 직접 비교했어요.',
      earned: fin.diversifyRuns >= 1,
    },
    {
      id: 'civic-voter',
      icon: '🤝',
      title: '마을 협동 시민',
      desc: '효율·형평·공공재를 고민하며 학급 공동 예산에 참여했어요.',
      earned: fin.coopVotes.length >= 1,
    },
    {
      id: 'reflective-writer',
      icon: '✍️',
      title: '이유를 말하는 학생',
      desc: '내 선택의 이유를 3번 이상 차분히 남겼어요.',
      earned: fin.journal.length >= 3,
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

  const w = f.wallet;
  if (
    !w ||
    typeof w !== 'object' ||
    !isShortString(w.sessionId, 1, 40) ||
    !isInt(w.startingCoins, 10, MAX_PRACTICE_COINS) ||
    !isInt(w.balance, 0, MAX_PRACTICE_COINS) ||
    !isInt(w.emergencyReserve, 0, MAX_PRACTICE_COINS)
  ) {
    return false;
  }

  if (f.goal !== null) {
    const g = f.goal;
    if (
      !g ||
      typeof g !== 'object' ||
      !isShortString(g.goalId, 1, 40) ||
      !isShortString(g.targetName, 1, 40) ||
      !isInt(g.targetCost, 1, MAX_PRACTICE_COINS) ||
      !isInt(g.saved, 0, MAX_PRACTICE_COINS) ||
      !Array.isArray(g.entries) ||
      g.entries.length > MAX_LEDGER_ENTRIES ||
      !Array.isArray(g.eventsHandled) ||
      g.eventsHandled.length > 20 ||
      g.eventsHandled.some(id => !isShortString(id, 1, 40))
    ) {
      return false;
    }
    for (const e of g.entries) {
      if (
        !e ||
        typeof e !== 'object' ||
        !isInt(e.at, 0, Number.MAX_SAFE_INTEGER) ||
        !(VALID_LEDGER_KINDS as readonly string[]).includes(e.kind) ||
        !isInt(e.amount, 0, MAX_PRACTICE_COINS) ||
        !isShortString(e.label, 1, 60)
      ) {
        return false;
      }
    }
  }

  if (
    !Array.isArray(f.solvedCases) ||
    f.solvedCases.length > 100 ||
    f.solvedCases.some(id => !isShortString(id, 1, 40)) ||
    new Set(f.solvedCases).size !== f.solvedCases.length
  ) {
    return false;
  }
  if (
    !Array.isArray(f.paperChecks) ||
    f.paperChecks.length > 60 ||
    f.paperChecks.some(id => !isShortString(id, 1, 40)) ||
    new Set(f.paperChecks).size !== f.paperChecks.length
  ) {
    return false;
  }
  if (!isInt(f.diversifyRuns, 0, 10_000) || typeof f.bankSafetyChecked !== 'boolean') {
    return false;
  }
  if (
    !Array.isArray(f.coopVotes) ||
    f.coopVotes.length > 40 ||
    f.coopVotes.some(
      v =>
        !v ||
        typeof v !== 'object' ||
        !isShortString(v.cycleId, 1, 40) ||
        !(VALID_COOP_OPTIONS as readonly string[]).includes(v.optionId) ||
        !VALID_REASONS.includes(v.reasonTag) ||
        !isInt(v.at, 0, Number.MAX_SAFE_INTEGER),
    )
  ) {
    return false;
  }
  if (
    !Array.isArray(f.mathSolved) ||
    f.mathSolved.length > 100 ||
    f.mathSolved.some(id => !isShortString(id, 1, 40)) ||
    new Set(f.mathSolved).size !== f.mathSolved.length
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
