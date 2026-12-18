import {operatorAccess} from './operator-access';
import {christmasActive} from './christmas-event';
import type {Save} from './rules';

export const EXPEDITION_TITLES = [
  { name: '모험가', need: 0 },
  { name: '첫 발자국', need: 1 },
  { name: '숲길 길잡이', need: 3 },
  { name: '반짝임 수집가', need: 5 },
  { name: '별사탕 해결사', need: 7 },
  { name: '별빛 탐험가', need: 10 },
  { name: '달빛 개척자', need: 15 },
  { name: '해바라기 수호대', need: 20 },
  { name: '베리의 숲 수호자', need: 30 },
  { name: '두 숲의 전설', need: 50 },
  { name: '영원한 별빛 영웅', need: 100 },
] as const;

export type TitleId =
  | 'donation-together'
  | 'donation-heart'
  | 'donation-angel'
  | 'donation-star'
  | 'donation-blessing'
  | 'season-winter'
  | 'garden-keeper'
  | 'story-weaver'
  | 'math-friend'
  | 'level-50'
  | 'level-100'
  | 'level-300'
  | 'level-500'
  | 'level-1000'
  | 'level-2000'
  | 'ppojjaki'
  | 'multiplication'
  | `grade-${number}`
  | `expedition-${number}`
  | 'rich-1m'
  | 'rich-10m'
  | 'rich-100m'
  | 'fish-common'
  | 'fish-rare'
  | 'fish-hero';

export type TitleStyle = 'leaf'|'star'|'divine'|'pet'|'study'|'explorer'|'wealth'|'gift';
export type TitleCategory = 'adventure'|'math'|'fishing'|'donation'|'season'|'limited';
export type TitleGrade = 'common'|'rare'|'hero'|'legend'|'limited';
export type TitleMedalKey = 'adventure'|'level'|'math'|'fishing'|'donation'|'season'|'limited'|'wealth'|'pet'|'legend';

export type TitleStatData = {
  attackPct?: number;
  huntBerryPct?: number;
  berryPct?: number;
  xpPct?: number;
  speedPct?: number;
  fishRarePct?: number;
};

export type TitleDefinition = {
  id: TitleId;
  name: string;
  style: TitleStyle;
  icon: string;
  requirement: string;
  /** Title Book tab. */
  category: TitleCategory;
  /** Visual banner rarity: common | rare | hero | legend | limited. */
  rarity: TitleGrade;
  medal: TitleMedalKey;
  /** "Adventurer Fame" points shown in the tooltip and summed in the book. */
  fame: number;
  flavor: string;
  stats: TitleStatData;
  limited?: boolean;
  level?: number;
  /** School grade (1..6) for grade-* titles — also used by plaza-protocol and title-aura. */
  grade?: number;
  expeditions?: number;
  berries?: number;
  /** 누적 기부액(donation.given) 조건 — 꾸미기용 기부 칭호. */
  donated?: number;
};
type FullTitleDefinition = TitleDefinition;

export const TITLE_BONUS_CAPS = {
  attack: 0.15,
  huntBerries: 0.15,
  berries: 0.03,
  xp: 0.03,
  moveSpeed: 0.02,
  fishingRareBonus: 0.03,
} as const;

export const TITLE_GRADE_LABEL: Record<TitleGrade, string> = {
  common: '일반',
  rare: '희귀',
  hero: '영웅',
  legend: '전설',
  limited: '한정·계절',
};

export const TITLE_CATEGORIES: readonly { id: 'all' | TitleCategory; label: string; medal: TitleMedalKey }[] = [
  { id: 'all', label: '전체', medal: 'limited' },
  { id: 'adventure', label: '모험', medal: 'adventure' },
  { id: 'math', label: '수학', medal: 'math' },
  { id: 'fishing', label: '낚시', medal: 'fishing' },
  { id: 'donation', label: '기부', medal: 'donation' },
  { id: 'season', label: '계절', medal: 'season' },
  { id: 'limited', label: '한정', medal: 'legend' },
];

const EXPEDITION_FLAVOR: readonly string[] = [
  '베리숲에 첫 발을 내디딘 용감한 새싹 모험가예요.',
  '첫 원정을 무사히 마치고 숲 지도에 발자국을 남겼어요.',
  '갈림길에서도 길을 잃지 않는 믿음직한 숲길 안내자예요.',
  '반짝이는 별빛 표식을 찾아내는 눈썰미가 남달라요.',
  '달콤한 별사탕처럼 어려운 문제도 척척 풀어내요.',
  '별빛 아래에서도 앞으로 나아가는 든든한 탐험가예요.',
  '은은한 달빛 숲에 새로운 길을 연 개척자예요.',
  '해바라기처럼 밝은 기운으로 친구들을 이끄는 수호대예요.',
  '베리의 숲 구석구석을 지켜 온 자랑스러운 수호자예요.',
  '두 숲을 넘나들며 이름을 떨친 전설의 모험가예요.',
  '백 번의 별빛 원정을 완주한 영원한 베리숲의 영웅이에요.',
];

function expeditionRarity(index: number): TitleGrade {
  if (index >= 10) return 'legend';
  if (index >= 5) return 'hero';
  if (index >= 3) return 'rare';
  return 'common';
}

