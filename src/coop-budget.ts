import type { Save } from './rules';
import {
  ensureFinanceSociology,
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

export const COOP_CYCLE_ID = '2026-forest-1';

export const COOP_PROPOSALS: readonly CoopProposal[] = [
  {
    id: 'flowers',
    icon: '🌼',
    tag: '모두의 쉼터',
    title: '꽃길 나무 벤치 만들기',
    summary: '베리가 많든 적든 누구나 무료로 앉아 쉴 수 있는 꽃밭 벤치를 광장에 놓아요.',
    worldEffect: '금융의 숲 가운데에 알록달록 꽃밭과 나무 벤치가 실제로 생겨요!',
    defaultReason: 'public-good',
  },
  {
    id: 'starter',
    icon: '🎒',
    tag: '새싹 친구 응원',
    title: '초보 모험가 응원 상자 놓기',
    summary: '처음 와서 베리가 부족한 친구들이 주눅 들지 않도록 응원 선물 상자를 세워요.',
    worldEffect: '새싹 지원소 양옆에 든든한 응원 선물 상자가 실제로 놓여요!',
    defaultReason: 'fairness',
  },
  {
    id: 'lanterns',
    icon: '🏮',
    tag: '밝고 편한 길',
    title: '반짝이는 숲속 가로등 세우기',
    summary: '가게들을 찾아가는 산책길이 훤하게 보이도록 따뜻한 가로등을 밝혀요.',
    worldEffect: '금융의 숲 산책길 곳곳에 따뜻한 노란 가로등이 실제로 켜져요!',
    defaultReason: 'need',
  },
];

export interface CoopTally {
  votes: Record<CoopBuildKind, number>;
  berriesPooled: number;
  totalVotes: number;
}

const BASELINE_VOTES: Record<CoopBuildKind, number> = {
  flowers: 5,
  starter: 5,
  lanterns: 4,
};

const STORAGE_PREFIX = 'berry-forest-coop-v2:';

export function readCoopTally(classCode = 'village', storage?: Pick<Storage, 'getItem'>): CoopTally {
  const votes: Record<CoopBuildKind, number> = { ...BASELINE_VOTES };
  let berriesPooled = 1_200;
  try {
    const raw = storage?.getItem(STORAGE_PREFIX + classCode);
    if (raw) {
      const parsed = JSON.parse(raw) as { votes?: Partial<Record<CoopBuildKind, number>>; berries?: number };
      for (const k of ['flowers', 'starter', 'lanterns'] as const) {
        const v = parsed.votes?.[k];
        if (typeof v === 'number' && Number.isSafeInteger(v) && v >= 0 && v < 10_000) votes[k] += v;
      }
      if (typeof parsed.berries === 'number' && Number.isSafeInteger(parsed.berries) && parsed.berries >= 0 && parsed.berries < 100_000_000) {
        berriesPooled += parsed.berries;
      }
    }
  } catch {
    // 저장소 불가 시 기본 집계만 표시
  }
  return {
    votes,
    berriesPooled,
    totalVotes: votes.flowers + votes.starter + votes.lanterns,
  };
}

export function castCoopVote(
  s: Save,
  optionId: CoopBuildKind,
  donateBerries = 0,
  reasonTag?: ReasonTag,
  note?: string,
  classCode = 'village',
  storage?: Pick<Storage, 'getItem' | 'setItem'>,
): { proposal: CoopProposal; tally: CoopTally } {
  const proposal = COOP_PROPOSALS.find(p => p.id === optionId);
  if (!proposal) throw new Error('안건을 찾지 못했어요.');
  if (![0, 10, 50, 100].includes(donateBerries)) {
    throw new Error('나눔 베리는 0, 10, 50, 100베리 중에서 골라 주세요.');
  }
  if (donateBerries > s.berries) {
    throw new Error('지갑에 있는 베리보다 많아요! 0베리 무료 투표로도 똑같이 1표를 낼 수 있어요.');
  }

  const fin = ensureFinanceSociology(s);
  const chosenReason = reasonTag ?? proposal.defaultReason;
  const previousIdx = fin.coopVotes.findIndex(v => v.cycleId === COOP_CYCLE_ID);
  const isFirstVote = previousIdx < 0;

  s.berries -= donateBerries;
  fin.coopDonated += donateBerries;
  fin.coopChoice = optionId;

  const record = { cycleId: COOP_CYCLE_ID, optionId, reasonTag: chosenReason, donated: donateBerries, at: Date.now() };
  if (previousIdx >= 0) fin.coopVotes[previousIdx] = record;
  else fin.coopVotes.push(record);

  if (storage) {
    try {
      const raw = storage.getItem(STORAGE_PREFIX + classCode);
      const saved = raw
        ? (JSON.parse(raw) as { votes: Record<CoopBuildKind, number>; berries: number })
        : { votes: { flowers: 0, starter: 0, lanterns: 0 }, berries: 0 };
      if (isFirstVote) saved.votes[optionId] = (saved.votes[optionId] ?? 0) + 1;
      saved.berries = (saved.berries ?? 0) + donateBerries;
      storage.setItem(STORAGE_PREFIX + classCode, JSON.stringify(saved));
    } catch {
      // 로컬 저장 실패 무시
    }
  }

  recordDecision(s, {
    activity: 'coop',
    domain: 'civic',
    choiceLabel: `나무 협동조합: ${proposal.title}`,
    reasonTag: chosenReason,
    note,
    outcomeSummary: `${proposal.tag} 시설에 투표${donateBerries ? `하고 ${donateBerries}베리를 함께 보탰어요` : '했어요'}! 숲에 바로 설치되었어요.`,
  });

  return { proposal, tally: readCoopTally(classCode, storage) };
}
