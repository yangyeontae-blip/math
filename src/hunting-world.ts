import { graphics } from './graphics';
import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {worldTwoScenery} from './world-two-models';
import {PLANET_THEMES} from './world-two-planet';
import { skillInfo, type JobId, type SkillId } from './academy';
import type { HuntEnemy, HuntEvent, HuntSnapshot } from './hunting';
import { COMBAT_ART } from './combat-art';
import { CombatVfx } from './combat-vfx';
import { PixelBursts } from './vfx/pixel-burst';
import { monsterModel, animateMonster } from './combat-monsters';
import { SpellShapes, isSpellShape } from './remaster/spell-shapes';
// 피해 숫자는 도트 글꼴(Galmuri)로 그려요. 첫 숫자가 나오기 전에 미리 받아 둬요.
if (typeof document !== 'undefined') void document.fonts?.load('400 66px "Berry Ribbon"', '0123456789치명타').catch(() => null);

/** A touched target wins while it is alive and in range; otherwise aim at the nearest living enemy. */
export function autoHuntTarget(enemies: readonly HuntEnemy[], player: { x: number; z: number }, range: number, selectedId: string | null): HuntEnemy | null {
  if (!Number.isFinite(range) || range < 0) return null;
  let nearest: HuntEnemy | null = null, distance = Infinity;
  for (const enemy of enemies) { const d = Math.hypot(enemy.x - player.x, enemy.z - player.z); if (enemy.hp <= 0 || d > range) continue; if (enemy.id === selectedId) return enemy; if (d < distance) { nearest = enemy; distance = d; } }
  return nearest;
}

/** Short swept movement: a thin obstacle must stop a dash instead of being skipped in a slow frame. */
export function advanceHuntCharge(start: { x: number; z: number }, direction: { x: number; z: number }, distance: number, allowed: (x: number, z: number) => boolean) {
  let x = start.x, z = start.z; const length = Math.hypot(direction.x, direction.z);
  if (!Number.isFinite(distance) || distance <= 0 || !Number.isFinite(length) || !length) return { x, z, blocked: false };
  const travel = Math.min(3, distance), count = Math.ceil(travel / .08), step = travel / count;
  for (let i = 0; i < count; i++) { const nx = x + direction.x / length * step, nz = z + direction.z / length * step; if (!allowed(nx, nz)) return { x, z, blocked: true }; x = nx; z = nz; }
  return { x, z, blocked: false };
}

/** 사냥터 구역별 분위기(하늘·안개·바닥·나무·몬스터 색). 숫자는 HUNT_ZONES의 id와 같아요. */
export const HUNT_THEMES = [
  { title: '해 질 녘 가시덤불', sky: 0x4f5f47, fog: 0x45553f, ground: 0x4c6a3d, path: 0x6b6446, foliage: 0x3f5d36, tint: 0x6c8f42, eye: 0xfff06a, glow: 0xb8ff6e },
  { title: '메마른 붉은 협곡', sky: 0x9a6a46, fog: 0x8a5a3a, ground: 0xa67645, path: 0x7d5232, foliage: 0x7c6a3a, tint: 0xb0703c, eye: 0xffa53a, glow: 0xffc46b },
  { title: '안개 낀 달빛 늪', sky: 0x23284a, fog: 0x1e2342, ground: 0x2f3557, path: 0x454a6a, foliage: 0x253049, tint: 0x5e6aa8, eye: 0xc9f0ff, glow: 0x9fd8ff },
  { title: '불타는 용암 폐허', sky: 0x2b1515, fog: 0x231010, ground: 0x3a2120, path: 0x4f3530, foliage: 0x2a1a18, tint: 0x8a3b30, eye: 0xff4a2e, glow: 0xff7a2e },
 {title:'햇살바람 초원',sky:0x241d49,fog:0x241d49,ground:0x73618e,path:0xf0d2a6,foliage:0x80d6c2,tint:0xaaa1d2,eye:0xffe09c,glow:0xf3dc91},
 {title:'수정물결 호수',sky:0x122d49,fog:0x122d49,ground:0x477e96,path:0xc5f1e5,foliage:0x8ae6ee,tint:0x79cbdc,eye:0xe3fbff,glow:0xc2edf1},
 {title:'별빛고리 유적',sky:0x221d45,fog:0x221d45,ground:0x75689c,path:0xd7c8f3,foliage:0xb1a3ed,tint:0xb5a0da,eye:0xffe4a0,glow:0xe9d396},
 {title:'고대 별나무 성소',sky:0x152c42,fog:0x152c42,ground:0x617e91,path:0xf4e2b5,foliage:0x90dccc,tint:0x89c6d0,eye:0xffe6a0,glow:0xf6d88a},
 {title:'오로라 산호숲',sky:0x183a45,fog:0x183a45,ground:0x547d7a,path:0xdaedd4,foliage:0x85e1ae,tint:0x6cbfb1,eye:0xd4ffe0,glow:0xa4f5d7},
 {title:'황혼 운석 협곡',sky:0x391f38,fog:0x391f38,ground:0x925b59,path:0xf6d5ae,foliage:0xe4a47f,tint:0xab6958,eye:0xffdb8d,glow:0xffbd6e},
 {title:'은하 폭풍 성채',sky:0x231e53,fog:0x231e53,ground:0x615683,path:0xded9f5,foliage:0xa69bee,tint:0x827abd,eye:0xf0dcff,glow:0xc2c6ff},
 {title:'성운룡의 둥지',sky:0x1d193d,fog:0x1d193d,ground:0x58486d,path:0xe6d3f2,foliage:0xba94dc,tint:0x9468b1,eye:0xffdea4,glow:0xffb9d2},
 ...PLANET_THEMES.slice(8).map((t,i)=>({title:['새벽이슬 수림','시간꽃 정원','무지개 뿌리 성소'][i],sky:t.sky,fog:t.sky,ground:t.ground,path:t.path,foliage:t.plant,tint:t.plant,eye:t.glow,glow:t.glow})),
] as const;