function expeditionStats(need: number, index: number): TitleStatData {
  if (index === 0) return {};
  const combat = Math.min(0.15, Number((need * 0.005).toFixed(4)));
  const berryPct = index >= 10 ? 0.03 : index >= 7 ? 0.025 : index >= 5 ? 0.02 : index >= 3 ? 0.015 : 0.01;
  const xpPct = index >= 10 ? 0.03 : index >= 8 ? 0.02 : index >= 4 ? 0.01 : 0;
  const speedPct = index >= 8 ? 0.02 : index >= 2 ? 0.01 : 0;
  return { attackPct: combat, huntBerryPct: combat, berryPct, xpPct, speedPct };
}

function expeditionFame(index: number): number {
  const table = [80, 120, 160, 220, 260, 360, 420, 480, 620, 740, 1050];
  return table[index] ?? 120;
}

/** 기부 칭호가 열리는 누적 기부액(내 기기에 저장된 donation.given 기준). */
export const DONATION_TITLE_STEPS = [{ id: 'donation-star', at: 50_000_000 }, { id: 'donation-blessing', at: 100_000_000 }] as const;

export const TITLES: readonly FullTitleDefinition[] = [
  {
    id: 'donation-together',
    name: '함께 빛낸 숲',
    style: 'leaf',
    icon: '🌈',
    requirement: '기부함 3천만 달성 선물 받기',
    category: 'donation',
    rarity: 'limited',
    medal: 'donation',
    fame: 600,
    flavor: '친구들과 마음을 모아 베리숲을 무지개빛으로 밝혀 준 기념 칭호예요.',
    stats: {},
    limited: true,
  },
  {
    id: 'donation-heart',
    name: '따뜻한 마음',
    style: 'leaf',
    icon: '💛',
    requirement: '작은 기부함에 베리 1번 이상 기부하기',
    category: 'donation',
    rarity: 'common',
    medal: 'donation',
    fame: 150,
    flavor: '작은 베리 하나에도 숲을 아끼는 따뜻한 마음이 담겨 있어요.',
    stats: { berryPct: 0.01, xpPct: 0.01 },
  },
  {
    id: 'donation-angel',
    name: '숲의 나눔 천사',
    style: 'star',
    icon: '🌟',
    requirement: '작은 기부함에 누적 100,000베리 기부하기',
    category: 'donation',
    rarity: 'limited',
    medal: 'donation',
    fame: 520,
    flavor: '커다란 나눔으로 광장의 등불과 꽃길을 환하게 피워 주었어요.',
    stats: { berryPct: 0.02, xpPct: 0.02, speedPct: 0.01 },
    limited: true,
  },
  {
    id: 'donation-star',
    name: '나눔의 별빛',
    style: 'gift',
    icon: '✨',
    requirement: '기부함에 모두 합쳐 5천만 베리 기부하기',
    category: 'donation',
    rarity: 'legend',
    medal: 'donation',
    fame: 800,
    flavor: '모두 합쳐 5천만 베리를 나눈 마음이 금빛 별처럼 반짝여요.',
    stats: {},
    limited: true,
    donated: 50_000_000,
  },
  {
    id: 'donation-blessing',
    name: '융의 축복',
    style: 'gift',
    icon: '🌟',
    requirement: '기부함에 모두 합쳐 1억 베리 기부하기',
    category: 'donation',
    rarity: 'legend',
    medal: 'legend',
    fame: 1200,
    flavor: '1억 베리를 나눈 모험가에게 내리는 황금 후광과 베리 꽃잎의 축복이에요.',
    stats: {},
    limited: true,
    donated: 100_000_000,
  },
  {
    id: 'season-winter',
    name: '겨울 숲의 눈꽃',
    style: 'star',
    icon: '❄️',
    requirement: '겨울 눈꽃 축제 기간 방문 또는 겨울 기부 참여',
    category: 'season',
    rarity: 'limited',
    medal: 'season',
    fame: 450,
    flavor: '반짝이는 눈송이와 캐럴이 울리는 겨울 광장의 소중한 추억이에요.',
    stats: { berryPct: 0.02, xpPct: 0.02, fishRarePct: 0.01 },
    limited: true,
  },
  {
    id: 'garden-keeper',
    name: '꽃밭의 정원사',
    style: 'leaf',
    icon: '🌷',
    requirement: '구름양 돌봄 목장 3종 구출 완료',
    category: 'season',
    rarity: 'rare',
    medal: 'level',
    fame: 260,
    flavor: '구름양을 모두 지켜 내고 화단에 향기로운 꽃을 피웠어요.',
    stats: { berryPct: 0.015, xpPct: 0.015, speedPct: 0.01 },
  },
  {
    id: 'story-weaver',
    name: '이야기 숲의 기록자',
    style: 'explorer',
    icon: '📖',
    requirement: '숲 이야기 3장 모두 완주하기',
    category: 'adventure',
    rarity: 'rare',
    medal: 'adventure',
    fame: 280,
    flavor: '흩어진 편지와 이야기를 끝까지 이어 준 다정한 기록자예요.',
    stats: { berryPct: 0.015, xpPct: 0.02, speedPct: 0.01 },
  },
  {
    id: 'level-50',
    name: '베리의 숲 지킴이',
    style: 'leaf',
    icon: '🍃',
    requirement: '레벨 50 달성',
    category: 'adventure',
    rarity: 'common',
    medal: 'level',
    fame: 160,
    flavor: '꾸준히 성장해 베리숲을 든든하게 지키는 모험가가 되었어요.',
    stats: { attackPct: 0.05, huntBerryPct: 0.05, berryPct: 0.01, xpPct: 0.01 },
    level: 50,
  },
  {
    id: 'level-100',
    name: '베리의 숲 전설',
    style: 'star',
    icon: '✦',
    requirement: '레벨 100 달성',
    category: 'adventure',
    rarity: 'hero',
    medal: 'level',
    fame: 380,
    flavor: '백 번째 성장의 별을 밝힌 베리숲의 자랑스러운 이름이에요.',
    stats: { attackPct: 0.1, huntBerryPct: 0.1, berryPct: 0.02, xpPct: 0.02, speedPct: 0.01 },
    level: 100,
  },
  {
    id: 'level-300',
    name: '베리의 숲 신',
    style: 'divine',
    icon: '✧',
    requirement: '레벨 300 달성',
    category: 'adventure',
    rarity: 'hero',
    medal: 'limited',
    fame: 580,
    flavor: '무지개빛 성환이 감도는 신비로운 경지에 도달했어요.',
    stats: { attackPct: 0.15, huntBerryPct: 0.15, berryPct: 0.025, xpPct: 0.02, speedPct: 0.01 },
    level: 300,
  },
  {
    id: 'level-500',
    name: '베리의 숲 정령',
    style: 'divine',
    icon: '🧚',
    requirement: '레벨 500 달성',
    category: 'adventure',
    rarity: 'hero',
    medal: 'limited',
    fame: 720,
    flavor: '민트빛 정령불과 달빛 고리가 발걸음을 따라 춤추어요.',
    stats: { attackPct: 0.15, huntBerryPct: 0.15, berryPct: 0.025, xpPct: 0.025, speedPct: 0.02 },
    level: 500,
  },
  {
    id: 'level-1000',
    name: '베리의 숲 회장',
    style: 'star',
    icon: '♛',
    requirement: '레벨 1,000 달성',
    category: 'adventure',
    rarity: 'legend',
    medal: 'legend',
    fame: 960,
    flavor: '황금 왕관과 로열 별빛으로 숲의 모험가들을 이끄는 대표예요.',
    stats: { attackPct: 0.15, huntBerryPct: 0.15, berryPct: 0.03, xpPct: 0.03, speedPct: 0.02 },
    level: 1000,
  },
  {
    id: 'level-2000',
    name: '베리의 숲 VIP',
    style: 'divine',
    icon: '💎',
    requirement: '레벨 2,000 달성',
    category: 'adventure',
    rarity: 'legend',
    medal: 'legend',
    fame: 1200,
    flavor: '산딸기 보석 왕관과 금빛 리본이 빛나는 최정상의 영예예요.',
    stats: { attackPct: 0.15, huntBerryPct: 0.15, berryPct: 0.03, xpPct: 0.03, speedPct: 0.02, fishRarePct: 0.02 },
    limited: true,
    level: 2000,
  },
  {
    id: 'ppojjaki',
    name: '뽀짝이의 수호자',
    style: 'pet',
    icon: '🐾',
    requirement: '귀염둥이 뽀짝이와 동행 중',
    category: 'limited',
    rarity: 'rare',
    medal: 'pet',
    fame: 480,
    flavor: '귀염둥이 뽀짝이와 함께 걸을 때 살구빛 꽃잎과 발자국이 피어나요.',
    stats: { attackPct: 0.05, huntBerryPct: 0.05, berryPct: 0.02, xpPct: 0.02, speedPct: 0.02 },
    limited: true,
  },
  ...EXPEDITION_TITLES.map((t, i): FullTitleDefinition => ({
    id: ('expedition-' + i) as TitleId,
    name: t.name,
    style: 'explorer',
    icon: '🌿',
    requirement: '원정 ' + t.need + '회 완수',
    category: 'adventure',
    rarity: expeditionRarity(i),
    medal: i >= 10 ? 'legend' : 'adventure',
    fame: expeditionFame(i),
    flavor: EXPEDITION_FLAVOR[i] ?? '별빛 원정을 완주하며 얻은 영예로운 훈장이에요.',
    stats: expeditionStats(t.need, i),
    limited: i >= 10,
    expeditions: t.need,
  })),
  ...Array.from({length: 6}, (_, i): FullTitleDefinition => ({
    id: ('grade-' + (i + 1)) as TitleId,
    name: (i + 1) + '학년 수학 탐험가',
    style: 'study',
    icon: '📚',
    requirement: (i + 1) + '학년 학습 졸업 보상 받기',
    category: 'math',
    rarity: 'rare',
    medal: 'math',
    fame: 300,
    flavor: (i + 1) + '학년 수학 숲의 모든 단원을 끝까지 탐험해 냈어요!',
    stats: { attackPct: 0.05, huntBerryPct: 0.05, berryPct: 0.02, xpPct: 0.03 },
    grade: i + 1,
  })),
  {
    id: 'multiplication',
    name: '곱셈숲 탐험가',
    style: 'study',
    icon: '✖',
    requirement: '곱셈숲 완수',
    category: 'math',
    rarity: 'rare',
    medal: 'math',
    fame: 240,
    flavor: '구구단과 곱셈 숲을 끝까지 통과한 똑똑한 탐험가예요.',
    stats: { attackPct: 0.05, huntBerryPct: 0.05, berryPct: 0.015, xpPct: 0.025 },
  },
  {
    id: 'math-friend',
    name: '수학자의 벗',
    style: 'study',
    icon: '✦',
    requirement: '수학자 카드 24장 모두 모으기',
    category: 'math',
    rarity: 'hero',
    medal: 'math',
    fame: 680,
    flavor: '24명의 위대한 수학자 이야기를 모두 모은 지혜의 수집가예요.',
    stats: { attackPct: 0.05, huntBerryPct: 0.05, berryPct: 0.025, xpPct: 0.03, fishRarePct: 0.025 },
  },
  {
    id: 'fish-common',
    name: '연못 낚시꾼',
    style: 'study',
    icon: '🎣',
    requirement: '보통 수학자 카드 모두 모으고 보상 받기',
    category: 'fishing',
    rarity: 'rare',
    medal: 'fishing',
    fame: 240,
    flavor: '잔잔한 연못에서 낚싯대를 던지며 차분하게 카드를 모았어요.',
    stats: { attackPct: 0.05, huntBerryPct: 0.05, berryPct: 0.01, fishRarePct: 0.01 },
  },
  {
    id: 'fish-rare',
    name: '반짝 물결 낚시꾼',
    style: 'study',
    icon: '🎣',
    requirement: '희귀 수학자 카드 모두 모으고 보상 받기',
    category: 'fishing',
    rarity: 'hero',
    medal: 'fishing',
    fame: 420,
    flavor: '햇살에 반짝이는 물결 속에서 희귀 카드를 모두 건져 올렸어요.',
    stats: { attackPct: 0.05, huntBerryPct: 0.05, berryPct: 0.02, fishRarePct: 0.02 },
  },
  {
    id: 'fish-hero',
    name: '수학자 낚시 명인',
    style: 'study',
    icon: '🎣',
    requirement: '영웅 수학자 카드 모두 모으고 보상 받기',
    category: 'fishing',
    rarity: 'hero',
    medal: 'fishing',
    fame: 640,
    flavor: '전설의 손맛으로 영웅 수학자 카드를 전부 모아낸 낚시 명인이에요.',
    stats: { attackPct: 0.05, huntBerryPct: 0.05, berryPct: 0.025, xpPct: 0.02, fishRarePct: 0.03 },
  },
  {
    id: 'rich-1m',
    name: '백만장자',
    style: 'wealth',
    icon: '🪙',
    requirement: '베리 1,000,000개 모으기',
    category: 'adventure',
    rarity: 'rare',
    medal: 'wealth',
    fame: 320,
    flavor: '꾸준히 베리를 모아 백만 베리 금고를 채웠어요.',
    stats: { attackPct: 0.05, huntBerryPct: 0.05, berryPct: 0.015 },
    berries: 1_000_000,
  },
  {
    id: 'rich-10m',
    name: '천만장자',
    style: 'wealth',
    icon: '🪙',
    requirement: '베리 10,000,000개 모으기',
    category: 'adventure',
    rarity: 'hero',
    medal: 'wealth',
    fame: 560,
    flavor: '황금 산딸기 보석이 가득한 천만 베리 모험가예요.',
    stats: { attackPct: 0.1, huntBerryPct: 0.1, berryPct: 0.02, speedPct: 0.01 },
    berries: 10_000_000,
  },
  {
    id: 'rich-100m',
    name: '억만장자',
    style: 'wealth',
    icon: '🪙',
    requirement: '베리 100,000,000개 모으기',
    category: 'adventure',
    rarity: 'legend',
    medal: 'wealth',
    fame: 1000,
    flavor: '베리숲 역사에 길이 남을 황금 베리의 대부호예요.',
    stats: { attackPct: 0.15, huntBerryPct: 0.15, berryPct: 0.03, speedPct: 0.02 },
    limited: true,
    berries: 100_000_000,
  },
];

