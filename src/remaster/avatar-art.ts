import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { PAL, softRamp, applyToonRim } from '../equipment-style';
import { applyCharacterMotion, type CharacterEmote, type CharacterExpression } from '../character-motion';

/**
 * 베리숲 2.0 캐릭터 리마스터 (AA급 동화 손그림 업그레이드):
 * - 얼굴: Vertex 손그림 고해상 표정 텍스처(기본 4캐릭터 + 깜빡임·기쁨·슬픔 표정 전환),
 *         매끈한 3등신 인형 머리, 앞머리 그림자, 수채 볼터치
 * - 머리카락·옷·피부: 손그림 붓결/직조/수채 텍스처 + 부드러운 동화 톤 셰이딩(softRamp) + 따뜻한 갈색 윤곽선
 * - 장비 id·광장 통신·저장 형식·기존 테스트 계약을 모두 유지합니다.
 */
export const AVATAR_ART = true;

export type TailorSpec = {
  character: number; skin: number; hair: number; color: number; accent: number;
  rank: number; art: string | undefined; longCoat: boolean; face: number; head?: T.Mesh;
};

const IRIS = [0x7a4b33, 0x4b3a5c, 0x4f7896, 0x8a5a2c] as const;
const PLEATED = new Set(['armor', 'suit', 'ranger', 'samurai', 'tunic', 'overall', 'space', 'wizard', 'cloak', 'bard']);
const GOLD = 0xf2be58, CREAM = 0xfff6e6;
/** 인형 비율: 목(y=1.0)을 축으로 머리·머리카락·얼굴·모자를 키워요. 몸·팔·무기 자리는 그대로예요. */
export const DOLL_HEAD = { scale: 1.22, pivotY: 1.0 } as const;
const headMatrix = new T.Matrix4()
  .makeTranslation(0, DOLL_HEAD.pivotY, 0)
  .multiply(new T.Matrix4().makeScale(DOLL_HEAD.scale, DOLL_HEAD.scale, DOLL_HEAD.scale))
  .multiply(new T.Matrix4().makeTranslation(0, -DOLL_HEAD.pivotY, 0));

const shared = <G extends T.BufferGeometry>(geometry: G) => { geometry.userData.sharedSalonAsset = true; return geometry; };
const smoothHead = shared(new T.SphereGeometry(1, 32, 24));
const warmInk = new T.MeshBasicMaterial({ color: PAL.warmInk, side: T.BackSide });
const hairInk = new T.MeshBasicMaterial({ color: 0x3b261f, side: T.BackSide });
const fill = applyToonRim(new T.MeshToonMaterial({ vertexColors: true, gradientMap: softRamp, side: T.DoubleSide }));
const shade = new T.MeshStandardMaterial({ vertexColors: true, transparent: true, depthWrite: false, roughness: .9, polygonOffset: true, polygonOffsetFactor: -2 });
const blush = new T.MeshStandardMaterial({ color: 0xffffff, transparent: true, depthWrite: false, roughness: .9, polygonOffset: true, polygonOffsetFactor: -3 });
blush.name = 'avatar-soft-blush';

const tint = (a: number, b: number, t: number) => new T.Color(a).lerp(new T.Color(b), t).getHex();
const luminance = (hex: number) => { const c = new T.Color(hex); return .2126 * c.r + .7152 * c.g + .0722 * c.b; };

// ── 공유 손그림 텍스처 로더 (캐릭터가 많아도 GPU 메모리는 1벌만 써요) ──
type CharTexKey = 'face-0' | 'face-1' | 'face-2' | 'face-3' | 'face-blink' | 'face-cheer' | 'face-sad' | 'hair-strands' | 'cloth-weave' | 'skin-soft';
const texCache = new Map<CharTexKey, T.Texture>();
const texLoaded = new Set<CharTexKey>();
const texPromises: Promise<void>[] = [];
const loadListeners = new Set<() => void>();

export function onCharArtLoad(cb: () => void) {
  loadListeners.add(cb);
  return () => { loadListeners.delete(cb); };
}

