// 수학자 카드의 이점(2026-12-16): 도감을 채울수록 늘어나는 영구 보너스 · 카드마다 고유 효과 · 장착 칸.
// 모든 보너스는 소폭이고 종류별 합산 상한이 있어요. 확률형 유료 요소는 없어요.
import { MATH_CARDS, fishingOf, ownedCount, type CardTier } from './fishing';
import type { CurriculumUnitId, Save } from './rules';

export type PerkKind = 'xp' | 'berry' | 'speed' | 'fish' | 'craft';
export type Perks = Record<PerkKind, number>;
export const PERK_NAMES: Record<PerkKind, string> = { xp: '경험치', berry: '베리', speed: '이동 속도', fish: '낚시 베리', craft: '공방 물약 시간' };
/** 종류별 합산 상한(분수): 도감 단계 + 장착 카드를 모두 더해도 이 값을 넘지 않아요. */
export const PERK_CAPS: Perks = { xp: .10, berry: .10, speed: .05, fish: .15, craft: .15 };

/** 도감 단계: 모은 카드 수가 count 이상이면 영구로 받아요. slots는 그 단계에서 열리는 장착 칸 수. */
export const MILESTONES: { count: number; perks: Partial<Perks>; slots?: number; label: string }[] = [
  { count: 5, perks: { xp: .02 }, label: '경험치 +2%' },
  { count: 10, perks: { berry: .02 }, slots: 2, label: '베리 +2% · 장착 칸 2개' },
  { count: 20, perks: { speed: .03, fish: .05 }, slots: 3, label: '이동 속도 +3% · 낚시 베리 +5% · 장착 칸 3개' },
  { count: 24, perks: { craft: .05, xp: .02, berry: .02 }, label: '공방 물약 시간 +5% · 경험치 +2% · 베리 +2%' },
];
export const BASE_SLOTS = 1;
/** 카드 효과의 크기(등급별). topic 효과는 해당 단원에서만 두 배로 적용돼요. */
export const EFFECT_VALUE: Record<CardTier, number> = { common: .01, rare: .02, hero: .03, legend: .04 };
export const SPEED_VALUE: Record<CardTier, number> = { common: .01, rare: .01, hero: .02, legend: .03 };

export type CardEffect = { kind: PerkKind; units?: CurriculumUnitId[]; why: string };
const SHAPES: CurriculumUnitId[] = ['plane', 'circle', 'triangle'];
/** 수학자의 업적과 이어진 고유 효과. units가 있으면 그 단원 문제에서만 적용(값은 두 배). */
export const CARD_EFFECTS: Record<string, CardEffect> = {
  thales: { kind: 'xp', units: ['plane', 'measurement'], why: '그림자로 높이를 잰 것처럼, 도형·측정 문제 경험치가 늘어요.' },
  euclid: { kind: 'xp', units: SHAPES, why: '「원론」으로 도형을 정리한 것처럼, 도형 문제 경험치가 늘어요.' },
  archimedes: { kind: 'xp', units: ['circle', 'measurement'], why: '원과 부피를 연구한 것처럼, 원·측정 문제 경험치가 크게 늘어요.' },
  eratosthenes: { kind: 'speed', why: '발걸음으로 지구 둘레를 쟀다는 이야기처럼, 이동 속도가 조금 빨라져요.' },
  fibonacci: { kind: 'berry', why: '장사꾼의 계산법을 알린 것처럼, 얻는 베리가 늘어요.' },
  alkhwarizmi: { kind: 'xp', units: ['addition', 'subtraction'], why: '계산 방법을 정리한 것처럼, 덧셈·뺄셈 문제 경험치가 늘어요.' },
  brahmagupta: { kind: 'berry', units: ['subtraction'], why: '0과 음수 계산을 정리한 것처럼, 뺄셈 문제 베리가 늘어요.' },
  descartes: { kind: 'speed', why: '좌표로 길을 나타낸 것처럼, 이동 속도가 조금 빨라져요.' },
  pascal: { kind: 'berry', units: ['addition', 'subtraction'], why: '계산기를 만든 것처럼, 덧셈·뺄셈 문제 베리가 늘어요.' },
  fermat: { kind: 'xp', why: '수수께끼를 남긴 것처럼, 문제를 풀 때 경험치가 늘어요.' },
  napier: { kind: 'berry', units: ['multiplication'], why: '곱셈 막대를 만든 것처럼, 곱셈 문제 베리가 늘어요.' },
  'hong-jeongha': { kind: 'berry', units: ['measurement', 'lengthTime'], why: '넓이 문제를 산가지로 푼 것처럼, 측정·길이·시간 문제 베리가 늘어요.' },
  pythagoras: { kind: 'xp', units: ['triangle', 'plane'], why: '직각삼각형의 비밀을 밝힌 것처럼, 삼각형·도형 문제 경험치가 늘어요.' },
  hypatia: { kind: 'xp', why: '많은 제자를 가르친 선생님처럼, 문제를 풀 때 경험치가 늘어요.' },
  leibniz: { kind: 'berry', why: '0과 1로 수를 나타낸 것처럼, 얻는 베리가 늘어요.' },
  'choi-seokjeong': { kind: 'craft', why: '숫자를 알맞게 배치한 마방진처럼, 공방 물약이 더 오래 가요.' },
  lovelace: { kind: 'fish', why: '순서대로 일하는 방법을 적은 것처럼, 낚시 베리가 늘어요.' },
  euler: { kind: 'speed', why: '다리를 한 번씩 건너는 길을 찾은 것처럼, 이동 속도가 빨라져요.' },
  ramanujan: { kind: 'xp', why: '수많은 공식을 스스로 찾은 것처럼, 문제를 풀 때 경험치가 늘어요.' },
  noether: { kind: 'craft', why: '대칭과 균형을 밝힌 것처럼, 공방 물약이 더 오래 가요.' },
  germain: { kind: 'fish', why: '끈기 있게 편지를 보낸 것처럼, 낚시 베리가 늘어요.' },
  riemann: { kind: 'berry', why: '소수의 비밀을 캐 낸 것처럼, 얻는 베리가 늘어요.' },
  newton: { kind: 'speed', why: '움직임의 법칙을 알아낸 것처럼, 이동 속도가 빨라져요.' },
  gauss: { kind: 'xp', units: ['addition'], why: '1부터 100까지 순식간에 더한 것처럼, 덧셈 문제 경험치가 크게 늘어요.' },
};

