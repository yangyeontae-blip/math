import * as T from 'three';
import type { JobId, SkillId } from '../academy';
import { combatParticleBudget, type CombatQuality } from '../combat-vfx';

/**
 * 베리숲 2.0 스킬 효과: 여섯 직업의 단일·범위 공격(12종)을 직업마다 다른 형상으로 그려요.
 * 기사 황금 초승달/종 동심원, 마법사 별빛 구슬+혜성/별자리 그물, 궁수 독수리 날개/깃털 그물,
 * 드루이드 씨앗/꽃덩굴, 연금술사 빛방울/얼음 결정, 음유시인 음표/오선지 파도.
 * 그림만 담당해요. 피해·대상·범위·묶음 시간은 hunting.ts 그대로이고, 여기서는 시간에 따라 모양만 바꿔요.
 */
export const SPELL_SHAPE_SKILLS: Partial<Record<SkillId, { job: JobId; area: boolean }>> = {
  sunBlade: { job: 'knight', area: false }, crownBell: { job: 'knight', area: true },
  starPearl: { job: 'mage', area: false }, galaxyNet: { job: 'mage', area: true },
  eagleShot: { job: 'ranger', area: false }, skyNet: { job: 'ranger', area: true },
  thornSeed: { job: 'druid', area: false }, flowerVine: { job: 'druid', area: true },
  flashDrop: { job: 'alchemist', area: false }, iceJar: { job: 'alchemist', area: true },
  highNote: { job: 'bard', area: false }, waveSong: { job: 'bard', area: true },
};
export const isSpellShape = (id: SkillId) => !!SPELL_SHAPE_SKILLS[id];
/** 준비 0~0.1초 · 진행 ~0.28초 · 명중 ~0.45초 · 잔광 ~0.75초 · (범위) 묶음 표시는 효과가 끝날 때까지. */
export const SPELL_TIMING = { cast: .1, launch: .28, impact: .45, afterglow: .75 } as const;
export type SpellPhase = 'cast' | 'launch' | 'impact' | 'afterglow' | 'bind';
export const spellPhase = (t: number): SpellPhase => t < SPELL_TIMING.cast ? 'cast' : t < SPELL_TIMING.launch ? 'launch' : t < SPELL_TIMING.impact ? 'impact' : t < SPELL_TIMING.afterglow ? 'afterglow' : 'bind';
/** Codex가 그리는 붓자국·빛 텍스처. 아직 없거나 못 읽으면 캔버스로 그린 대체 그림을 써요. */
export const SPELL_TEXTURES = { brush: 'art/remaster/spell-brush-arc.png', glow: 'art/remaster/spell-soft-glow.png', ring: 'art/remaster/spell-watercolor-ring.png' } as const;
type TexKey = keyof typeof SPELL_TEXTURES;

type Role = 'hero' | 'sigil' | 'missile' | 'trail' | 'drop' | 'burst' | 'rise' | 'glow' | 'linger' | 'bind' | 'line' | 'wave';
type Part = {
  pic?: boolean; fallback?: boolean;
  role: Role; x?: number; y?: number; z?: number; s?: number; sy?: number; sz?: number; delay?: number; arc?: number; lag?: number; spin?: number; out?: number; h?: number;
  face?: boolean; flat?: boolean; yaw?: number; bob?: number; detail?: boolean; keep?: boolean; to?: [number, number]; opacity?: number; tilt?: number; ry?: number; bindHold?: boolean; span?: boolean;
};
type Spec = { color: number; accent: number; area: boolean; parts: [T.BufferGeometry, number, TexKey | null, T.Blending, Part][] };

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const seg = (t: number, a: number, b: number) => clamp01((t - a) / Math.max(1e-4, b - a));
const easeOut = (u: number) => 1 - (1 - u) ** 3;
const back = (u: number) => { const c = 1.9; return u <= 0 ? 0 : 1 + (c + 1) * (u - 1) ** 3 + c * (u - 1) ** 2; };