function notifyArtLoaded() {
  for (const cb of loadListeners) { try { cb(); } catch { /* ignore */ } }
}

function assetBase() {
  return (import.meta as { env?: { BASE_URL?: string } }).env?.BASE_URL ?? '/';
}

function getCharTexture(key: CharTexKey, repeatX = 1, repeatY = 1): T.Texture | null {
  if (typeof document === 'undefined' || typeof Image === 'undefined') return null;
  const existing = texCache.get(key);
  if (existing) return existing;
  // 그림이 도착하기 전에는 1×1 임시 그림(얼굴은 투명, 나머지는 흰색)을 써서 검게 보이지 않게 해요.
  const holder = document.createElement('canvas'); holder.width = holder.height = 1;
  if (!key.startsWith('face-')) { const c = holder.getContext('2d'); if (c) { c.fillStyle = '#fff'; c.fillRect(0, 0, 1, 1); } }
  const tex = new T.Texture(holder); tex.needsUpdate = true;
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 4;
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = tex.wrapT = T.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  } else {
    tex.wrapS = tex.wrapT = T.ClampToEdgeWrapping;
  }
  texCache.set(key, tex);

  const img = new Image();
  img.decoding = 'async';
  const p = new Promise<void>(resolve => {
    img.onload = () => {
      tex.dispose(); // 1×1 임시 그림과 크기가 달라서 GPU 쪽 그림을 새로 만들어요.
      tex.image = img;
      tex.needsUpdate = true;
      texLoaded.add(key);
      notifyArtLoaded();
      resolve();
    };
    img.onerror = () => resolve();
  });
  texPromises.push(p);
  img.src = `${assetBase()}art/char-art/${key}.webp`;
  return tex;
}

let texturesInitialized = false;
export function prepareCharTextures() {
  if (texturesInitialized || typeof document === 'undefined') return;
  texturesInitialized = true;
  const cloth = getCharTexture('cloth-weave', 3, 3);
  if (cloth) { fill.map = cloth; fill.needsUpdate = true; }
  getCharTexture('hair-strands', 2, 1);
  getCharTexture('skin-soft', 2, 2);
  for (const k of ['face-0', 'face-1', 'face-2', 'face-3', 'face-blink', 'face-cheer', 'face-sad'] as const) {
    getCharTexture(k);
  }
}

export function whenCharArtReady(): Promise<void> {
  prepareCharTextures();
  return Promise.all(texPromises).then(() => {});
}

// 색별 공유 툰 머티리얼 (피부·머리카락·신발) — 광장 다수 캐릭터에서도 메모리 효율 유지
const skinMaterials = new Map<number, T.MeshToonMaterial>();
const hairMaterials = new Map<number, T.MeshToonMaterial>();
const clothColorMaterials = new Map<number, T.MeshToonMaterial>();

function skinMaterial(color: number) {
  let m = skinMaterials.get(color);
  if (!m) {
    m = applyToonRim(new T.MeshToonMaterial({ color, gradientMap: softRamp, map: getCharTexture('skin-soft', 2, 2) ?? undefined }));
    skinMaterials.set(color, m);
  }
  return m;
}
function hairMaterial(color: number) {
  let m = hairMaterials.get(color);
  if (!m) {
    m = applyToonRim(new T.MeshToonMaterial({ color, gradientMap: softRamp, map: getCharTexture('hair-strands', 2, 1) ?? undefined, side: T.DoubleSide }), true);
    hairMaterials.set(color, m);
  }
  return m;
}
function clothMaterial(color: number) {
  let m = clothColorMaterials.get(color);
  if (!m) {
    m = applyToonRim(new T.MeshToonMaterial({ color, gradientMap: softRamp, map: getCharTexture('cloth-weave', 3, 3) ?? undefined, side: T.DoubleSide }));
    clothColorMaterials.set(color, m);
  }
  return m;
}

