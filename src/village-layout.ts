/** 공지판·개인 마을 입구는 큰 포털/꽃밭/나무와 다른 구역에 둡니다. */
export const VILLAGE_SPOTS = {
  notice: { x: -9, z: 9 },
  home: { x: 20, z: -2 },
  flowers: { x: -7, z: 24 },
  arena: { x: 7, z: 3 },
} as const;

/** 명예의 전당 안내 NPC 뽀짝이는 운영자 소식 공지판 바로 옆(공지판의 빈 구역 안)에 서요. */
export const HALL_GUIDE_SPOT = { x: -13.2, z: 8.4 } as const;

/** 베리숲 우체통(아이들 의견 편지)은 공지판 뒤쪽 풀밭(수학숲 입구 간판에 가리지 않는 곳)에 둡니다(2026-11-23). */
export const POSTBOX_SPOT = { x: -8.6, z: 5.0 } as const;

/** 작은 기부함(모두의 베리 모으기)은 우체통 왼쪽, 명예의 전당 뽀짝이 아래 풀밭에 둡니다(2026-11-26). */
export const DONATION_SPOT = { x: -12.4, z: 4.6 } as const;

export function villageWelcomeClear(x: number, z: number): boolean {
  return Math.hypot(x - VILLAGE_SPOTS.notice.x, z - VILLAGE_SPOTS.notice.z) < 4.5
    || Math.hypot(x - VILLAGE_SPOTS.home.x, z - VILLAGE_SPOTS.home.z) < 4.5
    || Math.hypot(x - VILLAGE_SPOTS.flowers.x, z - VILLAGE_SPOTS.flowers.z) < 5
    || Math.hypot(x - VILLAGE_SPOTS.arena.x, z - VILLAGE_SPOTS.arena.z) < 3.5
    || (Math.abs(x) < 21 && z < 1);
}

/** 나무를 벤 기록의 인덱스를 유지하면서 입구를 가리던 두 나무만 옮깁니다. */
export function villageTreeSpot(id: number, x: number, z: number): { x: number; z: number } {
  if (id === 0) return { x: -21, z: -7 };
  if (id === 2) return { x: -22, z: -14 };
  if (id === 3) return { x: -23, z: -17 };
  if (id === 1) return { x: -21, z: 11 };
  if (id === 4) return { x: -21, z: -1 };
  return { x, z };
}

export function villageMonsterSpot(id: number, x: number, z: number): { x: number; z: number } {
  if (id === 0) return { x: -19, z: 3 };
  if (id === 1) return { x: -19, z: 14 };
  // 뒷줄 상점에 가려지지 않도록 두 상점 줄 사이 골목에 세워요.
  if (id === 2) return { x: 8, z: -8 };
  if (id === 3) return { x: -8, z: -8 };
  return { x, z };
}

/** Building centres. Merchants stand 3.1 units in front of their own door. */
export const MARKET_SCALE=1.3, MARKET_RADIUS=2.8, MARKET_DOOR_OFFSET=4.2;
/** 2026-12-18 선생님 지시로 농수산물 가게와 자리를 바꿨어요: 물약 공방은 뒷줄 오른쪽 가게 자리, 문은 카메라 쪽(+z)을 봐요. */
export const POTION_WORKSHOP_SPOT={x:12,z:-13,radius:MARKET_RADIUS,keeper:{x:12,z:-13+MARKET_DOOR_OFFSET}} as const;
/** id 'potion'(kind 5)은 옛 이름 그대로 농수산물 가게예요. 2026-12-18부터 물약 공방이 있던 왼쪽 앞 빈터에 서요. */
export const MARKET_SHOPS = [
 {id:'weapon',x:-12,z:-2.8,kind:0}, {id:'outfit',x:0,z:-2.8,kind:1}, {id:'pet',x:12,z:-2.8,kind:2},
 {id:'ride',x:-12,z:-13,kind:3}, {id:'beauty',x:0,z:-13,kind:4}, {id:'potion',x:-14.5,z:8.2,kind:5},
] as const;

/** Finance houses: enclosing wall colliders, with clerks and approaches in the entrance lane. */
export const FINANCE_STALLS={exchange:{x:7.8,z:12.7,r:2.6,doorZ:16.5},bank:{x:15.8,z:10.5,r:2.6,doorZ:14.3}} as const;
