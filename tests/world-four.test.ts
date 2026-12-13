import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {newSave,validateSave} from '../src/rules';
import {CLOUD_ISLANDS,cloudLock,emptyClouds,cloudUnits} from '../src/world-four';
import {cloudRound} from '../src/world-two-rules';
import {renderWorldTwo,renderWorldThree} from '../src/world-two-ui';
import {renderWorldFour,renderCloudRound} from '../src/world-four-ui';

function traveler(){
  const s=newSave('구름',0);
  s.level=1200;
  for(const r of s.world2.regions.slice(10))Object.assign(r,{kills:8,claimed:true,beacons:[0,1,2]});
  s.world2.thirdBoss.wins=1;
  return s;
}
test('World 4 islands have unique art, enemies, bosses and increasing rewards',()=>{
  assert.equal(CLOUD_ISLANDS.length,3);
  for(const key of ['name','scene','monster','boss'] as const)
    assert.equal(new Set(CLOUD_ISLANDS.map(i=>i[key])).size,3);
  for(const [id,i] of CLOUD_ISLANDS.entries()){
    assert.equal(i.id,id);
    assert.ok(existsSync('public/art/crayon/bg_'+i.scene+'.webp'));
    assert.ok(i.bonus>0&&i.xp>0&&i.berries>0);
    if(id)for(const k of ['level','berries','xp','bonus'] as const)assert.ok(i[k]>CLOUD_ISLANDS[id-1][k]);
  }
  const s=newSave('구름',0);
  assert.ok(renderWorldTwo(s).indexOf('세계 4')>renderWorldTwo(s).indexOf('세계 3'));
  assert.match(renderWorldThree(s),/open-world4/);
  assert.equal(renderWorldFour(s).match(/disabled/g)?.length,3);
  assert.match(cloudLock(s,0),/899 남음.*세계수/);
  s.level=1200;
  assert.equal(cloudRound(s,0,false),undefined);
  assert.equal(cloudRound(s,99,false),undefined);
});
test('v28 before clouds keeps direct world 3 progress, counters and input intact',()=>{
  const old=structuredClone(traveler());
  old.world2.daily.counts[15]=3;
  Reflect.deleteProperty(old.world2,'clouds');
  const restored=validateSave(old);
  assert.equal(restored.version,28);
  assert.deepEqual(restored.world2.clouds,emptyClouds());
  assert.equal(restored.world2.daily.counts[15],3);
  assert.equal(restored.world2.thirdBoss.wins,1);
  assert.equal('clouds' in old.world2,false);
  for(const patch of [{hits:1},{kills:-1},{wins:1},{kills:10},{hits:3,kills:9}]){
    const bad=structuredClone(restored);
    Object.assign(bad.world2.clouds[0],patch);
    assert.throws(()=>validateSave(bad));
  }
  const bad=structuredClone(restored);
  bad.world2.clouds[1].kills=1;
  assert.throws(()=>validateSave(bad));
});
test('World 4 saves each step, gates bosses and grants first bonuses once',()=>{
  let s=traveler();
  for(const {id,level,bonus} of CLOUD_ISLANDS){
    s.level=level-1;
    assert.ok(cloudLock(s,id));
    s.level=level;
    assert.equal(cloudLock(s,id),'');
    assert.equal(cloudRound(s,id,true),undefined);
    for(let n=0;n<15;n++){
      if(n<12&&id<2)assert.ok(cloudLock(s,id+1));
      const round=cloudRound(s,id,n>=9)!;
      const before=structuredClone(s);
      assert.equal(round.answer('wrong'),undefined);
      assert.deepEqual(s,before);
      assert.match(renderCloudRound(s,round,[0]),/다시 해/);
      const result=round.answer(round.question.answer)!;
      assert.equal(result.bonus,n===8?bonus:n===11?bonus*2:0);
      assert.equal(round.answer(round.question.answer),undefined);
      assert.equal(s.berries,before.berries+result.berries+20*(s.level-before.level));
      s=validateSave(JSON.parse(JSON.stringify(s)));
    }
    assert.equal(s.world2.clouds[id].wins,2);
  }
  assert.match(renderWorldFour(s),/무지개가 돌아왔어요/);
});
test('grade 1–6 questions offer one correct choice and daily limits are independent',()=>{
  const s=traveler();
  for(const progress of s.world2.clouds)Object.assign(progress,{kills:9,wins:1});
  for(const grade of [1,2,3,4,5,6] as const){
    s.grade=grade;
    for(const {id} of CLOUD_ISLANDS){
      const units=cloudUnits(grade,id);
      if(grade<3)assert.ok(units.every(u=>u==='addition'||u==='subtraction'));
      for(const [i,unit] of units.entries()){
        s.world2.clouds[id].dailyKills=i;
        const r=cloudRound(s,id,false)!;
        assert.equal(r.question.unit,unit);
        assert.equal(r.choices.filter(c=>c.value===r.question.answer).length,1);
      }
    }
  }
  const progress=s.world2.clouds[0];
  Object.assign(progress,{kills:9,wins:3,dailyWins:3,dailyKills:100,date:'2026-12-13',hits:2});
  const now=new Date(2026,11,13,12).getTime();
  for(const boss of [false,true]){
    const r=cloudRound(s,0,boss)!;
    assert.equal(r.answer(r.question.answer,now)?.berries,(boss?8400:4200)/4);
  }
  const next=cloudRound(s,0,false)!;
  assert.equal(next.answer(next.question.answer,now+86400000)?.berries,4200);
  assert.equal(progress.dailyWins,0);
});
test('each grade can solve all three applied boss families with the necessary graph',()=>{
  const s=traveler();
  for(const progress of s.world2.clouds)Object.assign(progress,{kills:9,wins:1});
  for(const grade of [1,2,3,4,5,6] as const){
    s.grade=grade;
    for(const {id} of CLOUD_ISLANDS){
      for(let i=0;i<20;i++){
        const round=cloudRound(s,id,true)!;
        const values=round.choices.map(c=>c.value);
        assert.ok(values.includes(round.question.answer),round.question.prompt);
        assert.equal(new Set(values).size,values.length);
        assert.ok(!values.includes('NaN'));
        if(id===2&&(grade===3||grade===4))assert.match(renderCloudRound(s,round),/pictograph-visual/);
      }
    }
  }
});
