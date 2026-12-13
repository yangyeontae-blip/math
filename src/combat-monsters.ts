import * as T from 'three';

type Kit = { sphere: T.BufferGeometry; cube: T.BufferGeometry; cone: T.BufferGeometry; circle: T.BufferGeometry; material: (color: number) => T.Material };
type Eyes = 'round' | 'bead' | 'sleepy' | 'determined' | 'sparkle' | 'smile' | 'slit' | 'dot';
type Mouth = 'o' | 'dot' | 'teeth' | 'flat' | 'smile' | 'cat' | 'grin';
/** 종마다 고유한 움직임 한 가지: 살랑(sway)·말랑(squish)·깡총(hop)·뒤뚱(waddle)·붕붕(hover)·살금(slink)·갸웃(tilt)·둥실(float)·빙글(twirl). */
export type MonsterMotion = 'sway' | 'squish' | 'hop' | 'waddle' | 'hover' | 'slink' | 'tilt' | 'float' | 'twirl';
type Species = { body: [number, number, number]; y: number; eyes: Eyes; mouth: Mouth; motion: MonsterMotion; gap: number; eyeY: number; cheeks?: boolean; feet?: 'round' | 'long' | 'roots' | 'legs' | 'none' };

// 아홉 종의 몸 비율·눈·입·발·움직임. 이름·능력·밸런스는 사냥 규칙(hunting.ts)에 있고 여기는 그림만이에요.
export const MONSTER_SPECIES: readonly Species[] = [
  { body: [.56, .8, .52], y: .82, eyes: 'bead', mouth: 'o', motion: 'sway', gap: .2, eyeY: .2, cheeks: true, feet: 'roots' }, // 0 새싹: 길쭉한 서양배 몸, 뿌리 발
  { body: [.76, .5, .66], y: .52, eyes: 'sleepy', mouth: 'dot', motion: 'squish', gap: .26, eyeY: .08, cheeks: true, feet: 'round' }, // 1 버섯: 납작하고 넓은 몸, 졸린 눈
  { body: [.58, .68, .54], y: .74, eyes: 'round', mouth: 'teeth', motion: 'hop', gap: .22, eyeY: .14, cheeks: true, feet: 'long' }, // 2 토끼: 긴 귀, 앞니, 긴 발
  { body: [.66, .62, .6], y: .7, eyes: 'determined', mouth: 'flat', motion: 'waddle', gap: .23, eyeY: .1, feet: 'round' }, // 3 도토리: 뾰족한 아래, 다부진 눈썹
  { body: [.54, .54, .56], y: 1.02, eyes: 'sparkle', mouth: 'smile', motion: 'hover', gap: .21, eyeY: .1, cheeks: true, feet: 'none' }, // 4 꿀벌: 떠 있는 몸, 줄무늬·침
  { body: [.6, .56, .74], y: .66, eyes: 'smile', mouth: 'dot', motion: 'slink', gap: .2, eyeY: .14, cheeks: true, feet: 'legs' }, // 5 여우: 앞뒤로 긴 몸, 주둥이, 큰 꼬리
  { body: [.64, .64, .58], y: .68, eyes: 'slit', mouth: 'cat', motion: 'tilt', gap: .24, eyeY: .12, feet: 'round' }, // 6 고양이: 수염, 세운 꼬리, 세로 눈동자
  { body: [.62, .58, .58], y: .7, eyes: 'dot', mouth: 'smile', motion: 'float', gap: .3, eyeY: .04, cheeks: true, feet: 'legs' }, // 7 구름양: 몽실 털, 넓게 뜬 작은 눈
  { body: [.74, .62, .62], y: .66, eyes: 'round', mouth: 'grin', motion: 'twirl', gap: .25, eyeY: .14, cheeks: true, feet: 'round' }, // 8 별왕관: 통통한 몸, 활짝 웃는 입, 작은 팔
];

