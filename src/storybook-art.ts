import { CanvasTexture, EquirectangularReflectionMapping, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, PMREMGenerator, RepeatWrapping, SRGBColorSpace, type Texture, type WebGLRenderer } from 'three';

export const STORYBOOK_LIGHTING = Object.freeze({
  sky: 0xdff2ff, ground: 0x6f9458, hemisphereIntensity: 1.32,
  sun: 0xffe4ad, sunIntensity: 3.15, exposure: 1.04,
});

/**
 * 작은 절차적 동화 하늘 환경맵(PMREM)을 1회만 구워 모든 PBR 재질에 은은한 하늘 반사·입체감을 더해요.
 * 저사양에서는 scene.environment를 null로 두어 셰이더 비용을 0으로 유지해요.
 */
export function makeStorybookEnv(renderer: WebGLRenderer): { texture: Texture; dispose: () => void } | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 128; canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const sky = ctx.createLinearGradient(0, 0, 0, 64);
  sky.addColorStop(0.0, '#78beef');
  sky.addColorStop(0.32, '#bfe5fb');
  sky.addColorStop(0.50, '#fff3d6');
  sky.addColorStop(0.58, '#c5d79b');
  sky.addColorStop(1.0, '#6c915a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 128, 64);
  // 따뜻한 햇살 방향에 부드러운 태양 글로우를 올려 금·유리·물결이 생동감 있게 반짝여요.
  const sun = ctx.createRadialGradient(40, 19, 1, 40, 19, 20);
  sun.addColorStop(0, 'rgba(255,250,224,.95)');
  sun.addColorStop(0.4, 'rgba(255,232,178,.45)');
  sun.addColorStop(1, 'rgba(255,232,178,0)');
  ctx.fillStyle = sun;
  ctx.fillRect(16, 0, 48, 42);
  // 반대편 하늘빛 보조 반사
  const cool = ctx.createRadialGradient(102, 22, 1, 102, 22, 22);
  cool.addColorStop(0, 'rgba(205,238,255,.55)');
  cool.addColorStop(1, 'rgba(205,238,255,0)');
  ctx.fillStyle = cool;
  ctx.fillRect(76, 0, 52, 46);
  const src = new CanvasTexture(canvas);
  src.colorSpace = SRGBColorSpace;
  src.mapping = EquirectangularReflectionMapping;
  const pmrem = new PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const rt = pmrem.fromEquirectangular(src);
  src.dispose();
  pmrem.dispose();
  return { texture: rt.texture, dispose: () => rt.dispose() };
}

const GOLD_HEX = new Set([0xefca80, 0xf2ce78, 0xffdd91, 0xf2c14e, 0xffe18a, 0xffd36f, 0xffd56c, 0xffd77d, 0xefd363, 0xe1bc67, 0xe2ba6c, 0xffd966, 0xe8b84a, 0xe0a832]);
const BERRY_HEX = new Set([0xf77591, 0xdd496f, 0xe36685, 0xd54d73, 0xc63850, 0xe84a5f, 0xbfeef9]);
const LAMP_HEX = new Set([0xffe08a, 0xffe9af, 0xffd180, 0xfff1b8]);
const GLASS_HEX = new Set([0xc0dce0, 0xc3e4e7, 0xbadadd]);
const METAL_HEX = new Set([0x697e7f, 0xc7d8d2, 0xc7d9da, 0xc8e0dd, 0x9aabac]);

const envMaterials = new Set<MeshStandardMaterial>();
let activeEnvMap: Texture | null = null;
/**
 * 환경맵(PMREM)은 화면 전체가 아니라 물·금속·유리·베리 같은 광택 재질에만 선택적으로 연결해요.
 * 잔디·벽·나무(화면의 95%+)는 CubeUV 샘플링 비용과 뿌연 워시아웃이 0이 되어 선명하고 빨라요.
 */
export function setStorybookEnvMap(texture: Texture | null): void {
  if (activeEnvMap === texture) return;
  activeEnvMap = texture;
  for (const m of envMaterials) {
    if (m.envMap !== texture) {
      m.envMap = texture;
      m.needsUpdate = true;
    }
  }
}
export function registerEnvSurface(material: MeshStandardMaterial): MeshStandardMaterial {
  envMaterials.add(material);
  if (activeEnvMap) material.envMap = activeEnvMap;
  return material;
}

