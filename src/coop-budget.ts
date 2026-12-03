import type { Save } from './rules';
import {
  ensureFinanceSociology,
  MAX_COOP_VOTES,
  recordDecision,
  type CoopBuildKind,
  type ReasonTag,
} from './finance-sociology';

export interface CoopProposal {
  id: CoopBuildKind;
  icon: string;
  tag: string;
  title: string;
  summary: string;
  worldEffect: string;
  defaultReason: ReasonTag;
}

export interface CoopResidentSampleOpinion {
  npc: string;
  optionId: CoopBuildKind;
  quote: string;
}

export const COOP_CYCLE_ID = '2026-forest-1';

export const COOP_PROPOSALS: readonly CoopProposal[] = [
  {
    id: 'flowers',
    icon: '🌼',
    tag: '모두의 쉼터',
    title: '꽃길 나무 벤치 만들기',
    summary: '베리가 많든 적든 누구나 무료로 앉아 쉴 수 있는 꽃밭 벤치를 내 숲 광장에 놓아요.',
    worldEffect: '내 3D 금융의 숲 가운데에 알록달록 꽃밭과 나무 벤치가 바로 놓여요.',
    defaultReason: 'public-good',
  },
  {
    id: 'starter',
    icon: '🎒',
    tag: '새싹 친구 응원',
    title: '초보 모험가 응원 상자 놓기',
    summary: '처음 와서 베리가 부족한 친구들을 응원하는 선물 상자를 새싹 지원소 앞에 세워요.',
    worldEffect: '내 3D 금융의 숲 새싹 지원소 양옆에 응원 선물 상자가 바로 놓여요.',
    defaultReason: 'fairness',
  },
  {
    id: 'lanterns',
    icon: '🏮',
    tag: '밝고 편한 길',
    title: '반짝이는 숲속 가로등 세우기',
    summary: '부스들을 찾아가는 산책길이 훤하게 보이도록 따뜻한 가로등을 밝혀요.',
    worldEffect: '내 3D 금융의 숲 산책길 곳곳에 따뜻한 노란 가로등이 바로 켜져요.',
    defaultReason: 'need',
  },
];

/** 교실 토의용 가상 주민 의견 예시 (실제 참여 집계에는 포함되지 않습니다). */
export const COOP_RESIDENT_SAMPLE_OPINIONS: readonly CoopResidentSampleOpinion[] = [
  { npc: '🐿 다람쥐 촌장 (예시)', optionId: 'flowers', quote: '누구나 베리 없이도 쉬어 갈 수 있는 꽃길 벤치가 있으면 좋겠어요.' },
  { npc: '🐰 토끼 목수 (예시)', optionId: 'starter', quote: '처음 온 새싹 친구들을 응원하는 상자도 꼭 필요하지 않을까요?' },
  { npc: '🦉 부엉이 의장 (예시)', optionId: 'lanterns', quote: '길눈이 어두운 친구도 안전하게 걸을 수 있도록 가로등을 켜 두면 편해요.' },
];

export interface CoopTally {
  votes: Record<CoopBuildKind, number>;
  berriesPooled: number;
  totalVotes: number;
  isLocalPersonalExperience: true;
}

const VALID_KINDS: readonly CoopBuildKind[] = ['flowers', 'starter', 'lanterns'];
const STORAGE_PREFIX = 'berry-forest-coop-v2:';

interface StoredCoopState {
  voters: Record<string, CoopBuildKind>;
  berries: number;
  legacyVotes?: Record<CoopBuildKind, number>;
}

function parseStoredCoop(raw: string | null): StoredCoopState {
  if (!raw) return { voters: {}, berries: 0 };
  const parsed = JSON.parse(raw) as {
    voters?: Record<string, unknown>;
    votes?: Partial<Record<CoopBuildKind, number>>;
    berries?: unknown;
  };
  const voters: Record<string, CoopBuildKind> = {};
  if (parsed.voters && typeof parsed.voters === 'object' && !Array.isArray(parsed.voters)) {
    for (const [k, v] of Object.entries(parsed.voters)) {
      if (typeof k === 'string' && k.length >= 1 && k.length <= 64 && VALID_KINDS.includes(v as CoopBuildKind)) {
        voters[k] = v as CoopBuildKind;
      }
    }
  }
  const berries =
    typeof parsed.berries === 'number' && Number.isSafeInteger(parsed.berries) && parsed.berries >= 0 && parsed.berries < 100_000_000
      ? parsed.berries
      : 0;
  // 이전 v2 로컬 형식이 남아 있는 경우 voters가 비어 있을 때만 참고(가상 기본값은 절대 더하지 않음)
  let legacyVotes: Record<CoopBuildKind, number> | undefined;
  if (Object.keys(voters).length === 0 && parsed.votes && typeof parsed.votes === 'object') {
    const lv: Record<CoopBuildKind, number> = { flowers: 0, starter: 0, lanterns: 0 };
    for (const k of VALID_KINDS) {
      const v = parsed.votes[k];
      if (typeof v === 'number' && Number.isSafeInteger(v) && v >= 0 && v < 10_000) lv[k] = v;
    }
    if (lv.flowers + lv.starter + lv.lanterns > 0) legacyVotes = lv;
  }
  return { voters, berries, ...(legacyVotes ? { legacyVotes } : {}) };
}