/** 구역마다 다른 장식(놀이 공간 바깥에만 둬요). 보상·충돌·저장과 상관없는 그림이에요. */
export function huntingScenery(zone: number): T.Group {
  if(zone>=4) {
    const scenery = worldTwoScenery(zone===11?5:zone>=8?zone-5:zone===7?2:zone-4,zone===7||zone===11);
    return clearHuntArena(scenery);
  }
  const g = new T.Group(), theme = HUNT_THEMES[zone] ?? HUNT_THEMES[0], cache = new Map<string, T.Material>();
  const mat = (c: number, glow = false) => { const key = `${c}:${glow}`; if (!cache.has(key)) cache.set(key, glow ? new T.MeshBasicMaterial({ color: c }) : new T.MeshStandardMaterial({ color: c, roughness: .9, flatShading: true })); return cache.get(key)!; };
  const put = (geo: T.BufferGeometry, c: number, x: number, y: number, z: number, glow = false) => { const m = new T.Mesh(geo, mat(c, glow)); m.position.set(x, y, z); m.castShadow = !glow; m.receiveShadow = true; g.add(m); return m; };
  let seed = zone * 7919 + 13; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  // 놀이 공간(가로 -11~11, 세로 -20~4)과 야영지(세로 4 이상)를 피한 둘레 자리
  const spots: { x: number; z: number }[] = [];
  for (let i = 0; i < 44; i++) { const side = i % 3; const x = side === 2 ? -19 + rnd() * 38 : (side ? 1 : -1) * (12 + rnd() * 8), z = side === 2 ? -21 - rnd() * 5 : -24 + rnd() * 27; spots.push({ x, z }); }
  // 어둠 속에서 빛나는 눈(모든 구역)
  for (let i = 0; i < 9; i++) { const p = spots[i * 4 + 1]; const y = .8 + rnd() * .9; for (const side of [-1, 1]) put(new T.SphereGeometry(.09, 8, 6), theme.eye, p.x + side * .18, y, p.z + .9, true).scale.set(1, .6, 1); }
  if (zone === 0) {
    spots.forEach((p, i) => {
      if (i % 3 === 0) { // 가시 덩굴
        const vine = put(new T.TorusGeometry(.9 + rnd() * .5, .12, 6, 14, Math.PI * 1.2), 0x2f4a2a, p.x, .5, p.z); vine.rotation.set(Math.PI / 2 + rnd() * .5, rnd() * 3, 0);
        for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 1.2; const t = put(new T.ConeGeometry(.08, .35, 4), 0x9a8a5a, p.x + Math.cos(a) * 1.1, .55 + Math.sin(a) * .3, p.z + Math.sin(a) * .4); t.rotation.z = a; }
      } else if (i % 3 === 1) { // 빛나는 독버섯
        for (let k = 0; k < 3; k++) { const x = p.x + (rnd() - .5) * 1.4, z = p.z + (rnd() - .5) * 1.4, h = .3 + rnd() * .5; put(new T.CylinderGeometry(.06, .08, h, 6), 0xd8d0b0, x, h / 2, z); put(new T.SphereGeometry(.28, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), k % 2 ? 0x9b4fc4 : 0x6fd36a, x, h, z, true); }
      } else { put(new T.CylinderGeometry(.55, .7, .7, 7), 0x4a3828, p.x, .35, p.z); put(new T.CylinderGeometry(.5, .5, .05, 7), 0x7a6040, p.x, .72, p.z); }
    });
  } else if (zone === 1) {
    spots.forEach((p, i) => {
      if (i % 2 === 0) { const h = 2 + rnd() * 3.5; const spire = put(new T.ConeGeometry(.9 + rnd() * .6, h, 6), i % 4 ? 0x9a5a35 : 0x7d4529, p.x, h / 2, p.z); spire.rotation.y = rnd() * 3; }
      else { for (let k = 0; k < 3; k++) put(new T.IcosahedronGeometry(.4 + rnd() * .5, 0), 0x8a6a4a, p.x + (rnd() - .5) * 1.5, .3, p.z + (rnd() - .5) * 1.5); }
    });
    for (let i = 0; i < 16; i++) { const crack = put(new T.BoxGeometry(.08, .02, 2 + rnd() * 3), 0x4a2f1c, -20 + rnd() * 40, .02, -22 + rnd() * 28); crack.rotation.y = rnd() * 3; }
  } else if (zone === 2) {
    spots.forEach((p, i) => {
      if (i % 3 === 0) { const pool = put(new T.CircleGeometry(1.2 + rnd() * 1.2, 20), 0x13253a, p.x, .03, p.z); pool.rotation.x = -Math.PI / 2; pool.castShadow = false; }
      else if (i % 3 === 1) { // 죽은 나무
        const h = 2.2 + rnd() * 1.6; put(new T.CylinderGeometry(.12, .22, h, 6), 0x1c1a24, p.x, h / 2, p.z);
        for (let k = 0; k < 3; k++) { const b = put(new T.CylinderGeometry(.04, .08, 1.1, 5), 0x1c1a24, p.x, h * (.55 + k * .15), p.z); b.rotation.z = (k % 2 ? 1 : -1) * (.7 + rnd() * .4); b.rotation.y = rnd() * 3; }
      } else put(new T.SphereGeometry(.16, 10, 8), theme.glow, p.x, 1.2 + rnd(), p.z, true); // 도깨비불
    });
  } else {
    for (let i = 0; i < 22; i++) { const crack = put(new T.BoxGeometry(.18, .03, 1.5 + rnd() * 3), i % 3 ? 0xff6a2a : 0xffb23e, -21 + rnd() * 42, .03, -24 + rnd() * 27, true); crack.rotation.y = rnd() * 3; if (Math.abs(crack.position.x) < 11 && crack.position.z > -20) crack.position.x += crack.position.x < 0 ? -12 : 12; }
    spots.forEach((p, i) => {
      if (i % 3 === 0) { const h = 1 + rnd() * 2; const c = put(new T.OctahedronGeometry(.5, 0), 0x2a1f3a, p.x, h * .5, p.z); c.scale.set(.6, h, .6); c.rotation.y = rnd() * 3; }
      else if (i % 3 === 1) { const h = 1.5 + rnd() * 2.5; put(new T.CylinderGeometry(.45, .55, h, 8), 0x5a4a44, p.x, h / 2, p.z); put(new T.BoxGeometry(1.3, .3, 1.3), 0x6a5a52, p.x, h + .15, p.z).rotation.y = rnd(); }
      else put(new T.SphereGeometry(.1, 6, 6), theme.glow, p.x, .4 + rnd() * 2, p.z, true); // 불씨
    });
  }
  g.userData.huntingScenery = zone; clearHuntArena(g);
  // 2.0: 지역 색이 번진 수채 물감 자국과 놀이터 둘레의 꽃잎 문양(바닥에 눕힌 반투명 그림, 충돌·판정 없음)
  const wash = new T.Group(); wash.name = 'hunt-watercolor-floor'; wash.userData.huntingWash = true; g.add(wash);
  const disc = new T.CircleGeometry(1, 20), petal = new T.CircleGeometry(1, 10);
  const soft = (c: number, o: number) => { const key = `wash:${c}:${o}`; if (!cache.has(key)) cache.set(key, new T.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false })); return cache.get(key)!; };
  // 같은 물감(재질)끼리 한 덩어리로 합쳐 그려요: 조각 52개 → 그리기 몇 번.
  const batches = new Map<T.Material, T.BufferGeometry[]>(), place = new T.Object3D();
  const lay = (geo: T.BufferGeometry, m: T.Material, x: number, z: number, sx: number, sz: number, y: number, r = 0) => { place.position.set(x, y, z); place.rotation.set(-Math.PI / 2, 0, r); place.scale.set(sx, sz, 1); place.updateMatrix(); const piece = geo.clone().applyMatrix4(place.matrix); batches.set(m, [...(batches.get(m) ?? []), piece]); };
  // 밤 지역에서도 핏자국처럼 보이지 않게 종이 크림 쪽으로 밝힌 물감색만 써요.
  const tones = [theme.glow, theme.path, theme.foliage].map(c => new T.Color(c).lerp(new T.Color(0xfff3d8), .35).getHex());
  for (let i = 0; i < 10; i++) {
    const x = -10 + rnd() * 20, z = -19 + rnd() * 20, r = 1.8 + rnd() * 2.6, c = tones[i % 3];
    // 물감은 가장자리가 진하고 안이 옅어요: 크기가 다른 세 겹
    lay(disc, soft(c, .07), x, z, r, r * (.7 + rnd() * .4), .036, rnd() * 3);
    lay(disc, soft(c, .06), x + (rnd() - .5) * .8, z + (rnd() - .5) * .8, r * .72, r * .6, .037, rnd() * 3);
    lay(disc, soft(c, .05), x + (rnd() - .5) * 1.2, z + (rnd() - .5) * 1.2, r * .4, r * .36, .038, rnd() * 3);
  }
  for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 2; lay(petal, soft(i % 2 ? theme.glow : 0xf2be58, .24), Math.cos(a) * 10.4, -8 + Math.sin(a) * 12.2, .28, .7, .04, a + Math.PI / 2); }
  for (const [m, pieces] of batches) { const merged = mergeGeometries(pieces); for (const piece of pieces) piece.dispose(); if (!merged) continue; const mesh = new T.Mesh(merged, m); mesh.renderOrder = 1; mesh.receiveShadow = false; mesh.castShadow = false; wash.add(mesh); }
  disc.dispose(); petal.dispose();
  return g;
}

/** Move complete props, including their bounds, beyond the playable rectangle. */
export function clearHuntArena(group: T.Group) {
  group.updateMatrixWorld(true);
  for (const prop of group.children) {
    const box = new T.Box3().setFromObject(prop);
    if (box.isEmpty() || box.max.x < -12 || box.min.x > 12 || box.max.z < -21 || box.min.z > 5) continue;
    const left = -12 - box.max.x, right = 12 - box.min.x, back = -21 - box.max.z;
    if (Math.abs(back) < Math.min(Math.abs(left), Math.abs(right))) prop.position.z += back;
    else prop.position.x += Math.abs(left) < Math.abs(right) ? left : right;
  }
  return group;
}

/** A visual adapter only. Health, damage, rewards and simulation time belong to HuntingRuntime. */
export class HuntingWorld {
  readonly root = new T.Group();
  private geometries = new Set<T.BufferGeometry>();
  private materials = new Set<T.Material>();
  private colors = new Map<string, T.Material>();
  private enemies = new Map<string, { root: T.Group; body: T.Group; hp: T.Mesh; bar: T.Group; target: T.Mesh; warning: T.Mesh }>();
  private effects = new Map<string, T.Group>();
  private effectOrigins = new Map<string, { x: number; z: number }>();
  private effectPool = new Map<SkillId, T.Group[]>();
  private impacts: { group: T.Group; life: number; duration: number }[] = [];
  private impactPool: T.Group[] = [];
  private projectiles: { group: T.Group; skill: SkillId; origin: { x: number; z: number }; target: { x: number; z: number }; elapsed: number }[] = [];
  private projectilePool = new Map<SkillId, T.Group[]>();
  private castOrigins = new Map<SkillId, { x: number; z: number }>();
  private lastBasicShot = -Infinity;
  private vfx: CombatVfx;
  /** 타격·치명타·처치 순간 몬스터 위에 뜨는 도트 효과(pixelfx에서 구운 그림). */
  readonly bursts: PixelBursts;
  private numbers: { sprite: T.Sprite; texture: T.CanvasTexture; material: T.SpriteMaterial; life: number; critical: boolean; y: number }[] = [];
  private numberPool: typeof this.numbers = [];
  private criticalDamage = new Set<string>();
  private hitTimes = new Map<string, number>();
  private pendingDamage = new Map<string, number>(); private damageClock = 0;
  private sphere = this.geometry(new T.SphereGeometry(1, 12, 8));
  private cube = this.geometry(new T.BoxGeometry(1, 1, 1));
  private cone = this.geometry(new T.ConeGeometry(1, 1, 7));
  private circle = this.geometry(new T.CircleGeometry(1, 32));