// Shared low-poly paper cutouts: one draw per silhouette, reused by every monster.
const silhouette = (points: number[][]) => {
  const shape = new T.Shape();
  points.forEach(([x, y], i) => i ? shape.lineTo(x, y) : shape.moveTo(x, y));
  shape.closePath();
  const cache = new WeakMap<T.BufferGeometry, T.BufferGeometry>();
  return (owner: T.BufferGeometry) => {
    let geometry = cache.get(owner);
    if (!geometry) {
      geometry = new T.ExtrudeGeometry(shape, { depth: .18, bevelEnabled: false, steps: 1, curveSegments: 1 });
      cache.set(owner, geometry);
      // Follow the caller's kit lifecycle, including repeated create/dispose cycles.
      const release = () => { geometry!.dispose(); cache.delete(owner); owner.removeEventListener('dispose', release); };
      owner.addEventListener('dispose', release);
    }
    return geometry;
  };
};
const ROOT_FORK = silhouette([[-.18,.34],[.18,.34],[.25,.05],[.5,-.03],[.48,-.13],[.17,-.07],[0,.08],[-.17,-.07],[-.48,-.13],[-.5,-.03],[-.25,.05]]);
const FOX_FAN = silhouette([[0,0],[.18,.6],[.5,1.02],[.66,.78],[.88,.93],[.94,.63],[1.12,.63],[.94,.25],[.48,.02]]);
const CAT_HOOK = silhouette([[0,0],[.16,0],[.23,.85],[.17,1.1],[-.04,1.24],[-.3,1.2],[-.43,1.02],[-.4,.8],[-.24,.71],[-.12,.8],[-.25,.89],[-.25,1],[-.1,1.04],[.02,.95],[.05,.75]]);
const STAR_CROWN = silhouette(Array.from({ length: 10 }, (_, i) => {
  const angle = Math.PI / 2 + i * Math.PI / 5, radius = i % 2 ? .27 : .6;
  return [Math.cos(angle) * radius, Math.sin(angle) * radius];
}));