function computeTally(state: StoredCoopState): CoopTally {
  const votes: Record<CoopBuildKind, number> = { flowers: 0, starter: 0, lanterns: 0 };
  const voterIds = Object.keys(state.voters);
  if (voterIds.length > 0) {
    for (const choice of Object.values(state.voters)) {
      votes[choice] += 1;
    }
  } else if (state.legacyVotes) {
    for (const k of VALID_KINDS) votes[k] = state.legacyVotes[k];
  }
  return {
    votes,
    berriesPooled: state.berries,
    totalVotes: votes.flowers + votes.starter + votes.lanterns,
    isLocalPersonalExperience: true,
  };
}

/**
 * 이 기기(로컬 저장소)의 실제 체험 기록만 읽어 옵니다.
 * 가상 기본 표(14표)나 가상 모금액(1,200베리)을 실제 참여처럼 표시하지 않습니다.
 */
export function readCoopTally(classCode = 'village', storage?: Pick<Storage, 'getItem'>): CoopTally {
  try {
    const raw = storage?.getItem(STORAGE_PREFIX + classCode) ?? null;
    return computeTally(parseStoredCoop(raw));
  } catch {
    return {
      votes: { flowers: 0, starter: 0, lanterns: 0 },
      berriesPooled: 0,
      totalVotes: 0,
      isLocalPersonalExperience: true,
    };
  }
}

export function castCoopVote(
  s: Save,
  optionId: CoopBuildKind,
  donateBerries = 0,
  reasonTag?: ReasonTag,
  note?: string,
  classCode = 'village',
  storage?: Pick<Storage, 'getItem' | 'setItem'>,
): { proposal: CoopProposal; tally: CoopTally; changedOption: boolean } {
  const proposal = COOP_PROPOSALS.find(p => p.id === optionId);
  if (!proposal) throw new Error('안건을 찾지 못했어요.');
  if (![0, 10, 50, 100].includes(donateBerries)) {
    throw new Error('나눔 베리는 0, 10, 50, 100베리 중에서 골라 주세요.');
  }
  if (donateBerries > s.berries) {
    throw new Error('지갑에 있는 베리보다 많아요! 0베리 무료 선택으로도 똑같이 내 숲을 꾸밀 수 있어요.');
  }

  const fin = ensureFinanceSociology(s);
  const chosenReason = reasonTag ?? proposal.defaultReason;
  const previousIdx = fin.coopVotes.findIndex(v => v.cycleId === COOP_CYCLE_ID);
  const previousOption = previousIdx >= 0 ? fin.coopVotes[previousIdx].optionId : fin.coopChoice;
  const changedOption = previousOption !== optionId;
  // 익명 프로필 ID만 키로 사용하여 닉네임 등 개인정보를 저장하지 않습니다.
  const voterKey = s.profileId || 'local-player';

  // 저장소가 전달된 경우, 베리를 차감하기 전에 먼저 로컬 저장소 갱신을 시도해 저장 실패 시 자산 손실·중복을 방지합니다.
  let nextTally: CoopTally;
  if (storage) {
    let parsed: StoredCoopState;
    try {
      parsed = parseStoredCoop(storage.getItem(STORAGE_PREFIX + classCode));
    } catch {
      parsed = { voters: {}, berries: 0 };
    }
    // 이전 형식(legacyVotes)에서 첫 변경 시 기존 내 표가 남아 있으면 빼고 voters 맵으로 정확히 이관
    const nextVoters: Record<string, CoopBuildKind> = { ...parsed.voters, [voterKey]: optionId };
    const nextState: StoredCoopState = {
      voters: nextVoters,
      berries: Math.min(99_999_999, parsed.berries + donateBerries),
    };
    const votesSnapshot = computeTally(nextState);
    try {
      storage.setItem(
        STORAGE_PREFIX + classCode,
        JSON.stringify({
          voters: nextState.voters,
          votes: votesSnapshot.votes,
          berries: nextState.berries,
        }),
      );
    } catch {
      throw new Error('이 기기의 저장 공간에 기록하지 못했어요. 안전을 위해 베리를 차감하지 않았어요.');
    }
    nextTally = votesSnapshot;
  } else {
    const votes: Record<CoopBuildKind, number> = { flowers: 0, starter: 0, lanterns: 0 };
    votes[optionId] = 1;
    nextTally = {
      votes,
      berriesPooled: Math.min(10_000_000, fin.coopDonated + donateBerries),
      totalVotes: 1,
      isLocalPersonalExperience: true,
    };
  }

  s.berries -= donateBerries;
  fin.coopDonated = Math.min(10_000_000, fin.coopDonated + donateBerries);
  fin.coopChoice = optionId;

  const prevDonatedInCycle = previousIdx >= 0 ? fin.coopVotes[previousIdx].donated : 0;
  const record = {
    cycleId: COOP_CYCLE_ID,
    optionId,
    reasonTag: chosenReason,
    donated: Math.min(100_000, prevDonatedInCycle + donateBerries),
    at: Date.now(),
  };
  if (previousIdx >= 0) fin.coopVotes[previousIdx] = record;
  else {
    fin.coopVotes.push(record);
    if (fin.coopVotes.length > MAX_COOP_VOTES) {
      fin.coopVotes.splice(0, fin.coopVotes.length - MAX_COOP_VOTES);
    }
  }

  recordDecision(s, {
    activity: 'coop',
    domain: 'civic',
    choiceLabel: `내 숲 꾸미기 체험: ${proposal.title}`,
    reasonTag: chosenReason,
    note,
    outcomeSummary: `${proposal.tag} 시설을 내 금융의 숲에 설치했어요${donateBerries ? ` (나눔 기록 +${donateBerries}베리)` : ' (무료 0베리 선택)'}.`,
  });

  return { proposal, tally: nextTally, changedOption };
}
