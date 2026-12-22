// 내 농장 3D 그림: 한 그루를 색이 칠해진 도형 하나로 합쳐 두고, 같은 모습의 나무를 InstancedMesh로 한 번에 그려요.
import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

type Part = T.BufferGeometry;
export type TreeLook = 'sprout' | 'leafy' | 'ripe';
/** 도형에 색을 입히고 자리로 옮겨요. 합칠 수 있게 색인 없는 모양으로 바꿔요. */
function part(source: T.BufferGeometry, color: number, x: number, y: number, z: number, scale: number | [number, number, number] = 1, turn: [number, number, number] = [0, 0, 0]): Part {
  const g = source.index ? source.toNonIndexed() : source.clone(); source.dispose();
  g.deleteAttribute('uv');
  const s = typeof scale === 'number' ? new T.Vector3(scale, scale, scale) : new T.Vector3(...scale);
  g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(...turn)), s));
  const c = new T.Color(color), n = g.getAttribute('position').count, colors = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) colors.set([c.r, c.g, c.b], i * 3);
  g.setAttribute('color', new T.BufferAttribute(colors, 3));
  return g;
}
function merge(parts: Part[]) { const g = mergeGeometries(parts)!; parts.forEach(p => p.dispose()); g.computeBoundingSphere(); return g; }
const stick = (r1: number, r2: number, h: number, sides = 7) => new T.CylinderGeometry(r1, r2, h, sides);
/** 넓은 농장과 가벼운 화면에서는 같은 모습을 더 적은 면으로 그려요. */
let simple = false;
const puff = (r: number) => new T.IcosahedronGeometry(r, r > .3 ? simple ? 1 : 2 : simple ? 0 : 1);
const bead = (r: number) => simple ? new T.SphereGeometry(r, 6, 4) : new T.SphereGeometry(r, 7, 5);
const cube = (w: number, h: number, d: number) => new T.BoxGeometry(w, h, d);
/** 열매가 달리는 자리: 앞쪽(화면 쪽)에 더 많이 두어 멀리서도 보여요. */
const ring = (n: number, radius: number, y: number, wave = .16): [number, number, number][] => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2 + .35; return [Math.sin(a) * radius, y + (i % 2 ? wave : -wave), Math.cos(a) * radius]; });