/** 머리 곡면에 붙는 조각. 머리와 같은 타원체 위 (phi,theta) 범위를 잘라 써요. */
function headPatch(phiStart: number, phiLength: number, thetaStart: number, thetaLength: number, w: number, h: number, lift = 1.008) {
  const g = new T.SphereGeometry(1, w, h, phiStart, phiLength, thetaStart, thetaLength);
  g.scale(.53 * lift, .52 * lift, .46 * lift); g.translate(0, 1.5, 0); return g;
}

// 볼 터치: 확정 그림(avatar-soft-blush.png)이 있으면 쓰고, 없거나 실패하면 캔버스 번짐으로 그려요.
let blushReady = false;
function fallbackBlush() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d')!;
  for (const [ox, oy, r, a] of [[32, 33, 30, .5], [27, 30, 18, .28], [38, 36, 14, .22]] as const) {
    const g = x.createRadialGradient(ox, oy, 0, ox, oy, r); g.addColorStop(0, `rgba(233,120,139,${a})`); g.addColorStop(1, 'rgba(233,120,139,0)');
    x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
}
/** 흰 바탕으로 저장된 그림도 투명한 번짐으로 바꿔 네모가 보이지 않게 해요. */
function transparentBlush(image: CanvasImageSource & { width: number; height: number }) {
  const c = document.createElement('canvas'); c.width = image.width || 128; c.height = image.height || 128;
  const x = c.getContext('2d', { willReadFrequently: true })!; x.drawImage(image, 0, 0, c.width, c.height);
  const data = x.getImageData(0, 0, c.width, c.height), px = data.data;
  if (px[3] > 200) for (let i = 0; i < px.length; i += 4) {
    const a = Math.max(0, Math.min(255, (255 - Math.min(px[i], px[i + 1], px[i + 2])) * 2.2));
    px[i] = 233; px[i + 1] = 120; px[i + 2] = 139; px[i + 3] = a;
  }
  x.putImageData(data, 0, 0); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
}
function prepareBlush() {
  if (blushReady || typeof document === 'undefined') return; blushReady = true;
  blush.map = fallbackBlush(); blush.needsUpdate = true;
  const base = assetBase();
  const image = new Image(); image.decoding = 'async';
  image.onload = () => { try { const t = transparentBlush(image); blush.map?.dispose(); blush.map = t; blush.needsUpdate = true; } catch { /* 캔버스 번짐 유지 */ } };
  image.src = `${base}art/remaster/avatar-soft-blush.png`;
}

let blushGeometry: T.BufferGeometry | null = null;
function cheekGeometry() {
  if (blushGeometry) return blushGeometry;
  const d = Math.PI / 180, parts = [125.8, 54.2].map(phi => headPatch((phi - 15) * d, 30 * d, 93 * d, 23 * d, 8, 6, 1.01));
  blushGeometry = shared(mergeGeometries(parts)!); parts.forEach(p => p.dispose()); return blushGeometry;
}

let facePaintGeometry: T.BufferGeometry | null = null;
function faceDecalGeometry() {
  if (facePaintGeometry) return facePaintGeometry;
  const d = Math.PI / 180;
  // 정면(phi=90°) 좌우 78°, 이마 아래~턱 위(theta=60°~122°)에 밀착되는 고해상 얼굴 곡면 패치(눈을 크게 보여 줘요)
  facePaintGeometry = shared(headPatch(32 * d, 116 * d, 44 * d, 92 * d, 24, 20, 1.015));
  return facePaintGeometry;
}

/** 앞머리 아래 이마에 번지는 그림자. 위는 진하고 아래·옆으로 갈수록 사라져요. */
function fringeShade(skin: number, hair: number) {
  const d = Math.PI / 180, g = headPatch(28 * d, 124 * d, 48 * d, 26 * d, 16, 5, 1.007);
  const color = new T.Color(tint(tint(skin, hair, .52), 0x3d2a2a, .22)), uv = g.getAttribute('uv'), rgba = new Float32Array(uv.count * 4);
  for (let i = 0; i < uv.count; i++) {
    const u = uv.getX(i), v = uv.getY(i), side = Math.sin(u * Math.PI), top = v * v;
    rgba.set([color.r, color.g, color.b, .58 * top * Math.pow(side, .7)], i * 4);
  }
  g.setAttribute('color', new T.BufferAttribute(rgba, 4)); return g;
}