export function titleDefinition(id: unknown): FullTitleDefinition | undefined {
  return typeof id === 'string' ? TITLES.find(t => t.id === id) : undefined;
}

export function titleAvailable(s: Save, t: FullTitleDefinition, now = Date.now()): boolean {
  if (operatorAccess()) return true;
  if (t.level) return s.level >= t.level;
  if (t.id === 'donation-together') return !!s.donationClaims?.includes(30000000);
  if (t.id === 'donation-heart') return (s.donation?.gifts ?? 0) >= 1;
  if (t.id === 'donation-angel') return (s.donation?.given ?? 0) >= 100_000;
  if (t.donated) return (s.donation?.given ?? 0) >= t.donated;
  if (t.id === 'season-winter') return christmasActive(now) || (s.donation?.gifts ?? 0) >= 1 || (s.donationClaims?.length ?? 0) > 0;
  if (t.id === 'garden-keeper') return (s.garden?.rescued ?? 0) >= 3;
  if (t.id === 'story-weaver') return (s.story?.completed?.length ?? 0) >= 3;
  if (t.berries) return s.berries >= t.berries;
  if (t.grade) return s.grade === t.grade && !!s.curriculum?.graduationClaimed;
  if (t.expeditions !== undefined) return (s.expedition?.completed ?? -1) >= t.expeditions;
  if (t.id === 'math-friend') return !!s.fishing?.completed;
  if (t.id.startsWith('fish-')) return !!s.fishing?.tierClaimed?.includes(t.id.slice(5) as 'common'|'rare'|'hero');
  return t.id === 'ppojjaki' ? s.pet === 20 : !!s.multiplicationCompleted;
}

