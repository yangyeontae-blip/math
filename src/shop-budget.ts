import { dailyMissions, todayKey } from './daily';
import { WEAPONS, OUTFITS, PETS, RIDES, type Save } from './rules';
import { worldTwoEquipmentSource } from './world-two';

export function shopBudget(kind: 'weapon'|'outfit'|'pet'|'ride', s: Save, today = todayKey()) {
  const items = {weapon: WEAPONS, outfit: OUTFITS, pet: PETS, ride: RIDES}[kind];
  const owned = {weapon: s.weapons, outfit: s.outfits, pet: s.pets, ride: s.rides}[kind];
  const prices = items.flatMap(({price}, id) => {
    if (owned[id] !== undefined || ((kind === 'weapon' || kind === 'outfit') && worldTwoEquipmentSource(kind,id))) return [];
    return [price];
  });
  if (!prices.length) return '살 수 있는 물건을 다 모았어요!';
  const gap = Math.min(...prices) - s.berries;
  if (gap <= 0) return '지금 살 수 있는 물건이 있어요!';

  const mission = dailyMissions(today).find((_, i) => s.daily?.date !== today || !s.daily.claimed[i]);
  const earn = mission ? `문제 풀기 · 오늘의 미션(${mission.label}) +${mission.reward}베리` : '오늘의 미션 끝! 문제를 풀어 더 모아요.';
  return `가장 싼 것까지 ${gap.toLocaleString()}베리 더! ${earn}`;
}