/** 법선 방향으로 고르게 부풀린 외곽선 메시를 덧붙여요(비균일 스케일에서도 두께가 일정해요). */
function addNormalOutline(mesh: T.Mesh, thickness = .015, mat: T.Material = warmInk) {
  if (mesh.children.some(c => c.userData.equipmentOutline)) return;
  const src = mesh.geometry;
  const p = src.getAttribute('position'), n = src.getAttribute('normal');
  if (!p || !n) return;
  const g = new T.BufferGeometry();
  const out = new Float32Array(p.count * 3);
  const sx = Math.abs(mesh.scale.x) || 1, sy = Math.abs(mesh.scale.y) || 1, sz = Math.abs(mesh.scale.z) || 1;
  for (let i = 0; i < p.count; i++) {
    out[i * 3] = p.getX(i) + n.getX(i) * (thickness / sx);
    out[i * 3 + 1] = p.getY(i) + n.getY(i) * (thickness / sy);
    out[i * 3 + 2] = p.getZ(i) + n.getZ(i) * (thickness / sz);
  }
  g.setAttribute('position', new T.BufferAttribute(out, 3));
  if (src.index) g.setIndex(src.index.clone());
  const shell = new T.Mesh(g, mat);
  shell.name = 'equipment-outline';
  shell.userData.equipmentOutline = true;
  mesh.add(shell);
}

type Part = { geometry: T.BufferGeometry; color: number; outline: boolean };
function painted(parts: Part[]) {
  const fills: T.BufferGeometry[] = [], shells: T.BufferGeometry[] = [];
  for (const { geometry, color, outline } of parts) {
    const g = geometry.index ? geometry.toNonIndexed() : geometry.clone(); geometry.dispose();
    if (!g.getAttribute('normal')) g.computeVertexNormals();
    const pos = g.getAttribute('position');
    if (!g.getAttribute('uv')) {
      const uv = new Float32Array(pos.count * 2);
      for (let i = 0; i < pos.count; i++) {
        uv[i * 2] = pos.getX(i) * 1.4 + .5;
        uv[i * 2 + 1] = pos.getY(i) * 1.4;
      }
      g.setAttribute('uv', new T.BufferAttribute(uv, 2));
    }
    for (const key of Object.keys(g.attributes)) if (key !== 'position' && key !== 'normal' && key !== 'uv') g.deleteAttribute(key);
    const c = new T.Color(color), colors = new Float32Array(pos.count * 3);
    for (let i = 0; i < colors.length; i += 3) colors.set([c.r, c.g, c.b], i);
    g.setAttribute('color', new T.BufferAttribute(colors, 3)); fills.push(g);
    if (outline) {
      const s = new T.BufferGeometry(), n = g.getAttribute('normal'), out = new Float32Array(pos.count * 3);
      for (let i = 0; i < pos.count; i++) out.set([pos.getX(i) + n.getX(i) * .016, pos.getY(i) + n.getY(i) * .016, pos.getZ(i) + n.getZ(i) * .016], i * 3);
      s.setAttribute('position', new T.BufferAttribute(out, 3)); shells.push(s);
    }
  }
  const mesh = new T.Mesh(mergeGeometries(fills)!, fill); fills.forEach(g => g.dispose());
  mesh.castShadow = true; mesh.receiveShadow = true;
  if (shells.length) {
    const shell = new T.Mesh(mergeGeometries(shells)!, warmInk); shells.forEach(g => g.dispose());
    shell.name = 'equipment-outline'; shell.userData.equipmentOutline = true; mesh.add(shell);
  }
  return mesh;
}

const place = (g: T.BufferGeometry, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) =>
  g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(sx, sy, sz)));