export function titleMatchesCategory(t: FullTitleDefinition, cat: 'all' | TitleCategory): boolean {
  if (cat === 'all') return true;
  if (cat === 'limited') return t.category === 'limited' || !!t.limited;
  return t.category === cat;
}

export function migratedTitle(s: Save): TitleId | null {
  const selected = s.expedition?.selectedTitle;
  if (selected > 0) { const t = titleDefinition('expedition-' + selected); if (t && titleAvailable(s, t)) return t.id; }
  if (s.pet === 20) return 'ppojjaki';
  for (const id of ['level-2000', 'level-1000', 'level-500', 'level-300', 'level-100', 'level-50', ('grade-' + s.grade), 'multiplication']) {
    const t = titleDefinition(id); if (t && titleAvailable(s, t)) return t.id;
  }
  return null;
}

export function activeTitle(s: Save): FullTitleDefinition | null {
  const t = titleDefinition(s.selectedTitleId);
  return t && titleAvailable(s, t) ? t : null;
}

export type TitleBonusResult = {
  title: FullTitleDefinition | null;
  attack: number;
  huntBerries: number;
  berries: number;
  xp: number;
  moveSpeed: number;
  fishingRareBonus: number;
  fame: number;
  lines: string[];
  summary: string;
};

const clampPct = (v: number | undefined, max: number) => Math.max(0, Math.min(max, Number.isFinite(v) ? (v as number) : 0));
const fmtPct = (v: number) => {
  const p = Math.round(v * 1000) / 10;
  return Number.isInteger(p) ? String(p) : p.toFixed(1);
};

