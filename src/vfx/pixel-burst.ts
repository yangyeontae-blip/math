import * as T from 'three';
import { PIXEL_SHEETS, type PixelBurstKind } from './pixelfx/sheets';

// 3D 몬스터 위에 뜨는 2D 도트 효과(THREE.Sprite 빌보드). 그림은 pixelfx(MIT)에서 구운 PNG예요 — sheets.ts 참고.
// 칸(슬롯)은 미리 정해 두고 돌려 써요. 끝난 효과는 숨기고 다시 쓰고, dispose에서 텍스처·재질을 모두 정리해요.
export type PixelBurstQuality = { lowQuality?: boolean; reducedMotion?: boolean };
type Slot = { sprite: T.Sprite; material: T.SpriteMaterial; texture: T.Texture; kind: PixelBurstKind; age: number; life: number; active: boolean };

/** 한 장(프레임)의 월드 크기: 도트 한 칸이 이만큼이에요. 크게 잡아 뭉툭한 도트로 보이게 해요. */
const PIXEL = .075;
/** 터지는 가운데가 놓일 높이(몬스터 몸 가운데쯤). */
const HEIGHT: Record<PixelBurstKind, number> = { hitPop: .8, critBurst: .85, defeatSparkle: .8 };
/** 그림마다 크기 배율: 작은 타격 팝은 조금 크게. */
const SIZE: Record<PixelBurstKind, number> = { hitPop: 1.35, critBurst: 1.1, defeatSparkle: 1.15 };

export class PixelBursts {
  readonly root = new T.Group();
  private sources = new Map<PixelBurstKind, T.Texture>();
  private slots: Slot[] = [];
  private disposed = false;
  constructor(readonly quality: PixelBurstQuality = {}) { this.root.name = 'pixel-bursts'; this.root.userData.pixelBursts = true; }
  setQuality(quality: PixelBurstQuality) { Object.assign(this.quality, quality); if (quality.reducedMotion) for (const slot of this.slots) this.stop(slot); }
  /** 낮음 설정이면 동시에 4개, 보통은 12개까지만 띄워요. */
  get limit() { return this.quality.lowQuality ? 4 : 12; }
  get active() { return this.slots.filter(slot => slot.active).length; }

  private source(kind: PixelBurstKind) {
    let texture = this.sources.get(kind);
    if (!texture) {
      const sheet = PIXEL_SHEETS[kind];
      // 브라우저에서만 그림을 불러요(시험 환경은 빈 텍스처로 같은 흐름을 확인해요).
      texture = typeof document === 'undefined' ? new T.Texture() : new T.TextureLoader().load(`${import.meta.env?.BASE_URL ?? '/'}art/vfx/${sheet.file}`);
      texture.magFilter = T.NearestFilter; texture.minFilter = T.NearestFilter; texture.generateMipmaps = false; texture.colorSpace = T.SRGBColorSpace;
      texture.repeat.set(1 / sheet.columns, 1 / sheet.rows);
      this.sources.set(kind, texture);
    }
    return texture;
  }

  private slot(kind: PixelBurstKind) {
    let slot = this.slots.find(value => !value.active && value.kind === kind);
    if (!slot && this.slots.length < this.limit) {
      // 같은 그림(Source)을 나눠 쓰는 복제 텍스처라 GPU에는 한 번만 올라가요. 칸마다 보는 장(offset)만 달라요.
      const texture = this.source(kind).clone(), material = new T.SpriteMaterial({ map: texture, transparent: true, depthWrite: false, depthTest: false, toneMapped: false, side: T.DoubleSide });
      const sprite = new T.Sprite(material); sprite.renderOrder = 6; sprite.visible = false; sprite.userData.pixelBurst = kind;
      slot = { sprite, material, texture, kind, age: 0, life: 0, active: false }; this.slots.push(slot); this.root.add(sprite);
    }
    if (!slot) {
      // 칸이 꽉 차면 가장 오래된 효과를 끝내고 그 칸을 다른 그림으로 바꿔 써요.
      slot = this.slots.filter(value => value.active).sort((a, b) => b.age / b.life - a.age / a.life)[0] ?? this.slots[0];
      if (slot.kind !== kind) { slot.texture.dispose(); slot.texture = this.source(kind).clone(); slot.material.map = slot.texture; slot.material.needsUpdate = true; slot.kind = kind; slot.sprite.userData.pixelBurst = kind; }
    }
    return slot;
  }

  /** 효과 하나를 몬스터 자리에 띄워요. flip은 좌우 뒤집기(타격 방향), scale은 크기 배율. */
  spawn(kind: PixelBurstKind, point: { x: number; z: number }, options: { flip?: boolean; scale?: number; y?: number } = {}) {
    if (this.disposed || this.quality.reducedMotion || !Number.isFinite(point.x) || !Number.isFinite(point.z)) return null;
    const sheet = PIXEL_SHEETS[kind], slot = this.slot(kind), scale = (options.scale ?? 1) * SIZE[kind] * (this.quality.lowQuality ? .85 : 1);
    const [fw, fh] = sheet.frame, [px, py] = sheet.pivot, flip = !!options.flip;
    slot.active = true; slot.age = 0; slot.life = sheet.frames / sheet.fps;
    slot.sprite.visible = true; slot.sprite.scale.set(fw * PIXEL * scale * (flip ? -1 : 1), fh * PIXEL * scale, 1);
    // 효과의 기준점(pivot)이 몬스터 몸 가운데 오도록 중심을 옮겨요.
    slot.sprite.center.set(px / fw, 1 - py / fh); // 음수 배율로 뒤집어도 기준점은 그대로예요.
    slot.sprite.position.set(point.x, options.y ?? HEIGHT[kind], point.z);
    slot.material.opacity = 1; this.frame(slot, 0);
    return slot.sprite;
  }

  private frame(slot: Slot, index: number) {
    const sheet = PIXEL_SHEETS[slot.kind], column = index % sheet.columns, row = Math.floor(index / sheet.columns);
    slot.texture.repeat.set(1 / sheet.columns, 1 / sheet.rows);
    slot.texture.offset.set(column / sheet.columns, 1 - (row + 1) / sheet.rows);
  }
  private stop(slot: Slot) { slot.active = false; slot.sprite.visible = false; }

  update(dt: number) {
    dt = Number.isFinite(dt) ? Math.max(0, Math.min(dt, 1)) : 0;
    for (const slot of this.slots) {
      if (!slot.active) continue; slot.age += dt;
      if (slot.age >= slot.life) { this.stop(slot); continue; }
      const sheet = PIXEL_SHEETS[slot.kind]; this.frame(slot, Math.min(sheet.frames - 1, Math.floor(slot.age * sheet.fps)));
    }
  }
  clear() { for (const slot of this.slots) this.stop(slot); }
  dispose() {
    if (this.disposed) return; this.disposed = true;
    for (const slot of this.slots) { slot.texture.dispose(); slot.material.dispose(); }
    for (const texture of this.sources.values()) texture.dispose();
    this.slots = []; this.sources.clear(); this.root.clear(); this.root.removeFromParent();
  }
}
