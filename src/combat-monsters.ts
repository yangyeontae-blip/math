import * as T from 'three';

type Kit = { sphere: T.BufferGeometry; cube: T.BufferGeometry; cone: T.BufferGeometry; circle: T.BufferGeometry; material: (color: number, opacity?: number) => T.Material; outline?: () => T.Material };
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
const STAR_CROWN = silhouette(Array.from({ length: 10 }, (_, i) => {
  const angle = Math.PI / 2 + i * Math.PI / 5, radius = i % 2 ? .27 : .6;
  return [Math.cos(angle) * radius, Math.sin(angle) * radius];
}));

/** 2.0 대표 외곽: 잎·꼬리·초승달처럼 종을 알아보게 하는 큰 조각(종이 오리기 한 장씩, 모든 몬스터가 같이 써요). */
const LEAF = silhouette([[0,0],[.2,.12],[.34,.36],[.36,.62],[.26,.86],[.1,1.02],[0,1.08],[-.1,1.02],[-.26,.86],[-.36,.62],[-.34,.36],[-.2,.12]]);
const PLUME = silhouette([[0,0],[.28,.06],[.6,.3],[.86,.66],[.96,1.02],[.86,1.36],[.6,1.58],[.3,1.62],[.06,1.5],[.3,1.36],[.46,1.1],[.42,.78],[.22,.46],[-.04,.24]]);
const CRESCENT = silhouette([
  ...Array.from({ length: 9 }, (_, i) => { const a = -1.75 + i * .5; return [Math.cos(a) * .6, .6 + Math.sin(a) * .6]; }),
  ...Array.from({ length: 9 }, (_, i) => { const a = 2.25 - i * .5; return [.2 + Math.cos(a) * .44, .66 + Math.sin(a) * .44]; }),
]);