export function titleStatsFor(t: FullTitleDefinition | null): TitleBonusResult {
  if (!t) {
    return { title: null, attack: 1, huntBerries: 1, berries: 1, xp: 1, moveSpeed: 1, fishingRareBonus: 0, fame: 0, lines: [], summary: '칭호 능력 효과 없음' };
  }
  if (t.donated) {
    return { title: t, attack: 1, huntBerries: 1, berries: 1, xp: 1, moveSpeed: 1, fishingRareBonus: 0, fame: t.fame, lines: ['꾸미기용 기부 칭호 · 반짝이는 효과만 있어요 (모험가 명성 +' + t.fame + ')'], summary: '꾸미기용 기부 칭호 · 반짝이는 효과만 있어요' };
  }
  if (t.id === 'donation-together') {
    return { title: t, attack: 1, huntBerries: 1, berries: 1, xp: 1, moveSpeed: 1, fishingRareBonus: 0, fame: t.fame, lines: ['꾸미기용 기념 칭호 (모험가 명성 +' + t.fame + ')'], summary: '꾸미기용 기념 칭호' };
  }
  const atk = clampPct(t.stats.attackPct, TITLE_BONUS_CAPS.attack);
  const huntB = clampPct(t.stats.huntBerryPct, TITLE_BONUS_CAPS.huntBerries);
  const berry = clampPct(t.stats.berryPct, TITLE_BONUS_CAPS.berries);
  const xp = clampPct(t.stats.xpPct, TITLE_BONUS_CAPS.xp);
  const spd = clampPct(t.stats.speedPct, TITLE_BONUS_CAPS.moveSpeed);
  const fish = clampPct(t.stats.fishRarePct, TITLE_BONUS_CAPS.fishingRareBonus);
  const lines: string[] = [];
  if (atk > 0 && atk === huntB) lines.push(`사냥 공격력·사냥 베리 +${fmtPct(atk)}%`);
  else {
    if (atk > 0) lines.push(`사냥 공격력 +${fmtPct(atk)}%`);
    if (huntB > 0) lines.push(`사냥 베리 +${fmtPct(huntB)}%`);
  }
  if (berry > 0) lines.push(`학습 베리 +${fmtPct(berry)}%`);
  if (xp > 0) lines.push(`경험치 +${fmtPct(xp)}%`);
  if (spd > 0) lines.push(`이동 속도 +${fmtPct(spd)}%`);
  if (fish > 0) lines.push(`낚시 희귀 확률 +${fmtPct(fish)}%`);
  const summary = lines.length ? lines.join(' · ') : '칭호 능력 효과 없음';
  return {
    title: t,
    attack: 1 + atk,
    huntBerries: 1 + huntB,
    berries: 1 + berry,
    xp: 1 + xp,
    moveSpeed: 1 + spd,
    fishingRareBonus: fish,
    fame: t.fame,
    lines,
    summary,
  };
}