function walnut(ripe: boolean): Part[] {
  // 굵은 줄기가 둘로 갈라지고 짙은 잎이 옆으로 넓게 퍼져요.
  const p = [part(stick(.2, .3, 1), 0x7d6a58, 0, .5, 0), part(stick(.11, .16, .8), 0x7d6a58, -.3, 1.15, 0, 1, [0, 0, .65]), part(stick(.11, .16, .8), 0x7d6a58, .3, 1.15, 0, 1, [0, 0, -.65]),
    part(puff(.72), 0x64834a, -.5, 1.65, .05, [1.1, .82, 1]), part(puff(.72), 0x6d8d4d, .5, 1.62, -.05, [1.1, .82, 1]), part(puff(.7), 0x86a45c, 0, 2.05, -.05, [1.2, .72, 1])];
  if (ripe) for (const [x, y, z] of [...ring(8, 1.02, 1.55), ...ring(4, .72, 2.18, .06)]) p.push(part(bead(.17), 0xc08a4c, x, y, z * .9, [1, 1.1, 1]), part(new T.TorusGeometry(.165, .025, 3, 8), 0x7f5530, x, y, z * .9, 1, [0, Math.atan2(x, z) + Math.PI / 2, 0]));
  return p;
}
function apple(ripe: boolean): Part[] {
  // 동글동글한 밝은 초록 나무에 커다란 빨간 사과.
  const p = [part(stick(.13, .2, 1.1), 0x91694a, 0, .55, 0), part(puff(.92), 0x7fb458, 0, 1.75, 0, [1, .95, 1]), part(puff(.58), 0x9ccb6c, -.28, 2.2, .12), part(puff(.46), 0x8fc162, .42, 2.05, .25)];
  if (ripe) for (const [x, y, z] of [...ring(7, .9, 1.55, .2), ...ring(4, .62, 2.3, .08)]) p.push(part(bead(.2), 0xe0483c, x, y, z), part(stick(.02, .02, .14, 4), 0x6b4a30, x, y + .22, z));
  return p;
}
function cherry(ripe: boolean): Part[] {
  // 가는 붉은 줄기, 우산처럼 층진 잎과 분홍 꽃, 쌍둥이 체리.
  const p = [part(stick(.09, .15, 1.7), 0x8a5548, 0, .85, 0), part(puff(.95), 0x9dc987, 0, 1.6, 0, [1.08, .36, 1.08]), part(puff(.68), 0xb2d79a, 0, 2.12, 0, [1, .42, 1]), part(puff(.36), 0xc6e3ad, 0, 2.5, 0, [1, .6, 1])];
  for (const [x, y, z] of [...ring(7, .82, 1.86, .03), ...ring(4, .48, 2.4, .02)]) p.push(part(puff(.17), 0xf6bfd0, x, y, z, [1, .7, 1]));
  if (ripe) for (const [x, y, z] of ring(8, .93, 1.24, .05)) p.push(part(stick(.015, .015, .3, 3), 0x6d8a3e, x - .06, y + .17, z, 1, [0, 0, -.25]), part(stick(.015, .015, .3, 3), 0x6d8a3e, x + .06, y + .17, z, 1, [0, 0, .25]), part(bead(.13), 0xc11f48, x - .12, y, z), part(bead(.13), 0xd4315a, x + .12, y - .03, z));
  return p;
}
function pear(ripe: boolean): Part[] {
  // 촛불처럼 위로 뾰족한 연둣빛 나무에 반짝이는 황금 배.
  const p = [part(stick(.13, .2, .9), 0xa07a4e, 0, .45, 0), part(puff(.8), 0xa3bb55, 0, 1.4, 0, [1, .9, 1]), part(puff(.62), 0xb8cc65, 0, 2.05, 0, [1, 1, 1]), part(puff(.4), 0xcddc82, 0, 2.68, 0, [.9, 1.25, .9])];
  if (ripe) for (const [x, y, z] of [...ring(7, .82, 1.3, .14), ...ring(5, .62, 2.05, .1)]) p.push(part(bead(.19), 0xf7bd22, x, y, z), part(bead(.12), 0xffd652, x, y + .19, z), part(stick(.018, .018, .12, 3), 0x7a5a2e, x, y + .34, z));
  return p;
}
const TREES = [walnut, apple, cherry, pear];
const TAGS = [0xc08a4c, 0xe0483c, 0xd4315a, 0xf7bd22];
function sprout(kind: number): Part[] {
  const g = 0x7db352;
  return [part(new T.SphereGeometry(.42, 9, 5, 0, Math.PI * 2, 0, Math.PI / 2), 0x8a6143, 0, .1, 0, [1, .55, 1]), part(stick(.045, .06, .5, 5), g, 0, .5, 0),
    part(puff(.24), 0x8fc862, -.22, .78, .02, [1, .34, .62], [0, 0, -.45]), part(puff(.24), 0xa5d873, .22, .8, .02, [1, .34, .62], [0, 0, .45]),
    // 무엇을 심었는지 알려 주는 이름 막대
    part(cube(.07, .7, .07), 0xc49a68, .62, .42, .52), part(cube(.44, .32, .06), 0xfbefcf, .62, .82, .54), part(bead(.11), TAGS[kind], .62, .82, .59, [1, 1, .6])];
}
export function treeGeometry(kind: number, look: TreeLook, light = false) { simple = light; try { return merge(look === 'sprout' ? sprout(kind) : TREES[kind](look === 'ripe')); } finally { simple = false; } }
/** 날아오르는 열매(거둘 때). */
export const fruitGeometry = (kind: number) => merge([part(bead(.24), TAGS[kind], 0, 0, 0), part(bead(.09), 0x7fae57, .08, .24, 0, [1.4, .4, .8])]);
/** 밭 한 칸: 고랑 세 줄. */
export const soilGeometry = () => merge([part(cube(1.86, .14, 1.86), 0x8f684a, 0, .05, 0), ...[-.58, 0, .58].map((z, i) => part(new T.CylinderGeometry(.2, .24, 1.7, 6), i % 2 ? 0xa67b58 : 0x9c7250, 0, .1, z, [1, 1, .55], [Math.PI / 2, 0, Math.PI / 2]))]);
export const shadowGeometry = () => { const g = new T.CircleGeometry(.95, 18); g.rotateX(-Math.PI / 2); return g; };

