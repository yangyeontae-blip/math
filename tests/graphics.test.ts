import test from 'node:test';
import assert from 'node:assert/strict';
import { graphics, readGraphics, writeGraphics, recommendGraphics, resolveGraphics, renderPixelRatio } from '../src/graphics';
import { combatParticleBudget } from '../src/combat-vfx';

test('graphics migration and device recommendations',()=>{
  assert.equal(resolveGraphics(null,true,3),1);
  assert.equal(resolveGraphics(null,false,3),3);
  assert.equal(resolveGraphics('bad',false,2),2);
  assert.equal(recommendGraphics(false,4),3);
  assert.equal(recommendGraphics(true,8,2),0);
  // 12/18: 폰도 기본은 '보통'(뭉개짐 방지). 아주 약한 기기만 '매우 낮음'.
  assert.equal(recommendGraphics(true,4),2);
  assert.equal(recommendGraphics(true,8),2);
  assert.equal(recommendGraphics(true,2),0);
});
test('phone render ratio follows the device pixel ratio up to each level cap',()=>{
  // 데스크톱(1x)은 예전 그대로
  assert.equal(renderPixelRatio(3,1,1280,720),graphics[3].ratio);
  assert.equal(renderPixelRatio(1,1,1280,720),graphics[1].ratio);
  // 폰: 보통은 장치 픽셀비 2까지, 낮음도 1 아래로 내려가지 않아요
  assert.equal(renderPixelRatio(2,3,390,844),2);
  assert.equal(renderPixelRatio(1,3,390,844),1.25);
  assert.ok(renderPixelRatio(1,3,390,844)>=1);
  // '매우 낮음'은 약한 기기 보호로 예전 비율 그대로
  assert.equal(renderPixelRatio(0,3,390,844),graphics[0].ratio);
  // 가로 폰도 폰으로 봐요
  assert.equal(renderPixelRatio(2,3,844,390),2);
  // 화소 상한(500만)은 지켜요
  assert.ok(renderPixelRatio(4,3,600,1000)**2*600*1000<=5000001);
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