/** Nine original rounded silhouettes. The caller owns the shared geometry/materials. */
export function monsterModel(type: number, color: number, kit: Kit) {
  const kind = ((type % 9) + 9) % 9, spec = MONSTER_SPECIES[kind];
  const root = new T.Group(), body = new T.Group(); root.add(body); root.userData.combatMonster = true; root.userData.monsterBody = body; root.userData.monsterKind = kind; root.userData.monsterMotion = spec.motion;
  const put = (g: T.BufferGeometry, c: number, x: number, y: number, z: number, sx: number, sy = sx, sz = sx) => { const m = new T.Mesh(g, kit.material(c)); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = Math.max(sx,sy,sz) > .25; m.userData.monsterDetail = Math.max(sx,sy,sz) < .075; body.add(m); return m; };
  const ball = (c: number, x: number, y: number, z: number, sx: number, sy = sx, sz = sx) => put(kit.sphere, c, x, y, z, sx, sy, sz);
  const box = (c: number, x: number, y: number, z: number, sx: number, sy: number, sz: number, rz = 0) => { const m = put(kit.cube, c, x, y, z, sx, sy, sz); m.rotation.z = rz; return m; };
  const cream = 0xffedcb, dark = 0x293c4b, blush = 0xf4a1aa, tint = new T.Color(color).lerp(new T.Color(0xffffff), .13).getHex();
  const [bx, by, bz] = spec.body, cy = spec.y;
  /** 몸(타원체) 앞면 위의 z. 눈·입·볼을 몸 모양이 달라도 표면에 붙여요. */
  const front = (x: number, y: number) => bz * Math.sqrt(Math.max(.04, 1 - (x / bx) ** 2 - ((y - cy) / by) ** 2));
  const torso = ball(kind === 7 ? 0xfff4ee : tint, 0, cy, 0, bx, by, bz); torso.name = 'soft-body';
  // 배: 몸보다 조금 작은 크림색 판. 꿀벌은 배 대신 줄무늬.
  if (kind !== 4) ball(cream, 0, cy - by * .32, front(0, cy - by * .32) - .12, bx * .62, by * .5, .16);

  // 발
  if (spec.feet === 'round') for (const side of [-1, 1]) { const foot = ball(color, side * bx * .62, .15, .16, .26, .16, .32); foot.userData.monsterFoot = side; ball(cream, side * bx * .63, .19, .38, .13, .06, .07); }
  if (spec.feet === 'long') for (const side of [-1, 1]) { const foot = ball(tint, side * .32, .12, .26, .18, .12, .42); foot.userData.monsterFoot = side; ball(0xf8b5d2, side * .32, .16, .6, .1, .05, .07); }
  if (spec.feet === 'legs') for (const [x, z] of [[-.3, .3], [.3, .3], [-.3, -.3], [.3, -.3]]) { const leg = ball(kind === 7 ? 0x6e5a64 : color, x, .15, z * bz * 1.25, .13, .2, .13); leg.userData.monsterFoot = x * z > 0 ? 1 : -1; }
  if (spec.feet === 'roots') for (const side of [-1, 1]) {
    const fork = put(ROOT_FORK(kit.cone), 0x8d6a44, side * .36, .17, .08, .85, .85, 1);
    fork.name = 'forked-root'; fork.userData.monsterFoot = side;
  }

  // 눈
  const ey = cy + spec.eyeY, g = spec.gap;
  for (const side of [-1, 1]) {
    const x = side * g, z = front(x, ey), firstEyePart = body.children.length;
    if (spec.eyes === 'round' || spec.eyes === 'determined') {
      ball(0xfffaf0, x, ey, z - .04, .15, .18, .09); ball(dark, x - side * .015, ey - .005, z + .03, .096, .126, .05);
      ball(0xffffff, x - side * .015 - .025, ey + .045, z + .07, .037, .044, .016); ball(0x87c8df, x - side * .015 + .024, ey - .045, z + .07, .023, .025, .014);
      if (spec.eyes === 'determined') box(0x5a3b28, x, ey + .19, z - .02, .17, .045, .04, side * .38); // 다부진 눈썹
    } else if (spec.eyes === 'bead') {
      ball(dark, x, ey, z, .085, .11, .05); ball(0xffffff, x - .022, ey + .04, z + .045, .03, .036, .014);
    } else if (spec.eyes === 'sparkle') {
      ball(dark, x, ey, z - .01, .12, .145, .06); ball(0xffffff, x - .035, ey + .05, z + .05, .045, .05, .016); ball(0xffffff, x + .035, ey - .04, z + .05, .022, .024, .012); ball(0xffd86b, x + .03, ey + .055, z + .05, .018, .018, .01);
    } else if (spec.eyes === 'sleepy') {
      box(dark, x, ey, z, .16, .035, .04, side * -.12); box(dark, x + side * .07, ey + .025, z - .01, .04, .03, .03, side * .5); // 졸린 반달(—)
    } else if (spec.eyes === 'smile') {
      box(dark, x - .04, ey, z, .1, .032, .04, .62); box(dark, x + .04, ey, z, .1, .032, .04, -.62); // 웃는 눈(^)
    } else if (spec.eyes === 'slit') {
      ball(0xd8f07a, x, ey, z - .03, .13, .15, .08); ball(dark, x, ey, z + .03, .026, .12, .04); ball(0xffffff, x - .04, ey + .05, z + .05, .026, .03, .012);
    } else {
      ball(dark, x, ey, z, .055, .06, .04); ball(0xffffff, x - .015, ey + .02, z + .03, .018, .018, .01);
    }
    const eyeParts = body.children.slice(firstEyePart), eye = new T.Group();
    eye.name = 'expressive-eye'; eye.position.set(x, ey, z);
    for (const part of eyeParts) { part.position.sub(eye.position); eye.add(part); }
    eye.userData.monsterEye = side; body.add(eye);
    // Closed lids replace the entire eye, including whites and glints.
    const lid = box(dark, x, ey, z + .08, .19, .035, .035, side * -.12);
    lid.name = 'closed-lid'; lid.userData.monsterLid = side; lid.visible = false;
    if (spec.cheeks) ball(blush, side * (g + .16), ey - .17, front(side * (g + .16), ey - .17) - .02, .11, .055, .04);
  }

  // 입
  const my = ey - .2, mz = front(0, my);
  if (spec.mouth === 'o') ball(0x8a3d4a, 0, my, mz, .045, .05, .03);
  else if (spec.mouth === 'dot') { ball(dark, 0, my + .02, mz, .05, .035, .026); }
  else if (spec.mouth === 'teeth') { ball(dark, 0, my + .04, mz, .05, .03, .026); box(0xffffff, -.025, my - .03, mz, .045, .07, .03); box(0xffffff, .025, my - .03, mz, .045, .07, .03); }
  else if (spec.mouth === 'flat') box(dark, 0, my, mz, .13, .03, .03);
  else if (spec.mouth === 'smile') { box(dark, -.035, my, mz, .07, .028, .03, -.45); box(dark, .035, my, mz, .07, .028, .03, .45); }
  else if (spec.mouth === 'cat') { ball(0xf6b6b0, 0, my + .05, mz + .01, .04, .028, .02); box(dark, -.04, my, mz, .07, .026, .03, -.5); box(dark, .04, my, mz, .07, .026, .03, .5); }
  else { ball(0x8a3d4a, 0, my - .02, mz - .02, .14, .08, .05); ball(0xff9fb4, 0, my - .045, mz, .08, .035, .03); } // 활짝 웃는 입

  // 종마다 특징 하나
  if (kind === 0) { // 새싹: 두 잎 볏 + 작은 줄기
    put(kit.cone, 0x5e9e4f, 0, cy + by + .1, -.02, .04, .2, .04);
    for (const side of [-1, 1]) { const leaf = ball(side < 0 ? 0x328e6b : 0x9ce678, side * .2, cy + by + .2, -.03, .22, .42, .085); leaf.rotation.z = -side * .7; leaf.userData.monsterLeaf = side; ball(0xdaf7a3, side * .17, cy + by + .2, .04, .03, .25, .02).rotation.z = -side * .7; }
  } else if (kind === 1) { // 버섯: 넓은 갓과 크림 점
    const capY = cy + by * .98;
    ball(0xc85a7a, 0, capY, -.04, 1.2, .24, .9).userData.monsterCap = true; ball(0xf2829c, 0, capY + .2, -.04, 1.04, .38, .8);
    for (const [x, y, z] of [[-.44, .36, .34], [.36, .44, .2], [.02, .52, -.2], [-.12, .3, .56], [.5, .26, .4]]) ball(cream, x, capY + y - .1, z, .14, .045, .12);
  } else if (kind === 2) { // 토끼: 긴 귀 + 솜꼬리
    for (const side of [-1, 1]) {
      const long = side > 0, height = long ? .78 : .5, tilt = long ? -.12 : .52;
      const ear = ball(tint, side * .27, cy + by + height * .66, -.08, .17, height, .14);
      ear.rotation.z = tilt; ear.userData.monsterEar = side;
      const inner = ball(0xf8b5d2, side * .27, cy + by + height * .66, .03, .08, height * .72, .03);
      inner.rotation.z = tilt; inner.userData.monsterEar = side;
    }
    ball(0xffffff, 0, cy - by * .45, -bz - .04, .2).userData.monsterTail = true;
  } else if (kind === 3) { // 도토리: 모자 + 꼭지 + 뾰족한 아래
    ball(0x82583d, 0, cy + by * .72, -.04, bx * 1.12, .25, bz * 1.06); ball(0xa8794b, 0, cy + by * .92, -.04, bx * .9, .25, bz * .85);
    const stem = put(kit.cone, 0x79513b, .05, cy + by + .3, -.04, .09, .34, .09); stem.rotation.z = -.35;
    for (let i = 0; i < 7; i++) ball(0xcda170, -.46 + i * .153, cy + by * .74, front(-.46 + i * .153, cy + by * .6) + .02, .06, .05, .03);
    const tip = put(kit.cone, tint, 0, .3, .05, .52, .58, .48); tip.rotation.x = Math.PI;
  } else if (kind === 4) { // 꿀벌: 줄무늬·더듬이·날개·침
    for (const y of [-.08, -.3]) { const r = Math.sqrt(1 - (y / by) ** 2) * 1.02; ball(0x6b4f33, 0, cy + y, 0, bx * r, .065, bz * r); } // 몸 둘레에 딱 붙는 줄무늬
    for (const side of [-1, 1]) {
      const wing = ball(0xdaefff, side * .58, cy + .36, -.16, .36, .2, .07); wing.rotation.z = side * .5; wing.userData.monsterWing = side;
      const stalk = put(kit.cone, 0x6b4f33, side * .16, cy + by + .1, .05, .025, .22, .025); stalk.rotation.z = -side * .3; ball(0xffde8b, side * .22, cy + by + .22, .07, .07);
    }
    const sting = put(kit.cone, 0x6b4f33, .52, cy - .24, -.3, .15, .65, .15); sting.rotation.z = Math.PI / 2 + .35; sting.name = 'bee-stinger';
  } else if (kind === 5) { // 여우: 뾰족 귀·주둥이·크림 끝 큰 꼬리
    for (const side of [-1, 1]) { const ear = put(kit.cone, tint, side * .3, cy + by + .15, -.06, .2, .4, .17); ear.rotation.z = -side * .22; ear.userData.monsterEar = side; put(kit.cone, 0xffd9c4, side * .3, cy + by + .15, .05, .1, .25, .03).rotation.z = -side * .22; }
    ball(cream, 0, ey - .14, front(0, ey - .14) - .04, .2, .13, .2); ball(dark, 0, ey - .1, front(0, ey - .1) + .14, .05, .04, .035);
    const tail = put(FOX_FAN(kit.cone), color, .38, cy - .23, -bz * .85, 1, 1, 1);
    tail.name = 'fan-tail'; tail.userData.monsterTail = true;
    const tip = put(FOX_FAN(kit.cone), cream, .76, cy + .23, -bz * .85 + .19, .45, .45, .25);
    tip.userData.monsterTail = true;
  } else if (kind === 6) { // 고양이: 작은 둥근 귀·수염·세운 꼬리
    for (const side of [-1, 1]) {
      const ear = put(kit.cone, tint, side * .36, cy + by - .02, -.04, .18, .26, .15); ear.rotation.z = -side * .45; ear.userData.monsterEar = side; put(kit.cone, 0xffd9c4, side * .36, cy + by - .02, .05, .09, .16, .03).rotation.z = -side * .45;
      for (const tilt of [-.12, .12]) box(0x6d5a50, side * (g + .2), ey - .2 + tilt * .4, front(side * (g + .2), ey - .2) + .01, .2, .014, .014, side * tilt);
    }
    const tail = put(CAT_HOOK(kit.cone), color, .78, cy - .4, -bz * .72, .85, 1, 1);
    tail.name = 'hook-tail'; tail.userData.monsterTail = true;
  } else if (kind === 7) { // 구름양: 몸을 감싸는 몽실 털 + 늘어진 귀
    for (const [x, y, radius] of [[-.48, .43, .32], [0, .66, .38], [.48, .43, .32]]) {
      const wool = ball(0xfff4ee, x, cy + y, -.04, radius, radius, .36); wool.name = 'wool-peak';
    }
    for (const side of [-1, 1]) { ball(0xfff4ee, side * bx * .95, cy - .05, -.05, .24, .26, .26); const ear = ball(0xf2a7cb, side * (bx * .9), ey + .02, .12, .16, .07, .1); ear.rotation.z = side * .5; ear.userData.monsterEar = side; }
    ball(0xf7d7c8, 0, ey - .08, front(0, ey - .08) - .1, .34, .26, .16); // 얼굴 판
  } else { // 별왕관: 별 다섯 갈래 왕관 + 작은 팔
    const crown = put(STAR_CROWN(kit.cone), 0xffd774, 0, cy + by + .43, -.09, 1, 1, 1);
    crown.name = 'five-point-crown'; crown.userData.monsterCrown = true;
    ball(0xfff6c8, -.05, cy + by + .48, .12, .08, .08, .03);
    for (const side of [-1, 1]) { const arm = ball(color, side * (bx + .06), cy + .02, .05, .15, .22, .14); arm.rotation.z = side * .7; arm.userData.monsterArm = side; }
  }
  const shadow = new T.Mesh(kit.circle, kit.material(0x40564b)); shadow.position.y = .025; shadow.rotation.x = -Math.PI / 2; shadow.scale.set(Math.max(.5, bx * .95), Math.max(.36, bz * .75), 1); root.add(shadow);
  root.userData.monsterDetails = [];
  body.traverse(o => { if (o.userData.monsterDetail) root.userData.monsterDetails.push(o); });
  for (const child of body.children) child.userData.restRotation = child.rotation.clone();
  root.userData.monsterShadow = shadow; body.userData.restScale = body.scale.clone(); return root;
}