/** 색상 팔레트별 PBR 물성(금속·유리·베리·등불)을 공유 재질 생성 시 한 번만 적용해요. */
export function applyStorybookSurface(material: MeshStandardMaterial, color: number): MeshStandardMaterial {
  if (GOLD_HEX.has(color)) {
    material.roughness = .28; material.metalness = .42; material.envMapIntensity = 1.35;
    registerEnvSurface(material);
  } else if (METAL_HEX.has(color)) {
    material.roughness = .34; material.metalness = .45; material.envMapIntensity = 1.25;
    registerEnvSurface(material);
  } else if (GLASS_HEX.has(color)) {
    material.roughness = .16; material.metalness = .14; material.envMapIntensity = 1.45;
    registerEnvSurface(material);
  } else if (BERRY_HEX.has(color)) {
    material.roughness = .26; material.metalness = .05; material.envMapIntensity = 1.2;
    registerEnvSurface(material);
  } else if (LAMP_HEX.has(color)) {
    material.roughness = .3; material.emissive.setHex(color); material.emissiveIntensity = .38;
  }
  return material;
}

export type StorybookSurface = 'grass' | 'stone' | 'wood' | 'water';
const textures = new Map<Exclude<StorybookSurface, 'water'>, CanvasTexture>();
const materials = new Map<string, MeshStandardMaterial>();
let shadowTexture: CanvasTexture | null = null;
let shadowMaterial: MeshBasicMaterial | null = null;
let shadowGeometry: PlaneGeometry | null = null;
const fract = (n: number) => n - Math.floor(n);
const randomAt = (seed: number) => fract(Math.sin(seed * 127.1 + 311.7) * 43758.5453123);

/** Lazy, tiny textures; importing the module never requires a browser or canvas. */
function surfaceTexture(kind: Exclude<StorybookSurface, 'water'>): Texture | null {
  const existing = textures.get(kind); if (existing) return existing;
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = 64;
  const ctx = canvas.getContext('2d'); if (!ctx) return null;
  ctx.fillStyle = kind === 'wood' ? '#ede4d4' : '#f2f1e9'; ctx.fillRect(0, 0, 64, 64);
  for (let i = 0; i < 180; i++) {
    const x = randomAt(i * 3 + 1) * 64, y = randomAt(i * 3 + 2) * 64;
    ctx.strokeStyle = i % 3 ? 'rgba(73,78,56,.075)' : 'rgba(255,255,255,.35)';
    ctx.lineWidth = kind === 'stone' ? 1.3 : .8; ctx.beginPath(); ctx.moveTo(x, y);
    if (kind === 'grass') ctx.lineTo(x + 1.5, y - 2 - randomAt(i + 5) * 2);
    else if (kind === 'stone') ctx.lineTo(x + randomAt(i + 5) * 3, y + .7);
    else ctx.bezierCurveTo(x + 4, y - 1, x + 9, y + 1, x + 16, y);
    ctx.stroke();
  }
  if (kind === 'wood') {
    ctx.strokeStyle = 'rgba(94,69,44,.12)'; ctx.lineWidth = .7;
    for (const y of [15.5, 31.5, 47.5, 63.5]) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(64, y); ctx.stroke(); }
  }
  const texture = new CanvasTexture(canvas); texture.colorSpace = SRGBColorSpace;
  texture.userData.sharedStorybookAsset = true;
  texture.wrapS = texture.wrapT = RepeatWrapping;
  const repeat = kind === 'grass' ? 12 : kind === 'stone' ? 6 : 2; texture.repeat.set(repeat, repeat);
  textures.set(kind, texture); return texture;
}

/** Shared fixed-palette materials: do not mutate these or dispose them on map changes. */
export function storybookMaterial(kind: StorybookSurface, color: number): MeshStandardMaterial {
  const key = `${kind}:${color}`; const existing = materials.get(key); if (existing) return existing;
  const material = new MeshStandardMaterial({
    color, map: kind === 'water' ? null : surfaceTexture(kind),
    roughness: kind === 'water' ? .12 : kind === 'wood' ? .88 : .96,
    metalness: kind === 'water' ? .06 : 0,
    envMapIntensity: kind === 'water' ? 1.45 : 1,
  });
  if (kind === 'water') registerEnvSurface(material);
  material.userData.sharedStorybookAsset = true;
  materials.set(key, material); return material;
}