  private ring = this.geometry(new T.RingGeometry(.88, 1, 32));
  private plane = this.geometry(new T.PlaneGeometry(1, 1));
  private arc = this.geometry(new T.TorusGeometry(1, .075, 6, 24, Math.PI));
  private spells: SpellShapes;
  private cameraQuaternion = new T.Quaternion();
  private outlineMaterial: T.MeshBasicMaterial;
  private bossTextures: T.Texture[] = [];
  constructor(readonly training = false, readonly zone = 0, readonly options: { tier?:number; lowQuality?: boolean; reducedMotion?: boolean; boss?: boolean } = {}) { this.root.userData.huntingRuntime = true; this.vfx = new CombatVfx(options); this.spells = new SpellShapes(options); this.outlineMaterial = new T.MeshBasicMaterial({ color: 0x3a2638, side: T.BackSide }); this.materials.add(this.outlineMaterial); this.root.add(this.vfx.root); this.bursts = new PixelBursts(options); this.root.add(this.bursts.root); }
  setQuality(options: { tier?:number; lowQuality: boolean; reducedMotion: boolean }) { Object.assign(this.options, options); this.vfx.setQuality(options); Object.assign(this.spells.quality, options); this.bursts.setQuality(options); }
  private glowing = new Map<number, T.MeshBasicMaterial>();
  private glow(color: number) { let m = this.glowing.get(color); if (!m) { m = new T.MeshBasicMaterial({ color }); this.glowing.set(color, m); this.materials.add(m); } return m; }
  private geometry<G extends T.BufferGeometry>(geometry: G): G { this.geometries.add(geometry); return geometry; }
  private material(color: number | string, opacity = 1): T.MeshStandardMaterial | T.MeshBasicMaterial {
    const key = `${color}:${opacity}`; if (this.colors.has(key)) return this.colors.get(key) as T.MeshStandardMaterial;
    const material = opacity < 1 ? new T.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, side: T.DoubleSide }) : new T.MeshStandardMaterial({ color, roughness: .84 });
    this.colors.set(key, material); this.materials.add(material); return material;
  }
  private piece(parent: T.Object3D, geometry: T.BufferGeometry, color: number, x: number, y: number, z: number, sx: number, sy = sx, sz = sx) {
    const mesh = new T.Mesh(geometry, this.material(color)); mesh.position.set(x, y, z); mesh.scale.set(sx, sy, sz); mesh.castShadow = true; parent.add(mesh); return mesh;
  }
  /** 표지판이 몬스터를 가리는지: 표지판 앞뒤 가까이에 보이는 몬스터가 있으면 참(표지판을 옅게 할 때 써요). */
  monsterNear(x: number, z: number, halfWidth: number) {
    for (const visual of this.enemies.values()) { const p = visual.root.position; if (visual.root.visible && Math.abs(p.x - x) < halfWidth + 1.4 && p.z > z - 7 && p.z < z + 2) return true; }
    return false;
  }
  private alertMat?: T.MeshBasicMaterial;
  private alertMaterial() {
    if (this.alertMat) return this.alertMat;
    let map: T.Texture | null = null;
    if (typeof document !== 'undefined') {
      const canvas = document.createElement('canvas'); canvas.width = canvas.height = 128; const c = canvas.getContext('2d');
      if (c) {
        c.fillStyle = '#ff9a3c'; c.beginPath(); c.arc(64, 64, 50, 0, Math.PI * 2); c.fill();
        c.lineWidth = 9; c.strokeStyle = '#4a2a30'; for (const j of [0, 1.6]) { c.beginPath(); c.arc(64 + j, 64 - j, 52, 0, Math.PI * 2); c.stroke(); }
        c.fillStyle = '#fff6df'; c.beginPath(); c.ellipse(48, 44, 12, 7, -.6, 0, Math.PI * 2); c.globalAlpha = .55; c.fill(); c.globalAlpha = 1;
        c.fillStyle = '#4a2a30'; c.beginPath(); c.roundRect(55, 26, 18, 50, 9); c.fill(); c.beginPath(); c.arc(64, 95, 10, 0, Math.PI * 2); c.fill();
        map = new T.CanvasTexture(canvas); map.colorSpace = T.SRGBColorSpace;
      }
    }
    this.alertMat = new T.MeshBasicMaterial({ color: map ? 0xffffff : 0xff9a3c, map, transparent: true, depthTest: false, depthWrite: false, toneMapped: false });
    this.materials.add(this.alertMat); if (map) this.bossTextures.push(map); return this.alertMat;
  }
  private monsterKit() { return { sphere: this.sphere, cube: this.cube, cone: this.cone, circle: this.circle, material: (c: number, opacity = 1) => this.material(c, opacity), outline: () => this.outlineMaterial }; }
  private leafBlade?: T.BufferGeometry;
  /** 보스 전용: 등 뒤의 큰 자연물(잎·결정 부채)과 발밑 문양. 그림만이고 판정·크기 규칙과 상관없어요. */
  private bossDressing(root: T.Group, body: T.Group, height: number) {
    const theme = HUNT_THEMES[this.zone] ?? HUNT_THEMES[0];
    if (!this.leafBlade) { const s = new T.Shape(); [[0,0],[.22,.25],[.3,.6],[.24,.92],[0,1.18],[-.24,.92],[-.3,.6],[-.22,.25]].forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); this.leafBlade = this.geometry(new T.ExtrudeGeometry(s, { depth: .12, bevelEnabled: false, curveSegments: 1 })); }
    const fan = new T.Group(); fan.name = 'boss-back-fan'; fan.position.set(0, height * .42, -1.15); body.add(fan);
    const blades = 9, glowEdge = new T.Color(theme.glow).lerp(new T.Color(0xf2be58), .5).getHex();
    for (let i = 0; i < blades; i++) {
      const a = -1.25 + i / (blades - 1) * 2.5, length = 2.4 + (i % 2 ? .0 : .6) - Math.abs(a) * .3;
      const blade = new T.Mesh(this.leafBlade, this.material(i % 2 ? theme.foliage : new T.Color(theme.foliage).lerp(new T.Color(0xfff3d8), .25).getHex())); blade.rotation.z = -a; blade.scale.set(1.25, length, 1); blade.castShadow = false; fan.add(blade);
      const edge = new T.Mesh(this.leafBlade, this.outlineMaterial); edge.rotation.z = -a; edge.scale.set(1.25 * 1.12, length * 1.04, 1.1); edge.position.z = -.02; fan.add(edge);
      if (i % 2 === 0) { const vein = new T.Mesh(this.cube, this.glow(glowEdge)); vein.rotation.z = -a; vein.position.set(Math.sin(a) * length * .55, Math.cos(a) * length * .55, .14); vein.scale.set(.05, length * .9, .02); fan.add(vein); }
    }
    root.userData.bossFan = fan;
    // 몸 실루엣 변화: 머리 위로 갈라져 뻗은 큰 뿔 한 쌍(가지 두 개씩). 일반 몬스터에게는 없어요.
    const hornColor = new T.Color(theme.glow).lerp(new T.Color(0xfff3d8), .45).getHex(), horns = new T.Group(); horns.name = 'boss-antlers'; body.updateMatrixWorld(true); const crown = new T.Box3(); body.children.forEach(child => { if (child !== fan) crown.expandByObject(child); }); horns.position.y = Number.isFinite(crown.max.y) ? (crown.max.y - body.position.y) / body.scale.y - height * .06 : height * .86; body.add(horns);
    for (const side of [-1, 1]) {
      const prong = (x: number, y: number, len: number, lean: number, w: number) => {
        for (const [m, grow] of [[this.outlineMaterial, 1.18], [this.material(hornColor), 1]] as const) {
          const piece = new T.Mesh(this.cone, m); piece.position.set(side * x, y + len * .5 * Math.cos(lean), -.1 + (grow > 1 ? -.03 : 0)); piece.position.x += side * len * .5 * Math.sin(lean);
          piece.rotation.z = -side * lean; piece.scale.set(w * grow, len * (grow > 1 ? 1.06 : 1), w * grow); piece.castShadow = grow === 1; horns.add(piece);
        }
      };
      prong(height * .12, 0, height * .62, .5, .24); prong(height * .3, height * .26, height * .36, -.08, .15); prong(height * .4, height * .4, height * .3, .95, .12);
    }
    root.userData.bossHorns = horns;
    // 보스는 그림만 1.2배 더 크게(판정·공격 원은 hunting.ts 그대로): 폰 화면에서 일반 몬스터와 한눈에 구별되게.
    body.scale.multiplyScalar(1.2);
    // 발밑 문양: 잎·별이 둘린 두 겹 고리(캔버스 그림, 브라우저가 아니면 고리만)
    let map: T.Texture | null = null;
    if (typeof document !== 'undefined') {
      const canvas = document.createElement('canvas'); canvas.width = canvas.height = 256; const c = canvas.getContext('2d');
      if (c) {
        const ink = '#' + new T.Color(theme.glow).getHexString(), gold = '#f2be58';
        c.translate(128, 128); c.lineCap = 'round';
        c.strokeStyle = gold; c.lineWidth = 5; c.beginPath(); c.arc(0, 0, 118, 0, Math.PI * 2); c.stroke();
        c.strokeStyle = ink; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 104, 0, Math.PI * 2); c.stroke(); c.beginPath(); c.arc(0, 0, 64, 0, Math.PI * 2); c.stroke();
        for (let i = 0; i < 12; i++) { c.save(); c.rotate(i * Math.PI / 6); c.fillStyle = i % 2 ? ink : gold; c.beginPath(); c.ellipse(0, -86, 7, 15, 0, 0, Math.PI * 2); c.fill(); c.restore(); }
        c.fillStyle = gold; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 18 : 44; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.globalAlpha = .7; c.fill();
        map = new T.CanvasTexture(canvas); map.colorSpace = T.SRGBColorSpace; this.bossTextures.push(map);
      }
    }
    const sigilMaterial = new T.MeshBasicMaterial({ color: 0xffffff, map, transparent: true, opacity: map ? .85 : .3, depthWrite: false, side: T.DoubleSide, toneMapped: false }); this.materials.add(sigilMaterial);
    const sigil = new T.Mesh(map ? this.plane : this.ring, sigilMaterial); sigil.name = 'boss-floor-sigil'; sigil.rotation.x = -Math.PI / 2; sigil.position.y = .05; sigil.scale.setScalar(map ? 7.2 : 3.4); sigil.renderOrder = 2; root.add(sigil); root.userData.bossSigil = sigil;
  }
  private enemy(id: string, index: number) {
    const root = new T.Group(), body = new T.Group(); root.add(body); root.userData.huntEnemyId = id;
    const color = [0x89aa65, 0xb38a67, 0xaa8cc0, 0x73a5a0, 0xc38375, 0xb6a45d][index % 6];
    if (this.training) {
      this.piece(body, this.cube, 0x956f4b, 0, 1, 0, .2, 1.8, .2);
      this.piece(body, this.sphere, 0xdbc18b, 0, 1.45, 0, .44, .45, .32);
      this.piece(body, this.cube, 0xbc9970, 0, .9, 0, 1.6, .15, .16);
      this.piece(body, this.sphere, color, 0, .9, .12, .43, .5, .22);
      this.piece(body, this.sphere, 0xf7e7b8, 0, .95, .34, .25, .25, .025);
    } else if (this.zone===11) {
      body.name='astral-nebula-dragon';
      const crystal=this.geometry(new T.OctahedronGeometry(1));
      this.piece(body,this.sphere,0x7554aa,0,1.6,-.3,1.35,1.7,1.55);
      this.piece(body,this.sphere,0xb386d4,0,2.6,.55,.82,1.1,.76);
      this.piece(body,this.sphere,0xc69adf,0,3.26,1.05,.84,.68,.85);
      this.piece(body,this.sphere,0x8d5db3,0,2.99,1.66,.67,.32,.55);
      this.piece(body,crystal,0xf1b9d9,0,1.9,.95,.36,.63,.34);
      for (const side of [-1,1]) {
        const wing=this.piece(body,crystal,0x9f7fd1,side*1.94,2.27,-.65,1.85,.88,.24);
        wing.rotation.z=side*.44;
        const horn=this.piece(body,this.cone,0xf2c989,side*.51,3.82,.91,.15,.67,.15);
        horn.rotation.z=-side*.34;
        this.piece(body,this.sphere,0xfffaf0,side*.43,3.39,1.73,.22,.25,.10);
        this.piece(body,this.sphere,0x7653a2,side*.86,.6,.26,.39,.55,.64);
      }
      for(let i=0;i<5;i++)this.piece(body,this.sphere,0x754f9a,0,1-i*.1,-1.25-i*.43,.55-i*.085,.45-i*.065,.56);
    } else if(this.zone===7 || this.zone===14 && this.options.boss){
      body.name='ancient-star-tree';this.piece(body,this.cube,0x52768a,0,1.65,0,1.7,2.6,1.3);this.piece(body,this.sphere,0x9cd7cf,0,3.45,0,2.1,1.1,1.5);
      for(const side of [-1,1]){const arm=this.piece(body,this.cube,0x6f91a0,side*1.4,1.8,0,.7,1.65,.65);arm.rotation.z=-side*.35;this.piece(body,this.sphere,0xb6e2d8,side*1.45,2.8,0,.9,.5,.65);this.piece(body,this.cube,0x4b6b83,side*.65,.35,.15,.8,.6,1.1);this.piece(body,this.sphere,0xfffaf0,side*.4,2.25,.7,.23,.27,.10);}
      for(let i=0;i<5;i++)this.piece(body,this.cone,0xe6cc83,Math.cos(i*1.26)*1.05,4.15,Math.sin(i*1.26)*.6,.18,.65,.18);this.piece(body,this.sphere,0xc6dfa5,0,1.5,.7,.4,.5,.12);
      const crown=new T.Mesh(this.geometry(new T.TorusGeometry(2.2,.06,6,36)),this.glow(0xf3ddaa));crown.position.y=3.5;crown.rotation.x=Math.PI/2;body.add(crown);
    } else if(this.zone>=4){
      const theme=HUNT_THEMES[this.zone],crystal=this.geometry(new T.OctahedronGeometry(1));body.name='planetary-spirit-'+this.zone;
      const species = [0,8,3,0,4,6,2,8,0,1,7][this.zone-4] ?? index%9;
      const model=monsterModel(species,theme.tint,this.monsterKit());
      body.add(model);body.scale.setScalar(1.4);root.userData.studioModel=model;
      for(const side of [-1,1]){const jewel=this.piece(body,crystal,theme.glow,side*.72,.7,-.1,.16,.35,.13);jewel.rotation.z=-side*.4;}
      if(this.zone===5)for(let i=0;i<3;i++){const shard=this.piece(body,crystal,theme.foliage,(i-1)*.35,1.45+(i===1?.2:0),-.15,.17,.45,.14);shard.rotation.z=(i-1)*-.3;}
      const orbit=new T.Mesh(this.ring,this.material(theme.glow,.45));orbit.position.y=.06;orbit.rotation.x=-Math.PI/2;orbit.scale.setScalar(.95);body.add(orbit);
    } else {
      const theme = HUNT_THEMES[this.zone] ?? HUNT_THEMES[0];
      const colors = [0x8aca83, 0xf1b2a2, 0xc6a1ee, 0xe6b272, 0xffd26e, 0xf19a7f];
      const model = monsterModel(index % 9, new T.Color(colors[index % 6]).lerp(new T.Color(theme.tint), .16).getHex(), this.monsterKit());
      body.add(model); root.userData.studioModel = model; body.scale.setScalar(1.25 + this.zone * .08); // 2.0: 대표 실루엣이 폰에서도 보이게 그림만 키워요(판정 반경은 hunting.ts 그대로).
    }
    const boss = this.options.boss || this.zone === 7 || this.zone === 11;
    if(boss) for(const side of [-1,1]){const y=this.zone===11?3.4:2.27,z=this.zone===11?1.82:.79,x=this.zone===11?.43:.4;this.piece(body,this.sphere,0x334357,side*x,y,z,.11,.15,.04);this.piece(body,this.sphere,0xffffff,side*x-.035,y+.06,z+.035,.04,.05,.02);}
    if (boss) this.bossDressing(root, body, this.zone === 11 ? 3.6 : this.zone === 7 || this.zone === 14 ? 4.2 : 2.6);
    // Cache original geometry and poses: defeat uses these existing meshes as paper, no new particles.
    body.traverse(part => { if (part instanceof T.Mesh) part.userData.huntRest = {
      position: part.position.clone(), scale: part.scale.clone(), rotation: part.rotation.clone(), geometry: part.geometry,
      crown: boss && part.position.y > (this.zone === 11 ? 3.65 : 3.9)
    }; });
    root.userData.monsterBody = body; body.userData.restScale = body.scale.clone(); root.userData.phase = index * 1.7;
    if (boss) { const aura = new T.Mesh(this.ring, this.material(HUNT_THEMES[this.zone].glow, .36)); aura.rotation.x = -Math.PI / 2; aura.position.y = .06; aura.scale.setScalar(2.6); root.add(aura); root.userData.bossAura = aura; root.userData.entry = 0; }
    const flash = new T.Mesh(this.sphere, this.material(0xffefc9)); flash.scale.setScalar(boss ? 1.6 : .73); flash.position.y = boss ? 1.8 : .75; flash.visible = false; root.add(flash); root.userData.hitFlash = flash;
    // 체력 막대는 커진 그림의 맨 위(왕관·귀·양털 포함)보다 조금 위에 둬요.
    // 보스는 등 뒤 가시 부채·뿔 끝보다 위에 막대를 둬요.
    const top = this.training ? 0 : new T.Box3().setFromObject(body).max.y - root.position.y;
    const bar = new T.Group(); bar.position.y = boss ? Math.max(this.zone===11?4.4:4.9, top + .45) : this.training ? 2.5 : Math.max(2.95, top + .35); root.add(bar);
    const background = new T.Mesh(this.plane, this.material(0x473d39)); background.scale.set(1.5, .16, 1); bar.add(background);
    const hp = new T.Mesh(this.plane, this.material(0x87bd76)); hp.position.z = .009; hp.scale.set(1.44, .105, 1); bar.add(hp);
    const target = new T.Mesh(this.ring, this.material(0xffda6e, .9)); target.rotation.x = -Math.PI / 2; target.position.y = .045; target.visible = false; root.add(target);
    const warningMaterial = new T.ShaderMaterial({
      uniforms: { inner: { value: 0 }, charge: { value: 0 } },
      vertexShader: 'varying vec2 p; void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec2 p; uniform float inner; uniform float charge;
        void main(){float r=length(p);if(r<inner)discard;
        float edge=step(.965,r)+step(r,inner+.025)*step(.001,inner);
        float arrow=step(abs(p.x),.075)*step(-.65,p.y)*step(p.y,.25);
        arrow=max(arrow,step(abs(p.x),(.72-p.y)*.8)*step(.15,p.y)*step(p.y,.72));
        vec3 ink=mix(vec3(.94,.28,.12),vec3(1.,.91,.58),max(edge,arrow*charge));
        gl_FragColor=vec4(ink,max(.26,max(edge*.92,arrow*charge*.95)));}`,
      transparent: true, depthWrite: false, side: T.DoubleSide
    }); this.materials.add(warningMaterial);
    const warning = new T.Mesh(this.circle, warningMaterial); warning.renderOrder = 4; warning.rotation.x = -Math.PI / 2; warning.visible = false; this.root.add(warning);
    // 공격 준비 표시: 머리 위 주황 크레용 원 속 느낌표(대기와 3초 안에 구별되게).
    const alert = new T.Mesh(this.plane, this.alertMaterial()); alert.position.y = bar.position.y + .62; alert.visible = false; alert.renderOrder = 12; alert.name = 'monster-alert'; root.add(alert); root.userData.alert = alert;
    const value = { root, body, hp, bar, target, warning }; this.enemies.set(id, value); this.root.add(root); return value;
  }
  update(snapshot: HuntSnapshot, camera: T.Camera, selected: string | null, dt: number, player?: { x: number; z: number }) {
    dt = Number.isFinite(dt) ? Math.max(0, dt) : 0;
    this.damageClock += dt;
    if (this.damageClock >= .12) { this.damageClock = 0; for (const [id, damage] of this.pendingDamage) { const enemy = snapshot.enemies.find(value => value.id === id); if (enemy) this.damageNumber(damage, enemy.x, enemy.z, this.criticalDamage.has(id)); } this.pendingDamage.clear(); this.criticalDamage.clear(); }
    this.cameraQuaternion.copy(camera.quaternion);
    // 윤곽선은 카메라에 가까운 네 마리만 그려요(뒷줄은 작게 보여 선이 뭉개지고 그리기 횟수만 늘어요).
    const inkRank = new Map(snapshot.enemies.filter(e => e.state !== 'defeated').map(e => [e.id, camera.position.distanceToSquared(new T.Vector3(e.x, 0, e.z))] as const).sort((a, b) => a[1] - b[1]).map(([id], rank) => [id, rank]));
    // 겉모습만 서로 살짝 밀어내요(판정 위치는 hunting.ts 그대로, 그림은 최대 0.9칸까지만 비켜 서요).
    const apart = new Map<string, { x: number; z: number }>(), alive = snapshot.enemies.filter(e => e.state !== 'defeated'), gap = this.training ? 0 : (this.options.boss ? 0 : 3.1 + this.zone * .1);
    for (const e of alive) apart.set(e.id, { x: 0, z: 0 });
    for (let i = 0; i < alive.length; i++) for (let j = i + 1; j < alive.length; j++) {
      const a = alive[i], b = alive[j]; let dx = b.x - a.x, dz = b.z - a.z; const d = Math.hypot(dx, dz); if (d >= gap) continue;
      if (d < 1e-4) { dx = 1; dz = 0; } else { dx /= d; dz /= d; } const push = Math.min(.9, (gap - d) / 2);
      const pa = apart.get(a.id)!, pb = apart.get(b.id)!; pa.x -= dx * push; pa.z -= dz * push; pb.x += dx * push; pb.z += dz * push;
    }
    for (const [index, enemy] of snapshot.enemies.entries()) {
      const visual = this.enemies.get(enemy.id) ?? this.enemy(enemy.id, index);
      const root = visual.root, reduced = !!this.options.reducedMotion;
      const last = root.userData.lastSpot as { x: number; z: number } | undefined, moving = !!last && Math.hypot(last.x - enemy.x, last.z - enemy.z) > .002; root.userData.lastSpot = { x: enemy.x, z: enemy.z };
      const dead = enemy.state === 'defeated';
      if (dead) root.userData.death = Number(root.userData.death ?? 0) + dt; else root.userData.death = 0;
      root.visible = !dead || root.userData.death < (reduced ? .18 : .65);
      { const want = apart.get(enemy.id) ?? { x: 0, z: 0 }, cap = Math.hypot(want.x, want.z), k = cap > .9 ? .9 / cap : 1, prev = root.userData.apart as { x: number; z: number } | undefined, ease = prev ? Math.min(1, dt * 6) : 1;
        const off = { x: (prev?.x ?? 0) + (want.x * k - (prev?.x ?? 0)) * ease, z: (prev?.z ?? 0) + (want.z * k - (prev?.z ?? 0)) * ease }; root.userData.apart = off; root.position.set(enemy.x + off.x, 0, enemy.z + off.z); }
      const hitAt = this.hitTimes.get(enemy.id);
      if (hitAt !== undefined && root.userData.lastHit !== hitAt) { root.userData.lastHit = hitAt; root.userData.hitLife = .225; const studio = root.userData.studioModel as T.Group | undefined; if (studio) { studio.userData.hitLife = .225; studio.userData.kickX = root.userData.kickX; studio.userData.kickZ = root.userData.kickZ; } }
      const studio = root.userData.studioModel as T.Group | undefined;
      // 거리·마릿수별 디테일: 멀거나(카메라 24칸 밖) 7번째 이후 몬스터는 눈동자 반짝임 같은 작은 장식을 감추고, 저사양이면 윤곽선도 먼 몬스터에서 감춰요.
      const tier = this.options.tier ?? (this.options.lowQuality ? 1 : 3);
      const far = index >= 3+tier || camera.position.distanceTo(root.position) > graphics[tier].distance;
      if (studio) { for (const detail of studio.userData.monsterDetails as T.Object3D[]) detail.visible = !this.options.lowQuality && !far;
        studio.userData.monsterInks ??= (() => { const inks: T.Object3D[] = []; studio.traverse(o => { if (o.userData.monsterInk) inks.push(o); }); return inks; })();
        const inkOn = !(this.options.lowQuality && far) && (inkRank.get(enemy.id) ?? 0) < [0,2,3,4,6][tier]; for (const inkPart of studio.userData.monsterInks as T.Object3D[]) inkPart.visible = inkOn; }
      visual.body.traverse(part => { if (part.userData.huntRest) part.visible = true; const rest = part.userData.huntRest; if (rest && part instanceof T.Mesh) {
        part.geometry = rest.geometry; part.position.copy(rest.position); part.scale.copy(rest.scale); part.rotation.copy(rest.rotation);
      } });
      visual.body.scale.copy(visual.body.userData.restScale as T.Vector3);
      if (studio) animateMonster(studio, snapshot.time + index, dt, reduced, enemy.state, moving);
      else animateMonster(root, snapshot.time + index, dt, reduced, enemy.state, moving);
      root.userData.hitLife = Math.max(0, Number(root.userData.hitLife ?? 0) - (studio ? dt : 0));
      (root.userData.hitFlash as T.Mesh).visible = !reduced && !dead && Number(root.userData.hitLife) > .17;
      if (studio) {
        const shadow = studio.userData.monsterShadow as T.Mesh | undefined;
        const movingBody = studio.userData.monsterBody as T.Group;
        if (shadow) { shadow.userData.huntScale ??= shadow.scale.clone(); shadow.scale.copy(shadow.userData.huntScale);
          shadow.scale.multiplyScalar(1 - .3 * T.MathUtils.clamp(movingBody.position.y / .34, 0, 1)); shadow.visible = !dead; }
      }
      let paperCount = 0;
      visual.body.traverse(part => {
        const rest = part.userData.huntRest; if (!rest || !(part instanceof T.Mesh)) return;
        if (!dead && rest.crown) { part.position.y += snapshot.bossPhase === 2 ? .5 : 0; part.rotation.z += snapshot.bossPhase === 2 ? Math.sign(rest.position.x || 1) * .28 : 0; }
        if (!dead) return;
        const age = Number(root.userData.death), fold = T.MathUtils.clamp((age - 4 / 60) / .16, 0, 1);
        const feature = part.userData.monsterEar || part.userData.monsterCap || part.userData.monsterLeaf || rest.crown || rest.position.y > 1.35;
        part.scale.y *= 1 - (feature ? fold : Math.min(1, age / .16)) * .85;
        if (feature) part.rotation.z += fold * Math.sign(rest.position.x || 1) * .9;
        if (age > .24) {
          // Recycle a bounded subset of the silhouette as flat paper scraps; no emitter budget added.
          part.visible = paperCount++ < (this.options.lowQuality ? 3 : 6);
          part.geometry = this.plane;
          const p = T.MathUtils.clamp((age - .24) / .41, 0, 1), a = paperCount * 2.399;
          part.position.set(Math.cos(a) * p * 1.3, .4 + (reduced ? 0 : Math.sin(p * Math.PI) * .7), Math.sin(a) * p * 1.3);
          part.scale.setScalar((1 - p) * .22); part.rotation.set(reduced ? 0 : p * 3, a, reduced ? 0 : p * 4);
        }
      });
      if (root.userData.bossAura && !dead) {
        visual.body.rotation.x += snapshot.bossPhase === 2 ? -.16 : .04;
      }
      if (root.userData.bossAura) {
        if (root.userData.entry === 0) this.vfx.cast(this.zone === 11 ? 'cosmicGenesis' : 'worldroot', enemy, enemy);
        root.userData.entry = Math.min(1, Number(root.userData.entry) + dt / .65);
        if (!reduced) visual.body.scale.multiplyScalar(.65 + .35 * T.MathUtils.smoothstep(root.userData.entry, 0, 1));
        const aura = root.userData.bossAura as T.Mesh; aura.rotation.z = reduced ? 0 : snapshot.time * .2; aura.scale.setScalar(reduced ? 2.6 : 2.6 + Math.sin(snapshot.time * 2) * .12);
        const fan = root.userData.bossFan as T.Group | undefined, sigil = root.userData.bossSigil as T.Mesh | undefined, charging = enemy.state === 'telegraph';
        // 공격 준비 때 부채가 활짝 펴지고 문양이 빨리 돌아요(보스 공격 상태가 멀리서도 보이게).
        if (fan) { fan.visible = !dead; fan.scale.setScalar(reduced ? 1 : (charging ? 1.18 : 1) + Math.sin(snapshot.time * 1.6) * .03); fan.rotation.z = reduced ? 0 : Math.sin(snapshot.time * .9) * .05; }
        if (sigil) { sigil.visible = !dead; sigil.rotation.z = reduced ? 0 : -snapshot.time * (charging ? .9 : .15); }
      }
      visual.bar.visible = !dead;
      visual.bar.quaternion.copy(camera.quaternion);
      { const alert = root.userData.alert as T.Mesh | undefined; if (alert) { alert.visible = enemy.state === 'telegraph' && !dead; if (alert.visible) { alert.quaternion.copy(camera.quaternion); alert.scale.setScalar((this.options.boss ? 1.5 : 1.05) * (reduced ? 1 : 1 + Math.abs(Math.sin(snapshot.time * 9)) * .15)); } } }
      const ratio = T.MathUtils.clamp(enemy.hp / Math.max(1, enemy.maxHp), 0, 1); visual.hp.scale.x = ratio * 1.44; visual.hp.position.x = -(1 - ratio) * .72;
      visual.target.visible = enemy.id === selected && visual.root.visible;
      visual.warning.visible = !!enemy.telegraph && visual.root.visible;
      if (enemy.telegraph) { const t = enemy.telegraph, u = (visual.warning.material as T.ShaderMaterial).uniforms;
        u.inner.value = (t.innerRadius ?? 0) / Math.max(.001, t.radius); u.charge.value = t.kind === 'charge' || enemy.type === 'charge' && !t.kind ? 1 : 0;
        visual.warning.position.set(t.x, .035, t.z); visual.warning.scale.setScalar(t.radius);
        visual.warning.rotation.set(-Math.PI / 2, 0, Math.atan2(t.x - enemy.x, enemy.z - t.z)); }
    }
    // Keep a fixed visual budget even if a future runtime exposes many overlapping areas.
    const visibleEffects = snapshot.effects.filter(effect => !(['leafOrb', 'thunderChain', 'tripleShot', 'moonArrow'].includes(effect.skill) && this.castOrigins.has(effect.skill))).slice(-24), live = new Set(visibleEffects.map(effect => effect.id));
    for (const [id, mesh] of this.effects) if (!live.has(id)) {
      this.root.remove(mesh); this.effects.delete(id); this.effectOrigins.delete(id); if (mesh.userData.spellShape) this.spells.end(mesh);
      const skill = mesh.userData.skill as SkillId, pool = this.effectPool.get(skill) ?? [];
      if (pool.length < 2) pool.push(mesh); this.effectPool.set(skill, pool);
    }
    for (const id of this.effectOrigins.keys()) if (!live.has(id)) this.effectOrigins.delete(id);
    for (const effect of visibleEffects) {
      let mesh = this.effects.get(effect.id);
      if (!mesh) { mesh = this.effectPool.get(effect.skill)?.pop() ?? this.makeEffect(effect.skill); this.effects.set(effect.id, mesh); this.root.add(mesh); if (mesh.userData.spellShape) this.spells.begin(mesh); }
      this.animateEffect(mesh, effect, this.effectOrigins.get(effect.id));
      if (player && Number.isFinite(player.x) && Number.isFinite(player.z) && ['shield', 'wind', 'guardian'].includes(effect.skill)) { mesh.position.x = player.x; mesh.position.z = player.z; }
    }
    for (let i = this.impacts.length - 1; i >= 0; i--) {
      const impact = this.impacts[i]; impact.life -= dt;
      if (impact.life <= 0) { this.root.remove(impact.group); this.impactPool.push(impact.group); this.impacts.splice(i, 1); continue; }
      const p = 1 - impact.life / impact.duration;
      impact.group.visible = !this.options.reducedMotion;
      impact.group.scale.setScalar(this.options.reducedMotion ? .7 : .35 + p * .65);
      impact.group.rotation.y = this.options.reducedMotion ? 0 : p * .5;
      impact.group.children.forEach((child, index) => { child.visible = index < (this.options.lowQuality || this.options.reducedMotion ? 3 : 7); });
    }
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const shot = this.projectiles[i]; shot.elapsed += dt;
      if (shot.elapsed >= .48) { this.root.remove(shot.group); const pool = this.projectilePool.get(shot.skill) ?? []; if (pool.length < 3) pool.push(shot.group); this.projectilePool.set(shot.skill, pool); this.projectiles.splice(i, 1); continue; }
      this.animateEffect(shot.group, { id: '', skill: shot.skill, ...shot.target, radius: 1, duration: .48, remaining: .48 - shot.elapsed }, shot.origin);
    }
    for (let i = this.numbers.length - 1; i >= 0; i--) {
      const value = this.numbers[i]; value.life -= dt; const p = Math.max(0, 1 - value.life / 1.1), reduced = !!this.options.reducedMotion;
      value.sprite.position.y = value.y + (reduced ? 0 : Math.sin(Math.min(1, p * 1.5) * Math.PI / 2) * 1.1);
      const pop = reduced ? 1 : 1 + Math.sin(Math.min(1, p * 4) * Math.PI) * .35;
      value.sprite.scale.set(1.8 * pop * (value.critical ? 1.2 : 1), .9 * pop, 1); value.material.opacity = Math.min(1, value.life * 3);
      if (value.life <= 0) { this.root.remove(value.sprite); this.numberPool.push(value); this.numbers.splice(i, 1); }
    }
    this.vfx.update(dt); this.bursts.update(dt);
  }
  onEvent(event: HuntEvent & { critical?: boolean }, snapshot: HuntSnapshot, origin?: { x: number; z: number; job?: JobId | null }) {
    if (event.type === 'defeat') { const enemy = snapshot.enemies.find(e => e.id === event.enemyId); if (enemy) { this.vfx.defeat(enemy); this.bursts.spawn('defeatSparkle', enemy, this.burstSize()); } return; }
    if (event.type === 'cast') {
      const effect = snapshot.effects.filter(effect => effect.skill === event.skill).at(-1);
      if (origin) this.vfx.cast(event.skill, origin, effect ?? origin);
      if (origin && Number.isFinite(origin.x) && Number.isFinite(origin.z)) { this.castOrigins.set(event.skill, { ...origin }); if (effect) this.effectOrigins.set(effect.id, { ...origin }); }
      if ((event.skill === 'storm' || event.skill === 'galeShot') && effect && origin) this.launchProjectile('arrow', origin, effect);
      return;
    }
    if (event.type !== 'hit' || !snapshot.enemies.some(enemy => enemy.id === event.enemyId)) return;
    this.pendingDamage.set(event.enemyId, (this.pendingDamage.get(event.enemyId) ?? 0) + event.damage);
    if (event.critical) this.criticalDamage.add(event.enemyId);
    const enemy = snapshot.enemies.find(enemy => enemy.id === event.enemyId)!;
    if (snapshot.time - (this.hitTimes.get(enemy.id) ?? -Infinity) >= .12) {
      this.hitTimes.set(enemy.id, snapshot.time); this.vfx.hit(event.skill, enemy);
      this.bursts.spawn(event.critical ? 'critBurst' : 'hitPop', enemy, { ...this.burstSize(), flip: !!origin && origin.x > enemy.x });
      const root = this.enemies.get(enemy.id)?.root;
      if (root && origin) { const length = Math.max(.01, Math.hypot(enemy.x-origin.x, enemy.z-origin.z)); root.userData.kickX=(enemy.x-origin.x)/length;root.userData.kickZ=(enemy.z-origin.z)/length; }
    } else if (event.critical) this.bursts.spawn('critBurst', enemy, { ...this.burstSize(), flip: !!origin && origin.x > enemy.x });
    if (event.skill === 'basic' && origin?.job && this.lastBasicShot !== snapshot.time) { const basicShot: Partial<Record<JobId, SkillId>> = {ranger:'arrow',mage:'starbolt',druid:'leafOrb',alchemist:'sparkFlask',bard:'noteBolt'}; const shot=basicShot[origin.job]; if(shot){this.lastBasicShot = snapshot.time; this.launchProjectile(shot, origin, enemy);} }
    if (event.skill !== 'basic' && ['leafOrb', 'thunderChain', 'tripleShot', 'moonArrow'].includes(event.skill)) {
      const from = this.castOrigins.get(event.skill) ?? origin;
      if (from) { this.launchProjectile(event.skill, from, enemy); if (event.skill === 'thunderChain') this.castOrigins.set(event.skill, { x: enemy.x, z: enemy.z }); }
    }
    // Continuous damage is coalesced per enemy: never create one burst per simulation tick.
    if (!this.impacts.some(value => value.group.userData.enemyId === event.enemyId && value.life > .12)) {
      const group = this.impactPool.pop() ?? (this.impacts.length < 24 ? this.makeImpact() : this.impacts.shift()!.group);
      group.userData.enemyId = event.enemyId; group.position.set(enemy.x, .8, enemy.z); group.rotation.set(0, 0, 0); group.scale.setScalar(.35);
      this.root.add(group); this.impacts.push({ group, life: .28, duration: .28 });
    }
  }
  targetObject(id: string) { return this.enemies.get(id)?.root ?? null; }
  private launchProjectile(skill: SkillId, origin: { x: number; z: number }, target: { x: number; z: number }) {
    if (![origin.x, origin.z, target.x, target.z].every(Number.isFinite)) return;
    if (this.projectiles.length >= 12) { const old = this.projectiles.shift()!; this.root.remove(old.group); const pool = this.projectilePool.get(old.skill) ?? []; if (pool.length < 3) pool.push(old.group); this.projectilePool.set(old.skill, pool); }
    const group = this.projectilePool.get(skill)?.pop() ?? this.makeEffect(skill);
    delete group.userData.skill; group.userData.huntProjectile = true;
    this.projectiles.push({ group, skill, origin: { x: origin.x, z: origin.z }, target: { x: target.x, z: target.z }, elapsed: 0 }); this.root.add(group);
    this.animateEffect(group, { id: '', skill, x: target.x, z: target.z, radius: 1, duration: .48, remaining: .48 }, origin);
  }
  private makeImpact() {
    const group = new T.Group(); group.userData.huntImpact = true;
    const slash = new T.Mesh(this.arc, this.glow(0xffdf93)); slash.scale.set(.65, .4, .4); slash.rotation.set(-.5, .2, -.6); group.add(slash);
    for (let i = 0; i < 6; i++) {
      const ray = new T.Mesh(this.cone, this.glow(i % 2 ? 0xffd181 : 0xfff2c0)), a = i * Math.PI / 3;
      ray.position.set(Math.cos(a) * .48, Math.sin(a) * .4, .06); ray.rotation.z = a - Math.PI / 2; ray.scale.set(.045, .35, .045); group.add(ray);
    }
    return group;
  }
  private makeEffect(id: SkillId) {
    if (isSpellShape(id)) { const spell = this.spells.make(id); spell.userData.skill = id; return spell; }
    const group = new T.Group(); group.userData.skill = id;
    const palette: Partial<Record<SkillId, number>> = { starbolt: 0xffd981, frost: 0x99ddf3, vortex: 0xff9e51, starfall: 0xc8b2ff, arrow: 0x8dded2, pierce: 0xb9f3be, storm: 0x80d9ed, acornRush: 0xe3b477, vinePull: 0x83d78c, dawnSlash: 0xffcd70, leafOrb: 0x99efb5, thunderChain: 0xffe98b, comet: 0xffa96c, tripleShot: 0xb3efc4, galeShot: 0x8ed9ee, moonArrow: 0xcdbdff };
    const color = palette[id] ?? COMBAT_ART[id].color;
    const add = (geometry: T.BufferGeometry, x: number, y: number, z: number, sx: number, sy = sx, sz = sx, opacity = .85, tint = color) => {
      const mesh = new T.Mesh(geometry, this.material(tint, opacity)); mesh.position.set(x, y, z); mesh.scale.set(sx, sy, sz); group.add(mesh); return mesh;
    };
    const ground = add(this.ring, 0, 0, 0, 1, 1, 1, .42); ground.rotation.x = -Math.PI / 2; ground.userData.role = 'ground';
    const art = COMBAT_ART[id];
    if (skillInfo(id).rank >= 4 || ['druid', 'alchemist', 'bard'].includes(skillInfo(id).job ?? '')) {
      const n = Math.min(10, art.petals), motif = art.motif;
      for (let i = 0; i < n; i++) {
        const a = i * Math.PI * 2 / n;
        const shape = motif === 'flower' || motif === 'leaf' ? this.sphere : motif === 'note' || motif === 'wave' ? this.arc : motif === 'planet' || motif === 'galaxy' ? this.ring : this.cone;
        const part = add(shape, Math.cos(a)*.62, .45 + (i%2)*.18, Math.sin(a)*.62, motif==='flower'?.23:.09, motif==='flower'?.08:.48, motif==='flower'?.42:.09, .8, i%3 ? art.color : art.accent);
        part.rotation.set(motif==='flower' ? .2 : -.35, -a, motif==='blade'?-.5:a*.3);
        part.userData.role = motif==='tree'?'sprout':motif==='arrow'?'rain':motif==='blade'?'blade':'orbit'; part.userData.phase=i;
      }
      if (motif==='tree') { add(this.cone,0,.6,0,.16,1.4,.16,.8,art.accent); add(this.sphere,0,1.1,0,.65,.35,.55,.45,art.color); }
      else if (motif==='flask') { add(this.sphere,0,.45,0,.32,.34,.32,.65,art.color); add(this.cube,0,.85,0,.15,.35,.15,.85,art.accent); }
      else if (motif==='planet'||motif==='galaxy') { add(this.sphere,0,.8,0,.4,.4,.4,.65,art.color);const orbit=add(this.arc,0,.8,0,.8,.8,.8,.8,art.accent);orbit.rotation.set(.8,.2,-.4);orbit.userData.role='ribbon'; }
      else if (motif==='crown'||motif==='blade') { const blade=add(this.arc,0,.85,0,1.1,.85,.3,.9,art.accent);blade.userData.role='blade'; }
      else if (motif==='moon') { const moon=add(this.arc,0,.7,0,.7,.7,.3,.85,art.accent);moon.rotation.z=.5;moon.userData.role='orbit'; }
      else {const ring=add(this.arc,0,.55,0,.85,.5,.85,.6,art.accent);ring.rotation.x=Math.PI/2;ring.userData.role='ribbon';}
    } else if (id === 'shield' || id === 'guardian') {
      add(this.sphere, 0, .65, 0, .65, .85, .65, .13);
      for (let i = 0; i < (id === 'guardian' ? 6 : 3); i++) {
        const a = i * Math.PI * 2 / (id === 'guardian' ? 6 : 3);
        const leaf = add(id === 'guardian' ? this.cone : this.arc, Math.cos(a) * .75, .6, Math.sin(a) * .75, .12, .48, .08);
        leaf.rotation.set(id === 'shield' ? .4 : 0, -a, -.3); leaf.userData.role = 'orbit';
      }
    } else if (id === 'crescent' || id === 'charge' || id === 'acornRush' || id === 'dawnSlash') {
      for (let i = 0; i < 3; i++) { const slash = add(this.arc, 0, .6, i * .12, 1 - i * .1, .7, .32, .8 - i * .2); slash.rotation.set(-.7, 0, -.5); slash.userData.role = 'blade'; slash.userData.phase = i; }
      if (id === 'charge') add(this.sphere, 0, .7, -.1, .6, .7, .15, .38);
      if (id === 'acornRush') for (let i = 0; i < 3; i++) add(this.sphere, (i - 1) * .4, .65, 0, .12, .2, .12, .9);
    } else if (id === 'thunderChain') {
      for (let i = 0; i < 5; i++) { const bolt = add(this.cube, 0, 1.05, 0, .075, .075, 1, .92); bolt.userData.role = 'lightning'; bolt.userData.phase = i; }
    } else if (id === 'starbolt' || id === 'arrow' || id === 'pierce' || id === 'leafOrb' || id === 'tripleShot' || id === 'moonArrow') {
      const orb = id === 'starbolt' || id === 'leafOrb', moon = id === 'moonArrow';
      const head = add(orb ? this.sphere : this.cone, 0, 1.05, 0, moon ? .32 : .23, orb ? .23 : moon ? .95 : .7, .23, .95, orb || moon ? color : 0xffe2a0); head.rotation.x = -Math.PI / 2;
      // An opaque pale shaft remains legible against both the dark forest and bright camp.
      add(this.cube, 0, 1.05, .55, .12, .12, .9, .95, 0xfff0c2);
      for (let i = 0; i < 3; i++) { const tail = add(this.cube, 0, 1.05, 1.05 + i * .34, .11 - i * .025, .09 - i * .02, id === 'pierce' ? .7 : .38, .65 - i * .16); tail.userData.role = 'tail'; }
      if (orb) for (let i = 0; i < 4; i++) { const shard = add(this.cone, Math.cos(i * Math.PI / 2) * .3, .8, Math.sin(i * Math.PI / 2) * .3, .06, .24, .06); shard.userData.role = 'orbit'; }
    } else if (id === 'frost' || id === 'roots' || id === 'trap' || id === 'vinePull') {
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3, shard = add(this.cone, Math.cos(a) * .7, .25, Math.sin(a) * .7, .1, id === 'trap' ? .24 : .75, .1);
        shard.rotation.set(Math.cos(a) * .35, 0, Math.sin(a) * .35); shard.userData.role = 'sprout'; shard.userData.phase = i;
        if (id === 'frost') { const petal = add(this.cube, Math.cos(a) * .4, .08, Math.sin(a) * .4, .06, .035, .42, .7); petal.rotation.y = -a; }
      }
      if (id === 'vinePull') for (let i = 0; i < 2; i++) { const vine = add(this.arc, 0, .18 + i * .3, 0, .8, .6, .8, .6); vine.rotation.x = Math.PI / 2; vine.userData.role = 'ribbon'; vine.userData.phase = i; }
    } else if (id === 'comet') {
      const core = add(this.sphere, 0, 3.5, 0, .45, .55, .45, .9, 0xffda82); core.userData.role = 'comet';
      for (let i = 0; i < 4; i++) { const flame = add(this.cone, i * .06, 3.9 + i * .3, 0, .23 - i * .04, .65, .18, .7 - i * .1); flame.userData.role = 'cometTail'; flame.userData.phase = i; }
    } else if (skillInfo(id).job === 'druid') {
      for(let i=0;i<7;i++){const a=i*Math.PI*2/7;const stem=add(this.cone,Math.cos(a)*.65,.45,Math.sin(a)*.65,.12,.7,.12,.75);stem.rotation.z=Math.sin(a)*.4;const leaf=add(this.sphere,Math.cos(a)*.8,.7,Math.sin(a)*.8,.18,.07,.3,.8);leaf.rotation.y=-a;}
      const ring=add(this.arc,0,.08,0,.9,.6,.9,.7);ring.rotation.x=Math.PI/2;ring.userData.role='ribbon';
    } else if (skillInfo(id).job === 'alchemist') {
      for(let i=0;i<7;i++){const a=i*2.399;const bubble=add(this.sphere,Math.cos(a)*.65,.25+i*.18,Math.sin(a)*.65,.11+i*.008,.11+i*.008,.11+i*.008,.8);bubble.userData.role='rain';bubble.userData.phase=i;}
      for(let i=0;i<2;i++){const ring=add(this.arc,0,.3+i*.3,0,.7,.6,.7,.6);ring.rotation.set(Math.PI/2,0,i);ring.userData.role='ribbon';ring.userData.phase=i;}
    } else if (id === 'lantern') {
      add(this.sphere, 0, 1, 0, .18, .28, .18, .9, 0xffd77c);
      for (let i = 0; i < 4; i++) { const pointer = add(this.cone, Math.cos(i * Math.PI / 2) * .65, .08, Math.sin(i * Math.PI / 2) * .65, .1, .35, .1); pointer.rotation.set(Math.PI / 2, 0, i * Math.PI / 2); }
    } else if (id === 'wind') {
      for (let i = 0; i < 3; i++) { const ribbon = add(this.arc, 0, .15 + i * .17, 0, .65 + i * .1, .45, .65, .55); ribbon.rotation.set(Math.PI / 2, 0, i * 2); ribbon.userData.role = 'ribbon'; ribbon.userData.phase = i; }
    } else {
      // Falling arrows/stars and a rising fire helix share tiny unlit geometry, never lights or postprocessing.
      for (let i = 0; i < 8; i++) {
        const a = i * 2.399, r = .25 + (i % 3) * .23;
        const mote = add(id === 'vortex' ? this.sphere : this.cone, Math.cos(a) * r, .3 + i * .14, Math.sin(a) * r, id === 'vortex' ? .11 : .065, id === 'vortex' ? .16 : .4, .075, .8, i % 2 ? color : id === 'vortex' ? 0xffcb6b : 0xffe4a4);
        mote.userData.role = 'rain'; mote.userData.phase = i; mote.rotation.z = id === 'storm' ? -.4 : .3;
      }
      if (id === 'vortex') for (let i = 0; i < 2; i++) { const helix = add(this.arc, 0, .3 + i * .5, 0, .8 - i * .2, .7, .8, .5); helix.rotation.x = Math.PI / 2; helix.userData.role = 'ribbon'; helix.userData.phase = i; }
    }
    group.children.forEach(child => { child.userData.basePosition = child.position.clone(); child.userData.baseScale = child.scale.clone(); child.userData.baseRotation = child.rotation.clone(); });
    return group;
  }
  private animateEffect(group: T.Group, effect: HuntSnapshot['effects'][number], origin?: { x: number; z: number }) {
    const id = effect.skill, elapsed = Math.max(0, effect.duration - effect.remaining), progress = T.MathUtils.clamp(elapsed / Math.max(.01, effect.duration), 0, 1), reduced = !!this.options.reducedMotion;
    if (group.userData.spellShape) {
      // 2.0 직업별 형상: 목표 자리에 놓고, 시전자 위치는 목표 기준 상대 좌표로 넘겨요.
      group.position.set(effect.x, 0, effect.z); group.rotation.set(0, 0, 0); group.scale.setScalar(1);
      this.spells.pose(group, elapsed, effect.duration, effect.radius, origin ? { x: origin.x - effect.x, z: origin.z - effect.z } : null, this.cameraQuaternion);
      return;
    }
    const projectile = ['starbolt', 'arrow', 'pierce', 'leafOrb', 'tripleShot', 'moonArrow', 'sparkFlask', 'noteBolt', 'earthsong'].includes(id), melee = ['crescent', 'charge', 'acornRush', 'dawnSlash'].includes(id);
    // A radius-six gameplay area has a low silhouette; never grow a six-metre-tall effect over labels.
    group.position.set(effect.x, .12, effect.z); group.rotation.set(0, 0, 0);
    group.scale.setScalar(projectile ? 1 : melee ? 1.3 : Math.min(4.6, Math.max(.7, effect.radius)));
    group.scale.y = projectile || melee ? 1 : 1.15;
    if (id === 'dawnSlash') group.scale.x = 2.4;
    if (projectile && origin) {
      const travel = reduced ? 1 : Math.min(1, elapsed / Math.min(.36, effect.duration * .9));
      group.position.x = T.MathUtils.lerp(origin.x, effect.x, travel); group.position.z = T.MathUtils.lerp(origin.z, effect.z, travel);
      group.rotation.y = Math.atan2(effect.x - origin.x, effect.z - origin.z) + Math.PI;
    } else if (melee && origin) group.rotation.y = Math.atan2(effect.x - origin.x, effect.z - origin.z);
    if (id === 'thunderChain' && origin) { group.position.set(origin.x, .12, origin.z); group.rotation.y = Math.atan2(effect.x - origin.x, effect.z - origin.z) + Math.PI; group.scale.set(1, 1, 1); }
    if (!reduced && (id === 'vortex' || id === 'wind' || id === 'storm' || id === 'galeShot')) group.rotation.y += elapsed * (id === 'vortex' ? 1.8 : .8);
    const budget = this.options.lowQuality || reduced ? 6 : 16;
    group.children.forEach((child, index) => {
      child.visible = index < budget; child.position.copy(child.userData.basePosition); child.scale.copy(child.userData.baseScale); child.rotation.copy(child.userData.baseRotation);
      const role = child.userData.role, phase = child.userData.phase ?? index;
      if (role === 'lightning' && origin) { const length = Math.hypot(effect.x - origin.x, effect.z - origin.z); child.position.z = -length * (phase + .5) / 5; child.position.x = (phase % 2 ? 1 : -1) * .12; child.scale.z = length / 5 + .08; child.rotation.y = (phase % 2 ? 1 : -1) * Math.atan2(.24, Math.max(.1, length / 5)); }
      if (reduced) { if (role === 'comet' || role === 'cometTail') child.position.y = .35 + (role === 'cometTail' ? phase * .12 : 0); return; }
      if (role === 'blade') { const swing = id === 'acornRush' ? (progress * 3 + phase / 3) % 1 : progress; child.rotation.y += swing * Math.PI * 1.3 - phase * .16; child.scale.multiplyScalar(Math.max(.15, Math.sin(swing * Math.PI))); }
      else if (role === 'ground') child.scale.multiplyScalar(.85 + Math.min(1, elapsed * 5) * .15);
      else if (role === 'sprout') child.scale.y *= Math.min(1, elapsed * 7 + .12);
      else if (role === 'rain') {
        const p = (elapsed * (id === 'vortex' ? .85 : 1.7) + phase * .137) % 1;
        child.position.y = id === 'vortex' ? .15 + p * 1.6 : .12 + (1 - p) * 2.5;
        child.scale.multiplyScalar(.65 + Math.sin(p * Math.PI) * .35);
      } else if (role === 'comet' || role === 'cometTail') { child.position.y = Math.max(role === 'comet' ? .35 : .4, child.userData.basePosition.y - elapsed * 8); child.position.x -= Math.min(.4, elapsed) * .5; }
      else if (role === 'ribbon') child.rotation.z += elapsed * 1.7 + phase;
      else if (role === 'orbit') child.position.y += Math.sin(elapsed * 2 + index) * .07;
    });
  }
  private damageNumber(damage: number, x: number, z: number, critical = false) {
    if (typeof document === 'undefined') return;
    let value = this.numberPool.pop();
    if (!value && this.numbers.length >= 24) { value = this.numbers.shift()!; this.root.remove(value.sprite); }
    if (!value) {
      const canvas = document.createElement('canvas'); canvas.width = 256; canvas.height = 128;
      const texture = new T.CanvasTexture(canvas); texture.colorSpace = T.SRGBColorSpace;
      const material = new T.SpriteMaterial({ map: texture, transparent: true, depthTest: false, depthWrite: false, toneMapped: false });
      value = { sprite: new T.Sprite(material), texture, material, life: 1.1, y: 2.3, critical }; value.sprite.renderOrder = 20;
    }
    const canvas = value.texture.image as HTMLCanvasElement, ctx = canvas.getContext('2d'); if (!ctx) { this.numberPool.push(value); return; }
    ctx.clearRect(0, 0, 256, 128); ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.font = '400 66px "Berry Ribbon", sans-serif';
    const label = String(Math.max(1, Math.round(damage))), gradient = ctx.createLinearGradient(0, 45, 0, 110); gradient.addColorStop(0, '#ffffff'); gradient.addColorStop(.45, critical ? '#ffe7a0' : '#fff8bf'); gradient.addColorStop(1, critical ? '#ff9354' : '#ffc968');
    ctx.lineWidth = 10; ctx.strokeStyle = critical ? '#9c3d56' : '#4b3b55'; ctx.strokeText(label, 128, 107, 240); ctx.fillStyle = gradient; ctx.fillText(label, 128, 107, 240);
    if (critical) { ctx.font = '400 26px "Berry Ribbon", sans-serif'; ctx.lineWidth = 5; ctx.strokeText('치명타', 128, 35); ctx.fillStyle = '#fff2c0'; ctx.fillText('치명타', 128, 35); }
    value.texture.needsUpdate = true; value.life = 1.1; value.critical = critical; value.material.opacity = 1; value.sprite.scale.set(1.8, .9, 1); value.sprite.position.set(x, value.y, z); this.root.add(value.sprite); this.numbers.push(value);
  }
  pick(ndc: T.Vector2, camera: T.Camera): string | null {
    const ray = new T.Raycaster(); ray.setFromCamera(ndc, camera);
    for (const hit of ray.intersectObjects([...this.enemies.values()].filter(value => value.root.visible).map(value => value.root), true)) { let node: T.Object3D | null = hit.object; while (node) { if (typeof node.userData.huntEnemyId === 'string') return node.userData.huntEnemyId; node = node.parent; } }
    return null;
  }
  /** 보스·먼 구역 몬스터는 몸이 커서 효과도 크게, 더 높이 띄워요. */
  private burstSize() { const boss = this.options.boss || this.zone === 7 || this.zone === 11, grow = boss ? 1.7 : 1 + Math.min(this.zone, 6) * .06; return { scale: grow, y: (boss ? 1.9 : .8) * (boss ? 1 : grow) }; }
  dispose() { this.vfx.dispose(); this.bursts.dispose(); this.spells.dispose(); for (const texture of this.bossTextures) texture.dispose(); this.bossTextures = []; this.hitTimes.clear(); this.criticalDamage.clear(); this.root.removeFromParent(); for (const value of [...this.numbers, ...this.numberPool]) { value.texture.dispose(); value.material.dispose(); } this.numbers = []; this.numberPool = []; for (const geometry of this.geometries) geometry.dispose(); for (const material of this.materials) material.dispose(); this.geometries.clear(); this.materials.clear(); this.enemies.clear(); this.effects.clear(); this.effectOrigins.clear(); this.effectPool.clear(); this.impacts = []; this.impactPool = []; this.projectiles = []; this.projectilePool.clear(); this.castOrigins.clear(); this.colors.clear(); this.glowing.clear(); this.pendingDamage.clear(); this.root.clear(); }
}
