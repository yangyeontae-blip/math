import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { tailorAvatar } from '../src/remaster/avatar-art';
import { salonHairModel, salonFaceModel } from '../src/salon-models';
import { bindCharacterShoulders, applyCharacterMotion, characterSettle, characterLanding } from '../src/character-motion';

function avatar(rank: number, longCoat = false) {
  const g = new T.Group(), body = new T.Group(); g.add(body); g.userData.body = body;
  const std = (c: number) => new T.MeshStandardMaterial({ color: c });
  const head = new T.Mesh(new T.SphereGeometry(1, 12, 8), std(0xffd8b1)); head.position.set(0, 1.5, 0); head.scale.set(.53, .52, .46); body.add(head);
  const arms: T.Mesh[] = [], hands: T.Mesh[] = [];
  for (const side of [-1, 1]) {
    const arm = new T.Mesh(new T.CylinderGeometry(.17, .2, .55, 16), std(0x88ccaa)); arm.position.set(side * .4, .85, 0); arm.rotation.z = side * .3; body.add(arm); arms.push(arm);
    const hand = new T.Mesh(new T.SphereGeometry(1, 8, 6), std(0xffd8b1)); hand.position.set(side * .49, .57, .02); body.add(hand); hands.push(hand);
  }
  const weapon = new T.Group(); weapon.position.set(.62, .63, .12); body.add(weapon);
  const feet = [new T.Group(), new T.Group()]; body.add(...feet);
  body.add(salonHairModel(0, 0x623d2e, 0xffffff)); const face = salonFaceModel(0); body.add(face);
  Object.assign(g.userData, { arms, hands, weapon, feet, eyes: face.userData.eyes });
  tailorAvatar(g, body, { character: 2, skin: 0xffd8b1, hair: 0x623d2e, color: 0x88ccaa, accent: 0xffffff, rank, art: 'tunic', longCoat, face: 0, head });
  return { g, body, head, arms, hands, weapon };
}

test('tailoring keeps every animation anchor, equipment slot and arm count', () => {
  for (const rank of [0, 2, 4]) for (const long of [false, true]) {
    const { g, arms, hands, weapon } = avatar(rank, long);
    assert.equal(g.userData.arms.length, 2); assert.equal(g.userData.hands, hands); assert.equal(g.userData.weapon, weapon);
    assert.deepEqual(weapon.position.toArray(), [.62, .63, .12]);
    for (const arm of arms) { assert.ok(arm.geometry.getAttribute('color')); assert.ok(arm.children.some(c => c.userData.equipmentOutline)); }
    const clothes = g.userData.body.getObjectByName('avatar-tailoring') as T.Mesh;
    assert.ok(clothes && clothes.geometry.getAttribute('position').count > 100);
    const box = new T.Box3().setFromObject(clothes);
    assert.ok(box.min.y > -.05 && box.max.y < 2 && Math.max(-box.min.x, box.max.x) < .8, 'clothes stay around the body');
    assert.ok(g.userData.hair, 'hair handle for follow-through');
  }
});
test('higher grades add visible layers on top of the base outfit', () => {
  const count = (rank: number) => (avatar(rank).body.getObjectByName('avatar-tailoring') as T.Mesh).geometry.getAttribute('position').count;
  assert.ok(count(2) > count(0)); assert.ok(count(3) > count(2)); assert.ok(count(4) > count(3));
});
test('doll face: smooth head, per-character iris, blush and fringe shade', () => {
  const { body, head } = avatar(0);
  assert.ok((head.geometry as T.SphereGeometry).parameters.widthSegments >= 32);
  let iris = 0; body.traverse(o => { if (o instanceof T.Mesh && o.name.startsWith('eye-iris')) { iris++; assert.equal((o.material as T.MeshStandardMaterial).color.getHex(), 0x4f7896); } });
  assert.equal(iris, 2);
  assert.ok(body.getObjectByName('avatar-blush')); assert.ok(body.getObjectByName('avatar-fringe-shade'));
});
test('weapon stays in hand through tailored attacks; settle and landing start and end at rest', () => {
  const { g, hands, weapon } = avatar(4); g.updateMatrixWorld(true);
  bindCharacterShoulders(g); g.updateMatrixWorld(true);
  const gap = () => hands[1].getWorldPosition(new T.Vector3()).distanceTo(weapon.getWorldPosition(new T.Vector3()));
  const d = gap();
  for (let f = 0; f <= 18; f++) { applyCharacterMotion(g, f / 60, 1.2, { style: 'slash', elapsed: f / 60, from: [0, 0] }, Infinity, false, false); g.updateMatrixWorld(true); assert.ok(Math.abs(gap() - d) < 1e-9); }
  assert.equal(characterSettle(0), 0); assert.equal(characterSettle(.42), 0); assert.ok(Math.abs(characterSettle(.15)) > .1);
  assert.equal(characterLanding(.36), 0); assert.ok(characterLanding(0) > .9);
  // reduced motion: no squash, no hair drift
  applyCharacterMotion(g, 2, 1, null, Infinity, true, false);
  assert.deepEqual(g.userData.body.scale.toArray(), [1, 1, 1]); assert.deepEqual(g.userData.hair.position.toArray(), [0, 0, 0]);
});
test('a fall followed by ground contact triggers the landing squash', () => {
  const { g } = avatar(0); bindCharacterShoulders(g);
  for (let i = 0; i <= 10; i++) { g.position.y = Math.max(0, 1 - i * .1); applyCharacterMotion(g, 1 + i / 60, 0, null, Infinity, false, false); }
  applyCharacterMotion(g, 1 + 12 / 60, 0, null, Infinity, false, false);
  assert.ok(g.userData.body.scale.y < .97, 'squashed on landing');
  applyCharacterMotion(g, 3, 0, null, Infinity, false, false);
  assert.ok(Math.abs(g.userData.body.scale.y - 1) < .02, 'recovered');
});
test('doll proportions enlarge everything above the neck but leave arms, hands and weapon in place', () => {
  const { g, body, head, hands, weapon } = avatar(0);
  assert.ok(Math.abs(head.scale.x - .53 * 1.22) < 1e-9 && head.position.y > 1.6, 'bigger head');
  assert.deepEqual(hands[1].position.toArray(), [.49, .57, .02]); assert.deepEqual(weapon.position.toArray(), [.62, .63, .12]);
  for (const eye of g.userData.eyes as T.Mesh[]) assert.equal(eye.scale.y, eye.userData.blinkHeight);
  assert.ok(new T.Box3().setFromObject(body).max.y > 2.15, 'taller doll silhouette');
});
test('standing still keeps the body scale exactly 1 so room activities return to a clean pose', () => {
  const { g } = avatar(0); bindCharacterShoulders(g);
  for (let i = 0; i < 30; i++) applyCharacterMotion(g, 5 + i / 60, i < 10 ? 1 : 0, null, Infinity, false, false);
  for (let i = 0; i < 40; i++) applyCharacterMotion(g, 7 + i * .37, 0, null, Infinity, false, false);
  assert.deepEqual(g.userData.body.scale.toArray(), [1, 1, 1]);
});
test('walking keeps the body scale exactly 1 (bounce is positional only)', () => {
  const { g } = avatar(0); bindCharacterShoulders(g);
  for (let i = 0; i < 40; i++) { applyCharacterMotion(g, 9 + i / 60, 1.4, null, Infinity, false, false); assert.deepEqual(g.userData.body.scale.toArray(), [1, 1, 1]); }
});
