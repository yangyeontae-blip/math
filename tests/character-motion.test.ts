import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { characterAttack, characterGait, characterFlinch, bindCharacterShoulders, applyCharacterMotion } from '../src/character-motion';

test('character gait distinguishes walk/run angles and uses a three second breath', () => {
  assert.ok(Math.abs(characterGait(0,1).lean-4*Math.PI/180)<1e-10);
  assert.ok(Math.abs(characterGait(0,1.6).lean-10*Math.PI/180)<1e-10);
  assert.ok(Math.abs(characterGait(Math.PI/16,1).arm-18*Math.PI/180)<1e-10);
  assert.ok(Math.abs(characterGait(Math.PI/26,1.6).arm-32*Math.PI/180)<1e-10);
  assert.ok(Math.abs(characterGait(.75,0).breath-characterGait(3.75,0).breath)<1e-10);
  assert.equal(characterGait(1,1.6,true).arm,0);
  assert.equal(characterGait(1,0,true).breath,0);
});
test('attack and shoulder flinch meet elapsed time boundaries', () => {
  assert.equal(characterAttack(0).swing,0);
  assert.equal(characterAttack(.1).swing,-.55);
  assert.equal(characterAttack(.15).swing,1);
  assert.equal(characterAttack(.3).done,true);
  assert.equal(characterAttack(.3).swing,0);
  assert.equal(characterFlinch(5/60),1);
  assert.equal(characterFlinch(13/60),0);
});
function fixture() {
  const avatar = new T.Group(), body = new T.Group(); avatar.add(body);
  const arms = [new T.Group(),new T.Group()], hands = [new T.Group(),new T.Group()], weapon = new T.Group();
  body.add(...arms,...hands,weapon); hands[1].position.set(.49,.57,.02); weapon.position.set(.62,.63,.12);
  Object.assign(avatar.userData,{body,arms,hands,weapon,feet:[new T.Group(),new T.Group()]});
  return avatar;
}
test('shoulder binding preserves world placement and hand to handle distance through all attacks', () => {
  const avatar = fixture(); avatar.updateMatrixWorld(true);
  const weapon = avatar.userData.weapon as T.Group, hand = avatar.userData.hands[1] as T.Group;
  const start = weapon.getWorldPosition(new T.Vector3());
  bindCharacterShoulders(avatar); avatar.updateMatrixWorld(true);
  assert.ok(start.distanceTo(weapon.getWorldPosition(new T.Vector3()))<1e-10);
  const distance = hand.getWorldPosition(new T.Vector3()).distanceTo(weapon.getWorldPosition(new T.Vector3()));
  for (const style of ['slash','heavy','bow','cast','music','throw','thrust'] as const) for(let frame=0;frame<=18;frame++) {
    applyCharacterMotion(avatar,frame/60,1.6,{style,elapsed:frame/60,from:[.2,-.2]},.08,false,false);
    avatar.updateMatrixWorld(true);
    assert.ok(Math.abs(distance-hand.getWorldPosition(new T.Vector3()).distanceTo(weapon.getWorldPosition(new T.Vector3())))<1e-10);
  }
});
test('attack starts at displayed gait and returns to current gait without a snap', () => {
  const avatar=fixture(); bindCharacterShoulders(avatar);
  applyCharacterMotion(avatar,1,1,null,Infinity,false,false);
  const shoulders=avatar.userData.shoulders as T.Group[], from=shoulders.map(p=>p.rotation.x);
  applyCharacterMotion(avatar,1,1,{style:'slash',elapsed:0,from},Infinity,false,false);
  assert.deepEqual(shoulders.map(p=>p.rotation.x),from);
  applyCharacterMotion(avatar,1.3,1,{style:'slash',elapsed:.3,from},Infinity,false,false);
  const end=shoulders.map(p=>p.rotation.x);
  applyCharacterMotion(avatar,1.3,1,null,Infinity,false,false);
  assert.deepEqual(shoulders.map(p=>p.rotation.x),end);
});
test('reduced motion keeps a readable fixed attack and hit posture', () => {
  const avatar=fixture(); bindCharacterShoulders(avatar);
  const pose = (time:number) => {
    applyCharacterMotion(avatar,time,1.6,{style:'slash',elapsed:time,from:[.2,-.2]},time,true,false);
    return [avatar.userData.body.rotation.toArray(), ...avatar.userData.shoulders.map((p:T.Group)=>p.rotation.toArray())];
  };
  assert.deepEqual(pose(.04),pose(.12));
});