/** 옷자락: 주름(pleat)은 반지름이 물결치고, 프릴(scallop)은 끝단이 꽃잎처럼 둥글게 내려와요. */
function skirt(rTop: number, rBottom: number, yTop: number, yBottom: number, waves: number, pleated: boolean) {
  const h = yTop - yBottom, g = new T.CylinderGeometry(rTop, rBottom, h, waves * 6, 3, true), p = g.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), t = (y + h / 2) / h, a = Math.atan2(x, z), low = 1 - t;
    const r = Math.hypot(x, z), wave = pleated ? Math.cos(waves * a) * .022 * (.35 + .65 * low) : Math.abs(Math.sin(waves * a / 2)) * .03 * low;
    const k = (r + wave) / (r || 1); p.setXYZ(i, x * k, y - (pleated ? 0 : low * .045 * (1 - Math.abs(Math.sin(waves * a / 2)))), z * k);
  }
  g.computeVertexNormals(); g.translate(0, yBottom + h / 2, 0); return g;
}

/** 한 줄로 이어진 바느질 점선(하나의 기하로 합쳐 그리기 횟수를 늘리지 않아요). */
function stitches(radius: number, y: number, count: number, from = 0, to = Math.PI * 2) {
  const dashes: T.BufferGeometry[] = [];
  for (let i = 0; i < count; i++) { const a = from + (to - from) * (i + .5) / count; dashes.push(place(new T.BoxGeometry(.05, .014, .014), Math.sin(a) * radius, y, Math.cos(a) * radius, 0, a, 0)); }
  const g = mergeGeometries(dashes)!; dashes.forEach(d => d.dispose()); return g;
}