export class SpellShapes {
  private geometries: T.BufferGeometry[] = [];
  private materials = new Set<T.Material>();
  private textures = new Map<TexKey, T.Texture>();
  private pictures = new Map<SkillId, T.Texture>();
  private disposed = false;
  private g: Record<string, T.BufferGeometry>;
  private budget;
  constructor(readonly quality: CombatQuality = {}) {
    this.budget = combatParticleBudget(quality);
    const own = <G extends T.BufferGeometry>(geometry: G) => { this.geometries.push(geometry); return geometry; };
    const shape = (points: number[][]) => { const s = new T.Shape(); points.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); return own(new T.ShapeGeometry(s)); };
    const ring = (n: number, f: (i: number, n: number) => number[]) => Array.from({ length: n }, (_, i) => f(i, n));
    this.g = {
      plane: own(new T.PlaneGeometry(1, 1)),
      sphere: own(new T.SphereGeometry(1, 14, 10)),
      cone: own(new T.ConeGeometry(1, 1, 6)),
      crystal: own(new T.OctahedronGeometry(1, 0)),
      arc: own(new T.TorusGeometry(1, .06, 5, 26, Math.PI)),
      // 황금 초승달: 바깥 원과 안쪽 원의 차이
      crescent: shape([...ring(13, (i, n) => { const a = -1.25 + i / (n - 1) * 2.5; return [Math.cos(a), Math.sin(a)]; }), ...ring(13, (i, n) => { const a = 1.05 - i / (n - 1) * 2.1; return [.34 + Math.cos(a) * .72, Math.sin(a) * .72]; })]),
      star: shape(ring(10, (i) => { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? .42 : 1; return [Math.cos(a) * r, Math.sin(a) * r]; })),
      crown: shape([[-1, -.45], [1, -.45], [1, .55], [.62, .1], [.32, .7], [0, .2], [-.32, .7], [-.62, .1], [-1, .55]]),
      feather: shape([[0, -1], [.16, -.7], [.3, -.2], [.32, .3], [.2, .7], [0, 1], [-.14, .62], [-.24, .2], [-.22, -.3], [-.1, -.75]]),
      wing: shape([[0, 0], [.4, .32], [.9, .5], [1.4, .48], [1.25, .3], [1.5, .2], [1.2, .06], [1.38, -.08], [.95, -.1], [.5, -.12]]),
      leaf: shape([[0, -1], [.4, -.5], [.46, .1], [.3, .6], [0, 1], [-.3, .6], [-.46, .1], [-.4, -.5]]),
      flower: shape(ring(30, (i, n) => { const a = i / n * Math.PI * 2, r = .45 + .55 * Math.abs(Math.cos(a * 2.5)); return [Math.cos(a) * r, Math.sin(a) * r]; })),
      noteFlag: shape([[-.06, -1.15], [.06, -1.15], [.06, .4], [.5, .05], [.62, -.25], [.48, -.05], [.06, .12], [.06, .5], [-.06, .5]]),
      // 물방울·씨앗: 아래는 둥글고 위는 뾰족한 회전체
      drop: own(new T.LatheGeometry([...Array.from({ length: 7 }, (_, i) => { const a = -Math.PI / 2 + i / 6 * Math.PI / 2; return new T.Vector2(Math.max(.001, Math.cos(a) * .6), -.4 + Math.sin(a) * .6); }), new T.Vector2(.48, .05), new T.Vector2(.3, .45), new T.Vector2(.12, .8), new T.Vector2(.001, 1)], 12)),
      bell: own(new T.LatheGeometry([[0, 1.05], [.22, 1.02], [.36, .85], [.42, .5], [.5, .15], [.68, -.12], [.74, -.22], [.66, -.24], [.02, -.18]].map(([x, y]) => new T.Vector2(x, y)), 14)),
      wave: own(SpellShapes.wavyRing(7, .055, .028)),
    };
    for (const key of Object.keys(SPELL_TEXTURES) as TexKey[]) this.textures.set(key, SpellShapes.texture(key));
  }
  /** 오선지 한 줄: 반지름 1 둘레에서 출렁이는 얇은 띠(땅에 눕혀 써요). */
  static wavyRing(waves: number, amplitude: number, width: number) {
    const n = 96, positions: number[] = [], index: number[] = [];
    for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, r = 1 + Math.sin(a * waves) * amplitude; for (const w of [-width, width]) positions.push(Math.cos(a) * (r + w), 0, Math.sin(a) * (r + w)); }
    for (let i = 0; i < n; i++) { const k = i * 2; index.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
    const geometry = new T.BufferGeometry(); geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3)); geometry.setIndex(index); geometry.computeVertexNormals(); return geometry;
  }
  /** 텍스처: 확정 파일명으로 읽고, 읽기 전·실패 때는 캔버스 대체 그림. 브라우저가 아니면(시험) 없음. */
  /** 명중 상징 그림(Codex 수채·크레용 스킬 그림, art/remaster/skills/<id>.png). 불러오기 전·실패하면 도형 상징을 대신 보여 줘요. */
  private picture(id: SkillId) {
    let texture = this.pictures.get(id); if (texture) return texture;
    texture = new T.Texture(); texture.colorSpace = T.SRGBColorSpace; texture.userData.ready = false; this.pictures.set(id, texture);
    if (typeof Image !== 'undefined' && typeof document !== 'undefined') {
      const image = new Image(), loaded = texture; image.decoding = 'async';
      image.onload = () => { if (image.naturalWidth > 0) { loaded.image = image; loaded.needsUpdate = true; loaded.userData.ready = true; } };
      image.src = new URL(`art/remaster/skills/${id}.png`, document.baseURI).href;
    }
    return texture;
  }
  static texture(key: TexKey): T.Texture {
    const texture = new T.Texture(); texture.colorSpace = T.SRGBColorSpace;
    if (typeof document === 'undefined') return texture;
    const canvas = document.createElement('canvas'); canvas.width = canvas.height = 128; const c = canvas.getContext('2d');
    if (c) {
      if (key === 'glow') { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.35, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); }
      else if (key === 'ring') {
        // 수채 고리: 가장자리가 진하고 안쪽으로 번지는 띠 + 물감 얼룩
        const g = c.createRadialGradient(64, 64, 30, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.62, 'rgba(255,255,255,.35)'); g.addColorStop(.86, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128);
        c.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 26; i++) { const a = i * 2.399, r = 44 + (i * 37 % 17); c.fillStyle = `rgba(0,0,0,${.18 + (i % 4) * .08})`; c.beginPath(); c.arc(64 + Math.cos(a) * r, 64 + Math.sin(a) * r, 3 + i % 5, 0, Math.PI * 2); c.fill(); }
      } else {
        // 붓자국 호: 굵기가 변하는 한 번의 붓질
        c.lineCap = 'round'; for (let i = 0; i < 14; i++) { const u = i / 13; c.strokeStyle = `rgba(255,255,255,${.25 + .55 * Math.sin(u * Math.PI)})`; c.lineWidth = 4 + 16 * Math.sin(u * Math.PI); c.beginPath(); c.arc(64, 96, 70, Math.PI * (1.15 + u * .62), Math.PI * (1.15 + (u + .09) * .62)); c.stroke(); }
      }
    }
    texture.image = canvas; texture.needsUpdate = true;
    if (typeof Image !== 'undefined') {
      const image = new Image(); image.decoding = 'async';
      image.onload = () => {
        if (!(image.naturalWidth > 0)) return;
        // 그림은 금빛으로 칠해져 있어요. 직업색을 곱해 쓰도록 밝기만 남긴 흰 물감으로 바꿔요(붓결·번짐은 그대로).
        const paper = document.createElement('canvas'); paper.width = image.naturalWidth; paper.height = image.naturalHeight; const p = paper.getContext('2d');
        if (!p) { texture.image = image; texture.needsUpdate = true; return; }
        p.drawImage(image, 0, 0); const data = p.getImageData(0, 0, paper.width, paper.height), px = data.data;
        for (let i = 0; i < px.length; i += 4) { const v = Math.min(255, (px[i] * .3 + px[i + 1] * .59 + px[i + 2] * .11) * 1.22); px[i] = px[i + 1] = px[i + 2] = v; }
        p.putImageData(data, 0, 0); texture.image = paper; texture.needsUpdate = true;
      };
      image.onerror = () => { /* 대체 그림을 그대로 써요. */ };
      try { image.src = new URL(SPELL_TEXTURES[key], document.baseURI).href; } catch { /* 대체 그림 유지 */ }
    }
    return texture;
  }
  private mat(color: number, tex: TexKey | null, blending: T.Blending, opacity: number) {
    const m = new T.MeshBasicMaterial({ color, map: tex ? this.textures.get(tex)! : null, transparent: true, opacity, depthWrite: false, side: T.DoubleSide, blending, toneMapped: false });
    m.userData.baseOpacity = opacity; this.materials.add(m); return m;
  }
  private spec(id: SkillId): Spec {
    const g = this.g, N = T.NormalBlending, A = T.AdditiveBlending;
    const ring = (n: number, f: (i: number, a: number) => [T.BufferGeometry, number, TexKey | null, T.Blending, Part]) => Array.from({ length: n }, (_, i) => f(i, i / n * Math.PI * 2));
    switch (id) {
      case 'sunBlade': { const c = 0xffbf3f, a = 0xfff3c4; return { color: c, accent: a, area: false, parts: [
        [g.plane, a, 'ring', A, { role: 'sigil', s: 1.5, opacity: .9 }],
        [g.star, c, null, N, { role: 'sigil', s: .32, opacity: .85, flat: true }],
        [g.plane, c, 'brush', N, { role: 'missile', s: 1.9, y: 1.05, flat: true, yaw: 0, keep: true, ry: Math.PI }],
        [g.crescent, a, null, A, { role: 'missile', s: .9, y: 1.1, opacity: .55 }],
        [g.crescent, c, null, N, { role: 'trail', s: .85, y: 1.05, lag: .04, opacity: .55 }],
        [g.crescent, c, null, N, { role: 'trail', s: .72, y: 1.05, lag: .08, opacity: .32, detail: true }],
        [g.plane, a, 'brush', A, { role: 'burst', s: 2.6, sy: 1.6, y: 1.0, face: true, tilt: .7, keep: true }],
        [g.plane, c, 'brush', N, { role: 'burst', s: 2.4, sy: 1.5, y: 1.0, face: true, tilt: -.75, delay: .03, keep: true }],
        [g.glow, 0, null, A, { role: 'glow', s: 2.2, y: 1 }],
        ...ring(8, (i, ang): [T.BufferGeometry, number, TexKey | null, T.Blending, Part] => [g.plane, i % 2 ? c : a, null, A, { role: 'burst', s: .1, sy: 1.2, x: Math.cos(ang), z: Math.sin(ang), out: .9, flat: true, ry: ang, delay: .02, detail: i % 2 === 1 }]),
        [g.plane, c, 'ring', N, { role: 'linger', s: 2.4, opacity: .7, keep: true }],
      ] }; }
      case 'crownBell': { const c = 0xffbf3f, a = 0xfff6d6; return { color: c, accent: a, area: true, parts: [
        [g.crown, c, null, N, { role: 'sigil', s: .38, y: 1.9, face: true, opacity: .95 }],
        [g.plane, a, 'ring', A, { role: 'sigil', s: 1.6 }],
        [g.bell, c, null, N, { role: 'drop', s: .78, h: 1.7, keep: true }],
        [g.sphere, 0xffe7a1, null, N, { role: 'drop', s: .16, h: 1.48 }],
        [g.glow, 0, null, A, { role: 'glow', s: 3, y: 1.4 }],
        ...[0, .07, .14].map((d, i): [T.BufferGeometry, number, TexKey | null, T.Blending, Part] => [g.plane, i % 2 ? a : c, 'ring', i ? A : N, { role: 'linger', s: 2.2, delay: d - .17, opacity: .9 - i * .2, keep: i === 0 }]),
        [g.plane, c, 'ring', N, { role: 'bind', s: 2.15, opacity: .75, keep: true }],
        ...ring(6, (i, ang): [T.BufferGeometry, number, TexKey | null, T.Blending, Part] => [g.crown, i % 2 ? a : c, null, N, { role: 'bind', s: .2, x: Math.cos(ang) * .82, z: Math.sin(ang) * .82, y: .35, face: true, delay: i * .03, detail: i > 2 }]),
      ] }; }
      case 'starPearl': { const c = 0xb08cff, a = 0xfff2b8; return { color: c, accent: a, area: false, parts: [
        [g.star, a, null, N, { role: 'sigil', s: .55, flat: true, opacity: .9 }],
        [g.plane, c, 'ring', A, { role: 'sigil', s: 1.4 }],
        [g.sphere, 0xf6eeff, null, N, { role: 'missile', s: .26, y: 1.2, arc: 1.4, keep: true }],
        [g.plane, a, 'glow', A, { role: 'missile', s: 1.1, y: 1.2, arc: 1.4, face: true }],
        ...[.035, .07, .105, .14].map((lag, i): [T.BufferGeometry, number, TexKey | null, T.Blending, Part] => [g.plane, i % 2 ? a : c, 'glow', A, { role: 'trail', s: .95 - i * .17, y: 1.2, arc: 1.4, lag, face: true, opacity: .8 - i * .15, detail: i > 1 }]),
        [g.star, a, null, N, { role: 'burst', s: 1.05, y: 1.05, face: true, spin: 1.2, keep: true }],
        [g.star, c, null, A, { role: 'burst', s: 1.5, y: 1.05, face: true, spin: -.8, delay: .03, opacity: .6 }],
        [g.glow, 0, null, A, { role: 'glow', s: 2.4, y: 1.05 }],
        ...ring(5, (i, ang): [T.BufferGeometry, number, TexKey | null, T.Blending, Part] => [g.star, a, null, A, { role: 'burst', s: .18, y: 1, x: Math.cos(ang), z: Math.sin(ang), out: 1.3, face: true, delay: .04, detail: i > 2 }]),
        [g.plane, c, 'ring', N, { role: 'linger', s: 2.2, opacity: .65, keep: true }],
      ] }; }
      case 'galaxyNet': { const c = 0x9a7bff, a = 0xfff4c8, P = Array.from({ length: 7 }, (_, i) => { const ang = i / 7 * Math.PI * 2 + .3, r = i % 2 ? .62 : .9; return [Math.cos(ang) * r, Math.sin(ang) * r] as [number, number]; }); return { color: c, accent: a, area: true, parts: [
        [g.plane, c, 'ring', A, { role: 'sigil', s: 1.5 }],
        ...P.map(([x, z], i): [T.BufferGeometry, number, TexKey | null, T.Blending, Part] => [g.star, a, null, A, { role: 'drop', s: .38, x, z, h: .3, face: true, delay: i * .015, keep: i < 2, bindHold: true }]),
        ...P.map(([x, z], i): [T.BufferGeometry, number, TexKey | null, T.Blending, Part] => [g.plane, i % 2 ? a : c, null, A, { role: 'line', x, z, to: P[(i + 1) % 7], s: .05, delay: i * .02, opacity: .85, keep: i === 0 }]),
        ...[0].map((k, i): [T.BufferGeometry, number, TexKey | null, T.Blending, Part] => [g.plane, c, null, A, { role: 'line', x: P[k][0], z: P[k][1], to: P[(k + 3) % 7], s: .035, delay: .12 + i * .02, opacity: .6, detail: true }]),
        [g.plane, c, 'ring', N, { role: 'bind', s: 2.18, opacity: .55, keep: true }],
        [g.glow, 0, null, A, { role: 'glow', s: 3.2, y: .6 }],
      ] }; }
      case 'eagleShot': { const c = 0x6fc8ff, a = 0xfdfbf0; return { color: c, accent: a, area: false, parts: [
        [g.feather, a, null, N, { role: 'sigil', s: .5, flat: true }],
        [g.plane, c, 'ring', A, { role: 'sigil', s: 1.3 }],
        [g.cone, 0xe9f6ff, null, N, { role: 'missile', s: .16, sy: .5, y: 1.05, tilt: Math.PI / 2, keep: true }],
        [g.plane, 0xfff1c8, null, N, { role: 'missile', s: 1.1, sy: .07, y: 1.05, flat: true }],
        [g.wing, a, null, N, { role: 'missile', s: .9, y: 1.12, flat: true, yaw: 1, keep: true }],
        [g.wing, a, null, N, { role: 'missile', s: .9, y: 1.12, flat: true, yaw: -1 }],
        [g.plane, c, 'brush', A, { role: 'trail', s: 1.6, sy: .9, y: 1.05, lag: .05, flat: true, opacity: .7 }],
        [g.plane, a, 'brush', A, { role: 'trail', s: 1.3, sy: .7, y: 1.05, lag: .1, flat: true, opacity: .45, detail: true }],
        [g.glow, 0, null, A, { role: 'glow', s: 2, y: 1 }],
        ...ring(7, (i, ang): [T.BufferGeometry, number, TexKey | null, T.Blending, Part] => [g.feather, i % 2 ? c : a, null, N, { role: 'burst', s: .3, y: 1, x: Math.cos(ang), z: Math.sin(ang), out: 1.5, face: true, spin: 2 + i * .3, delay: i * .01, keep: i < 3, detail: i > 4 }]),
        [g.plane, c, 'ring', N, { role: 'linger', s: 2, opacity: .6 }],
      ] }; }
      case 'skyNet': { const c = 0x6fc8ff, a = 0xfdfbf0; const chords = [-.6, -.2, .2, .6]; return { color: c, accent: a, area: true, parts: [
        [g.plane, c, 'ring', A, { role: 'sigil', s: 1.4 }],
        ...ring(6, (i, ang): [T.BufferGeometry, number, TexKey | null, T.Blending, Part] => [g.feather, i % 2 ? c : a, null, N, { role: 'drop', s: .32, x: Math.cos(ang) * .7, z: Math.sin(ang) * .7, h: .25, face: true, spin: 3, delay: i * .02, detail: i > 3 }]),
        ...chords.map((u, i): [T.BufferGeometry, number, TexKey | null, T.Blending, Part] => { const w = Math.sqrt(1 - u * u) * .9; return [g.plane, a, null, N, { role: 'line', x: -w, z: u * .9, to: [w, u * .9], s: .045, delay: i * .02, opacity: .9, keep: i === 1 }]; }),
        ...chords.map((u, i): [T.BufferGeometry, number, TexKey | null, T.Blending, Part] => { const w = Math.sqrt(1 - u * u) * .9; return [g.plane, a, null, N, { role: 'line', x: u * .9, z: -w, to: [u * .9, w], s: .045, delay: .06 + i * .02, opacity: .9, keep: i === 2 }]; }),
        [g.plane, c, 'ring', N, { role: 'bind', s: 2.16, opacity: .7, keep: true }],
        [g.glow, 0, null, A, { role: 'glow', s: 2.6, y: .5 }],
      ] }; }
      case 'thornSeed': { const c = 0x6fbf4a, a = 0xffc66b; return { color: c, accent: a, area: false, parts: [
        [g.leaf, c, null, N, { role: 'sigil', s: .4, flat: true }],
        [g.plane, c, 'ring', A, { role: 'sigil', s: 1.3 }],
        [g.drop, 0x8a6a3c, null, N, { role: 'missile', s: .26, y: 1.1, arc: 2.2, spin: 9, keep: true }],
        [g.leaf, 0x8fd46c, null, N, { role: 'missile', s: .22, y: 1.38, arc: 2.2, spin: 9 }],
        [g.plane, c, 'glow', A, { role: 'trail', s: .6, y: 1.1, arc: 2.2, lag: .05, face: true, opacity: .55 }],
        ...ring(7, (i, ang): [T.BufferGeometry, number, TexKey | null, T.Blending, Part] => [g.cone, i % 2 ? 0x4f8f3a : 0x6d5236, null, N, { role: 'rise', s: .13, sy: .95 + (i % 3) * .2, x: Math.cos(ang) * .55, z: Math.sin(ang) * .55, tilt: .45, ry: ang, delay: i * .012, keep: i < 4 }]),
        ...ring(4, (i, ang): [T.BufferGeometry, number, TexKey | null, T.Blending, Part] => [g.leaf, i % 2 ? 0x8fd46c : a, null, N, { role: 'burst', s: .3, y: .7, x: Math.cos(ang + .4), z: Math.sin(ang + .4), out: 1.1, face: true, spin: 2, detail: i > 1 }]),
        [g.glow, 0, null, A, { role: 'glow', s: 1.8, y: .7 }],
        [g.plane, c, 'ring', N, { role: 'linger', s: 1.9, opacity: .65 }],
      ] }; }
      case 'flowerVine': { const c = 0x5fbf58, a = 0xff9fc8; return { color: c, accent: a, area: true, parts: [
        [g.flower, a, null, N, { role: 'sigil', s: .45, flat: true }],
        ...ring(6, (i, ang): [T.BufferGeometry, number, TexKey | null, T.Blending, Part] => [g.arc, c, null, N, { role: 'rise', s: .2, span: true, x: Math.cos(ang) * .45, z: Math.sin(ang) * .45, ry: -ang, delay: i * .015, keep: i < 2 }]),
        ...ring(6, (i, ang): [T.BufferGeometry, number, TexKey | null, T.Blending, Part] => [g.flower, i % 2 ? a : 0xfff0a0, null, N, { role: 'bind', s: .17, x: Math.cos(ang) * .86, z: Math.sin(ang) * .86, y: .45, face: true, spin: .4, delay: .05 + i * .02, keep: i < 2, detail: i > 3 }]),
        [g.plane, c, 'ring', N, { role: 'bind', s: 2.15, opacity: .7, keep: true }],
        [g.plane, a, 'ring', A, { role: 'linger', s: 2.2, opacity: .7 }],
        [g.glow, 0, null, A, { role: 'glow', s: 2.6, y: .5 }],
      ] }; }
      case 'flashDrop': { const c = 0x4fd8e0, a = 0xeafffe; return { color: c, accent: a, area: false, parts: [
        [g.plane, c, 'ring', A, { role: 'sigil', s: 1.3 }],
        [g.drop, 0x8ff0f0, null, N, { role: 'sigil', s: .2, y: 1.3, opacity: .8 }],
        [g.drop, 0x9ff6f3, null, N, { role: 'missile', s: .3, y: 1.15, arc: 1.8, keep: true }],
        [g.plane, a, 'glow', A, { role: 'missile', s: 1.2, y: 1.15, arc: 1.8, face: true }],
        [g.plane, c, 'glow', A, { role: 'trail', s: .7, y: 1.15, arc: 1.8, lag: .05, face: true, opacity: .6 }],
        ...ring(8, (i, ang): [T.BufferGeometry, number, TexKey | null, T.Blending, Part] => [g.drop, i % 2 ? c : a, null, N, { role: 'burst', s: .12, y: .35, x: Math.cos(ang), z: Math.sin(ang), out: 1.2, arc: .9, delay: i * .006, keep: i < 3, detail: i > 4 }]),
        [g.plane, a, 'ring', A, { role: 'burst', s: 1.7, y: .06, flat: true, keep: true }],
        [g.glow, 0, null, A, { role: 'glow', s: 2.6, y: .8 }],
        [g.plane, c, 'ring', N, { role: 'linger', s: 2.1, opacity: .6 }],
      ] }; }
      case 'iceJar': { const c = 0x7fd8ff, a = 0xeaffff; return { color: c, accent: a, area: true, parts: [
        [g.plane, c, 'ring', A, { role: 'sigil', s: 1.4 }],
        [g.crystal, 0xd9fbff, null, N, { role: 'rise', s: .34, sy: 1.05, y: .45, keep: true }],
        ...ring(7, (i, ang): [T.BufferGeometry, number, TexKey | null, T.Blending, Part] => [g.crystal, i % 2 ? a : 0xa6e6ff, null, N, { role: 'rise', s: .17, sy: .5 + (i % 3) * .12, x: Math.cos(ang) * .7, z: Math.sin(ang) * .7, y: .25, tilt: .3, ry: ang, delay: .02 + i * .012, keep: i < 3, bindHold: true }]),
        ...ring(6, (i, ang): [T.BufferGeometry, number, TexKey | null, T.Blending, Part] => [g.plane, a, null, A, { role: 'line', x: 0, z: 0, to: [Math.cos(ang) * .92, Math.sin(ang) * .92], s: .04, delay: i * .01, opacity: .7, detail: i % 2 === 1 }]),
        [g.plane, c, 'ring', N, { role: 'bind', s: 2.16, opacity: .7, keep: true }],
        [g.glow, 0, null, A, { role: 'glow', s: 2.6, y: .6 }],
      ] }; }
      case 'highNote': { const c = 0xff7fbf, a = 0xffe08a; return { color: c, accent: a, area: false, parts: [
        [g.plane, c, 'ring', A, { role: 'sigil', s: 1.3 }],
        [g.noteFlag, a, null, N, { role: 'sigil', s: .3, y: 1.6, face: true }],
        [g.sphere, c, null, N, { role: 'missile', s: .2, sy: .15, y: 1.0, bob: .35, keep: true }],
        [g.noteFlag, c, null, N, { role: 'missile', s: .42, y: 1.48, bob: .35, face: true, keep: true }],
        [g.noteFlag, a, null, N, { role: 'trail', s: .26, y: 1.3, bob: .35, lag: .05, face: true, opacity: .7 }],
        [g.noteFlag, c, null, N, { role: 'trail', s: .2, y: 1.2, bob: .35, lag: .1, face: true, opacity: .45, detail: true }],
        ...[0, .05, .1].map((d, i): [T.BufferGeometry, number, TexKey | null, T.Blending, Part] => [g.arc, i % 2 ? a : c, null, N, { role: 'burst', s: .55 + i * .35, y: 1, face: true, delay: d, keep: i === 0 }]),
        ...ring(4, (i, ang): [T.BufferGeometry, number, TexKey | null, T.Blending, Part] => [g.noteFlag, i % 2 ? a : c, null, N, { role: 'burst', s: .22, y: 1.3, x: Math.cos(ang), z: Math.sin(ang), out: 1.1, face: true, delay: .04, detail: i > 1 }]),
        [g.glow, 0, null, A, { role: 'glow', s: 2, y: 1 }],
        [g.plane, c, 'ring', N, { role: 'linger', s: 1.9, opacity: .6 }],
      ] }; }
      case 'waveSong': { const c = 0xff7fbf, a = 0xffe08a; return { color: c, accent: a, area: true, parts: [
        [g.plane, c, 'ring', A, { role: 'sigil', s: 1.4 }],
        ...[0, 1, 2, 3, 4].map((i): [T.BufferGeometry, number, TexKey | null, T.Blending, Part] => [g.wave, i === 2 ? a : c, null, N, { role: 'wave', s: .62 + i * .085, y: .08 + i * .01, delay: i * .015, opacity: .95 - Math.abs(i - 2) * .12, keep: i % 2 === 0, ry: i * .45 }]),
        ...ring(5, (i, ang): [T.BufferGeometry, number, TexKey | null, T.Blending, Part] => [g.noteFlag, i % 2 ? a : c, null, N, { role: 'bind', s: .24, x: Math.cos(ang) * .78, z: Math.sin(ang) * .78, y: .45, face: true, spin: .3, delay: .08 + i * .02, detail: i > 2 }]),
        [g.plane, c, 'ring', A, { role: 'linger', s: 2.2, opacity: .6 }],
        [g.glow, 0, null, A, { role: 'glow', s: 2.8, y: .5 }],
      ] }; }
      default: return { color: 0xffffff, accent: 0xffffff, area: false, parts: [] };
    }
  }
  /** 효과 한 벌을 만들어요(풀에서 다시 쓰여요). 직접 자식은 24개 미만. */
  make(id: SkillId) {
    const group = new T.Group(), spec = this.spec(id); group.userData.spellShape = id; group.userData.spellArea = spec.area;
    for (const [geometry, color, tex, blending, part] of spec.parts) {
      const glowGeometry = geometry === (this.g.glow as unknown) || (geometry as unknown) === undefined;
      const mesh = new T.Mesh(glowGeometry ? this.g.plane : geometry, this.mat(glowGeometry ? spec.accent : color, glowGeometry ? 'glow' : tex, blending, part.opacity ?? (glowGeometry ? .85 : 1)));
      // 몬스터 몸 속에 묻히지 않게: 공중 형상(발사체·명중·빛)은 깊이 검사 없이 위에 그려요. 바닥 고리·그물은 깊이를 지켜요.
      if (['missile', 'trail', 'burst', 'glow', 'drop'].includes(part.role) && !part.flat) { (mesh.material as T.Material).depthTest = false; }
      mesh.userData.spell = part; mesh.renderOrder = blending === T.AdditiveBlending ? 7 : 6; mesh.castShadow = false; mesh.frustumCulled = false; group.add(mesh);
    }
    // 명중 순간 0.1초: 직업 상징(별·왕관·깃털·잎·꽃·음표…)을 크게 한 번 띄워요. 범위 공격은 범위만 한 바닥 물감도 깔아요.
    const emblem = spec.parts.find(([geometry, , , , part]) => part.role === 'sigil' && geometry !== this.g.plane) ?? spec.parts.find(([geometry]) => geometry !== this.g.plane && geometry !== (this.g.glow as unknown));
    if (emblem) {
      // 뒤에 번지는 빛(그림 자산) 위에 손으로 칠한 스킬 그림을 띄워요. 그림을 아직 못 불러왔으면 직업색 도형 상징이 대신 떠요.
      const ink = new T.Color(spec.color).lerp(new T.Color(0x3a2638), .55).getHex(), face = new T.Color(emblem[1]).lerp(new T.Color(0xffffff), .18).getHex();
      const glow = new T.Mesh(this.g.plane, this.mat(spec.color, 'glow', T.AdditiveBlending, .8)); (glow.material as T.Material).depthTest = false;
      glow.userData.spell = { role: 'hero', s: 2.6, face: true } satisfies Part; glow.renderOrder = 8; glow.castShadow = false; glow.frustumCulled = false; group.add(glow);
      for (const [color, size, order] of [[ink, 1.16, 9], [face, 1, 10]] as const) {
        const hero = new T.Mesh(emblem[0], this.mat(color, null, T.NormalBlending, 1)); (hero.material as T.Material).depthTest = false;
        hero.userData.spell = { role: 'hero', s: size, face: true, fallback: true } satisfies Part; hero.renderOrder = order; hero.castShadow = false; hero.frustumCulled = false; group.add(hero);
      }
      const art = new T.MeshBasicMaterial({ map: this.picture(id), transparent: true, depthWrite: false, depthTest: false, side: T.DoubleSide, toneMapped: false, alphaTest: .02 }); art.userData.baseOpacity = 1; this.materials.add(art);
      const picture = new T.Mesh(this.g.plane, art); picture.userData.spell = { role: 'hero', s: 3.1, face: true, pic: true } satisfies Part; picture.renderOrder = 11; picture.castShadow = false; picture.frustumCulled = false; group.add(picture);
    }
    if (spec.area) {
      const floor = new T.Mesh(this.g.plane, this.mat(spec.color, 'glow', T.NormalBlending, .42)); floor.userData.spell = { role: 'bind', s: 2.2, keep: false } satisfies Part;
      floor.renderOrder = 3; floor.castShadow = false; floor.frustumCulled = false; group.add(floor);
    }
    return group;
  }
  /** 새 효과 시작: 작은 장식 조각은 전투 입자 예산에서 자리를 빌려요(모자라면 오래된 장식부터 빠져요). */
  begin(group: T.Group) {
    this.end(group); const leases: (() => void)[] = []; group.userData.spellLeases = leases;
    if (this.quality.reducedMotion || this.quality.lowQuality) return;
    for (const mesh of group.children) {
      const part = mesh.userData.spell as Part | undefined; if (!part?.detail) continue;
      mesh.userData.spellReclaimed = false;
      leases.push(this.budget.acquire(() => { mesh.userData.spellReclaimed = true; }));
    }
  }
  end(group: T.Group) { for (const release of (group.userData.spellLeases as (() => void)[] | undefined) ?? []) release(); group.userData.spellLeases = []; }
  /** 시간(초)에 따른 모양. origin은 목표 기준 시전자의 상대 위치. 같은 시간이면 항상 같은 모양이에요. */
  pose(group: T.Group, elapsed: number, duration: number, radius: number, origin: { x: number; z: number } | null, camera?: T.Quaternion) {
    const t = Math.max(0, elapsed), reduced = !!this.quality.reducedMotion, low = !!this.quality.lowQuality, area = !!group.userData.spellArea;
    const R = area ? Math.max(2.6, Math.min(7.6, radius * .93)) : 1, end = area ? Math.max(SPELL_TIMING.afterglow, duration) : SPELL_TIMING.afterglow + .15;
    const o = origin && Number.isFinite(origin.x) && Number.isFinite(origin.z) && Math.hypot(origin.x, origin.z) > .05 ? origin : { x: 0, z: 2 };
    const yaw = Math.atan2(-o.x, -o.z);
    group.userData.spellPhase = reduced ? 'impact' : spellPhase(t);
    const fadeEnd = 1 - seg(t, end - .3, end);
    const picReady = group.children.some(c => (c.userData.spell as Part | undefined)?.pic && !!((c as T.Mesh).material as T.MeshBasicMaterial).map?.userData.ready);
    for (const mesh of group.children as T.Mesh[]) {
      const p = mesh.userData.spell as Part, m = mesh.material as T.MeshBasicMaterial, base = Number(m.userData.baseOpacity ?? 1);
      const s = p.s ?? 1, sy = p.sy ?? s, sz = p.sz ?? s, d = p.delay ?? 0;
      let visible = true, alpha = 1, k = 1, x = (p.x ?? 0), y = p.y ?? .06, z = (p.z ?? 0);
      mesh.rotation.set(0, 0, 0); mesh.quaternion.identity();
      const flatLay = () => { mesh.rotation.set(-Math.PI / 2, 0, p.ry ?? 0); };
      const bindHold = (p as Part & { bindHold?: boolean }).bindHold && area;
      if (reduced) {
        // 움직임 줄이기: 명중 순간의 대표 형상만 조용히 남겨요(시간이 흘러도 그대로).
        visible = !!p.keep && p.role !== 'missile' && p.role !== 'trail' && p.role !== 'sigil';
        if (p.role === 'linger') { x = 0; z = 0; }
        alpha = .55;
      } else switch (p.role) {
        case 'hero': { const u = seg(t, .34, .4); visible = t >= .34 && t < .54; k = (area ? Math.max(1.9, R * .3) : 1.5) * (.4 + .6 * back(u)); y = (area ? 3.9 : 3.4) + .3 * u; alpha = 1 - seg(t, .46, .54); x = 0; z = 0; break; }
        case 'sigil': { visible = t < .32; x = o.x + (p.x ?? 0); z = o.z + (p.z ?? 0); k = .4 + .6 * easeOut(seg(t, 0, .1)); alpha = 1 - seg(t, .18, .32); break; }
        case 'missile': case 'trail': {
          const u = seg(t - (p.lag ?? 0), .1, .28); visible = t < .3 && (p.role === 'missile' || u > 0);
          x = o.x * (1 - u); z = o.z * (1 - u); y += (p.arc ?? 0) * Math.sin(u * Math.PI) + (p.bob ?? 0) * Math.sin(u * Math.PI * 3);
          if (t < .1) k = .35 + .65 * easeOut(t / .1);
          alpha = p.role === 'trail' ? 1 - u * .3 : 1; break;
        }
        case 'drop': { const u = seg(t - d, .08, .3); visible = t >= .06 + d && (bindHold ? t < end : t < .75 || area); y = (p.y ?? 0) + (p.h ?? 1) + (1 - easeOut(u)) * 3.2; if (area) { x *= R; z *= R; } alpha = area ? fadeEnd : 1 - seg(t, .6, .75); k = .5 + .5 * u; break; }
        case 'burst': { const u = seg(t, .28 + d, .45 + d); visible = t >= .28 + d && t < .75; k = back(u); if (p.out) { x = (p.x ?? 0) * p.out * easeOut(u) * (area ? R : 1); z = (p.z ?? 0) * p.out * easeOut(u) * (area ? R : 1); y += (p.arc ?? 0) * Math.sin(u * Math.PI) - (p.arc ? 0 : u * .25); } alpha = 1 - seg(t, .5 + d, .75); break; }
        case 'rise': { const u = seg(t, .24 + d, .42 + d); visible = t >= .24 + d && t < end; k = easeOut(u) * (p.span ? R : 1); if (area) { x *= R; z *= R; } alpha = area ? fadeEnd : 1 - seg(t, .6, .78); break; }
        case 'glow': { visible = t >= .24 && t < .62; alpha = seg(t, .24, .3) * (1 - seg(t, .34, .62)); k = .6 + .6 * seg(t, .24, .4); break; }
        case 'linger': { const u = seg(t, .3 + d, .75 + d); visible = t >= .3 + d && t < .76 + d; k = (area ? R : 1) * (.35 + .75 * easeOut(u)); alpha = (1 - u) * seg(t, .3 + d, .36 + d); break; }
        case 'bind': { const u = seg(t, .4 + d, .55 + d); visible = t >= .4 + d && t < end; k = (p.x === undefined ? R : 1) * (.8 + .2 * easeOut(u)); if (p.x !== undefined) { x *= R; z *= R; k = back(u) * (area ? Math.max(1.5, R * .6) : 1); } alpha = u * fadeEnd * (.85 + .15 * Math.sin(t * 6 + d * 40)); break; }
        case 'line': {
          const u = seg(t, .3 + d, .45 + d), [tx, tz] = p.to ?? [0, 0]; visible = t >= .3 + d && t < end;
          const ax = (p.x ?? 0) * R, az = (p.z ?? 0) * R, bx = tx * R, bz = tz * R, len = Math.hypot(bx - ax, bz - az) * easeOut(u);
          const dx = (bx - ax) / Math.max(1e-4, Math.hypot(bx - ax, bz - az)), dz = (bz - az) / Math.max(1e-4, Math.hypot(bx - ax, bz - az));
          x = ax + dx * len / 2; z = az + dz * len / 2; y = .07; mesh.rotation.set(-Math.PI / 2, 0, Math.atan2(-dz, dx)); mesh.scale.set(Math.max(.001, len), s * (area ? R * .8 : 1), 1);
          alpha = u * fadeEnd; break;
        }
        case 'wave': { const u = seg(t, .12 + d, .45 + d); visible = t >= .1 + d && t < end; k = R * (.15 + .85 * easeOut(u)); alpha = fadeEnd * (u > 0 ? 1 : 0); break; }
      }
      // 단일 공격은 한 점에 크게 모아요(폰 거리에서도 대표 형상이 보이게).
      if (!area && (p.role === 'missile' || p.role === 'trail' || p.role === 'burst' || p.role === 'glow')) { k *= 1.6; if (p.role !== 'missile' && p.role !== 'trail' && !p.flat) y += .55; }
      if (!area && p.role === 'drop' && !p.face) k *= 1.7;
      if (!area && p.role === 'rise') { k *= 1.9; x *= 1.5; z *= 1.5; }
      if (p.pic && !picReady || p.fallback && picReady) visible = false;
      if (low && p.detail) visible = false;
      if (p.detail && mesh.userData.spellReclaimed) visible = false;
      mesh.visible = visible && alpha > .01;
      if (!mesh.visible) continue;
      m.opacity = base * clamp01(alpha);
      if (p.role === 'line') { mesh.position.set(x, y, z); continue; }
      mesh.position.set(x, y, z);
      if (p.role === 'missile' || p.role === 'trail') {
        // 진행 방향(목표 쪽)을 따라요. 눕힌 조각은 x축이 진행 방향, 날개는 양옆으로 펼쳐 퍼덕여요.
        const flatTurn = yaw - Math.PI / 2;
        if (p.yaw) { mesh.rotation.set(-Math.PI / 2, 0, flatTurn + Math.sign(p.yaw) * Math.PI / 2); mesh.position.y += Math.sin(t * 38) * .08; }
        else if (p.flat) mesh.rotation.set(-Math.PI / 2 + (p.ry ? .35 : 0), 0, flatTurn + (p.ry ?? 0));
        else if (p.tilt) mesh.rotation.set(p.tilt, yaw, 0, 'YXZ');
        else mesh.rotation.set(-Math.PI / 2 + .6, 0, flatTurn);
        if (p.spin) mesh.rotateX(t * p.spin);
      } else if (p.flat || p.role === 'sigil' && !p.face || p.role === 'linger' || (p.role === 'bind' && !p.face) || (p.role === 'burst' && p.flat)) flatLay();
      if (p.role === 'rise') {
        // 가시·결정은 바깥쪽으로 기울어 땅에서 솟고, 덩굴 호는 바깥을 향해 서요.
        if (p.tilt) { mesh.rotation.set(p.tilt, Math.atan2(p.x ?? 0, p.z ?? 0), 0, 'YXZ'); if (p.y === undefined) mesh.position.y = sy * k * .5 * Math.cos(p.tilt); }
        else mesh.rotation.set(0, p.ry ?? 0, 0);
      }
      if (p.role === 'wave') mesh.rotation.set(0, (p.ry ?? 0) + (reduced ? 0 : t * .5 * (d * 60 % 2 ? 1 : -1)), 0);
      if (p.role === 'drop' && !p.face) mesh.rotation.set(0, 0, reduced ? 0 : Math.sin(t * 14) * .25 * (1 - seg(t, .3, 1.2)));
      const spin = reduced ? 0 : t * (p.spin ?? 0);
      if (p.face && camera) { mesh.quaternion.copy(camera); if (p.tilt) mesh.rotateZ(p.tilt); if (spin) mesh.rotateZ(spin); }
      else if (p.face && spin) mesh.rotation.z = spin;
      mesh.scale.set(s * k * (p.yaw && !reduced ? .8 + .2 * Math.abs(Math.sin(t * 38)) : 1), sy * k, (p.role === 'wave' ? s : sz) * k);
      if (p.role === 'sigil' && !p.face && !p.flat) mesh.rotation.z = t * 2;
    }
  }
  dispose() {
    if (this.disposed) return; this.disposed = true;
    for (const g of this.geometries) g.dispose(); for (const m of this.materials) m.dispose(); for (const t of this.textures.values()) t.dispose(); for (const t of this.pictures.values()) t.dispose(); this.pictures.clear();
    this.geometries = []; this.materials.clear(); this.textures.clear();
  }
}
