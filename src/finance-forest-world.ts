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
  goal: { boothX: -11.2, boothZ: 2.0, npcX: -8.3, npcZ: 3.4, r: 2.0 },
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
) {
  const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat(color));
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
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

function buildBoothBase(
  roofColor: number,
  trimColor: number,
  wallColor = 0xfaf0d7,
): T.Group {
  const g = new T.Group();
  addBox(g, 0xcabfa3, 0, 0.1, 0, 3.8, 0.2, 3.2);
  addBox(g, wallColor, 0, 1.15, -0.2, 3.2, 1.9, 2.2);
  addBox(g, 0x856244, 0, 0.62, 1.05, 2.8, 0.85, 0.65);
  addBox(g, 0xf3deb6, 0, 1.08, 1.05, 2.95, 0.12, 0.78);
  for (const side of [-1, 1]) {
    const slope = addBox(g, roofColor, side * 0.92, 2.48, 0, 2.2, 0.2, 3.2);
    slope.rotation.z = -side * 0.36;
  }
  addBox(g, trimColor, 0, 2.82, 0, 0.36, 0.2, 3.3);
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
  addBox(staticGroup, 0x86ba7c, 0, -0.55, 0, 42, 1.1, 38);
  addBox(staticGroup, 0x8a6d4b, 0, -1.3, 0, 41, 0.5, 37);

  // 중앙 원형 돌광장과 다섯 갈래 산책길
  addCyl(staticGroup, 0xe7dcc0, 0, 0.04, 0, 4.6, 4.8, 0.08, 24);
  addBox(staticGroup, 0xe7dcc0, 0, 0.035, 6.2, 3.2, 0.07, 12.5);
  addBox(staticGroup, 0xe7dcc0, 0, 0.035, -2.5, 2.8, 0.07, 5.4);
  addBox(staticGroup, 0xe7dcc0, -5.6, 0.035, 2.2, 10.5, 0.07, 2.4);
  addBox(staticGroup, 0xe7dcc0, 5.6, 0.035, 2.2, 10.5, 0.07, 2.4);
  addBox(staticGroup, 0xe7dcc0, -5.6, 0.035, -5.5, 10.5, 0.07, 2.2);
  addBox(staticGroup, 0xe7dcc0, 5.6, 0.035, -5.5, 10.5, 0.07, 2.2);
  addBox(staticGroup, 0xe7dcc0, -9.2, 0.035, -2.0, 2.2, 0.07, 8.8);
  addBox(staticGroup, 0xe7dcc0, 9.2, 0.035, -2.0, 2.2, 0.07, 8.8);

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

  // 1. 새싹 지원소 & 비상금 금고 (초록 지붕 + 황금 열매 상자)
  const seed = buildBoothBase(0x4f8e59, 0x35683e);
  seed.position.set(FINANCE_FOREST_SPOTS.seed.boothX, 0, FINANCE_FOREST_SPOTS.seed.boothZ);
  addBox(seed, 0xd8a24a, -0.65, 1.38, 1.05, 0.72, 0.48, 0.52);
  addBall(seed, 0x74bf68, 0.65, 1.42, 1.05, 0.28, 0.34, 0.28);
  staticGroup.add(seed);

  // 2. 내 꿈 저금통 공방 (따뜻한 살구 지붕 + 저금통 모형)
  const goal = buildBoothBase(0xd7826b, 0x9b5240);
  goal.position.set(FINANCE_FOREST_SPOTS.goal.boothX, 0, FINANCE_FOREST_SPOTS.goal.boothZ);
  addBall(goal, 0xf4a9b8, 0, 1.42, 1.05, 0.38, 0.32, 0.34);
  addBox(goal, 0xffd56b, 0, 1.74, 1.05, 0.24, 0.08, 0.08);
  staticGroup.add(goal);

  // 3. 곰돌이 주스 가게 (상큼한 주황 지붕 + 주스 병)
  const juice = buildBoothBase(0xe39a44, 0xa86820, 0xfff4dc);
  juice.position.set(FINANCE_FOREST_SPOTS.juice.boothX, 0, FINANCE_FOREST_SPOTS.juice.boothZ);
  addCyl(juice, 0xff7b89, -0.55, 1.38, 1.05, 0.18, 0.2, 0.5, 10);
  addCyl(juice, 0xffc94d, 0.05, 1.38, 1.05, 0.18, 0.2, 0.5, 10);
  addCyl(juice, 0x8bd16f, 0.65, 1.38, 1.05, 0.18, 0.2, 0.5, 10);
  staticGroup.add(juice);

  // 4. 수상한 장터 탐정단 (남보라 지붕 + 돋보기 장식)
  const detective = buildBoothBase(0x6d689c, 0x48436e, 0xf7f1e3);
  detective.position.set(FINANCE_FOREST_SPOTS.detective.boothX, 0, FINANCE_FOREST_SPOTS.detective.boothZ);
  addCyl(detective, 0xd8b45c, 0, 1.48, 1.08, 0.28, 0.28, 0.1, 16);
  staticGroup.add(detective);

  // 5. 모두의 나무 협동조합 (큰 아름드리 나무 + 투표함 단상)
  const coop = new T.Group();
  coop.position.set(FINANCE_FOREST_SPOTS.coop.boothX, 0, FINANCE_FOREST_SPOTS.coop.boothZ);
  addCyl(coop, 0xd7ccb2, 0, 0.1, 0, 2.2, 2.4, 0.2, 16);
  addCyl(coop, 0x7b583b, 0, 1.8, -0.4, 0.55, 0.78, 3.6, 12);
  addBall(coop, 0x569653, 0, 4.0, -0.4, 2.1, 1.55, 2.0);
  addBall(coop, 0x72b368, -0.9, 3.5, 0.3, 1.25, 1.0, 1.2);
  addBall(coop, 0x72b368, 0.95, 3.55, 0.25, 1.2, 1.0, 1.2);
  addBox(coop, 0x8b6543, 0, 0.68, 1.15, 1.1, 0.95, 0.85);
  addBox(coop, 0xf7e7c4, 0, 1.22, 1.15, 1.22, 0.14, 0.95);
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

  return {
    staticGroup,
    coopDecor,
    booths: { seed, goal, juice, detective, coop, board },
  };
}
