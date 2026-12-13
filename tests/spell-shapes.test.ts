import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { ACADEMY_SKILLS } from '../src/academy';
import { SPELL_SHAPE_SKILLS, SpellShapes, spellPhase, isSpellShape } from '../src/remaster/spell-shapes';
import { combatParticleBudget } from '../src/combat-vfx';
import { HuntingWorld } from '../src/hunting-world';
import { HuntingRuntime } from '../src/hunting';

const ids = Object.keys(SPELL_SHAPE_SKILLS) as (keyof typeof SPELL_SHAPE_SKILLS)[];

test('2.0 spell shapes cover one single and one area attack for each of six jobs', () => {
  assert.equal(ids.length, 12);
  const jobs = new Map<string, boolean[]>();
  for (const id of ids) { const info = ACADEMY_SKILLS.find(s => s.id === id)!; assert.equal(info.job, SPELL_SHAPE_SKILLS[id]!.job); jobs.set(info.job!, [...(jobs.get(info.job!) ?? []), SPELL_SHAPE_SKILLS[id]!.area]); }
  assert.equal(jobs.size, 6); for (const kinds of jobs.values()) assert.deepEqual([...kinds].sort(), [false, true]);
  assert.equal(isSpellShape('starbolt'), false);
  assert.deepEqual([0, .15, .3, .5, 1.2].map(spellPhase), ['cast', 'launch', 'impact', 'afterglow', 'bind']);
});

test('each job draws different geometry, travels from the caster and freezes at equal time', () => {
  const spells = new SpellShapes(), signatures = new Set<string>();
  for (const id of ids) {
    const group = spells.make(id); assert.ok(group.children.length > 2 && group.children.length < 24, id);
    signatures.add(group.children.map(c => (c as T.Mesh).geometry.type + (c as T.Mesh).geometry.uuid.slice(0, 4)).join());
    spells.pose(group, .05, 2, 8, { x: 0, z: 6 });
    const visibleAtCast = group.children.filter(c => c.visible).length; assert.ok(visibleAtCast > 0, id + ' cast');
    spells.pose(group, .36, 2, 8, { x: 0, z: 6 }); const a = (group.updateMatrixWorld(true), JSON.stringify(group.toJSON().object));
    spells.pose(group, .36, 2, 8, { x: 0, z: 6 }); assert.equal((group.updateMatrixWorld(true), JSON.stringify(group.toJSON().object)), a, id + ' deterministic');
    if (!SPELL_SHAPE_SKILLS[id]!.area) {
      const missile = group.children.find(c => c.userData.spell.role === 'missile')!;
      spells.pose(group, .05, 1, 1, { x: 0, z: 6 }); const start = missile.position.z;
      spells.pose(group, .2, 1, 1, { x: 0, z: 6 }); assert.ok(missile.position.z < start && missile.position.z > 0, id + ' travels toward the target');
    } else {
      spells.pose(group, 1.5, 2, 8, { x: 0, z: 6 }); assert.ok(group.children.some(c => c.visible && c.userData.spell.role === 'bind'), id + ' keeps a binding mark');
    }
  }
  assert.equal(signatures.size, 12); spells.dispose();
});

test('reduced motion keeps a still emblem; light mode hides decorations; budget leases are returned', () => {
  const quality = { reducedMotion: true }, spells = new SpellShapes(quality);
  for (const id of ids) {
    const group = spells.make(id); spells.pose(group, .3, 2, 8, { x: 0, z: 6 }); const a = (group.updateMatrixWorld(true), JSON.stringify(group.toJSON().object));
    spells.pose(group, .9, 2, 8, { x: 0, z: 6 }); assert.equal((group.updateMatrixWorld(true), JSON.stringify(group.toJSON().object)), a, id);
    assert.ok(group.children.filter(c => c.visible).length <= 6);
  }
  spells.dispose();
  const normal = {}, budget = combatParticleBudget(normal), full = new SpellShapes(normal), group = full.make('galaxyNet');
  full.begin(group); const leased = budget.active; assert.ok(leased > 0); full.end(group); assert.equal(budget.active, 0); full.dispose();
});

test('hunting world uses the new shapes for added skills and releases them on dispose', () => {
  const visual = new HuntingWorld(), camera = new T.PerspectiveCamera(), base = new HuntingRuntime({ zone: 0, level: 100, power: 10 }).snapshot();
  visual.update({ ...base, effects: ids.map((id, i) => ({ id: 'n' + i, skill: id, x: i, z: 0, radius: 8, duration: 2, remaining: 1.7 })) }, camera, null, 0);
  const groups = visual.root.children.filter(c => c.userData.spellShape); assert.equal(groups.length, 12);
  const materials = new Set<T.Material>(); groups.forEach(g => g.traverse(o => { if (o instanceof T.Mesh) materials.add(o.material as T.Material); }));
  let disposed = 0; materials.forEach(m => m.addEventListener('dispose', () => disposed++));
  visual.dispose(); visual.dispose(); assert.equal(disposed, materials.size);
});

test('impact flashes a large job emblem for a moment and area rings reach the real gameplay radius', () => {
  const spells = new SpellShapes({});
  for (const id of ids) {
    const group = spells.make(id), heroes = group.children.filter(c => (c.userData.spell as { role?: string }).role === 'hero');
    assert.equal(heroes.length, 4, id);
    spells.pose(group, .2, 1.2, 6, { x: 0, z: 4 }); assert.ok(heroes.every(h => !h.visible), `${id} hidden before impact`);
    spells.pose(group, .42, 1.2, 6, { x: 0, z: 4 }); assert.ok(heroes.filter(h => h.visible).length === 3 && heroes.filter(h => h.visible).every(h => h.scale.x > 1.4), `${id} big at impact`);
    spells.pose(group, .7, 1.2, 6, { x: 0, z: 4 }); assert.ok(heroes.every(h => !h.visible), `${id} gone after a blink`);
    if (SPELL_SHAPE_SKILLS[id]!.area) {
      spells.pose(group, .9, 1.2, 6, { x: 0, z: 4 });
      const widest = Math.max(...group.children.filter(c => c.visible && (c.userData.spell as { role?: string }).role === 'bind').map(c => c.scale.x / 2));
      assert.ok(widest >= 6 * .95 && widest <= 6 * 1.25, `${id} ring radius ${widest}`);
    }
  }
  spells.dispose();
});