/** Single calculation entry point for all equipped title bonuses, strictly clamped to caps.
 * Only one equipped, unlocked title grants effects — unequipped titles never stack. */
export function titleBonus(s: Save | Pick<Save, 'selectedTitleId'>): TitleBonusResult {
  if (!s || !s.selectedTitleId) return titleStatsFor(null);
  const t = activeTitle(s as Save);
  return titleStatsFor(t);
}

/** Total Adventurer Fame across all unlocked titles in the player's Title Book. */
export function totalTitleFame(s: Save): number {
  let sum = 0;
  for (const t of TITLES) if (titleAvailable(s, t)) sum += t.fame;
  return sum;
}

/** One equipped, earned title grants one bonus. Merely owning titles never stacks effects. */
export function titleEffect(s: Save) {
  if (s.selectedTitleId === 'donation-together') return { attack: 1, berries: 1, label: '꾸미기용 기념 칭호' };
  const b = titleBonus(s);
  if (b.title?.donated) return { attack: 1, berries: 1, label: '꾸미기용 기부 칭호 · 반짝이는 효과만 있어요' };
  if (!b.title || b.title.id === 'expedition-0') return { attack: 1, berries: 1, label: '칭호 능력 효과 없음' };
  if (b.attack > 1) {
    const base = `사냥 공격력·사냥 베리 +${Math.round((b.attack - 1) * 100)}%`;
    return { attack: b.attack, berries: b.huntBerries, label: base };
  }
  return { attack: b.attack, berries: b.huntBerries, label: b.summary };
}

export function selectTitle(s: Save, id: TitleId | null) {
  const t = titleDefinition(id);
  if (id !== null && (!t || !titleAvailable(s, t))) throw Error('아직 사용할 수 없는 칭호예요.');
  s.selectedTitleId = id;
  if (t?.id.startsWith('expedition-') && s.expedition.completed >= (t.expeditions ?? 0)) {
    s.expedition.selectedTitle = Number(t.id.slice(11));
  }
}

/** Visual-only tier (no save data, no reward rule): a fixed map from existing title ids.
 * Grades share one tier on purpose, so a school year never reads as a rank. */
export type TitleTier = 'sprout'|'bud'|'star'|'mystic'|'legend';
export const TITLE_TIERS: readonly TitleTier[] = ['sprout', 'bud', 'star', 'mystic', 'legend'];
const TIER_BY_ID: Record<string, TitleTier> = {
  'level-50': 'sprout', 'expedition-0': 'sprout', 'expedition-1': 'sprout', 'expedition-2': 'sprout', 'donation-heart': 'sprout',
  'ppojjaki': 'bud', 'multiplication': 'bud', 'expedition-3': 'bud', 'expedition-4': 'bud', 'rich-1m': 'bud', 'fish-common': 'bud', 'garden-keeper': 'bud', 'story-weaver': 'bud',
  'level-100': 'star', 'expedition-5': 'star', 'expedition-6': 'star', 'expedition-7': 'star', 'rich-10m': 'star', 'fish-rare': 'star', 'donation-together': 'star', 'donation-angel': 'star', 'season-winter': 'star', 'donation-star': 'star', 'donation-blessing': 'legend',
  'level-300': 'mystic', 'level-500': 'mystic', 'math-friend': 'mystic', 'expedition-8': 'mystic', 'expedition-9': 'mystic', 'fish-hero': 'mystic',
  'level-1000': 'legend', 'level-2000': 'legend', 'expedition-10': 'legend', 'rich-100m': 'legend',
};

export function titleTier(t: { id: string; style?: string }): TitleTier {
  if (Object.hasOwn(TIER_BY_ID, t.id)) return TIER_BY_ID[t.id];
  if (t.id.startsWith('grade-')) return 'bud';
  return t.style === 'divine' ? 'mystic' : t.style === 'star' ? 'star' : 'sprout';
}

export function titleGrade(t: { id: string; rarity?: TitleGrade; style?: string }): TitleGrade {
  if (t.rarity) return t.rarity;
  const def = titleDefinition(t.id);
  if (def) return def.rarity;
  const tier = titleTier(t);
  return tier === 'legend' ? 'legend' : tier === 'mystic' || tier === 'star' ? 'hero' : tier === 'bud' ? 'rare' : 'common';
}

export const TITLE_TIER_LABEL: Record<TitleTier, string> = { sprout: '새싹', bud: '꽃망울', star: '별빛', mystic: '신비', legend: '숲의 전설' };

export type TitleTheme = 'leaf'|'astral'|'divine'|'spirit'|'royal'|'pet'|'study'|'explorer'|'scholar'|'wealth'|'vip'|'winter'|'gift'|'blessing';
export function titleTheme(t: FullTitleDefinition): TitleTheme {
  if (t.id === 'season-winter') return 'winter';
  if (t.id === 'donation-blessing') return 'blessing';
  if (t.id === 'donation-together' || t.id === 'donation-angel') return 'blessing';
  if (t.id === 'level-2000') return 'vip';
  if (t.id === 'level-1000') return 'royal';
  if (t.id === 'level-500') return 'spirit';
  if (t.id === 'math-friend') return 'scholar';
  return t.style === 'star' ? 'astral' : t.style;
}

