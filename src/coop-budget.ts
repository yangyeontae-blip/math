import type { Save } from './rules';
import {
  ensureFinanceSociology,
  recordDecision,
  type ReasonTag,
} from './finance-sociology';

export type CoopOptionId = 'efficiency' | 'equity' | 'public-good';

export interface CoopProposal {
  id: CoopOptionId;
  icon: string;
  axisLabel: string;
  title: string;
  cost: number;
  summary: string;
  sociologyPerspective: string;
  tradeoff: string;
  defaultReason: ReasonTag;
}

export const COOP_CYCLE_ID = '2026-term-1';
export const COOP_SHARED_BUDGET = 100_000;

export const COOP_PROPOSALS: readonly CoopProposal[] = [
  {
    id: 'efficiency',
    icon: '🧭',
    axisLabel: '효율 · 편의',
    title: '상점거리 빠른 지름길 표지판',
    cost: 100_000,
    summary: '광장에서 상점거리까지 이동하는 시간을 줄여 주는 안내 표지판과 빠른 길을 만들어요.',
    sociologyPerspective: '시간을 아껴 더 많은 활동을 효율적으로 할 수 있어요.',
    tradeoff: '이미 마을에 익숙한 모험가에게는 편하지만, 처음 온 친구의 준비물 부담은 그대로예요.',
    defaultReason: 'need',
  },
  {
    id: 'equity',
    icon: '🛡',
    axisLabel: '형평 · 금융 포용',
    title: '처음 온 모험가 기초 지원소',
    cost: 100_000,
    summary: '베리가 아직 적은 초보 모험가에게 기본 준비물과 학습 도구를 무료로 빌려주는 안전망을 만들어요.',
    sociologyPerspective: '출발선이 달라도 누구나 소외되지 않고 함께 참여할 수 있는 형평성을 높여요.',
    tradeoff: '이미 장비가 충분한 모험가에게는 당장 눈에 띄는 혜택이 적을 수 있어요.',
    defaultReason: 'fairness',
  },
  {
    id: 'public-good',
    icon: '🌸',
    axisLabel: '공공재 · 함께 누림',
    title: '모두의 베리숲 공동 쉼터와 꽃길',
    cost: 100_000,
    summary: '레벨이나 베리 양과 상관없이 누구나 무료로 쉬고 이야기를 나눌 수 있는 공공 정원을 가꾸어요.',
    sociologyPerspective: '돈으로 사지 않아도 모두가 평등하게 누리는 공공 공간의 가치를 지켜요.',
    tradeoff: '빠른 이동이나 개별 지원 같은 직접적인 기능은 줄어들어요.',
    defaultReason: 'public-good',
  },
];

export interface CoopTally {
  votes: Record<CoopOptionId, number>;
  reasons: Partial<Record<ReasonTag, number>>;
  totalVotes: number;
}

const BASELINE_VOTES: Record<CoopOptionId, number> = {
  efficiency: 4,
  equity: 5,
  'public-good': 5,
};

const BASELINE_REASONS: Partial<Record<ReasonTag, number>> = {
  need: 4,
  fairness: 5,
  'public-good': 5,
};

const STORAGE_PREFIX = 'berry-forest-coop-tally-v1:';

export function readCoopTally(classCode = 'village', storage?: Pick<Storage, 'getItem'>): CoopTally {
  const votes: Record<CoopOptionId, number> = { ...BASELINE_VOTES };
  const reasons: Partial<Record<ReasonTag, number>> = { ...BASELINE_REASONS };
  try {
    const raw = storage?.getItem(STORAGE_PREFIX + classCode);
    if (raw) {
      const parsed = JSON.parse(raw) as { votes?: Partial<Record<CoopOptionId, number>>; reasons?: Partial<Record<ReasonTag, number>> };
      for (const k of ['efficiency', 'equity', 'public-good'] as const) {
        const v = parsed.votes?.[k];
        if (typeof v === 'number' && Number.isSafeInteger(v) && v >= 0 && v < 10_000) votes[k] += v;
      }
      if (parsed.reasons && typeof parsed.reasons === 'object') {
        for (const [rk, rv] of Object.entries(parsed.reasons)) {
          if (typeof rv === 'number' && Number.isSafeInteger(rv) && rv >= 0 && rv < 10_000) {
            reasons[rk as ReasonTag] = (reasons[rk as ReasonTag] ?? 0) + rv;
          }
        }
      }
    }
  } catch {
    // 저장소 접근 불가 시 기본 마을 분포만 표시해요.
  }
  const totalVotes = votes.efficiency + votes.equity + votes['public-good'];
  return { votes, reasons, totalVotes };
}

export function castCoopVote(
  s: Save,
  optionId: CoopOptionId,
  reasonTag: ReasonTag,
  note?: string,
  classCode = 'village',
  storage?: Pick<Storage, 'getItem' | 'setItem'>,
): { proposal: CoopProposal; tally: CoopTally } {
  const proposal = COOP_PROPOSALS.find(p => p.id === optionId);
  if (!proposal) throw new Error('안건을 찾지 못했어요.');
  const fin = ensureFinanceSociology(s);
  const existingIdx = fin.coopVotes.findIndex(v => v.cycleId === COOP_CYCLE_ID);
  const record = { cycleId: COOP_CYCLE_ID, optionId, reasonTag, at: Date.now() };
  const isNew = existingIdx < 0;
  if (existingIdx >= 0) fin.coopVotes[existingIdx] = record;
  else fin.coopVotes.push(record);

  if (storage && isNew) {
    try {
      const raw = storage.getItem(STORAGE_PREFIX + classCode);
      const saved = raw
        ? (JSON.parse(raw) as { votes: Record<CoopOptionId, number>; reasons: Partial<Record<ReasonTag, number>> })
        : { votes: { efficiency: 0, equity: 0, 'public-good': 0 }, reasons: {} };
      saved.votes[optionId] = (saved.votes[optionId] ?? 0) + 1;
      saved.reasons[reasonTag] = (saved.reasons[reasonTag] ?? 0) + 1;
      storage.setItem(STORAGE_PREFIX + classCode, JSON.stringify(saved));
    } catch {
      // 로컬 집계 실패 시에도 개인 성찰 기록은 유지해요.
    }
  }

  recordDecision(s, {
    activity: 'coop',
    domain: 'civic',
    choiceLabel: `협동조합 투표: ${proposal.title}`,
    reasonTag,
    note,
    outcomeSummary: `공동 예산 ${COOP_SHARED_BUDGET.toLocaleString('ko-KR')}베리에서 "${proposal.axisLabel}" 가치를 선택했어요.`,
  });

  return { proposal, tally: readCoopTally(classCode, storage) };
}
