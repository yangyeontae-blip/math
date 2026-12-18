import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { CHAMPION_SPOT, type ChampionAppearance, type ChampionEntry } from './champion';
import './champion-statue.css';

/** Bake a frozen game avatar into one draw, without modifying its shared geometry/materials. */
function bake(source: T.Group, low: boolean, gold = false) {
  source.updateMatrixWorld(true);
  const parts: T.BufferGeometry[] = [];
  source.traverse(o => {
    if (!(o instanceof T.Mesh) || Array.isArray(o.material)) return;
    let parent: T.Object3D | null = o;
    while (parent) { if (!parent.visible) return; parent = parent.parent; }
    const material = o.material as T.MeshStandardMaterial;
    if (material.transparent || material.side === T.BackSide) return;
    let geo: T.BufferGeometry;
    if (low && o.geometry instanceof T.SphereGeometry) {
      const p = o.geometry.parameters;
      geo = new T.SphereGeometry(p.radius, 8, 6, p.phiStart, p.phiLength, p.thetaStart, p.thetaLength);
    } else if (low && o.geometry instanceof T.CylinderGeometry) {
      const p = o.geometry.parameters;
      geo = new T.CylinderGeometry(p.radiusTop, p.radiusBottom, p.height, 8, 1, p.openEnded, p.thetaStart, p.thetaLength);
    } else geo = o.geometry.clone();
    if (geo.index) { const flat = geo.toNonIndexed(); geo.dispose(); geo = flat; }
    geo.applyMatrix4(o.matrixWorld);
    if (!geo.getAttribute('normal')) geo.computeVertexNormals();
    const painted = material.vertexColors ? geo.getAttribute('color') : null; // 리마스터 옷처럼 꼭짓점 색으로 칠한 부분은 그 색을 지켜요.
    for (const key of Object.keys(geo.attributes)) if (!['position', 'normal', ...(painted ? ['color'] : [])].includes(key)) geo.deleteAttribute(key);
    const base = material.color?.clone() ?? new T.Color(0xe9c77f), color = new T.Color();
    const colors = new Float32Array(geo.getAttribute('position').count * 3);
    for (let i = 0; i < colors.length; i += 3) { color.copy(base); if (painted) color.setRGB(painted.getX(i / 3), painted.getY(i / 3), painted.getZ(i / 3)); if (gold) color.lerp(new T.Color(0xe8bd64), .78); colors[i] = color.r; colors[i + 1] = color.g; colors[i + 2] = color.b; }
    geo.setAttribute('color', new T.BufferAttribute(colors, 3)); parts.push(geo);
  });
  const geometry = mergeGeometries(parts); parts.forEach(g => g.dispose());
  const material = new T.MeshStandardMaterial({ vertexColors: true, roughness: gold ? .65 : .95, metalness: gold ? .18 : 0, side: T.DoubleSide });
  const mesh = new T.Mesh(geometry ?? new T.BufferGeometry(), material); mesh.castShadow = true; mesh.receiveShadow = true;
  return mesh;
}

export class ChampionStatue {
  readonly root = new T.Group();
  readonly board = document.createElement('section');
  private entries: ChampionEntry[] = [];
  private cached = true;
  private low: boolean;
  private signature = '';
  private avatar: T.Mesh | null = null;
  private pedestal: T.Mesh | null = null;
  private light = new T.PointLight(0xffdfab, .5, 7, 2);
  private canvas = document.createElement('canvas');
  private texture: T.CanvasTexture;
  private plaque: T.Mesh<T.PlaneGeometry, T.MeshBasicMaterial>;
  private sparkles: T.InstancedMesh;
  private confetti: T.InstancedMesh;
  private dummy = new T.Object3D();
  private projected = new T.Vector3();
  private wasNear = false;
  private celebrateAt = -100;
  private disposed = false;