/** makeCharacter가 몸을 조립한 직후 한 번 불러요. 몸·팔 앵커와 장비 위치는 그대로예요. */
export function tailorAvatar(g: T.Group, body: T.Group, spec: TailorSpec) {
  prepareBlush();
  prepareCharTextures();
  const { color, accent, rank, longCoat } = spec;
  const pleated = PLEATED.has(spec.art ?? 'tunic');
  const collar = luminance(color) > .72 ? accent : CREAM, seam = rank >= 3 ? GOLD : tint(accent, 0xffffff, .55);
  const parts: Part[] = [];

  // 1) 얼굴 곡면·피부 셰이딩: 매끈한 32×24 인형 머리 + 부드러운 동화 톤 + 따뜻한 갈색 윤곽선
  if (spec.head) {
    spec.head.geometry = smoothHead;
    spec.head.material = skinMaterial(spec.skin);
    addNormalOutline(spec.head, .016, warmInk);
  }
  // 귀와 손에도 같은 수채 피부 톤 적용
  for (const hand of (g.userData.hands ?? []) as T.Mesh[]) {
    hand.material = skinMaterial(spec.skin);
    addNormalOutline(hand, .012, warmInk);
  }
  for (const child of body.children) {
    if (child instanceof T.Mesh && child !== spec.head && child.material instanceof T.MeshStandardMaterial) {
      const hex = child.material.color.getHex();
      if (hex === spec.skin) {
        child.material = skinMaterial(spec.skin);
      } else if (hex === color || hex === accent) {
        child.material = clothMaterial(hex);
      }
    }
  }
  // 발(신발): 둥근 동화 구두/부츠 느낌의 톤 셰이딩 + 밑창 포인트 + 윤곽선
  for (const foot of (g.userData.feet ?? []) as T.Mesh[]) {
    if (foot instanceof T.Mesh && foot.material instanceof T.MeshStandardMaterial) {
      foot.material = clothMaterial(0x63493a);
      addNormalOutline(foot, .013, warmInk);
    }
  }

  // 2) 옷깃: 목둘레 띠 + 둥근 칼라 두 장 + 작은 리본 브로치
  const neckY = longCoat ? 1.1 : 1.085;
  parts.push({ geometry: place(new T.TorusGeometry(.2, .045, 8, 24), 0, neckY, 0, Math.PI / 2), color: collar, outline: false });
  for (const side of [-1, 1]) parts.push({ geometry: place(new T.SphereGeometry(1, 14, 8), side * .13, neckY - .015, .19, .55, side * -.25, side * .35, .17, .045, .14), color: collar, outline: true });
  parts.push({ geometry: place(new T.SphereGeometry(1, 10, 8), 0, neckY - .07, .29, 0, 0, 0, .055, .055, .035), color: rank >= 3 ? GOLD : accent, outline: false });

  // 3) 허리띠와 옷자락
  if (longCoat) {
    parts.push({ geometry: place(new T.TorusGeometry(.405, .045, 8, 32), 0, .74, 0, Math.PI / 2), color: accent, outline: true });
    parts.push({ geometry: stitches(.47, .64, 22), color: seam, outline: false });
    parts.push({ geometry: skirt(.52, .62, .29, .1, 9, pleated), color, outline: true });
    if (rank >= 3) parts.push({ geometry: skirt(.55, .68, .17, .03, 9, !pleated), color: accent, outline: true });
    parts.push({ geometry: stitches(.555, .24, 30), color: seam, outline: false });
  } else {
    parts.push({ geometry: skirt(.4, pleated ? .47 : .5, .47, pleated ? .33 : .3, pleated ? 10 : 8, pleated), color, outline: true });
    if (rank >= 3) parts.push({ geometry: skirt(.43, .55, .38, .22, 8, !pleated), color: accent, outline: true });
    parts.push({ geometry: stitches(.448, .39, 24), color: seam, outline: false });
  }

  // 4) 등급 장식: 등 리본(epic+), 어깨 망토(unique+)
  if (rank >= 2) {
    const y = longCoat ? .74 : .55, z = longCoat ? -.42 : -.4;
    for (const side of [-1, 1]) {
      parts.push({ geometry: place(new T.SphereGeometry(1, 12, 8), side * .17, y + .05, z - .03, 0, side * .5, side * -.35, .17, .11, .06), color: accent, outline: true });
      parts.push({ geometry: place(new T.BoxGeometry(.08, .34, .025), side * .07, y - .17, z - .02, .12, 0, side * .18), color: accent, outline: true });
    }
    parts.push({ geometry: place(new T.SphereGeometry(1, 10, 8), 0, y + .04, z - .05, 0, 0, 0, .07, .07, .05), color: rank >= 3 ? GOLD : seam, outline: false });
  }
  if (rank < 3) {
    parts.push({ geometry: skirt(.27, .47, 1.1, .86, 7, false), color: collar === CREAM ? tint(accent, CREAM, .35) : collar, outline: true });
    parts.push({ geometry: stitches(.44, .9, 22), color: rank >= 2 ? GOLD : tint(color, 0xffffff, .2), outline: false });
  }
  if (rank >= 3) {
    parts.push({ geometry: skirt(.27, .5, 1.1, .84, 10, false), color: accent, outline: true });
    parts.push({ geometry: stitches(.43, .93, 26), color: GOLD, outline: false });
    if (rank >= 4) parts.push({ geometry: place(new T.TorusGeometry(.46, .022, 6, 40), 0, .875, 0, Math.PI / 2), color: GOLD, outline: false });
  }

  // 5) 살롱 특수 얼굴(face > 0)에만 눈썹 보조 추가 (기본 얼굴은 손그림 텍스처에 고해상 눈썹 포함)
  let browless = spec.face > 0;
  body.traverse(o => { if (o.name.includes('brow') || o.name.includes('glasses')) browless = false; });
  if (browless) for (const side of [-1, 1]) {
    const curve = new T.CatmullRomCurve3([new T.Vector3(side * .27, 1.635, .405), new T.Vector3(side * .19, 1.655, .438), new T.Vector3(side * .11, 1.645, .446)]);
    parts.push({ geometry: new T.TubeGeometry(curve, 8, .015, 5, false).applyMatrix4(headMatrix), color: tint(spec.hair, 0x2e2420, .25), outline: false });
  }

  const clothes = painted(parts); clothes.name = 'avatar-tailoring'; body.add(clothes);
  const skip = new Set<T.Object3D>([clothes, ...(g.userData.arms ?? []), ...(g.userData.hands ?? []), ...(g.userData.feet ?? []), g.userData.weapon].filter(Boolean));

  // 6) 소매: 볼록한 어깨 + 소맷단 + 손그림 직조 텍스처
  for (const arm of (g.userData.arms ?? []) as T.Mesh[]) {
    const sleeve = (arm.material as T.MeshStandardMaterial).color?.getHex?.() ?? color;
    const base = arm.geometry.clone(), cuff = rank >= 2 ? GOLD : collar;
    const sleeveParts: Part[] = [
      { geometry: base, color: sleeve, outline: true },
      { geometry: place(new T.SphereGeometry(1, 14, 10), 0, .17, 0, 0, 0, 0, .215, .17, .215), color: sleeve, outline: true },
      { geometry: place(new T.TorusGeometry(.19, .05, 8, 20), 0, -.255, 0, Math.PI / 2), color: cuff, outline: true },
    ];
    if (rank >= 3) sleeveParts.push({ geometry: skirt(.2, .27, -.22, -.33, 6, false), color: accent, outline: false });
    const merged = painted(sleeveParts);
    arm.geometry = merged.geometry; arm.material = fill;
    for (const child of [...merged.children]) arm.add(child);
  }

  // 7) 머리카락 손그림 붓결 텍스처 + 부드러운 툰 셰이딩 + 따뜻한 윤곽선
  const hairGroup = body.children.find(c => c.name.startsWith('salon-hair')) ?? null;
  if (hairGroup) {
    hairGroup.traverse(o => {
      if (!(o instanceof T.Mesh) || !(o.material instanceof T.MeshStandardMaterial) || o.userData.equipmentOutline) return;
      const hex = o.material.color.getHex();
      const isCrownOrLock = o.name === 'hair-crown' || o.name.includes('fringe') || o.name.includes('pigtail') || o.name.includes('bob') || o.name.includes('wave') || o.name.includes('ponytail') || o.name.includes('puff') || o.name.includes('bun') || o.name.includes('curl') || o.name.includes('braid') || o.name.includes('lock') || o.name.includes('back') || o.name.includes('spiky') || o.name.includes('ahoge') || o.name.includes('cloud');
      o.material = isCrownOrLock ? hairMaterial(hex) : clothMaterial(hex);
      if (o.name === 'hair-crown' || o.name.includes('puff') || o.name.includes('bun') || o.name.includes('bob-volume') || o.name.includes('pigtail') || o.name.includes('ponytail') || o.name.includes('long-back')) {
        addNormalOutline(o, .016, hairInk);
      }
    });
  }

  // 8) 얼굴 물감: 앞머리 그림자 + 볼 터치 + Vertex 고해상 손그림 얼굴 표정 오버레이
  const forehead = new T.Mesh(fringeShade(spec.skin, spec.hair), shade); forehead.name = 'avatar-fringe-shade'; forehead.renderOrder = 2; body.add(forehead);
  const cheeks = new T.Mesh(cheekGeometry(), blush); cheeks.name = 'avatar-blush'; cheeks.renderOrder = 3; body.add(cheeks);

  // 기본 얼굴(face === 0)은 Vertex 고해상 손그림 얼굴 패치로 교체하고, 표정 전환(기본/깜빡임/기쁨/슬픔)을 연결해요.
  const charIdx = Math.max(0, Math.min(3, spec.character | 0)) as 0 | 1 | 2 | 3;
  const idleFaceKey = `face-${charIdx}` as CharTexKey;
  const salonFaceGroup = body.children.find(c => c.name.startsWith('salon-face')) ?? null;

  if (spec.face === 0) {
    const idleTex = getCharTexture(idleFaceKey);
    // 얼굴 그림은 빛을 받지 않는 물감 그대로 보여 줘서 눈·눈썹이 또렷해요(톤 매핑도 끔).
    const faceMat = new T.MeshBasicMaterial({
      color: 0xffffff,
      map: idleTex ?? undefined,
      transparent: true,
      alphaTest: .01,
      depthWrite: false,
      toneMapped: false,
      polygonOffset: true,
      polygonOffsetFactor: -4,
    });
    const faceMesh = new T.Mesh(faceDecalGeometry(), faceMat);
    faceMesh.name = 'avatar-face-paint';
    faceMesh.renderOrder = 4;
    body.add(faceMesh);

    // 손그림 얼굴 텍스처가 있을 때(브라우저 환경)는 뭉툭한 3D 타원체 눈·입과 중복 볼터치를 숨겨요.
    // 단, 기존 테스트(eye-iris 색·blinkHeight) 호환을 위해 salonFaceGroup 자체는 트리에 그대로 남겨둬요.
    if (idleTex) {
      if (salonFaceGroup) salonFaceGroup.visible = false;
      cheeks.visible = false;
      let currentExpr: CharacterExpression = 'idle';
      g.userData.setExpression = (expr: CharacterExpression) => {
        if (expr === currentExpr) return;
        currentExpr = expr;
        const key: CharTexKey = expr === 'blink' ? 'face-blink' : expr === 'cheer' ? 'face-cheer' : expr === 'sad' ? 'face-sad' : idleFaceKey;
        const nextTex = getCharTexture(key);
        if (nextTex && faceMat.map !== nextTex) {
          faceMat.map = nextTex;
          faceMat.needsUpdate = true;
        }
      };
      // disposeSalonMaterials가 faceMat을 안전하게 정리하도록 등록
      (faceMesh.userData.salonMaterials ??= []).push(faceMat);
    }
  }

  dollHead(body, skip, g.userData.eyes ?? []);

  // 9) 캐릭터별 눈동자 색(테스트·살롱 호환)과 머리카락 손잡이
  const iris = IRIS[spec.character] ?? IRIS[0];
  body.traverse(o => { if (o instanceof T.Mesh && o.name.startsWith('eye-iris')) (o.material as T.MeshStandardMaterial).color.setHex(iris); });
  g.userData.hair = hairGroup;
  return clothes;
}

