import { paintFloor, type Ground } from './watercolor';
import * as T from 'three';

export const FINANCE_FOREST_GATE_SPOT = {
  gateX: 20.0,
  gateZ: 1.8,
  keeperX: 18.4,
  keeperZ: 4.4,
  returnX: 17.6,
  returnZ: 5.2,
} as const;

export const FINANCE_FOREST_SPOTS = {
  seed: { boothX: 0, boothZ: -5.4, npcX: 0, npcZ: -2.5, r: 2.1 },
  goal: { boothX: 0, boothZ: -5.4, npcX: 0, npcZ: -2.5, r: 2.1 },
  juice: { boothX: -11.2, boothZ: -7.8, npcX: -8.3, npcZ: -6.0, r: 2.0 },
  detective: { boothX: 11.2, boothZ: -7.8, npcX: 8.3, npcZ: -6.0, r: 2.0 },
  coop: { boothX: 11.2, boothZ: 2.0, npcX: 8.3, npcZ: 3.4, r: 2.1 },
  board: { x: -3.2, z: 3.2, r: 0.8 },
  exit: { x: 0, z: 12.2 },
} as const;

function mat(color: number, emissive = 0, emissiveIntensity = 0) {
  return new T.MeshStandardMaterial({
    color,
    roughness: 0.84,
    ...(emissive ? { emissive, emissiveIntensity } : {}),
  });
}

function addBox(
  parent: T.Object3D,
  color: number,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  kind?: Ground,
) {
  const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat(color));
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  if (kind) paintFloor(m,kind,w,d);
  parent.add(m);
  return m;
}