/** 농장 둘레: 울타리, 헛간, 허수아비, 꽃, 둘레 나무를 한 덩어리로 합쳐요. halfW·halfD는 밭의 반쪽 크기예요. */
export function farmyardGeometry(halfW: number, halfD: number, light: boolean) {
  const p: Part[] = [], wood = 0xb98c5e, cream = 0xf4e3bd, x0 = halfW + 1.3, z0 = halfD + 1.3;
  const rail = (ax: number, az: number, bx: number, bz: number) => { const len = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(len / 2.4)), a = Math.atan2(bz - az, bx - ax);
    for (let i = 0; i <= n; i++) { const t = i / n; p.push(part(cube(.2, 1, .2), wood, ax + (bx - ax) * t, .5, az + (bz - az) * t), part(bead(.15), cream, ax + (bx - ax) * t, 1.05, az + (bz - az) * t)); }
    for (const y of [.4, .75]) p.push(part(cube(len, .11, .09), 0xcda273, (ax + bx) / 2, y, (az + bz) / 2, 1, [0, -a, 0])); };
  rail(-x0, -z0, x0, -z0); rail(-x0, -z0, -x0, z0); rail(x0, -z0, x0, z0); rail(-x0, z0, -1.5, z0); rail(1.5, z0, x0, z0);
  // 문기둥과 꽃 아치
  for (const s of [-1, 1]) p.push(part(cube(.28, 2.2, .28), wood, s * 1.5, 1.1, z0));
  for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI; p.push(part(puff(.24), i % 2 ? 0x7fae57 : 0x9cc46d, Math.cos(a) * 1.5, 2.15 + Math.sin(a) * .75, z0)); if (i % 2 === 0) p.push(part(bead(.14), [0xf4a9bd, 0xfff0b8, 0xe9785f][i % 3], Math.cos(a) * 1.5, 2.2 + Math.sin(a) * .8, z0 + .24)); }
  // 붉은 헛간(뒤쪽 왼편)
  const bx = -Math.max(1.5, halfW * .45), bz = -z0 - 3;
  p.push(part(cube(4, 2.3, 3), 0xc7675a, bx, 1.15, bz), part(cube(4.1, .22, 3.1), cream, bx, .2, bz), part(cube(1.3, 1.6, .1), 0x9c4a42, bx, .9, bz + 1.52));
  for (const s of [-1, 1]) p.push(part(cube(.12, 2.3, .12), cream, bx + s * 1.95, 1.15, bz + 1.5), part(cube(.1, 1.75, .1), cream, bx + s * .7, .92, bz + 1.58), part(cube(.09, 2, .08), cream, bx, .9, bz + 1.59, 1, [0, 0, s * .68]), part(cube(2.75, .18, 3.5), 0x7a5a4a, bx + s * 1.13, 2.85, bz, 1, [0, 0, -s * .55]));
  p.push(part(new T.CylinderGeometry(0, 1.65, 1.25, 4), 0xc7675a, bx, 2.7, bz, [1.2, 1, .93], [0, Math.PI / 4, 0]), part(cube(1.4, .1, .1), cream, bx, 1.75, bz + 1.58));
  // 열매 상자와 건초
  for (const [i, c] of [0xe0483c, 0xf7bd22, 0xc08a4c].entries()) { const cx = bx + 2.9 + i * 1.05; p.push(part(cube(.9, .5, .7), 0xcda273, cx, .25, bz + 1.3)); for (let k = 0; k < 5; k++) p.push(part(bead(.17), c, cx - .28 + k % 3 * .28, .56, bz + 1.15 + (k > 2 ? .28 : 0))); }
  p.push(part(new T.CylinderGeometry(.6, .6, 1, 12), 0xe6c66f, bx - 2.9, .6, bz + .9, 1, [0, 0, Math.PI / 2]));
  // 허수아비(뒤쪽 오른편)
  const sx = Math.max(1.8, halfW * .55), sz = -z0 - 1.6;
  p.push(part(cube(.14, 2.3, .14), wood, sx, 1.15, sz), part(cube(1.9, .12, .12), wood, sx, 1.55, sz), part(cube(.8, .85, .35), 0x6f9fc4, sx, 1.4, sz), part(bead(.36), 0xf3d9a0, sx, 2.2, sz), part(new T.CylinderGeometry(.62, .62, .07, 12), 0xd9ab58, sx, 2.45, sz), part(new T.CylinderGeometry(.26, .36, .36, 10), 0xd9ab58, sx, 2.65, sz), part(cube(.8, .1, .05), 0xd4584d, sx, 1.85, sz + .2));
  for (const s of [-1, 1]) p.push(part(bead(.045), 0x4b3626, sx + s * .12, 2.24, sz + .34));
  // 울타리 밖 꽃과 둘레 나무
  const flowers = light ? 14 : 34; for (let i = 0; i < flowers; i++) { const side = i % 4, t = Math.sin(i * 12.9) * .95, x = side === 0 ? x0 + .8 + (i % 3) * .5 : side === 1 ? -x0 - .8 - (i % 3) * .5 : t * x0, z = side < 2 ? t * z0 : z0 + .8 + (i % 3) * .45; if (side > 1 && Math.abs(x) < 2) continue;
    p.push(part(stick(.025, .035, .4, 4), 0x7fae57, x, .2, z), part(puff(.16), [0xf4a9bd, 0xfff0b8, 0xb9a3dd, 0xf0895f][i % 4], x, .45, z, [1, .6, 1])); }
  const woods = light ? 9 : 17; for (let i = 0; i < woods; i++) { const t = i / (woods - 1) * 2 - 1, side = Math.abs(t) > .72, x = side ? Math.sign(t) * (x0 + 3.4 + (i % 2)) : t * (x0 + 4), z = side ? -z0 + (1 - Math.abs(t)) * 16 - 2 : -z0 - 6.4 - (i % 3) * .8, h = 1 + (i * 7 % 5) * .13;
    p.push(part(stick(.16, .24, 1.2), 0x8d6d50, x, .6, z), part(puff(1.15), [0x7da75c, 0x8cb566, 0x6f9c58][i % 3], x, 1.95 * h, z, [1, 1.1, 1]), part(puff(.7), 0xa5cb7d, x - .3, 2.75 * h, z + .2)); }
  return merge(p);
}