/** 카드 한 장의 효과 값(분수). topic 효과는 두 배. */
export function effectValue(card: { id: string; tier: CardTier }): number {
  const e = CARD_EFFECTS[card.id]; if (!e) return 0;
  const base = e.kind === 'speed' ? SPEED_VALUE[card.tier] : EFFECT_VALUE[card.tier];
  return e.units ? base * 2 : base;
}
export function effectText(card: { id: string; tier: CardTier }): string {
  const e = CARD_EFFECTS[card.id]; if (!e) return '';
  const pct = Math.round(effectValue(card) * 100);
  return `${PERK_NAMES[e.kind]} +${pct}%${e.units ? ' (해당 단원 문제에서)' : ''}`;
}

export function slotCount(owned: number): number {
  return MILESTONES.reduce((slots, m) => owned >= m.count && m.slots ? Math.max(slots, m.slots) : slots, BASE_SLOTS);
}
export function nextMilestone(owned: number) { return MILESTONES.find(m => owned < m.count) ?? null; }

const zero = (): Perks => ({ xp: 0, berry: 0, speed: 0, fish: 0, craft: 0 });
/** 지금 장착해서 효과가 있는 카드(가진 카드만, 칸 수까지). */
export function equippedIds(s: Save): string[] {
  const f = fishingOf(s), max = slotCount(ownedCount(s));
  return (f.equipped ?? []).filter((id, i, all) => f.cards[id] && CARD_EFFECTS[id] && all.indexOf(id) === i).slice(0, max);
}
/** 도감 단계 + 장착 카드 효과. unit을 주면 그 단원에서만 적용되는 카드 효과도 더해요. 종류별 상한을 넘지 않아요. */
export function scholarBonus(s: Save, unit?: CurriculumUnitId): Perks {
  const sum = zero(), owned = ownedCount(s);
  if (!s.fishing || owned === 0) return sum;
  for (const m of MILESTONES) if (owned >= m.count) for (const k of Object.keys(m.perks) as PerkKind[]) sum[k] += m.perks[k] ?? 0;
  for (const id of equippedIds(s)) {
    const card = MATH_CARDS.find(c => c.id === id), e = CARD_EFFECTS[id];
    if (!card || !e) continue;
    if (e.units && (!unit || !e.units.includes(unit))) continue;
    sum[e.kind] += effectValue(card);
  }
  for (const k of Object.keys(sum) as PerkKind[]) sum[k] = Math.min(PERK_CAPS[k], Math.round(sum[k] * 1000) / 1000);
  return sum;
}

/** 카드를 장착하거나 풀어요. 칸이 가득 차면 오류. */
export function toggleEquip(s: Save, id: string): boolean {
  const f = fishingOf(s), card = MATH_CARDS.find(c => c.id === id);
  if (!card || !f.cards[id]) throw new Error('아직 없는 카드예요.');
  const list = equippedIds(s);
  if (list.includes(id)) { f.equipped = list.filter(x => x !== id); return false; }
  if (list.length >= slotCount(ownedCount(s))) throw new Error('장착 칸이 가득 찼어요. 다른 카드를 먼저 빼 주세요.');
  f.equipped = [...list, id]; return true;
}
