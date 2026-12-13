import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { PAL, ramp } from '../equipment-style';
import { applyCharacterMotion } from '../character-motion';

/**
 * 베리숲 2.0 캐릭터 리마스터: 손으로 빚은 인형.
 * - 얼굴: 매끈한 머리, 수채 볼 터치, 앞머리 그림자, 캐릭터별 눈동자 색, 부드러운 눈썹
 * - 의상: 옷깃·부푼 소매·소맷단·주름 옷자락·바느질, 등급이 오를수록 리본·어깨 망토·두 겹 옷자락
 * 장비 id·광장 통신·저장 형식은 건드리지 않고, 기존 모델 위에 덧입혀요.
 * AVATAR_ART를 false로 두면 이전 조립 방식 그대로 돌아가요(설계서 4-5 avatarArt).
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
const headMatrix = new T.Matrix4().makeTranslation(0, DOLL_HEAD.pivotY, 0).multiply(new T.Matrix4().makeScale(DOLL_HEAD.scale, DOLL_HEAD.scale, DOLL_HEAD.scale)).multiply(new T.Matrix4().makeTranslation(0, -DOLL_HEAD.pivotY, 0));

const shared = <G extends T.BufferGeometry>(geometry: G) => { geometry.userData.sharedSalonAsset = true; return geometry; };
const smoothHead = shared(new T.SphereGeometry(1, 32, 24));
const fill = new T.MeshToonMaterial({ vertexColors: true, gradientMap: ramp, side: T.DoubleSide });
const ink = new T.MeshBasicMaterial({ color: PAL.ink, side: T.BackSide });
const shade = new T.MeshStandardMaterial({ vertexColors: true, transparent: true, depthWrite: false, roughness: .9, polygonOffset: true, polygonOffsetFactor: -2 });
const blush = new T.MeshStandardMaterial({ color: 0xffffff, transparent: true, depthWrite: false, roughness: .9, polygonOffset: true, polygonOffsetFactor: -3 });
blush.name = 'avatar-soft-blush';

const tint = (a: number, b: number, t: number) => new T.Color(a).lerp(new T.Color(b), t).getHex();
const luminance = (hex: number) => { const c = new T.Color(hex); return .2126 * c.r + .7152 * c.g + .0722 * c.b; };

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
  const base = (import.meta as { env?: { BASE_URL?: string } }).env?.BASE_URL ?? '/';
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
/** 앞머리 아래 이마에 번지는 그림자. 위는 진하고 아래·옆으로 갈수록 사라져요. */
function fringeShade(skin: number, hair: number) {
  const d = Math.PI / 180, g = headPatch(30 * d, 120 * d, 50 * d, 25 * d, 16, 5, 1.006);
  const color = new T.Color(tint(tint(skin, hair, .55), 0x3d2a2a, .2)), uv = g.getAttribute('uv'), rgba = new Float32Array(uv.count * 4);
  for (let i = 0; i < uv.count; i++) {
    const u = uv.getX(i), v = uv.getY(i), side = Math.sin(u * Math.PI), top = v * v;
    rgba.set([color.r, color.g, color.b, .62 * top * Math.pow(side, .7)], i * 4);
  }
  g.setAttribute('color', new T.BufferAttribute(rgba, 4)); return g;
}

