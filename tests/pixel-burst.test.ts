import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import * as T from 'three';
import { PixelBursts } from '../src/vfx/pixel-burst';
import { PIXEL_SHEETS } from '../src/vfx/pixelfx/sheets';
import { monsterModel, animateMonster, MONSTER_SPECIES } from '../src/combat-monsters';
import { HuntingWorld } from '../src/hunting-world';
import { HuntingRuntime } from '../src/hunting';

test('baked pixel sheets exist, stay small and keep their MIT notice', () => {
  for (const sheet of Object.values(PIXEL_SHEETS)) {
    const file = `public/art/vfx/${sheet.file}`; assert.ok(existsSync(file), file);
    const png = readFileSync(file); assert.equal(png.readUInt32BE(16), sheet.columns * sheet.frame[0]); assert.equal(png.readUInt32BE(20), sheet.rows * sheet.frame[1]);
    assert.ok(png.length < 80_000, `${file} is ${png.length} bytes`);
    const seconds = sheet.frames / sheet.fps; assert.ok(seconds >= .4 && seconds <= 1.1, `${sheet.file} lasts ${seconds}s`);
  }
  assert.match(readFileSync('THIRD_PARTY_NOTICES.md', 'utf8'), /pixelfx[\s\S]*MIT/);
});

test('pixel bursts reuse capped slots, finish within a second and free textures once', () => {
  const bursts = new PixelBursts();
  for (let i = 0; i < 50; i++) bursts.spawn(i % 3 ? 'hitPop' : 'critBurst', { x: i, z: 0 });
  assert.ok(bursts.root.children.length <= bursts.limit); assert.ok(bursts.active <= bursts.limit);
  bursts.update(.3); const sprites = [...bursts.root.children];
  bursts.update(1.2); assert.equal(bursts.active, 0); assert.ok(sprites.every(s => !s.visible));
  bursts.spawn('defeatSparkle', { x: 0, z: 0 }); assert.equal(bursts.root.children.length, sprites.length, 'finished slots are reused');
  const textures = new Set<T.Texture>(), materials = new Set<T.Material>();
  bursts.root.traverse(o => { if (o instanceof T.Sprite) { materials.add(o.material); if (o.material.map) textures.add(o.material.map); } });
  let t = 0, m = 0; textures.forEach(v => v.addEventListener('dispose', () => t++)); materials.forEach(v => v.addEventListener('dispose', () => m++));
  bursts.dispose(); bursts.dispose(); assert.equal(t, textures.size); assert.equal(m, materials.size); assert.equal(bursts.root.children.length, 0);
});

test('low quality keeps fewer bursts and reduced motion shows none', () => {
  const low = new PixelBursts({ lowQuality: true });
  for (let i = 0; i < 20; i++) low.spawn('hitPop', { x: 0, z: i });
  assert.ok(low.root.children.length <= 4); low.dispose();
  const calm = new PixelBursts({ reducedMotion: true });
  assert.equal(calm.spawn('defeatSparkle', { x: 0, z: 0 }), null); assert.equal(calm.root.children.length, 0);
  const switching = new PixelBursts(); switching.spawn('hitPop', { x: 0, z: 0 }); switching.setQuality({ reducedMotion: true }); assert.equal(switching.active, 0); switching.dispose();
  assert.equal(new PixelBursts().spawn('hitPop', { x: NaN, z: 0 }), null);
});

test('hunting hits, criticals and defeats raise pixel bursts inside one reusable layer', () => {
  const runtime = new HuntingRuntime({ zone: 0, level: 20, power: 12 }), visual = new HuntingWorld(), camera = new T.PerspectiveCamera(), snap = runtime.snapshot();
  visual.update(snap, camera, null, .04);
  visual.onEvent({ type: 'hit', enemyId: snap.enemies[0].id, damage: 3, skill: 'basic' }, snap, { x: -3, z: 0 });
  visual.onEvent({ type: 'hit', enemyId: snap.enemies[1].id, damage: 9, skill: 'basic', critical: true }, snap, { x: 3, z: 0 });
  visual.onEvent({ type: 'defeat', enemyId: snap.enemies[2].id } as never, snap);
  const kinds = visual.bursts.root.children.filter(o => o.visible).map(o => o.userData.pixelBurst).sort();
  assert.deepEqual(kinds, ['critBurst', 'defeatSparkle', 'hitPop']); assert.equal(visual.root.children.filter(o => o.userData.pixelBursts).length, 1, 'one burst layer, sprites live inside it');
  visual.update(snap, camera, null, .6); visual.update(snap, camera, null, .6); assert.equal(visual.bursts.active, 0);
  visual.dispose(); assert.equal(visual.root.children.length, 0);
});

test('the nine monsters have distinct silhouettes and each its own idle motion', () => {
  const material = new T.MeshStandardMaterial(), kit = { sphere: new T.SphereGeometry(), cube: new T.BoxGeometry(), cone: new T.ConeGeometry(), circle: new T.CircleGeometry(), material: () => material };
  assert.equal(MONSTER_SPECIES.length, 9); assert.equal(new Set(MONSTER_SPECIES.map(s => s.motion)).size, 9);
  const shapes = new Set<string>();
  for (let i = 0; i < 9; i++) {
    const root = monsterModel(i, 0xbbaadd, kit); const box = new T.Box3().setFromObject(root), size = box.getSize(new T.Vector3());
    shapes.add([size.x, size.y, size.z].map(v => v.toFixed(2)).join() + ':' + (root.userData.monsterBody as T.Group).children.length);
    const body = root.userData.monsterBody as T.Group, poses = new Set<string>();
    for (let k = 0; k < 6; k++) { animateMonster(root, k * .23, .04, false); poses.add([body.position.y, body.rotation.x, body.rotation.y, body.rotation.z, body.scale.y].map(v => v.toFixed(3)).join()); }
    assert.ok(poses.size > 2, `monster ${i} idles`);
    animateMonster(root, 1, .04, true); assert.equal(body.position.y, 0); assert.equal(body.rotation.z, 0); assert.equal(body.rotation.y, 0);
  }
  assert.equal(shapes.size, 9);
  for (const asset of [material, ...Object.values(kit).filter(v => v instanceof T.BufferGeometry) as T.BufferGeometry[]]) asset.dispose();
});