function addCyl(
  parent: T.Object3D,
  color: number,
  x: number,
  y: number,
  z: number,
  top: number,
  bottom: number,
  h: number,
  sides = 12,
) {
  const m = new T.Mesh(new T.CylinderGeometry(top, bottom, h, sides), mat(color));
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

function addBall(
  parent: T.Object3D,
  color: number,
  x: number,
  y: number,
  z: number,
  rx: number,
  ry = rx,
  rz = rx,
  emissive = 0,
) {
  const m = new T.Mesh(
    new T.SphereGeometry(1, 14, 10),
    mat(color, emissive, emissive ? 0.55 : 0),
  );
  m.position.set(x, y, z);
  m.scale.set(rx, ry, rz);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

/** 상점거리 오른편에 세우는 초록 나뭇잎 아치문 (금융의 숲 입구) */
export function financeForestGateModel(): T.Group {
  const g = new T.Group();
  addBox(g, 0xd8ccb0, 0, 0.08, 0, 4.2, 0.16, 2.2);
  for (const side of [-1.45, 1.45]) {
    addCyl(g, 0x7b5a3e, side, 1.75, 0, 0.22, 0.28, 3.5, 10);
    addBall(g, 0x5c9b57, side * 1.05, 3.35, 0, 0.72, 0.58, 0.68);
  }
  addBox(g, 0x6e4f36, 0, 3.45, 0, 3.6, 0.34, 0.48);
  addBall(g, 0x69ab62, 0, 3.95, 0, 1.35, 0.62, 0.75);
  addBall(g, 0xffd56b, -0.75, 3.85, 0.45, 0.18, 0.18, 0.18, 0x5c4208);
  addBall(g, 0xff8da1, 0.75, 3.85, 0.45, 0.18, 0.18, 0.18);
  return g;
}

/** 1. 새싹 지원소 & 비상금 금고 — 둥근 지붕 통나무 금고 오두막 + 황금 다이얼 + 동전 주머니 */
function buildSeedVaultBooth(): T.Group {
  const g = new T.Group();
  // 돌 기단과 둥근 앞계단
  addCyl(g, 0xd1c5a8, 0, 0.12, 0.15, 2.25, 2.38, 0.24, 18);
  // 따뜻한 크림 벽체와 둥근 나무 기둥
  addBox(g, 0xfaf1da, 0, 1.18, -0.25, 3.3, 1.9, 2.25);
  for (const sx of [-1.55, 1.55]) {
    addCyl(g, 0x775438, sx, 1.2, 0.92, 0.14, 0.16, 2.0, 10);
  }
  // 숲초록 박공 지붕 + 둥근 금고 돔 장식
  for (const side of [-1, 1]) {
    const slope = addBox(g, 0x4b8b56, side * 0.96, 2.52, -0.05, 2.3, 0.22, 3.25);
    slope.rotation.z = -side * 0.36;
  }
  addBox(g, 0x33653c, 0, 2.86, -0.05, 0.38, 0.22, 3.35);
  // 창구 카운터 & 황금 비상금 금고(다이얼 포함)
  addBox(g, 0x805d3f, 0, 0.64, 1.02, 2.85, 0.88, 0.68);
  addBox(g, 0xf2ddb4, 0, 1.12, 1.02, 3.0, 0.12, 0.8);
  addBox(g, 0x6b7c74, -0.68, 1.5, 0.98, 0.76, 0.72, 0.56); // 금고 본체
  addCyl(g, 0xf2c95c, -0.68, 1.52, 1.29, 0.2, 0.2, 0.06, 14).rotation.x = Math.PI / 2; // 황금 다이얼
  addBall(g, 0xf7d774, 0.35, 1.32, 1.0, 0.22, 0.24, 0.22); // 베리 동전 주머니
  addBall(g, 0x74bf68, 0.92, 1.4, 1.0, 0.26, 0.32, 0.26); // 새싹 화분
  // 양옆 새싹 화단
  for (const sx of [-2.0, 2.0]) {
    addBox(g, 0x8a6443, sx, 0.26, 0.85, 0.72, 0.36, 0.72);
    addBall(g, 0x68ae5e, sx, 0.56, 0.85, 0.32, 0.28, 0.32);
  }
  return g;
}

/** 2. 내 꿈 저금통 공방 — 줄무늬 천막 + 목공 작업대 + 돼지저금통·진열 선반 */
function buildDreamGoalWorkshop(): T.Group {
  const g = new T.Group();
  addBox(g, 0xd4c6a8, 0, 0.1, 0, 4.0, 0.2, 3.3);
  addBox(g, 0xfff3de, 0, 1.15, -0.35, 3.4, 1.85, 2.0);
  // 살구·크림 줄무늬 천막 지붕
  for (let i = 0; i < 5; i++) {
    const stripe = addBox(g, i % 2 === 0 ? 0xd97d66 : 0xfff3db, -1.4 + i * 0.7, 2.38, 0.35, 0.68, 0.18, 2.95);
    stripe.rotation.x = 0.28;
  }
  addBox(g, 0x9b5240, 0, 2.75, -0.7, 3.55, 0.26, 0.32);
  // 목공 진열대 + 분홍 저금통 & 황금 동전 투입구
  addBox(g, 0x946a46, 0, 0.62, 1.02, 2.9, 0.84, 0.72);
  addBox(g, 0xf7e3be, 0, 1.08, 1.02, 3.05, 0.12, 0.82);
  addBall(g, 0xf5a6b8, -0.1, 1.44, 1.02, 0.42, 0.34, 0.36); // 저금통 몸통
  addBall(g, 0xf28da5, -0.1, 1.4, 1.36, 0.14, 0.12, 0.08); // 코
  addBox(g, 0xffd56b, -0.1, 1.8, 1.02, 0.28, 0.08, 0.08); // 동전
  // 작은 목표 물건 선반(모자·선물 상자 소품)
  addBox(g, 0x87c6e0, 0.92, 1.34, 1.02, 0.42, 0.36, 0.42);
  addBox(g, 0xffd86b, 0.92, 1.54, 1.02, 0.46, 0.08, 0.12);
  addBall(g, 0xf7e29c, -1.05, 1.32, 1.02, 0.22, 0.26, 0.22, 0x6e5415); // 공방 랜턴
  return g;
}

/** 3. 꿀꺽이 주스 가게 — 주황 줄무늬 차양 + 과일 상자 + 주스 병 진열 + 가격표 칠판 + 손님 의자 */
function buildJuiceStandBooth(): T.Group {
  const g = new T.Group();
  addBox(g, 0xd8cba8, 0, 0.1, 0.1, 4.1, 0.2, 3.5);
  addBox(g, 0xfff5de, 0, 1.12, -0.35, 3.3, 1.8, 1.95);
  // 주황-크림 스트라이프 차양
  for (let i = 0; i < 5; i++) {
    const awning = addBox(g, i % 2 === 0 ? 0xe5943c : 0xfff6e0, -1.36 + i * 0.68, 2.34, 0.35, 0.66, 0.16, 2.8);
    awning.rotation.x = 0.26;
  }
  // 카운터 + 3색 유리 주스 병
  addBox(g, 0x8c633e, 0, 0.62, 0.98, 2.95, 0.84, 0.72);
  addBox(g, 0xf9e7c3, 0, 1.08, 0.98, 3.1, 0.12, 0.82);
  addCyl(g, 0xff6e7f, -0.7, 1.42, 0.98, 0.18, 0.22, 0.56, 12); // 딸기 주스
  addCyl(g, 0xffcc4d, -0.08, 1.42, 0.98, 0.18, 0.22, 0.56, 12); // 레몬 주스
  addCyl(g, 0x83ce6b, 0.54, 1.42, 0.98, 0.18, 0.22, 0.56, 12); // 사과 주스
  // 앞쪽 과일 상자(딸기·레몬)
  addBox(g, 0xa87a4c, -1.55, 0.36, 1.15, 0.78, 0.52, 0.64);
  for (const [fx, fz, col] of [[-1.72, 1.08, 0xf25c6e], [-1.42, 1.08, 0xf25c6e], [-1.58, 1.26, 0xffd052]] as const) {
    addBall(g, col, fx, 0.68, fz, 0.15, 0.14, 0.15);
  }
  // 입간판 가격표 칠판
  addBox(g, 0x6e4e35, 1.72, 0.68, 1.12, 0.66, 0.92, 0.14);
  addBox(g, 0x2f4b3e, 1.72, 0.72, 1.2, 0.54, 0.7, 0.04);
  return g;
}

/** 4. 수상한 장터 탐정단 — 남보라 뾰족 지붕 + 대형 돋보기 상징 + A/B 비교 가판대 */
function buildDetectiveBooth(): T.Group {
  const g = new T.Group();
  addBox(g, 0xcabfa3, 0, 0.1, 0, 3.9, 0.2, 3.3);
  addBox(g, 0xf4eee0, 0, 1.18, -0.25, 3.25, 1.92, 2.2);
  // 남보라 뾰족 지붕
  for (const side of [-1, 1]) {
    const slope = addBox(g, 0x625d94, side * 0.94, 2.55, -0.08, 2.25, 0.22, 3.18);
    slope.rotation.z = -side * 0.42;
  }
  addBox(g, 0x413d69, 0, 2.92, -0.08, 0.34, 0.22, 3.25);
  // 지붕 앞면 황동 돋보기 엠블럼 (위 간판 '수상한 장터 탐정'과 겹치지 않는 높이)
  addCyl(g, 0xd8b45c, 0, 2.28, 0.96, 0.3, 0.3, 0.1, 16).rotation.x = Math.PI / 2;
  addCyl(g, 0xa8dcf0, 0, 2.28, 0.98, 0.22, 0.22, 0.12, 16).rotation.x = Math.PI / 2;
  // 카운터 위 A/B 가격 비교 상자 두 개
  addBox(g, 0x7b5b40, 0, 0.62, 1.02, 2.85, 0.84, 0.68);
  addBox(g, 0xf0ddb7, 0, 1.08, 1.02, 2.98, 0.12, 0.78);
  addBox(g, 0x6db578, -0.72, 1.36, 1.02, 0.62, 0.44, 0.48); // 정직한 상자 A
  addBox(g, 0xe87a7a, 0.72, 1.36, 1.02, 0.62, 0.44, 0.48); // 수상한 특가 상자 B
  addBox(g, 0xfff8df, 0, 1.48, 0.96, 0.46, 0.58, 0.08); // 단서 메모판
  return g;
}

function buildTree(x: number, z: number, scale = 1, leafColor = 0x6ba663): T.Group {
  const g = new T.Group();
  g.position.set(x, 0, z);
  g.scale.setScalar(scale);
  addCyl(g, 0x7d5c40, 0, 1.1, 0, 0.28, 0.38, 2.2, 9);
  addBall(g, leafColor, 0, 2.65, 0, 1.35, 1.15, 1.35);
  addBall(g, 0x7db972, 0.55, 2.3, 0.35, 0.85, 0.75, 0.85);
  addBall(g, 0x5c9655, -0.55, 2.35, -0.25, 0.9, 0.78, 0.9);
  return g;
}

function addFlowerCluster(parent: T.Object3D, x: number, z: number, color: number) {
  addBall(parent, 0x5d9d54, x, 0.14, z, 0.42, 0.16, 0.42);
  addBall(parent, color, x - 0.16, 0.26, z + 0.1, 0.13, 0.11, 0.13);
  addBall(parent, 0xffe07d, x + 0.18, 0.26, z - 0.08, 0.12, 0.1, 0.12);
  addBall(parent, color, x + 0.02, 0.28, z + 0.18, 0.11, 0.1, 0.11);
}

function addWoodFence(parent: T.Object3D, x: number, z: number, length: number, horizontal = true) {
  const posts = Math.max(2, Math.round(length / 1.4) + 1);
  for (let i = 0; i < posts; i++) {
    const t = -length / 2 + (length * i) / (posts - 1);
    addCyl(parent, 0x8b6745, horizontal ? x + t : x, 0.42, horizontal ? z : z + t, 0.08, 0.09, 0.84, 8);
  }
  addBox(parent, 0x9c7651, x, 0.56, z, horizontal ? length : 0.09, 0.1, horizontal ? 0.09 : length);
  addBox(parent, 0x9c7651, x, 0.28, z, horizontal ? length : 0.09, 0.1, horizontal ? 0.09 : length);
}

export function buildFinanceForestScene(): {
  staticGroup: T.Group;
  coopDecor: T.Group;
  booths: {
    seed: T.Group;
    goal: T.Group;
    juice: T.Group;
    detective: T.Group;
    coop: T.Group;
    board: T.Group;
  };
} {
  const staticGroup = new T.Group();

  // 잔디 바닥과 흙 단면
  addBox(staticGroup, 0x86ba7c, 0, -0.55, 0, 42, 1.1, 38, 'grass');
  addBox(staticGroup, 0x8a6d4b, 0, -1.3, 0, 41, 0.5, 37, 'dirt');

  // 중앙 원형 돌광장과 다섯 갈래 산책길 + 디딤돌 포인트
  addCyl(staticGroup, 0xe7dcc0, 0, 0.04, 0, 4.7, 4.9, 0.08, 24);
  addCyl(staticGroup, 0xd8c8a3, 0, 0.055, 0, 1.65, 1.75, 0.05, 18); // 광장 중앙 문양 돌
  addBox(staticGroup, 0xe7dcc0, 0, 0.035, 6.2, 3.2, 0.07, 12.5, 'path');
  addBox(staticGroup, 0xe7dcc0, 0, 0.035, -2.5, 2.8, 0.07, 5.4, 'path');
  addBox(staticGroup, 0xe7dcc0, -5.6, 0.035, 2.2, 10.5, 0.07, 2.4, 'path');
  addBox(staticGroup, 0xe7dcc0, 5.6, 0.035, 2.2, 10.5, 0.07, 2.4, 'path');
  addBox(staticGroup, 0xe7dcc0, -5.6, 0.035, -5.5, 10.5, 0.07, 2.2, 'path');
  addBox(staticGroup, 0xe7dcc0, 5.6, 0.035, -5.5, 10.5, 0.07, 2.2, 'path');
  addBox(staticGroup, 0xe7dcc0, -9.2, 0.035, -2.0, 2.2, 0.07, 8.8, 'path');
  addBox(staticGroup, 0xe7dcc0, 9.2, 0.035, -2.0, 2.2, 0.07, 8.8, 'path');

  // 마을 밀도와 온기를 채우는 꽃밭·낮은 울타리·그루터기·피크닉 소품
  const flowers: [number, number, number][] = [
    [-4.8, 6.2, 0xff94b2],
    [4.8, 6.2, 0xffc86b],
    [-6.0, -1.6, 0xffa4c2],
    [6.0, -1.6, 0x9dd5f5],
    [-14.2, -2.2, 0xffd56b],
    [14.2, -2.2, 0xff94b2],
    [-4.2, -9.8, 0xffc86b],
    [4.2, -9.8, 0xff94b2],
  ];
  for (const [fx, fz, col] of flowers) addFlowerCluster(staticGroup, fx, fz, col);

  addWoodFence(staticGroup, -5.8, 9.2, 4.8, true);
  addWoodFence(staticGroup, 5.8, 9.2, 4.8, true);
  addWoodFence(staticGroup, -14.8, 6.5, 4.2, false);
  addWoodFence(staticGroup, 14.8, 6.5, 4.2, false);

  // 아늑한 나무 그루터기 쉼터 (동선 방해 없는 외곽 모서리)
  for (const [sx, sz] of [[-5.6, 5.6], [5.6, 5.6]] as const) {
    addCyl(staticGroup, 0x876240, sx, 0.28, sz, 0.44, 0.5, 0.56, 12);
    addCyl(staticGroup, 0xe6cfa4, sx, 0.57, sz, 0.39, 0.39, 0.04, 12);
  }

  // 둘레 나무숲
  const perimeter: [number, number, number, number][] = [
    [-17.2, -13.5, 1.15, 0x649f5d],
    [-8.5, -14.2, 1.05, 0x74ae6a],
    [0, -14.5, 1.2, 0x5c9655],
    [8.5, -14.2, 1.05, 0x74ae6a],
    [17.2, -13.5, 1.15, 0x649f5d],
    [-17.6, -3.2, 1.1, 0x6ca764],
    [17.6, -3.2, 1.1, 0x6ca764],
    [-17.2, 8.2, 1.05, 0x74ae6a],
    [17.2, 8.2, 1.05, 0x74ae6a],
    [-8.5, 13.5, 0.95, 0x69a360],
    [8.5, 13.5, 0.95, 0x69a360],
  ];
  for (const [tx, tz, sc, col] of perimeter) {
    staticGroup.add(buildTree(tx, tz, sc, col));
  }

  // 1. 새싹 지원소 & 비상금 금고
  const seed = buildSeedVaultBooth();
  seed.position.set(FINANCE_FOREST_SPOTS.seed.boothX, 0, FINANCE_FOREST_SPOTS.seed.boothZ);
  staticGroup.add(seed);

  // 2. 내 꿈 저금통 공방
  const goal = buildDreamGoalWorkshop();
  goal.position.set(FINANCE_FOREST_SPOTS.goal.boothX, 0, FINANCE_FOREST_SPOTS.goal.boothZ);
  // 저금통은 도토리 금고 안에서 함께 놀아요. 구형 goal 위치 키는 유지합니다.

  // 3. 꿀꺽이 주스 가게
  const juice = buildJuiceStandBooth();
  juice.position.set(FINANCE_FOREST_SPOTS.juice.boothX, 0, FINANCE_FOREST_SPOTS.juice.boothZ);
  staticGroup.add(juice);

  // 4. 수상한 장터 탐정단
  const detective = buildDetectiveBooth();
  detective.position.set(FINANCE_FOREST_SPOTS.detective.boothX, 0, FINANCE_FOREST_SPOTS.detective.boothZ);
  staticGroup.add(detective);

  // 5. 내 숲 꾸미기 · 모두의 나무 (큰 아름드리 나무 + 마을 게시판 + 투표함 단상)
  const coop = new T.Group();
  coop.position.set(FINANCE_FOREST_SPOTS.coop.boothX, 0, FINANCE_FOREST_SPOTS.coop.boothZ);
  addCyl(coop, 0xd7ccb2, 0, 0.1, 0, 2.35, 2.5, 0.2, 18);
  addCyl(coop, 0x7b583b, 0, 1.85, -0.45, 0.55, 0.8, 3.7, 12);
  addBall(coop, 0x569653, 0, 4.05, -0.45, 2.15, 1.55, 2.05);
  addBall(coop, 0x72b368, -0.95, 3.55, 0.3, 1.25, 1.0, 1.2);
  addBall(coop, 0x72b368, 0.95, 3.55, 0.25, 1.2, 1.0, 1.2);
  // 나무 앞 의견 게시판과 선택 상자
  addBox(coop, 0x8b6543, -0.95, 0.95, 1.05, 1.15, 0.92, 0.14);
  addBox(coop, 0xfff5dc, -0.95, 0.98, 1.13, 0.96, 0.72, 0.04);
  addBox(coop, 0x8b6543, 0.45, 0.68, 1.15, 1.05, 0.92, 0.82);
  addBox(coop, 0xf7e7c4, 0.45, 1.2, 1.15, 1.16, 0.14, 0.92);
  staticGroup.add(coop);

  // 중앙 안내 표지판
  const board = new T.Group();
  board.position.set(FINANCE_FOREST_SPOTS.board.x, 0, FINANCE_FOREST_SPOTS.board.z);
  addCyl(board, 0x77563a, 0, 0.95, 0, 0.11, 0.13, 1.9, 8);
  addBox(board, 0x8e6947, 0, 1.75, 0, 1.65, 1.05, 0.16);
  addBox(board, 0xfff6df, 0, 1.75, 0.09, 1.42, 0.82, 0.04);
  staticGroup.add(board);

  // 동적 협동조합 꾸밈 요소 (투표 결과에 따라 실시간 표시!)
  const coopDecor = new T.Group();
  coopDecor.userData.dynamicCoop = true;

  // A. 모두의 꽃길 벤치 ('flowers')
  const flowersGroup = new T.Group();
  flowersGroup.userData.coopKind = 'flowers';
  for (const [bx, bz] of [[-3.4, -0.4], [3.4, -0.4]] as const) {
    addBox(flowersGroup, 0x8b6444, bx, 0.38, bz, 1.8, 0.14, 0.62);
    addBox(flowersGroup, 0x755236, bx, 0.68, bz - 0.24, 1.8, 0.45, 0.12);
    for (const fx of [-0.7, 0, 0.7]) {
      addBall(flowersGroup, 0xff94b2, bx + fx, 0.26, bz + 0.55, 0.22, 0.18, 0.22);
      addBall(flowersGroup, 0xffd966, bx + fx * 0.8, 0.24, bz - 0.55, 0.18, 0.15, 0.18);
    }
  }
  coopDecor.add(flowersGroup);

  // B. 초보 모험가 응원 상자 ('starter')
  const starterGroup = new T.Group();
  starterGroup.userData.coopKind = 'starter';
  for (const [sx, sz, col] of [[-2.6, -3.6, 0xff9aa8], [2.6, -3.6, 0x7dc484]] as const) {
    addBox(starterGroup, 0xd9a86c, sx, 0.42, sz, 0.95, 0.84, 0.95);
    addBox(starterGroup, col, sx, 0.86, sz, 1.02, 0.14, 1.02);
    addBall(starterGroup, col, sx, 1.04, sz, 0.22, 0.16, 0.22);
  }
  coopDecor.add(starterGroup);

  // C. 반짝이는 숲속 가로등 ('lanterns')
  const lanternsGroup = new T.Group();
  lanternsGroup.userData.coopKind = 'lanterns';
  for (const [lx, lz] of [[-2.4, 5.6], [2.4, 5.6], [-4.8, -2.0], [4.8, -2.0]] as const) {
    addCyl(lanternsGroup, 0x6f533b, lx, 1.15, lz, 0.08, 0.11, 2.3, 8);
    addBall(lanternsGroup, 0xffe89e, lx, 2.42, lz, 0.26, 0.28, 0.26, 0x8a6414);
  }
  coopDecor.add(lanternsGroup);
  for(let i=0;i<5;i++) {
    const bed=new T.Group(); bed.userData.flowerBed=i;
    for(let j=0;j<5;j++) addBall(bed,[0xff94b2,0xffd966,0xc9a2db][j%3],-5+i*2.5,0.25,7.8+j*0.22,0.19,0.18,0.2);
    coopDecor.add(bed);
  }

  return {
    staticGroup,
    coopDecor,
    booths: { seed, goal, juice, detective, coop, board },
  };
}