type Part = { geometry: T.BufferGeometry; color: number; outline: boolean };
function painted(parts: Part[]) {
  const fills: T.BufferGeometry[] = [], shells: T.BufferGeometry[] = [];
  for (const { geometry, color, outline } of parts) {
    const g = geometry.index ? geometry.toNonIndexed() : geometry.clone(); geometry.dispose();
    for (const key of Object.keys(g.attributes)) if (key !== 'position' && key !== 'normal') g.deleteAttribute(key);
    if (!g.getAttribute('normal')) g.computeVertexNormals();
    const c = new T.Color(color), colors = new Float32Array(g.getAttribute('position').count * 3);
    for (let i = 0; i < colors.length; i += 3) colors.set([c.r, c.g, c.b], i);
    g.setAttribute('color', new T.BufferAttribute(colors, 3)); fills.push(g);
    if (outline) {
      const s = new T.BufferGeometry(), p = g.getAttribute('position'), n = g.getAttribute('normal'), out = new Float32Array(p.count * 3);
      for (let i = 0; i < p.count; i++) out.set([p.getX(i) + n.getX(i) * .017, p.getY(i) + n.getY(i) * .017, p.getZ(i) + n.getZ(i) * .017], i * 3);
      s.setAttribute('position', new T.BufferAttribute(out, 3)); shells.push(s);
    }
  }
  const mesh = new T.Mesh(mergeGeometries(fills)!, fill); fills.forEach(g => g.dispose());
  mesh.castShadow = true; mesh.receiveShadow = true;
  if (shells.length) {
    const shell = new T.Mesh(mergeGeometries(shells)!, ink); shells.forEach(g => g.dispose());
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
  const { color, accent, rank, longCoat } = spec;
  const pleated = PLEATED.has(spec.art ?? 'tunic');
  const collar = luminance(color) > .72 ? accent : CREAM, seam = rank >= 3 ? GOLD : tint(accent, 0xffffff, .55);
  const parts: Part[] = [];
  // 1) 얼굴 곡면: 낮은 다면체 머리를 매끈한 인형 머리로 바꿔요.
  if (spec.head) spec.head.geometry = smoothHead;
  // 2) 옷깃: 목둘레 띠 + 둥근 칼라 두 장(작은 화면에서도 목선이 또렷해요).
  const neckY = longCoat ? 1.1 : 1.085;
  parts.push({ geometry: place(new T.TorusGeometry(.2, .045, 8, 24), 0, neckY, 0, Math.PI / 2), color: collar, outline: false });
  for (const side of [-1, 1]) parts.push({ geometry: place(new T.SphereGeometry(1, 14, 8), side * .13, neckY - .015, .19, .55, side * -.25, side * .35, .17, .045, .14), color: collar, outline: true });
  parts.push({ geometry: place(new T.SphereGeometry(1, 10, 8), 0, neckY - .07, .29, 0, 0, 0, .05, .05, .03), color: rank >= 3 ? GOLD : accent, outline: false });
  // 3) 허리띠와 옷자락: 긴 옷은 허리 리본띠, 짧은 옷은 기존 벨트 아래로 퍼지는 옷자락.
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
  // 4) 등급 장식: 빛나는(epic)부터 등 리본, 별빛(unique)부터 어깨 망토.
  if (rank >= 2) {
    const y = longCoat ? .74 : .55, z = longCoat ? -.42 : -.4;
    for (const side of [-1, 1]) {
      parts.push({ geometry: place(new T.SphereGeometry(1, 12, 8), side * .17, y + .05, z - .03, 0, side * .5, side * -.35, .17, .11, .06), color: accent, outline: true });
      parts.push({ geometry: place(new T.BoxGeometry(.08, .34, .025), side * .07, y - .17, z - .02, .12, 0, side * .18), color: accent, outline: true });
    }
    parts.push({ geometry: place(new T.SphereGeometry(1, 10, 8), 0, y + .04, z - .05, 0, 0, 0, .07, .07, .05), color: rank >= 3 ? GOLD : seam, outline: false });
  }
  // 짧은 케이프 칼라: 기본 옷부터 어깨 외곽이 둥글게 퍼져 광장 크기에서도 실루엣이 달라요.
  if (rank < 3) {
    parts.push({ geometry: skirt(.27, .47, 1.1, .86, 7, false), color: collar === CREAM ? tint(accent, CREAM, .35) : collar, outline: true });
    parts.push({ geometry: stitches(.44, .9, 22), color: rank >= 2 ? GOLD : tint(color, 0xffffff, .2), outline: false });
  }
  if (rank >= 3) {
    parts.push({ geometry: skirt(.27, .5, 1.1, .84, 10, false), color: accent, outline: true });
    parts.push({ geometry: stitches(.43, .93, 26), color: GOLD, outline: false });
    if (rank >= 4) parts.push({ geometry: place(new T.TorusGeometry(.46, .022, 6, 40), 0, .875, 0, Math.PI / 2), color: GOLD, outline: false });
  }
  // 5) 눈썹: 눈썹이 없는 얼굴에만 머리색 눈썹을 그려 표정을 살려요.
  let browless = true; body.traverse(o => { if (o.name.includes('brow') || o.name.includes('glasses')) browless = false; });
  if (browless) for (const side of [-1, 1]) {
    const curve = new T.CatmullRomCurve3([new T.Vector3(side * .27, 1.635, .405), new T.Vector3(side * .19, 1.655, .438), new T.Vector3(side * .11, 1.645, .446)]);
    parts.push({ geometry: new T.TubeGeometry(curve, 8, .015, 5, false).applyMatrix4(headMatrix), color: tint(spec.hair, 0x2e2420, .25), outline: false });
  }
  const clothes = painted(parts); clothes.name = 'avatar-tailoring'; body.add(clothes);
  const skip = new Set<T.Object3D>([clothes, ...(g.userData.arms ?? []), ...(g.userData.hands ?? []), ...(g.userData.feet ?? []), g.userData.weapon].filter(Boolean));
  // 6) 소매: 어깨는 볼록, 손목엔 소맷단. 팔과 같은 메시로 합쳐 흔들림·장비 위치가 그대로 따라와요.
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
  // 7) 얼굴 물감: 앞머리 그림자 + 볼 터치(투명, 광장 합치기에서 따로 남아요).
  const forehead = new T.Mesh(fringeShade(spec.skin, spec.hair), shade); forehead.name = 'avatar-fringe-shade'; forehead.renderOrder = 2; body.add(forehead);
  const cheeks = new T.Mesh(cheekGeometry(), blush); cheeks.name = 'avatar-blush'; cheeks.renderOrder = 3; body.add(cheeks);
  dollHead(body, skip, g.userData.eyes ?? []);
  // 8) 캐릭터별 눈동자 색과 머리카락 손잡이(걸을 때 살짝 늦게 따라와요).
  const iris = IRIS[spec.character] ?? IRIS[0];
  body.traverse(o => { if (o instanceof T.Mesh && o.name.startsWith('eye-iris')) (o.material as T.MeshStandardMaterial).color.setHex(iris); });
  g.userData.hair = body.children.find(c => c.name.startsWith('salon-hair')) ?? null;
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
    const parentInBody = new T.Matrix4().multiplyMatrices(toBody, o.parent!.matrixWorld), local = new T.Matrix4().copy(parentInBody).invert().multiply(headMatrix).multiply(parentInBody).multiply(o.matrix);
    local.decompose(o.position, o.quaternion, o.scale);
    if (eyes.includes(o)) o.userData.blinkHeight = o.scale.y;
  }
  body.userData.dollHead = DOLL_HEAD;
}

/** 시작 화면·가방 미리보기용 대기 동작: 숨쉬기, 살짝 흔들기, 눈 깜빡임. */
export function animatePreviewAvatar(model: T.Group, time: number, reduced: boolean) {
  if (!model.userData.shoulders) return false;
  applyCharacterMotion(model, time, 0, null, Infinity, reduced, false);
  for (const eye of (model.userData.eyes ?? []) as T.Mesh[]) eye.scale.y = eye.userData.blinkHeight * (!reduced && time % 4.2 > 4.06 ? .12 : 1);
  return true;
}