/** Nine original rounded silhouettes. The caller owns the shared geometry/materials. */
export function monsterModel(type: number, color: number, kit: Kit) {
  const kind = ((type % 9) + 9) % 9, spec = MONSTER_SPECIES[kind];
  const root = new T.Group(), body = new T.Group(); root.add(body); root.userData.combatMonster = true; root.userData.monsterBody = body; root.userData.monsterKind = kind; root.userData.monsterMotion = spec.motion;
  const put = (g: T.BufferGeometry, c: number, x: number, y: number, z: number, sx: number, sy = sx, sz = sx, opacity = 1) => { const m = new T.Mesh(g, opacity < 1 ? kit.material(c, opacity) : kit.material(c)); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = opacity >= 1 && Math.max(sx,sy,sz) > .25; m.userData.monsterDetail = Math.max(sx,sy,sz) < .075; body.add(m); return m; };
  const ball = (c: number, x: number, y: number, z: number, sx: number, sy = sx, sz = sx) => put(kit.sphere, c, x, y, z, sx, sy, sz);
  const box = (c: number, x: number, y: number, z: number, sx: number, sy: number, sz: number, rz = 0) => { const m = put(kit.cube, c, x, y, z, sx, sy, sz); m.rotation.z = rz; return m; };
  // 크레용 윤곽: 큰 조각만 뒤집힌 껍질 한 겹(같은 도형·같은 재질을 모두가 같이 써요). 작은 장식에는 붙이지 않아요.
  const inkFlags = ['monsterEar', 'monsterTail', 'monsterLeaf', 'monsterCap', 'monsterArm', 'monsterFoot', 'monsterWing'];
  // 윤곽은 모델을 다 만든 뒤(회전·표시가 정해진 뒤) 한 번에 맞춰요.
  const inks: [T.Mesh, T.Mesh, number][] = [];
  const ink = (m: T.Mesh, grow = 1.08) => {
    // 발·앞발·뿌리 같은 작은 조각(굵기 1.12)은 윤곽 없이 둬요: 그리기 횟수를 아끼고 선이 뭉개지지 않게.
    if (!kit.outline || grow >= 1.11) return m;
    const o = new T.Mesh(m.geometry, kit.outline()); o.userData.monsterInk = true; o.castShadow = false; body.add(o); inks.push([m, o, grow]); return m;
  };
  const syncInks = () => { for (const [m, o, grow] of inks) {
    // 굵기는 비율이 아니라 같은 두께(.045)로 더해요: 납작한 타원도 한쪽만 두꺼워지지 않아요.
    m.geometry.computeBoundingBox(); const box = m.geometry.boundingBox!, half = box.getSize(new T.Vector3()).multiplyScalar(.5), c = box.getCenter(new T.Vector3());
    const line = .045, k = new T.Vector3(1 + line / Math.max(.02, half.x * Math.abs(m.scale.x)), 1 + line / Math.max(.02, half.y * Math.abs(m.scale.y)), 1 + line / Math.max(.02, half.z * Math.abs(m.scale.z)));
    o.position.copy(m.position); o.rotation.copy(m.rotation); o.scale.copy(m.scale).multiply(k);
    // 원점이 가운데가 아닌 조각(잎·꼬리)은 가운데를 기준으로 부풀려야 테두리가 한쪽으로 쏠리지 않아요.
    o.position.add(c.clone().multiply(m.scale).sub(c.clone().multiply(o.scale)).applyEuler(m.rotation));
    for (const flag of inkFlags) if (m.userData[flag] !== undefined) o.userData[flag] = m.userData[flag];
  } };
  const cream = 0xffedcb, dark = 0x293c4b, blush = 0xf4a1aa, tint = new T.Color(color).lerp(new T.Color(0xffffff), .13).getHex(), deep = new T.Color(color).lerp(new T.Color(0x624739), .35).getHex();
  const [bx, by, bz] = spec.body, cy = spec.y;
  /** 몸(타원체) 앞면 위의 z. 눈·입·볼을 몸 모양이 달라도 표면에 붙여요. */
  const front = (x: number, y: number) => bz * Math.sqrt(Math.max(.04, 1 - (x / bx) ** 2 - ((y - cy) / by) ** 2));
  const torso = ink(ball(kind === 7 ? 0xfff4ee : tint, 0, cy, 0, bx, by, bz), 1.06); torso.name = 'soft-body';
  // 배: 몸보다 조금 작은 크림색 판. 꿀벌은 배 대신 줄무늬.
  if (kind !== 4) ball(cream, 0, cy - by * .32, front(0, cy - by * .32) - .12, bx * .62, by * .5, .16);

  // 발
  if (spec.feet === 'round') for (const side of [-1, 1]) { const foot = ball(color, side * bx * .62, .15, .16, .26, .16, .32); foot.userData.monsterFoot = side; ink(foot, 1.12); ball(cream, side * bx * .63, .19, .38, .13, .06, .07); }
  if (spec.feet === 'long') for (const side of [-1, 1]) { const foot = ball(tint, side * .32, .12, .26, .18, .12, .42); foot.userData.monsterFoot = side; ink(foot, 1.12); ball(0xf8b5d2, side * .32, .16, .6, .1, .05, .07); }
  if (spec.feet === 'legs') for (const [x, z] of [[-.3, .3], [.3, .3], [-.3, -.3], [.3, -.3]]) { const leg = ball(kind === 7 ? 0x6e5a64 : color, x, .15, z * bz * 1.25, .13, .2, .13); leg.userData.monsterFoot = x * z > 0 ? 1 : -1; }
  if (spec.feet === 'roots') for (const [side, spread] of [[-1, 1], [1, 1], [0, .6]] as const) {
    // 통통한 뿌리 세 갈래: 끝이 둥근 고구마 모양
    const root3 = ball(0x9a7048, side * .34, .14, side ? .06 : -.26, .2, .14, .34 * spread); root3.rotation.y = side * .7; root3.rotation.x = .25; root3.name = 'plump-root'; root3.userData.monsterFoot = side || 1; ink(root3, 1.12);
    ball(0xc89a68, side * .52, .1, side ? .3 : -.52, .07, .06, .1);
  }

  // 눈(깜빡임은 눈 묶음의 세로 크기로)
  const ey = cy + spec.eyeY, g = spec.gap;
  for (const side of [-1, 1]) {
    const x = side * g, z = front(x, ey), firstEyePart = body.children.length;
    if (spec.eyes === 'round' || spec.eyes === 'determined') {
      ball(0xfffaf0, x, ey, z - .04, .15, .18, .09); ball(dark, x - side * .015, ey - .005, z + .03, .096, .126, .05);
      ball(0xffffff, x - side * .015 - .025, ey + .045, z + .07, .037, .044, .016); ball(0x87c8df, x - side * .015 + .024, ey - .045, z + .07, .023, .025, .014);
      if (spec.eyes === 'determined') box(0x5a3b28, x, ey + .19, z - .02, .17, .045, .04, side * .38); // 다부진 눈썹
    } else if (spec.eyes === 'bead') {
      ball(dark, x, ey, z, .095, .12, .05); ball(0xffffff, x - .022, ey + .045, z + .045, .034, .04, .014);
    } else if (spec.eyes === 'sparkle') {
      ball(dark, x, ey, z - .01, .13, .155, .06); ball(0xffffff, x - .035, ey + .05, z + .05, .048, .054, .016); ball(0xffffff, x + .035, ey - .04, z + .05, .024, .026, .012); ball(0xffd86b, x + .03, ey + .055, z + .05, .018, .018, .01);
    } else if (spec.eyes === 'sleepy') {
      box(dark, x, ey, z, .16, .035, .04, side * -.12); box(dark, x + side * .07, ey + .025, z - .01, .04, .03, .03, side * .5); // 졸린 반달(—)
    } else if (spec.eyes === 'smile') {
      box(dark, x - .04, ey, z, .1, .032, .04, .62); box(dark, x + .04, ey, z, .1, .032, .04, -.62); // 웃는 눈(^)
    } else if (spec.eyes === 'slit') {
      ball(0xd8f07a, x, ey, z - .03, .14, .16, .08); ball(dark, x, ey, z + .03, .028, .13, .04); ball(0xffffff, x - .04, ey + .05, z + .05, .026, .03, .012);
    } else {
      ball(dark, x, ey, z, .06, .066, .04); ball(0xffffff, x - .015, ey + .02, z + .03, .018, .018, .01);
    }
    const eyeParts = body.children.slice(firstEyePart), eye = new T.Group();
    eye.name = 'expressive-eye'; eye.position.set(x, ey, z);
    for (const part of eyeParts) { part.position.sub(eye.position); eye.add(part); }
    eye.userData.monsterEye = side; body.add(eye);
    // 맞았을 때: 눈 대신 질끈 감은 > < 모양
    const hurt = new T.Group(); hurt.name = 'hurt-eye'; hurt.position.set(x, ey, z + .08); hurt.userData.monsterLid = side; hurt.visible = false;
    for (const [dy, rz] of [[.035, side * .55], [-.035, -side * .55]]) { const stroke = new T.Mesh(kit.cube, kit.material(dark)); stroke.position.set(0, dy, 0); stroke.scale.set(.15, .036, .036); stroke.rotation.z = rz; hurt.add(stroke); }
    body.add(hurt);
    // 공격 준비: 안쪽으로 내려간 성난 눈썹
    const brow = box(0x4a3328, x - side * .01, ey + .21, z + .02, .18, .05, .04, side * .45); brow.name = 'angry-brow'; brow.userData.monsterBrow = side; brow.visible = false;
    if (spec.cheeks) ball(blush, side * (g + .16), ey - .17, front(side * (g + .16), ey - .17) - .02, .11, .055, .04);
  }

  // 입: 평소·공격 준비(크게 벌림)·맞음(오므림) 세 표정
  const my = ey - .2, mz = front(0, my), firstMouthPart = body.children.length;
  if (spec.mouth === 'o') ball(0x8a3d4a, 0, my, mz, .045, .05, .03);
  else if (spec.mouth === 'dot') { ball(dark, 0, my + .02, mz, .05, .035, .026); }
  else if (spec.mouth === 'teeth') { ball(dark, 0, my + .04, mz, .05, .03, .026); box(0xffffff, -.025, my - .03, mz, .045, .07, .03); box(0xffffff, .025, my - .03, mz, .045, .07, .03); }
  else if (spec.mouth === 'flat') box(dark, 0, my, mz, .13, .03, .03);
  else if (spec.mouth === 'smile') { box(dark, -.035, my, mz, .07, .028, .03, -.45); box(dark, .035, my, mz, .07, .028, .03, .45); }
  else if (spec.mouth === 'cat') { ball(0xf6b6b0, 0, my + .05, mz + .01, .04, .028, .02); box(dark, -.04, my, mz, .07, .026, .03, -.5); box(dark, .04, my, mz, .07, .026, .03, .5); }
  else { ball(0x8a3d4a, 0, my - .02, mz - .02, .14, .08, .05); ball(0xff9fb4, 0, my - .045, mz, .08, .035, .03); } // 활짝 웃는 입
  const mouth = new T.Group(); mouth.name = 'mouth'; mouth.userData.monsterMouth = true;
  for (const part of body.children.slice(firstMouthPart)) mouth.add(part); body.add(mouth);
  const roar = new T.Group(); roar.name = 'roar-mouth'; roar.userData.monsterRoar = true; roar.visible = false; roar.position.set(0, my - .02, mz);
  for (const [c, y, sx, sy, z] of [[0x5a2233, 0, .13, .11, 0], [0xff8fa6, -.045, .08, .04, .02], [0xffffff, .065, .1, .025, .015]] as const) { const m = new T.Mesh(kit.sphere, kit.material(c)); m.position.set(0, y, z); m.scale.set(sx, sy, .04); roar.add(m); }
  body.add(roar);
  const ouch = new T.Group(); ouch.name = 'ouch-mouth'; ouch.userData.monsterOuch = true; ouch.visible = false; ouch.position.set(0, my, mz);
  { const m = new T.Mesh(kit.sphere, kit.material(0x5a2233)); m.scale.set(.05, .07, .03); ouch.add(m); }
  body.add(ouch);

  // 종마다 대표 부위(2.0: 크게 과장해 검은 실루엣만으로도 알아봐요)
  if (kind === 0) { // 새싹: 몸보다 넓게 펼친 큰 이파리 두 장
    put(kit.cone, 0x5e9e4f, 0, cy + by + .08, -.02, .05, .24, .05);
    for (const side of [-1, 1]) {
      const leaf = ink(put(LEAF(kit.cone), side < 0 ? 0x4f9a5a : 0x8fd46c, side * .04, cy + by + .14, -.1, .92, .88, .55), 1.07);
      leaf.rotation.z = -side * 1.18; leaf.userData.monsterLeaf = side; leaf.name = 'big-leaf';
      const vein = box(0xdaf7a3, side * .42, cy + by + .36, .02, .62, .026, .02, side * .39); vein.userData.monsterLeaf = side;
    }
  } else if (kind === 1) { // 버섯: 넓은 갓 + 물감 반점 + 주름진 아랫면
    const capY = cy + by * .98;
    const gill = put(kit.cone, 0xe8cfa6, 0, capY - .1, -.04, 1.26, .3, 1); gill.rotation.x = Math.PI; gill.name = 'gill-skirt';
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, ridge = box(0xb99272, Math.cos(a) * .62, capY - .19, Math.sin(a) * .5 - .04, .5, .022, .03); ridge.rotation.y = -a; ridge.userData.monsterDetail = true; }
    const cap = ink(ball(0xc85a7a, 0, capY, -.04, 1.34, .3, 1), 1.05); cap.userData.monsterCap = true; cap.name = 'wide-cap';
    ball(0xf2829c, 0, capY + .2, -.04, 1.12, .42, .86).userData.monsterCap = true;
    for (const [x, y, z, r] of [[-.5, .34, .38, .22], [.42, .42, .22, .16], [.02, .56, -.18, .26], [-.14, .3, .6, .12], [.62, .22, .42, .13], [-.72, .16, -.1, .15], [.3, .5, -.5, .14]]) ball(r > .2 ? 0xfff3e6 : cream, x, capY + y - .1, z, r, r * .34, r * .86);
    ball(0xffc0cf, -.3, capY + .48, .3, .3, .06, .22).userData.monsterDetail = true; // 번진 물감 얼룩
  } else if (kind === 2) { // 토끼: 서로 다른 각도의 긴 귀 + 솜뭉치 꼬리 + 앞발
    for (const side of [-1, 1]) {
      const long = side < 0, height = long ? .86 : .62, tilt = long ? .14 : -.42;
      const ear = ink(ball(tint, side * .24, cy + by + height * .62, -.08, .17, height, .14), 1.1);
      ear.rotation.z = tilt; ear.userData.monsterEar = side; ear.name = long ? 'tall-ear' : 'bent-ear';
      const inner = ball(0xf8b5d2, side * .24, cy + by + height * .62, .04, .08, height * .72, .03);
      inner.rotation.z = tilt; inner.userData.monsterEar = side;
      if (!long) { const tip = ball(tint, side * .62, cy + by + height * 1.12, -.06, .14, .3, .12); tip.rotation.z = -1.5; tip.userData.monsterEar = side; } // 꺾인 귀 끝
      const paw = ink(ball(cream, side * .17, cy - by * .42, front(side * .17, cy - by * .42) + .04, .12, .1, .12), 1.12); paw.userData.monsterArm = side; paw.name = 'front-paw';
    }
    const tail = ink(ball(0xffffff, 0, cy - by * .4, -bz - .08, .27), 1.08); tail.userData.monsterTail = true; tail.name = 'cotton-tail';
    for (const [x, y] of [[-.12, .1], [.13, .06], [0, -.12]]) ball(0xf4f0ea, x, cy - by * .4 + y, -bz - .22, .1).userData.monsterDetail = true;
  } else if (kind === 3) { // 도토리: 비스듬한 모자 + 큼직한 나뭇잎 목도리
    const cap = ink(ball(0x82583d, .08, cy + by * .74, -.04, bx * 1.22, .3, bz * 1.1), 1.05); cap.rotation.z = .2; cap.name = 'tilted-cap';
    const capTop = ball(0xa8794b, .14, cy + by * .96, -.04, bx * .92, .27, bz * .86); capTop.rotation.z = .26;
    const stem = put(kit.cone, 0x79513b, .32, cy + by + .3, -.04, .1, .38, .1); stem.rotation.z = -.75;
    for (let i = 0; i < 7; i++) ball(0xcda170, -.4 + i * .153, cy + by * .78 + i * .025, front(-.4 + i * .153, cy + by * .6) + .02, .06, .05, .03);
    const tip = put(kit.cone, tint, 0, .3, .05, .52, .58, .48); tip.rotation.x = Math.PI;
    const band = ball(0x6aa84f, 0, cy + by * .3, 0, bx * 1.04, .1, bz * 1.04); band.name = 'leaf-scarf';
    for (const [side, c, rz, s] of [[-1, 0x7cbc56, 2.1, .8], [1, 0xe09a45, -2.2, .7]] as const) {
      // 목도리 끝 잎 두 장: 얼굴을 가리지 않게 양옆으로 늘어져요.
      const scarf = put(LEAF(kit.cone), c, side * (bx * .78), cy + by * .32, front(side * bx * .78, cy + by * .3) - .12, s * .62, s, .35); scarf.rotation.z = rz; scarf.userData.monsterLeaf = side;
    }
  } else if (kind === 4) { // 꿀벌: 통통한 줄무늬 몸 + 반투명 쌍날개
    for (const y of [.08, -.12, -.32]) { const r = Math.sqrt(Math.max(0, 1 - (y / by) ** 2)) * 1.02; ball(0x6b4f33, 0, cy + y, 0, bx * r, .085, bz * r); }
    for (const side of [-1, 1]) for (const [up, sx, sy] of [[1, .5, .3], [0, .34, .2]] as const) {
      const wing = put(kit.sphere, 0xe6f6ff, side * (up ? .62 : .52), cy + (up ? .46 : .18), -.2, sx, sy, .05, .55); wing.rotation.z = side * (up ? .55 : -.15); wing.userData.monsterWing = side; wing.name = 'glass-wing';
      const rim = put(kit.sphere, 0xffffff, side * (up ? .62 : .52), cy + (up ? .46 : .18), -.23, sx * 1.06, sy * 1.08, .03, .3); rim.rotation.z = wing.rotation.z; rim.userData.monsterWing = side;
    }
    for (const side of [-1, 1]) { const stalk = put(kit.cone, 0x6b4f33, side * .16, cy + by + .1, .05, .025, .26, .025); stalk.rotation.z = -side * .3; ball(0xffde8b, side * .23, cy + by + .25, .07, .08); }
    const sting = put(kit.cone, 0x6b4f33, .55, cy - .26, -.3, .16, .7, .16); sting.rotation.z = Math.PI / 2 + .35; sting.name = 'bee-stinger';
  } else if (kind === 5) { // 여우: 몸 전체를 감싸는 풍성한 크림색 꼬리
    for (const side of [-1, 1]) { const ear = ink(put(kit.cone, tint, side * .3, cy + by + .17, -.06, .22, .46, .17), 1.1); ear.rotation.z = -side * .22; ear.userData.monsterEar = side; put(kit.cone, 0xffd9c4, side * .3, cy + by + .15, .05, .1, .28, .03).rotation.z = -side * .22; }
    ball(cream, 0, ey - .14, front(0, ey - .14) - .04, .2, .13, .2); ball(dark, 0, ey - .1, front(0, ey - .1) + .14, .05, .04, .035);
    // 꼬리가 몸 옆을 돌아 앞까지 감싸요(크림색 큰 깃털 모양 + 몸 색 밑동).
    const tail = put(PLUME(kit.cone), 0xfff0d8, .1, .1, -bz * .7, 1.25, 1.15, 1.3); tail.rotation.y = -.95; tail.name = 'wrap-tail'; tail.userData.monsterTail = true; ink(tail, 1.06);
    const root2 = put(PLUME(kit.cone), color, .08, .1, -bz * .7 - .02, .5, .46, 1.2); root2.rotation.y = -.95; root2.userData.monsterTail = true;
  } else if (kind === 6) { // 고양이: 초승달 꼬리 + 둥근 발 + 귀 끝 털
    for (const side of [-1, 1]) {
      const ear = ink(put(kit.cone, tint, side * .36, cy + by - .02, -.04, .2, .3, .15), 1.1); ear.rotation.z = -side * .45; ear.userData.monsterEar = side; put(kit.cone, 0xffd9c4, side * .36, cy + by - .02, .05, .09, .17, .03).rotation.z = -side * .45;
      const tuft = put(kit.cone, cream, side * .47, cy + by + .2, -.04, .05, .16, .05); tuft.rotation.z = -side * .6; tuft.userData.monsterEar = side; tuft.name = 'ear-tuft';
      for (const tilt of [-.12, .12]) box(0x6d5a50, side * (g + .2), ey - .2 + tilt * .4, front(side * (g + .2), ey - .2) + .01, .2, .014, .014, side * tilt);
      const paw = ink(ball(cream, side * .2, .14, front(side * .2, .4) + .12, .15, .11, .14), 1.12); paw.name = 'round-paw'; paw.userData.monsterFoot = side;
    }
    const tail = ink(put(CRESCENT(kit.cone), color, .5, cy - .5, -bz * .8, 1.05, 1.15, 1), 1.07);
    tail.name = 'crescent-tail'; tail.userData.monsterTail = true;
  } else if (kind === 7) { // 구름양: 몸을 감싸는 몽실 털 + 둥글게 말린 뿔
    for (const [x, y, radius] of [[-.56, .38, .34], [-.3, .66, .36], [.06, .76, .4], [.4, .64, .36], [.62, .36, .32], [0, .2, .3]]) {
      const wool = ink(ball(0xfff4ee, x, cy + y, -.06 - (y < .3 ? .3 : 0), radius, radius, .38), 1.06); wool.name = 'wool-peak';
    }
    for (const side of [-1, 1]) {
      ink(ball(0xfff4ee, side * bx * .98, cy - .05, -.05, .28, .3, .3), 1.06); const ear = ball(0xf2a7cb, side * (bx * .9), ey + .02, .12, .16, .07, .1); ear.rotation.z = side * .5; ear.userData.monsterEar = side;
      for (let i = 0; i < 3; i++) { const a = i * 1.9; ball(0xe2c08a, side * (bx * .62 + Math.cos(a) * .12), ey + .26 + Math.sin(a) * .12, .02 - i * .03, .1 - i * .018); } // 말린 뿔
    }
    ball(0xf7d7c8, 0, ey - .08, front(0, ey - .08) - .1, .34, .26, .16); // 얼굴 판
  } else { // 별왕관: 큰 별 왕관 + 별 지팡이를 든 작은 팔
    const crown = ink(put(STAR_CROWN(kit.cone), 0xffd774, 0, cy + by + .5, -.09, 1.28, 1.28, 1), 1.06);
    crown.name = 'five-point-crown'; crown.userData.monsterCrown = true;
    for (let i = 0; i < 5; i++) { const a = Math.PI / 2 + i * Math.PI * 2 / 5; ball(i % 2 ? 0xff9fc6 : 0x9fe3ff, Math.cos(a) * .62, cy + by + .5 + Math.sin(a) * .62, .14, .07, .07, .04); }
    ball(0xfff6c8, -.05, cy + by + .55, .14, .1, .1, .03);
    for (const side of [-1, 1]) { const arm = ink(ball(color, side * (bx + .08), cy + .02, .05, .16, .24, .15), 1.1); arm.rotation.z = side * .7; arm.userData.monsterArm = side; }
    const wand = put(STAR_CROWN(kit.cone), 0xfff09a, bx + .3, cy + .5, .1, .4, .4, .7); wand.userData.monsterArm = 1; wand.name = 'star-wand';
  }
  syncInks();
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
  // 공격 준비: 몸을 뒤로 젖히고 웅크리며 떨어요(눈썹·벌린 입은 아래에서).
  if (state === 'telegraph') { squash = reduced ? .92 : .84 + Math.sin(time * 10) * .015; pitch = -.2; roll = Math.sin(time * 38) * .035; lift = 0; }
  if (hit > 0) { squash = reduced ? 1 : 1 - impact * compression; lift = 0; }
  const spread = 1 / Math.sqrt(squash); body.scale.set(base.x * spread, base.y * squash, base.z * spread);
  const kick = reduced ? 0 : Math.sin(Math.min(1, hit / .225) * Math.PI) * .25;
  body.position.set(Number(root.userData.kickX ?? 0) * kick, reduced ? 0 : lift, Number(root.userData.kickZ ?? 0) * kick);
  body.rotation.set(reduced ? 0 : pitch, reduced ? 0 : yaw, reduced ? 0 : hit > 0 ? Math.sin(hit * 30) * .12 : roll);
  const t = time;
  // 눈 깜빡임: 몬스터마다 다른 박자로 3~4초에 한 번, 0.12초 동안.
  const blink = !reduced && state !== 'telegraph' && ((time + Number(root.userData.phase ?? 0) * 1.37) % (3.1 + (Number(root.userData.monsterKind ?? 0) % 3) * .35)) < .12;
  for (const child of body.children) {
    const rest = child.userData.restRotation as T.Euler | undefined;
    if (child.userData.monsterEye) {
      child.visible = hit <= 0;
      child.scale.y = state === 'telegraph' ? .55 : blink ? .12 : 1;
      child.rotation.z = state === 'telegraph' ? Number(child.userData.monsterEye) * -.18 : 0;
    }
    if (child.userData.monsterLid) child.visible = hit > 0;
    if (child.userData.monsterBrow) child.visible = hit <= 0 && state === 'telegraph';
    if (child.userData.monsterMouth) child.visible = hit <= 0 && state !== 'telegraph';
    if (child.userData.monsterRoar) { child.visible = hit <= 0 && state === 'telegraph'; child.scale.y = reduced ? 1 : 1 + Math.abs(Math.sin(time * 9)) * .25; }
    if (child.userData.monsterOuch) child.visible = hit > 0;
    if (child.userData.monsterWing) child.rotation.z = (rest?.z ?? 0) + Number(child.userData.monsterWing) * (reduced ? 0 : Math.sin(time * 26) * .22);
    if (child.userData.monsterFoot) child.rotation.x = (rest?.x ?? 0) + (reduced || !moving ? 0 : Math.sin(phase + Number(child.userData.monsterFoot) * 1.57) * .35);
    if (child.userData.monsterTail) child.rotation.y = (rest?.y ?? 0) + (reduced ? 0 : Math.sin(time * (motion === 'slink' ? 6 : 4)) * (motion === 'slink' ? .45 : .25));
    if (child.userData.monsterEar && rest) child.rotation.z = rest.z + (reduced ? 0 : Math.sin(t * 3 + Number(child.userData.monsterEar)) * .06);
    if (child.userData.monsterLeaf && rest) child.rotation.z = rest.z + (reduced ? 0 : Math.sin(t * 2.2 + .6) * .12 * Number(child.userData.monsterLeaf));
    if (child.userData.monsterArm && rest) child.rotation.z = rest.z + (reduced ? 0 : Math.sin(t * 5.6) * .25 * Number(child.userData.monsterArm));
  }
}
