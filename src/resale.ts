// 우체통 '되팔기': 가방에 있는 것을 상점에 되팔아 베리를 받아요(2026-12-16).
// 가격표는 이 파일 한 곳에만 있어요(RESALE_RATES). 사 올 때 값보다 항상 적게 받으므로 사고팔기로 베리를 불릴 수 없어요.
import { OUTFITS, OUTFIT_UPGRADES, PETS, POTIONS, RIDES, WEAPONS, WEAPON_UPGRADES, type Save } from './rules';
import { MATH_CARDS, TIERS, fishingOf, type CardTier } from './fishing';
import { worldTwoEquipment } from './world-two';

export type ResaleKind = 'weapon' | 'outfit' | 'pet' | 'ride' | 'potion' | 'card';

/** 되팔기 가격표. 값 = 원가에서 돌려받는 비율(0~1). 장비 강화에 쓴 베리는 UPGRADE_RATE만큼 돌려받아요. */
export const RESALE_RATES: Record<ResaleKind, number> = { weapon: 0.4, outfit: 0.4, pet: 0.4, ride: 0.4, potion: 0.3, card: 0.5 };
export const RESALE_UPGRADE_RATE = 0.25;
export const RESALE_KIND_NAMES: Record<ResaleKind, string> = { weapon: '무기', outfit: '옷', pet: '펫', ride: '탈것', potion: '물약', card: '낚시 카드' };
export const RESALE_MAX_BERRIES = 1e9;

export type ResaleEntry = {
  key: string; kind: ResaleKind; id: number; name: string; icon: string;
  /** 지금 가진 개수(장비는 1). 카드는 겹친 장수(첫 장은 도감에 남아요). */
  count: number; unit: number;
  /** 팔 수 없으면 이유를 아이 말투로. */
  locked: string | null;
  detail: string;
};

const sum = (list: number[], n: number) => list.slice(0, Math.max(0, n)).reduce((a, b) => a + b, 0);

/** 한 개를 팔 때 받는 베리. */
export function resaleUnit(s: Save, kind: ResaleKind, id: number): number {
  if (kind === 'weapon') return Math.floor((WEAPONS[id]?.price ?? 0) * RESALE_RATES.weapon + sum(WEAPON_UPGRADES, s.weapons[id] ?? 0) * RESALE_UPGRADE_RATE);
  if (kind === 'outfit') return Math.floor((OUTFITS[id]?.price ?? 0) * RESALE_RATES.outfit + sum(OUTFIT_UPGRADES, s.outfits[id] ?? 0) * RESALE_UPGRADE_RATE);
  if (kind === 'pet') return Math.floor((PETS[id]?.price ?? 0) * RESALE_RATES.pet);
  if (kind === 'ride') return Math.floor((RIDES[id]?.price ?? 0) * RESALE_RATES.ride);
  if (kind === 'potion') return Math.floor((POTIONS[id]?.price ?? 0) * RESALE_RATES.potion);
  const card = MATH_CARDS[id];
  return card ? Math.floor(TIERS[card.tier as CardTier].berries * RESALE_RATES.card) : 0;
}

function lockOf(s: Save, kind: ResaleKind, id: number): string | null {
  if (kind === 'weapon' || kind === 'outfit') {
    if (id === 0) return '처음 받은 기본 장비는 팔 수 없어요.';
    if (worldTwoEquipment(kind, id)) return '모험 보상으로 받은 장비는 팔 수 없어요.';
  }
  if (kind === 'weapon' && s.weapon === id) return '지금 들고 있어서 팔 수 없어요. 다른 것으로 바꾼 뒤에 와요.';
  if (kind === 'outfit' && s.outfit === id) return '지금 입고 있어서 팔 수 없어요. 다른 옷으로 갈아입은 뒤에 와요.';
  if (kind === 'pet' && s.pet === id) return '지금 함께 다니고 있어서 팔 수 없어요. 펫을 쉬게 한 뒤에 와요.';
  if (kind === 'ride' && s.ride === id) return '지금 타고 있어서 팔 수 없어요. 내린 뒤에 와요.';
  return null;
}

