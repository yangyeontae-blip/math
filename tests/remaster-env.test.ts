import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { berryBloomFountain, plazaPetalPaving, academyCrown } from '../src/remaster/village-details';
import { createHomeExterior, createRoomShell, roomFurnitureModel } from '../src/remaster/home-art';
import { homeItemModel } from '../src/homestead-models';

const finite = (g: T.Object3D) => { let meshes = 0; g.traverse(o => { if (o instanceof T.Mesh) { meshes++; const a = o.geometry.getAttribute('position'); for (let i = 0; i < a.array.length; i++) assert.ok(Number.isFinite(a.array[i])); } }); return meshes; };
/** 땅 가까이(키 높이 아래) 조각이 차지하는 가장 먼 반지름. */
function groundRadius(g: T.Object3D, below: number) {
  g.updateMatrixWorld(true); let r = 0; const v = new T.Vector3();
  g.traverse(o => { if (!(o instanceof T.Mesh) || o.name === 'crayon-outline') return; const p = o.geometry.getAttribute('position'); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); if (v.y < below) r = Math.max(r, Math.hypot(v.x, v.z)); } });
  return r;
}

test('berry bloom fountain keeps the walkable plaza footprint inside the old collider', () => {
  const { root, fx } = berryBloomFountain();
  assert.ok(finite(root) > 40); assert.ok(fx && finite(fx) > 3);
  assert.ok(groundRadius(root, 1.2) <= 2.05, 'basin stays within the 1.95 collider (+bevel)');
  const size = new T.Box3().setFromObject(root).getSize(new T.Vector3());
  assert.ok(size.y > 3 && size.y < 4.6, 'tall enough to read first, low enough not to hide the plaza');
  // 움직임·반투명 조각은 fx 쪽에만 있어서 정적 병합(MeshStandard 불투명)을 막지 않아요.
  root.traverse(o => { if (o instanceof T.Mesh) { assert.ok(o.material instanceof T.MeshStandardMaterial); assert.ok(!(o.material as T.Material).transparent); } });
  assert.ok(fx!.userData.remasterFx);
});

test('garden fountain item is a static, smaller bloom that fits its 2x2 cells', () => {
  const g = homeItemModel(12); assert.ok(finite(g) > 20); assert.ok(groundRadius(g, 1.2) <= 2);
});

test('petal paving is flat, needs no DOM texture and keeps opaque (mergeable) materials', () => {
  const g = new T.Group(); plazaPetalPaving(g); assert.ok(finite(g) > 3);
  const box = new T.Box3(); g.traverse(o => { if (o instanceof T.Mesh && !(o instanceof T.InstancedMesh)) box.expandByObject(o); }); assert.ok(box.max.y < .35, 'only flat inlays, nothing to trip over');
  g.traverse(o => { if (o instanceof T.Mesh && !(o instanceof T.InstancedMesh)) assert.ok(!(o.material as T.MeshStandardMaterial).map); });
  g.traverse(o => { if (o instanceof T.Mesh) assert.ok(!(o.material as T.Material).transparent, 'no transparent floor pieces'); });
  let rosette = false; g.traverse(o => { if (o instanceof T.Mesh && (o.material as T.Material).alphaTest > 0) rosette = true; }); assert.ok(rosette, 'petal rosette decal uses alphaTest');
});

test('academy crown adds a tall spire silhouette', () => {
  const g = new T.Group(); academyCrown(g); const box = new T.Box3().setFromObject(g); assert.ok(box.max.y > 10.5); assert.ok(finite(g) > 10);
});

test('berry cottage stays inside the 2.7 house collider and faces the door path', () => {
  const { root, fx } = createHomeExterior(); assert.ok(finite(root) > 40); assert.ok(finite(fx) > 3);
  assert.ok(groundRadius(root, 2.2) <= 3.45, 'walls/plinth within collider, porch steps toward the door entity');
  root.updateMatrixWorld(true); const tall = new T.Box3(); root.traverse(o => { if (o instanceof T.Mesh) { const b = new T.Box3().setFromObject(o); if (b.max.y > .6) tall.union(b); } }); assert.ok(tall.max.z < 3.1, 'raised porch parts end before the room entrance marker (z+3.1); only flat steps reach it');
  root.traverse(o => { if (o instanceof T.Mesh) assert.ok(!(o.material as T.Material).transparent); });
});

test('room shell keeps the old room size and doorway gap', () => {
  const scene = new T.Scene(); const { root, fx } = createRoomShell(scene);
  assert.ok(scene.children.includes(root) && scene.children.includes(fx));
  const box = new T.Box3().setFromObject(root); assert.ok(box.max.x <= 7.6 && box.min.x >= -7.6 && box.max.z <= 6.1 && box.min.z >= -6.1);
  // 문 자리(|x|<1.2, z 5.3~6) 바닥 위에는 아무것도 없어 지나갈 수 있어요.
  const v = new T.Vector3(); root.updateMatrixWorld(true);
  root.traverse(o => { if (!(o instanceof T.Mesh)) return; const p = o.geometry.getAttribute('position'); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); if (Math.abs(v.x) < 1.1 && v.z > 5.3 && v.z < 6 && v.y > .2 && v.y < 2.2) assert.fail('doorway blocked at ' + v.toArray().join(',')); } });
});

test('all 20 room furniture models build within one room cell and keep seat/shelf heights', () => {
  for (let id = 0; id < 20; id++) {
    const g = roomFurnitureModel(id); assert.ok(finite(g) >= 1, 'furniture ' + id);
    const size = new T.Box3().setFromObject(g).getSize(new T.Vector3());
    if (id === 16) { assert.ok(size.y < .2 && size.x <= 3.11, 'flat rainbow rug keeps its old 3-unit size'); continue; }
    assert.ok(size.x <= 2.5 && size.z <= 2.4, `furniture ${id} fits a 2.55 x 2.05 cell (${size.x.toFixed(2)} x ${size.z.toFixed(2)})`);
    assert.ok(size.y < 2.7, 'furniture ' + id + ' stays below the window sills');
  }
  const chair = new T.Box3().setFromObject(roomFurnitureModel(0)); assert.ok(chair.max.y > .7 && chair.max.y < 1.05, 'mushroom seat height matches the sitting pose');
});

test('every garden item still builds, merges and keeps its footprint with the crayon outline', async () => {
  const { HOME_ITEMS } = await import('../src/homestead');
  const { homeScenery } = await import('../src/homestead-models');
  HOME_ITEMS.forEach((item, kind) => {
    const g = homeItemModel(kind); assert.ok(finite(g) > 0);
    const size = new T.Box3().setFromObject(g, true).getSize(new T.Vector3());
    assert.ok(size.x <= item.w * 2 + 1.3 && size.z <= Math.max(item.w, item.h) * 2 + 1.3, `garden item ${kind} stays near its ${item.w}x${item.h} cells`);
  });
  const { root, rotors } = homeScenery([{ uid: 1, kind: 13, column: 2, row: 2, rotation: 0 }, { uid: 2, kind: 17, column: 6, row: 6, rotation: 1 }, { uid: 3, kind: 23, column: 8, row: 2, rotation: 0 }]);
  assert.ok(rotors.length === 1); let meshes = 0; root.traverse(o => { if (o instanceof T.Mesh) meshes++; }); assert.ok(meshes < 40, 'merged by material');
});