export function titleThemeLabel(t: FullTitleDefinition) {
  return {
    leaf: '생명의 잎사귀와 초록빛 수호진',
    astral: '보라·금빛 별자리와 유성',
    divine: '무지개빛 성환과 빛의 날개',
    spirit: '민트빛 정령불과 달빛 고리',
    royal: '황금 왕관과 로열 별빛',
    pet: '살구빛 발자국과 꽃잎',
    study: '푸른 지혜의 문양',
    wealth: '황금 동전과 산딸기 보석',
    vip: '산딸기 보석 왕관과 금빛 리본',
    explorer: '황금 나침반과 숲빛 궤적',
    scholar: '오로라 책갈피와 지혜의 별',
    winter: '반짝이는 겨울 눈꽃과 크리스마스 리스',
    gift: '은은한 금빛 오라와 금테 이름표',
    blessing: '무지개 축복 리본과 따뜻한 베리 하트',
  }[titleTheme(t)];
}

function assetBase(): string {
  const base = (import.meta as { env?: { BASE_URL?: string } }).env?.BASE_URL;
  return typeof base === 'string' && base ? base : '/';
}

export function titleMedalPath(medal: TitleMedalKey): string {
  return `${assetBase()}art/titles/medal-${medal}.webp`;
}

export function titleFramePath(grade: TitleGrade): string {
  const path = `${assetBase()}art/titles/frame-${grade}.webp`;
  // CSS 변수 안의 상대 주소는 스타일 파일(/assets/…) 기준으로 풀려 404가 나요(2026-12-18 갈색 네모 사고).
  // 그래서 문서 기준 절대 주소로 바꿔 써요. 문서가 없는 시험 환경은 그대로 둬요.
  if (typeof document !== 'undefined' && document.baseURI) {
    try { return new URL(path, document.baseURI).href; } catch { return path; }
  }
  return path;
}

const svg = (box: string, body: string) => '<svg viewBox="' + box + '" focusable="false" aria-hidden="true">' + body + '</svg>';
const WING = (ink: string, a: string, b: string, c: string, mirror: boolean) => '<g' + (mirror ? ' transform="translate(28 0) scale(-1 1)"' : '') + ' stroke="' + ink + '" stroke-width="1.2" stroke-linejoin="round"><path d="M26 15C18 15 9 10 3 3c9-1 18 3 23 12Z" fill="' + a + '"/><path d="M26 16C17 18 8 17 1 12c8-3 18-2 25 4Z" fill="' + b + '"/><path d="M26 17c-7 4-15 7-22 6 5-5 14-8 22-6Z" fill="' + c + '"/></g>';
const ORN = {
  leaf: svg('0 0 20 20', '<path d="M3 17C2 9 8 3 17 3c0 9-6 15-14 14Z" fill="#a9cf73" stroke="#4f7d4c" stroke-width="1.5" stroke-linejoin="round"/><path d="M4.5 15.5 13 7" fill="none" stroke="#4f7d4c" stroke-width="1.2" stroke-linecap="round"/>'),
  bud: svg('0 0 16 26', '<path d="M8 17c-5 0-7 3-7 6 4 0 7-2 7-6Zm0 0c5 0 7 3 7 6-4 0-7-2-7-6Z" fill="#8cc26a" stroke="#4f7d4c" stroke-width="1.1" stroke-linejoin="round"/><path d="M8 2c4.5 4 5.5 10 0 15-5.5-5-4.5-11 0-15Z" fill="#e9788b" stroke="#9c4558" stroke-width="1.3" stroke-linejoin="round"/><path d="M8 5c1.6 2.4 2 6 0 9" fill="none" stroke="#ffd9df" stroke-width="1.3" stroke-linecap="round"/>'),
  star: svg('0 0 14 14', '<path d="M7 .5 8.7 5.3 13.5 7 8.7 8.7 7 13.5 5.3 8.7.5 7l4.8-1.7Z" fill="#f2be58" stroke="#946a1e" stroke-width="1" stroke-linejoin="round"/><circle cx="7" cy="7" r="1.3" fill="#fff3d8"/>'),
  wing: svg('0 0 28 26', WING('#3f5f6a', '#67c5c3', '#9f93d6', '#bfe8de', false)),
  wingR: svg('0 0 28 26', WING('#3f5f6a', '#67c5c3', '#9f93d6', '#bfe8de', true)),
  crown: svg('0 0 48 24', '<path d="M10 21c-4-1-8-5-8-10 5 0 8 4 8 10Zm28 0c4-1 8-5 8-10-5 0-8 4-8 10Z" fill="#8cc26a" stroke="#4f7d4c" stroke-width="1.2" stroke-linejoin="round"/><path d="M12 22 9 9l7 5 8-11 8 11 7-5-3 13Z" fill="#f2be58" stroke="#8f6417" stroke-width="1.4" stroke-linejoin="round"/><g fill="#e9788b" stroke="#9c4558" stroke-width="1"><circle cx="24" cy="10" r="3.2"/><circle cx="20.3" cy="13.2" r="3.2"/><circle cx="27.7" cy="13.2" r="3.2"/><circle cx="21.8" cy="17.4" r="3.2"/><circle cx="26.2" cy="17.4" r="3.2"/></g><circle cx="24" cy="14.4" r="2.4" fill="#fff3d8" stroke="#c99532" stroke-width="1"/>'),
  goldWing: svg('0 0 28 26', WING('#8f6417', '#f2be58', '#ffe2a0', '#f6b2bf', false)),
  goldWingR: svg('0 0 28 26', WING('#8f6417', '#f2be58', '#ffe2a0', '#f6b2bf', true)),
};