/** A ground contact shadow remains available when expensive real-time shadows are disabled. */
export function makeContactShadow(radius = .65): Mesh<PlaneGeometry, MeshBasicMaterial> {
  if (!shadowMaterial) {
    if (typeof document !== 'undefined') {
      const canvas = document.createElement('canvas'); canvas.width = canvas.height = 64;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        const gradient = ctx.createRadialGradient(32, 32, 2, 32, 32, 32);
        gradient.addColorStop(0, 'rgba(55,64,42,.28)'); gradient.addColorStop(.4, 'rgba(55,64,42,.17)'); gradient.addColorStop(1, 'rgba(55,64,42,0)');
        ctx.fillStyle = gradient; ctx.fillRect(0, 0, 64, 64);
        shadowTexture = new CanvasTexture(canvas); shadowTexture.colorSpace = SRGBColorSpace;
        shadowTexture.userData.sharedStorybookAsset = true;
      }
    }
    shadowMaterial = new MeshBasicMaterial({ map: shadowTexture, transparent: true, depthWrite: false, opacity: shadowTexture ? 1 : 0, toneMapped: false });
    shadowMaterial.userData.sharedStorybookAsset = true;
  }
  shadowGeometry ??= new PlaneGeometry(2, 2);
  shadowGeometry.userData.sharedStorybookAsset = true;
  const shadow = new Mesh(shadowGeometry, shadowMaterial);
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = .025;
  const safeRadius = Number.isFinite(radius) ? Math.max(.01, radius) : .65;
  shadow.scale.set(safeRadius, safeRadius, 1); shadow.renderOrder = 1;
  shadow.userData.sharedStorybookAsset = true;
  return shadow;
}

/** Call only when the whole renderer is destroyed, never when switching regions. */
export function disposeStorybookArt(): void {
  for (const material of materials.values()) { envMaterials.delete(material); material.dispose(); } materials.clear();
  for (const texture of textures.values()) texture.dispose(); textures.clear();
  shadowMaterial?.dispose(); shadowGeometry?.dispose(); shadowTexture?.dispose();
  shadowMaterial = null; shadowGeometry = null; shadowTexture = null;
}

/** Bounded branch movement in radians, based on seconds rather than frame count. */
export function storybookSway(time: number, phase = 0, strength = 1): number {
  if (strength <= 0) return 0;
  return (Math.sin(time * .85 + phase) * .022 + Math.sin(time * 1.43 + phase * .7) * .009) * Math.max(0, Math.min(1, strength));
}

export type SeasonalParticleKind = 'snow' | 'leaf';
/** Recycled particles fade out at the ground and in above the scene. No screen overlays. */
export function seasonalParticleAt(kind: SeasonalParticleKind, time: number, seed: number, span = 12) {
  const width = Number.isFinite(span) ? Math.max(1, span) : 12;
  const phase = randomAt(seed + 1) * Math.PI * 2;
  const cycle = fract(time * (kind === 'snow' ? .105 : .075) + randomAt(seed + 2));
  const drift = kind === 'snow' ? .22 : .65;
  return {
    x: (randomAt(seed + 3) - .5) * width + Math.sin(time * .65 + phase) * drift,
    y: (1 - cycle) * 8,
    z: (randomAt(seed + 4) - .5) * width + Math.cos(time * .47 + phase) * drift * .5,
    rotationX: kind === 'leaf' ? Math.sin(time * 1.2 + phase) * .7 : 0,
    rotationY: kind === 'leaf' ? time * .7 + phase : phase,
    rotationZ: Math.sin(time * .9 + phase) * (kind === 'leaf' ? .8 : .15),
    scale: kind === 'snow' ? .065 + randomAt(seed + 5) * .045 : .12 + randomAt(seed + 5) * .07,
    opacity: Math.max(0, Math.min(1, cycle * 12, (1 - cycle) * 12)) * (kind === 'snow' ? .8 : .9),
  };
}