export function animateMonster(root: T.Group, time: number, dt: number, reduced: boolean, state = 'idle', moving = false) {
  const body = root.userData.monsterBody as T.Group | undefined; if (!body) return;
  body.userData.restScale ??= body.scale.clone(); const base = body.userData.restScale as T.Vector3;
  const hit = Math.max(0, Number(root.userData.hitLife ?? 0) - dt); root.userData.hitLife = hit;
  const hard = root.userData.monsterKind === 3 || root.userData.monsterKind === 8;
  const compression = hard ? .12 : .25;
  // Clamp impact to its peak for 35 ms, including the very first hit frame.
  const impact = hit > .19 ? 1 : Math.sin(Math.min(1, hit / .19) * Math.PI / 2);
  const motion = root.userData.monsterMotion as MonsterMotion | undefined;
  const phase = time * (moving ? 10 : 3.1) + Number(root.userData.phase ?? 0), bounce = reduced ? 0 : Math.sin(phase);
  let squash = 1 + bounce * (moving ? .065 : .025), lift = reduced ? 0 : moving ? Math.abs(bounce) * .13 : bounce * .035, roll = reduced ? 0 : moving ? bounce * .06 : 0, yaw = 0, pitch = 0;
  // 종마다 고유한 움직임(줄인 움직임 설정이면 모두 멈춰요).
  if (!reduced && state !== 'telegraph' && hit <= 0) {
    const t = time + Number(root.userData.phase ?? 0);
    if (motion === 'sway') { roll = Math.sin(t * 2.2) * .1; }
    else if (motion === 'squish') { const s = Math.sin(t * 4.4); squash = 1 + s * .09; lift = Math.max(0, -s) * .02; }
    else if (motion === 'hop') { const c = (t * 1.6) % 1, air = c < .38 ? Math.sin(c / .38 * Math.PI) : 0; lift = air * .34; squash = air > 0 ? 1 + air * .08 : 1 - Math.sin(((c - .38) / .62) * Math.PI) * .07; }
    else if (motion === 'waddle') { roll = Math.sin(t * 5) * .13; lift = Math.abs(Math.sin(t * 5)) * .05; }
    else if (motion === 'hover') { lift = Math.sin(t * 3.4) * .12; roll = Math.sin(t * 1.7) * .05; }
    else if (motion === 'slink') { pitch = .1 + Math.sin(t * 2.6) * .05; lift = Math.abs(Math.sin(t * 2.6)) * .04; }
    else if (motion === 'tilt') { roll = Math.sin(t * 1.3) > .4 ? .16 : Math.sin(t * 1.3) < -.4 ? -.16 : Math.sin(t * 1.3) * .4; }
    else if (motion === 'float') { lift = .06 + Math.sin(t * 1.5) * .08; yaw = Math.sin(t * .9) * .12; }
    else if (motion === 'twirl') { yaw = Math.sin(t * 1.4) * .5; squash = 1 + Math.abs(Math.sin(t * 2.8)) * .05; }
    if (moving) { lift = Math.max(lift, Math.abs(bounce) * .1); }
  }
  if (state === 'telegraph') squash = reduced ? .92 : .84 + Math.sin(time * 10) * .015;
  if (hit > 0) { squash = reduced ? 1 : 1 - impact * compression; lift = 0; }
  const spread = 1 / Math.sqrt(squash); body.scale.set(base.x * spread, base.y * squash, base.z * spread);
  const kick = reduced ? 0 : Math.sin(Math.min(1, hit / .225) * Math.PI) * .25;
  body.position.set(Number(root.userData.kickX ?? 0) * kick, reduced ? 0 : lift, Number(root.userData.kickZ ?? 0) * kick);
  body.rotation.set(reduced ? 0 : pitch, reduced ? 0 : yaw, reduced ? 0 : hit > 0 ? Math.sin(hit * 30) * .12 : roll);
  const t = time;
  for (const child of body.children) {
    const rest = child.userData.restRotation as T.Euler | undefined;
    if (child.userData.monsterEye) {
      child.visible = hit <= 0;
      child.scale.y = state === 'telegraph' ? .32 : 1;
      child.rotation.z = state === 'telegraph' ? Number(child.userData.monsterEye) * -.18 : 0;
    }
    if (child.userData.monsterLid) child.visible = hit > 0;
    if (child.userData.monsterWing) child.rotation.z = Number(child.userData.monsterWing) * (.5 + (reduced ? 0 : Math.sin(time * 12) * .25));
    if (child.userData.monsterFoot) child.rotation.x = (rest?.x ?? 0) + (reduced || !moving ? 0 : Math.sin(phase + Number(child.userData.monsterFoot) * 1.57) * .35);
    if (child.userData.monsterTail) child.rotation.y = (rest?.y ?? 0) + (reduced ? 0 : Math.sin(time * (motion === 'slink' ? 6 : 4)) * (motion === 'slink' ? .45 : .25));
    if (child.userData.monsterEar && rest) child.rotation.z = rest.z + (reduced ? 0 : Math.sin(t * 3 + Number(child.userData.monsterEar)) * .06);
    if (child.userData.monsterLeaf && rest) child.rotation.z = rest.z + (reduced ? 0 : Math.sin(t * 2.2 + .6) * .12 * Number(child.userData.monsterLeaf));
    if (child.userData.monsterArm && rest) child.rotation.z = rest.z + (reduced ? 0 : Math.sin(t * 5.6) * .25 * Number(child.userData.monsterArm));
  }
}