function titleFrame(tier: TitleTier) {
  const piece = (cls: string, art: string) => '<i class="tf ' + cls + '">' + art + '</i>';
  const inner = tier === 'sprout' ? piece('tf-tab', ORN.leaf)
    : tier === 'bud' ? piece('tf-l', ORN.bud) + piece('tf-r', ORN.bud)
    : tier === 'star' ? piece('tf-c tf-c1', ORN.star) + piece('tf-c tf-c2', ORN.star) + piece('tf-c tf-c3', ORN.star) + piece('tf-c tf-c4', ORN.star)
    : tier === 'mystic' ? piece('tf-l', ORN.wing) + piece('tf-r', ORN.wingR)
    : piece('tf-l', ORN.goldWing) + piece('tf-r', ORN.goldWingR) + piece('tf-top', ORN.crown);
  return '<i class="title-frame" aria-hidden="true">' + inner + '</i>';
}

export function renderTitle(t: FullTitleDefinition | null) {
  if (!t) return '<span class="title-empty">칭호 없음</span>';
  const tier = titleTier(t);
  const grade = titleGrade(t);
  const frameSrc = titleFramePath(grade);
  const medalSrc = titleMedalPath(t.medal);
  return '<span class="chosen-title title-' + t.style + ' title-grade-' + grade + '" data-title-id="' + t.id + '" data-title-theme="' + titleTheme(t) + '" data-title-tier="' + tier + '" data-title-grade="' + grade + '" style="--title-banner-art:url(\'' + frameSrc + '\')">'
    + '<i class="title-banner-art" aria-hidden="true"></i>'
    + titleFrame(tier)
    + '<b aria-hidden="true"><img class="title-medal-img" src="' + medalSrc + '" alt="" width="24" height="24" loading="lazy" decoding="async"></b>'
    + '<span class="title-word">' + t.name + '</span>'
    + '<i class="title-orbit" aria-hidden="true"></i>'
    + '<i class="title-sparks" aria-hidden="true">' + Array.from({length: 6}, (_, i) => '<i style="--spark:' + i + '">✦</i>').join('') + '</i>'
    + '</span>';
}

/* ───── New-title unseen tracking (separate localStorage key, never mutates Save v28) ───── */
const SEEN_KEY = 'berry-forest-titles-seen-v1';
export type SimpleStorage = Pick<Storage, 'getItem' | 'setItem'>;

function defaultStorage(): SimpleStorage | null {
  try { return typeof localStorage !== 'undefined' ? localStorage : null; } catch { return null; }
}

function readSeenMap(storage: SimpleStorage | null): Record<string, string[]> {
  if (!storage) return {};
  try {
    const raw = storage.getItem(SEEN_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed as Record<string, string[]> : {};
  } catch { return {}; }
}

function writeSeenMap(storage: SimpleStorage | null, map: Record<string, string[]>) {
  if (!storage) return;
  try { storage.setItem(SEEN_KEY, JSON.stringify(map)); } catch { /* ignore quota */ }
}

function profileKey(s: Save): string {
  return s.profileId || s.nickname || 'default';
}

export function unlockedTitles(s: Save, now = Date.now()): FullTitleDefinition[] {
  return TITLES.filter(t => titleAvailable(s, t, now));
}

/** Ensures a baseline exists for returning saves without spamming old titles as "new". */
export function initSeenTitles(s: Save, storage: SimpleStorage | null = defaultStorage(), now = Date.now()): void {
  const map = readSeenMap(storage), key = profileKey(s);
  if (Array.isArray(map[key])) return;
  map[key] = unlockedTitles(s, now).map(t => t.id);
  writeSeenMap(storage, map);
}

/** Returns titles that are currently unlocked but have not yet been viewed in the Title Book. */
export function unseenUnlockedTitles(s: Save, storage: SimpleStorage | null = defaultStorage(), now = Date.now()): FullTitleDefinition[] {
  const map = readSeenMap(storage), key = profileKey(s);
  if (!Array.isArray(map[key])) return [];
  const seen = new Set(map[key]);
  return unlockedTitles(s, now).filter(t => !seen.has(t.id));
}

/** Marks all currently unlocked titles as seen (called when opening/viewing the Title Book). */
export function markTitlesSeen(s: Save, storage: SimpleStorage | null = defaultStorage(), now = Date.now()): void {
  const map = readSeenMap(storage), key = profileKey(s);
  const merged = new Set([...(Array.isArray(map[key]) ? map[key] : []), ...unlockedTitles(s, now).map(t => t.id)]);
  map[key] = [...merged];
  writeSeenMap(storage, map);
}