/** 가방에 있는 것 전부를 되팔기 목록으로. 팔 수 없는 것도 이유와 함께 넣어서 아이가 까닭을 알 수 있게 해요. */
export function resaleList(s: Save): ResaleEntry[] {
  const list: ResaleEntry[] = [];
  const gear = (kind: 'weapon' | 'outfit', table: readonly { name: string; icon?: string }[], owned: Record<string, number>) => {
    for (const idText of Object.keys(owned)) {
      const id = Number(idText), item = table[id];
      if (!item) continue;
      const level = owned[idText];
      list.push({ key: `${kind}:${id}`, kind, id, name: item.name, icon: item.icon ?? (kind === 'weapon' ? '⚔️' : '👕'), count: 1, unit: resaleUnit(s, kind, id), locked: lockOf(s, kind, id), detail: level > 0 ? `${level}단계 강화` : '강화 전' });
    }
  };
  gear('weapon', WEAPONS, s.weapons);
  gear('outfit', OUTFITS, s.outfits);
  for (const idText of Object.keys(s.pets)) { const id = Number(idText), pet = PETS[id]; if (pet && s.pets[idText]) list.push({ key: `pet:${id}`, kind: 'pet', id, name: pet.name, icon: pet.icon, count: 1, unit: resaleUnit(s, 'pet', id), locked: lockOf(s, 'pet', id), detail: '' }); }
  for (const idText of Object.keys(s.rides)) { const id = Number(idText), ride = RIDES[id]; if (ride && s.rides[idText]) list.push({ key: `ride:${id}`, kind: 'ride', id, name: ride.name, icon: ride.icon, count: 1, unit: resaleUnit(s, 'ride', id), locked: lockOf(s, 'ride', id), detail: '' }); }
  POTIONS.forEach((potion, id) => { const count = s.potions.stock[id] ?? 0; if (count > 0) list.push({ key: `potion:${id}`, kind: 'potion', id, name: potion.name, icon: potion.icon, count, unit: resaleUnit(s, 'potion', id), locked: null, detail: '' }); });
  const cards = fishingOf(s).cards;
  MATH_CARDS.forEach((card, id) => { const extra = (cards[card.id] ?? 0) - 1; if (extra > 0) list.push({ key: `card:${id}`, kind: 'card', id, name: card.name, icon: '🎴', count: extra, unit: resaleUnit(s, 'card', id), locked: null, detail: `${TIERS[card.tier].name} 카드 · 겹친 카드` }); });
  return list;
}

/** 되팔기 실행. 문제가 있으면 아이에게 보여 줄 문장으로 Error를 던져요. 성공하면 받은 베리와 문구를 돌려줘요. */
export function resale(s: Save, kind: ResaleKind, id: number, quantity = 1): { berries: number; message: string } {
  if (!Number.isSafeInteger(id) || id < 0 || !Number.isSafeInteger(quantity) || quantity < 1) throw new Error('팔 수 없는 물건이에요.');
  const entry = resaleList(s).find(e => e.kind === kind && e.id === id);
  if (!entry) throw new Error('가방에 없는 물건이에요.');
  if (entry.locked) throw new Error(entry.locked);
  if (quantity > entry.count) throw new Error(`가진 것은 ${entry.count}개예요.`);
  if (entry.unit <= 0) throw new Error('이 물건은 상점에서 사 주지 않아요.');
  const berries = entry.unit * quantity;
  if (kind === 'weapon') delete s.weapons[id];
  else if (kind === 'outfit') delete s.outfits[id];
  else if (kind === 'pet') delete s.pets[id];
  else if (kind === 'ride') delete s.rides[id];
  else if (kind === 'potion') s.potions.stock[id] -= quantity;
  else fishingOf(s).cards[MATH_CARDS[id].id] -= quantity;
  s.berries = Math.min(RESALE_MAX_BERRIES, s.berries + berries);
  return { berries, message: `${entry.name}${quantity > 1 ? ` ${quantity}개` : ''}를 팔고 ${berries.toLocaleString()}베리를 받았어요.` };
}
