import test from 'node:test';
import assert from 'node:assert/strict';
import { graphics, readGraphics, writeGraphics, recommendGraphics, resolveGraphics } from '../src/graphics';
import { combatParticleBudget } from '../src/combat-vfx';

test('graphics migration and device recommendations',()=>{
  assert.equal(resolveGraphics(null,true,3),1);
  assert.equal(resolveGraphics(null,false,3),3);
  assert.equal(resolveGraphics('bad',false,2),2);
  assert.equal(recommendGraphics(false,4),3);
  assert.equal(recommendGraphics(true,8,2),0);
  assert.equal(recommendGraphics(true,4),1);
  assert.equal(recommendGraphics(true,8),2);
});
test('all five preferences survive serialization and override the legacy boolean',()=>{
  const storage = new Map<string,string>();
  const open = () => ({
    setItem(key:string,value:string) { storage.set(key,value); },
    getItem(key:string) { return storage.get(key) ?? null; },
  });
  for (const tier of [4,3,2,1,0,3]) {
    assert.ok(writeGraphics(tier,open));
    assert.equal(readGraphics(tier>=2,2,open),tier);
    assert.equal(combatParticleBudget({tier}).limit,graphics[tier].particles);
    assert.equal(combatParticleBudget({tier,reducedMotion:true}).limit,0);
  }
});