  constructor(private factory: (appearance: ChampionAppearance) => T.Group, private releaseSource: (source: T.Group) => void, layer: HTMLElement, open: () => void, low: boolean) {
    this.low = low;
    this.root.name = 'champion-statue'; this.root.userData.champion = true;
    this.root.position.set(CHAMPION_SPOT.x, 0, CHAMPION_SPOT.z);
    this.light.position.y = 3; this.root.add(this.light);
    this.canvas.width = 1024; this.canvas.height = 320;
    this.texture = new T.CanvasTexture(this.canvas); this.texture.colorSpace = T.SRGBColorSpace;
    this.plaque = new T.Mesh(new T.PlaneGeometry(3.5, 1.1), new T.MeshBasicMaterial({ map: this.texture, transparent: true, toneMapped: false }));
    this.plaque.name = 'champion-plaque'; this.plaque.position.set(.99, 1.3, 1.32); this.plaque.rotation.y = .644;
    this.root.add(this.plaque);
    this.sparkles = new T.InstancedMesh(new T.OctahedronGeometry(.055), new T.MeshBasicMaterial({ color: 0xffefb7 }), 8);
    this.confetti = new T.InstancedMesh(new T.PlaneGeometry(.065, .13), new T.MeshBasicMaterial({ color: 0xffffff, side: T.DoubleSide }), 22);
    const colors = [0xe6b16b, 0xefb4bd, 0xa9c694, 0xd3b9dc];
    for (let i = 0; i < 22; i++) this.confetti.setColorAt(i, new T.Color(colors[i % colors.length]));
    this.sparkles.frustumCulled = this.confetti.frustumCulled = false;
    this.root.add(this.sparkles, this.confetti);
    this.board.className = 'champion-board'; this.board.hidden = true;
    this.board.setAttribute('aria-label', '베리숲 1등 동상 안내');
    this.board.addEventListener('click', event => { if ((event.target as HTMLElement).closest('button')) open(); });
    layer.append(this.board);
    this.buildPedestal(); this.setEntries([], true);
    void document.fonts?.load('24px "Berry Ribbon"').then(() => { if (!this.disposed) this.paintPlaque(); });
  }
  private freeMesh(mesh: T.Mesh | null) {
    if (!mesh) return; mesh.removeFromParent(); mesh.geometry.dispose();
    for (const material of [mesh.material].flat()) material.dispose();
  }
  private buildPedestal() {
    this.freeMesh(this.pedestal);
    const group = new T.Group(), sides = this.low ? 16 : 32;
    const add = (geometry: T.BufferGeometry, color: number, x: number, y: number, z: number, sx = 1, sy = 1, sz = 1) => {
      const mesh = new T.Mesh(geometry, new T.MeshStandardMaterial({ color })); mesh.position.set(x, y, z); mesh.scale.set(sx, sy, sz); group.add(mesh); return mesh;
    };
    add(new T.CylinderGeometry(1.9, 2, .16, sides), 0xc9c2a6, 0, .29, 0);
    add(new T.CylinderGeometry(1.72, 1.82, .22, sides), 0xe0d9bf, 0, .48, 0);
    add(new T.CylinderGeometry(1.23, 1.4, .18, sides), 0xb7b49c, 0, .68, 0);
    add(new T.CylinderGeometry(1.08, 1.18, .85, sides), 0xeee5cc, 0, 1.14, 0);
    add(new T.CylinderGeometry(1.3, 1.2, .18, sides), 0xc9c4a9, 0, 1.64, 0);
    add(new T.CylinderGeometry(1.2, 1.3, .1, sides), 0xf6e7bc, 0, 1.78, 0);
    // Low crescent of flowers leaves the approach and plaque clear.
    const count = this.low ? 10 : 18;
    for (let i = 0; i < count; i++) {
      const angle = .9 + i / (count - 1) * 4.3, x = Math.sin(angle) * 2.03, z = Math.cos(angle) * 2.03;
      add(new T.SphereGeometry(1, 7, 5), 0x8da67d, x, .38, z, .24, .16, .25);
      add(new T.SphereGeometry(1, 7, 5), [0xe9b5bb, 0xf1d794, 0xc8b7d4][i % 3], x, .57, z, .18, .11, .18);
      add(new T.SphereGeometry(.065, 6, 4), 0xffedbe, x, .67, z);
      const leaf = add(new T.SphereGeometry(1, 6, 4), 0x9bb48a, x + .12, .47, z + .14, .2, .045, .1); leaf.rotation.y = angle;
    }
    // Laurel sprigs in the stone, on either side of the golden figure.
    for (const side of [-1, 1]) for (let i = 0; i < 4; i++) {
      const leaf = add(new T.SphereGeometry(1, 6, 4), 0xa7ae7d, side * (1.02 - i * .12), 1.82 + i * .23, -.24, .16, .075, .06); leaf.rotation.z = side * .7;
    }
    this.pedestal = bake(group, this.low); this.root.add(this.pedestal);
    group.traverse(o => { if (o instanceof T.Mesh) { o.geometry.dispose(); (o.material as T.Material).dispose(); } });
    this.light.visible = !this.low;
  }
  private buildAvatar() {
    this.freeMesh(this.avatar); this.avatar = null;
    const first = this.entries[0]; if (!first) return;
    // Legacy servers keep their names/levels; a labelled neutral stone avatar awaits appearance.
    const appearance = first.appearance ?? { character: 0, outfit: 0, weapon: 0, hairstyle: 0, face: 0, outfitLevel: 0, weaponLevel: 0 };
    const source = this.factory(appearance);
    this.avatar = bake(source, this.low, true); this.releaseSource(source);
    this.avatar.name = 'champion-avatar'; this.avatar.userData.appearance = first.appearance ?? null;
    this.avatar.position.y = 1.84; this.avatar.rotation.y = .644; this.avatar.scale.setScalar(1.28);
    this.root.add(this.avatar);
  }
  setEntries(entries: ChampionEntry[], cached: boolean) {
    const signature = JSON.stringify(entries);
    const changed = signature !== this.signature;
    this.entries = entries; this.cached = cached;
    if (changed) { this.signature = signature; this.buildAvatar(); this.wasNear = false; }
    this.paintPlaque();
    const kicker = document.createElement('span'); kicker.className = 'champion-kicker'; kicker.textContent = entries[0] ? `이번 주 베리숲 1등 · ${entries[0].nickname}` : '베리숲 · 1등의 동상';
    const title = document.createElement('strong'); title.textContent = entries.length ? '모두 함께 축하해요!' : '이번 주 주인공을 기다려요';
    const list = document.createElement('ol');
    for (const entry of entries) {
      const row = document.createElement('li'), rank = document.createElement('b'), name = document.createElement('span'), level = document.createElement('small');
      rank.textContent = `${entry.rank}등`; name.textContent = entry.nickname; level.textContent = `Lv. ${entry.level.toLocaleString()}`;
      row.append(rank, name, level); list.append(row);
    }
    const note = document.createElement('p'); note.textContent = cached && entries.length ? '마지막으로 받은 기록이에요.' : '레벨 랭킹이 갱신되면 동상도 바뀌어요.';
    if (entries[0] && !entries[0].appearance) note.textContent += ' 캐릭터 외형 갱신을 기다려요.';
    const button = document.createElement('button'); button.type = 'button'; button.textContent = '명예의 전당 · 랭킹 보기';
    this.board.replaceChildren(kicker, title, list, note, button);
  }
  private paintPlaque() {
    const ctx = this.canvas.getContext('2d')!;
    ctx.clearRect(0, 0, 1024, 320);
    ctx.fillStyle = '#b6a075'; ctx.beginPath(); ctx.roundRect(8, 16, 1008, 300, 44); ctx.fill();
    ctx.fillStyle = '#fff3d2'; ctx.beginPath(); ctx.roundRect(8, 4, 1008, 298, 44); ctx.fill();
    ctx.strokeStyle = '#d4b56f'; ctx.lineWidth = 6; ctx.stroke();
    ctx.fillStyle = '#725736'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const first = this.entries[0], text = first ? '이번 주 베리숲 1등' : '이번 주 주인공을 기다려요';
    let size = 56; ctx.font = `${size}px "Berry Ribbon", "Malgun Gothic", sans-serif`;
    while (ctx.measureText(text).width > 930 && size > 32) ctx.font = `${--size}px "Berry Ribbon", "Malgun Gothic", sans-serif`;
    ctx.fillText(text, 512, 62);
    const name = first ? first.nickname : '작은 도전이 모여 빛나는 자리';
    size = first ? 132 : 48; ctx.font = `${size}px "Berry Ribbon", "Malgun Gothic", sans-serif`;
    while (ctx.measureText(name).width > 930 && size > 40) ctx.font = `${--size}px "Berry Ribbon", "Malgun Gothic", sans-serif`;
    // 이름은 크고 또렷하게(윤곽선+진한 색), 레벨은 아래 작은 줄로 나눠요. 작은 간판에서 글자가 뭉개져 다른 말처럼 읽히던 문제.
    ctx.lineJoin = 'round'; ctx.lineWidth = 10; ctx.strokeStyle = '#fff3d2'; ctx.strokeText(name, 512, 182);
    ctx.fillStyle = '#4b5a37'; ctx.fillText(name, 512, 182);
    if (first) { ctx.font = '52px "Berry Ribbon", "Malgun Gothic", sans-serif'; ctx.fillStyle = '#725736'; ctx.fillText(`Lv. ${first.level.toLocaleString()}`, 512, 272); }
    this.texture.needsUpdate = true;
  }
  quality(low: boolean) {
    if (this.low === low) return; this.low = low; this.buildPedestal(); this.buildAvatar();
  }
  update(time: number, player: T.Vector3, camera: T.Camera, width: number, height: number, active: boolean, reduced: boolean) {
    this.plaque.quaternion.copy(camera.quaternion);
    const distance = Math.hypot(player.x - CHAMPION_SPOT.x, player.z - CHAMPION_SPOT.z), near = active && distance < 4.7;
    if (near && !this.wasNear && this.entries.length && !reduced) this.celebrateAt = time;
    this.wasNear = near;
    this.projected.set(CHAMPION_SPOT.x, 5.5, CHAMPION_SPOT.z).project(camera);
    this.board.hidden = !near || Math.abs(this.projected.x) > 1.1 || Math.abs(this.projected.y) > 1.1;
    if (!this.board.hidden) {
      // Keep the phone's right-hand HUD rail clear, including the level numbers.
      const half = Math.min(width < 600 ? 112 : 130, (width - 24) / 2), right = width < 600 ? 76 : 12;
      const x = Math.max(half + 12, Math.min(width - half - right, (this.projected.x * .5 + .5) * width));
      const y = Math.max(this.board.offsetHeight + 30, Math.min(height - 145, (-this.projected.y * .5 + .5) * height));
      this.board.style.transform = `translate(-50%, -100%) translate(${Math.round(x)}px, ${Math.round(y)}px)`;
    }
    this.sparkles.visible = active && !reduced && !!this.entries.length;
    this.sparkles.count = this.low ? 3 : 8;
    for (let i = 0; i < this.sparkles.count; i++) {
      const angle = i * 2.4 + time * .18;
      this.dummy.position.set(Math.cos(angle) * 1.5, 2.2 + (i % 3) * .8 + Math.sin(time * 1.2 + i) * .1, Math.sin(angle) * 1.5);
      this.dummy.rotation.set(0, time * .4 + i, .5); this.dummy.scale.setScalar(.75 + Math.sin(time * 2 + i) * .2); this.dummy.updateMatrix(); this.sparkles.setMatrixAt(i, this.dummy.matrix);
    }
    this.sparkles.instanceMatrix.needsUpdate = true;
    const elapsed = time - this.celebrateAt;
    this.confetti.visible = active && near && !reduced && elapsed >= 0 && elapsed < 2.8;
    if (this.confetti.visible) {
      this.confetti.count = this.low ? 8 : 22;
      for (let i = 0; i < this.confetti.count; i++) {
        const angle = i * 2.4, radius = .7 + elapsed * .48;
        this.dummy.position.set(Math.cos(angle) * radius, 4.6 + (i % 4) * .19 - elapsed * .9, Math.sin(angle) * radius);
        this.dummy.rotation.set(elapsed + i, i, time + i); this.dummy.scale.setScalar(Math.min(1, (2.8 - elapsed) * 2)); this.dummy.updateMatrix(); this.confetti.setMatrixAt(i, this.dummy.matrix);
      }
      this.confetti.instanceMatrix.needsUpdate = true;
    }
  }
  dispose() {
    this.disposed = true; this.board.remove(); this.root.removeFromParent();
    this.freeMesh(this.avatar); this.freeMesh(this.pedestal); this.freeMesh(this.plaque); this.texture.dispose();
    for (const mesh of [this.sparkles, this.confetti]) { this.freeMesh(mesh); mesh.dispose(); }
    this.light.dispose();
  }
}