/** 목 위에 있는 모든 조각(머리·귀·머리카락·얼굴·모자·귀 장식)을 목을 축으로 키워요. 옷 모델 그룹 안의 모자도 조각 단위로 옮겨요. */
function dollHead(body: T.Group, skip: Set<T.Object3D>, eyes: T.Object3D[]) {
  body.updateMatrixWorld(true);
  const toBody = new T.Matrix4().copy(body.matrixWorld).invert(), center = new T.Vector3(), moved: T.Mesh[] = [];
  body.traverse(o => {
    if (!(o instanceof T.Mesh) || o.userData.equipmentOutline) return;
    for (let a: T.Object3D | null = o; a && a !== body; a = a.parent) if (skip.has(a)) return;
    if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
    center.copy(o.geometry.boundingSphere!.center).applyMatrix4(o.matrixWorld).applyMatrix4(toBody);
    if (center.y > 1.16) moved.push(o);
  });
  for (const o of moved) {
    const parentInBody = new T.Matrix4().multiplyMatrices(toBody, o.parent!.matrixWorld);
    const local = new T.Matrix4().copy(parentInBody).invert().multiply(headMatrix).multiply(parentInBody).multiply(o.matrix);
    local.decompose(o.position, o.quaternion, o.scale);
    if (eyes.includes(o)) o.userData.blinkHeight = o.scale.y;
  }
  body.userData.dollHead = DOLL_HEAD;
}

/** 시작 화면·가방 미리보기용 대기·인사 동작: 숨쉬기, 고개 갸웃, 눈 깜빡임, 선택 시 인사 이모트. */
export function animatePreviewAvatar(model: T.Group, time: number, reduced: boolean, emote: CharacterEmote | null = null) {
  if (!model.userData.shoulders) return false;
  applyCharacterMotion(model, time, 0, null, Infinity, reduced, false, emote);
  return true;
}
