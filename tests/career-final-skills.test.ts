import test from 'node:test';
import assert from 'node:assert/strict';
import { ACADEMY_SKILLS, JOB_INFO, advanceJob, careerMathTrialView, equipCareerSkill,
  recordCareerMathAnswer, startCareerMathTrial, syncCareerRankSkills } from '../src/academy';
import { HuntingRuntime } from '../src/hunting';
import { newSave, validateSave } from '../src/rules';
import { dawnSkillArt } from '../src/skill-art';

for (const {id:job} of JOB_INFO) {
  const added = ACADEMY_SKILLS.slice(48).filter(s => s.job === job);
  test(job + ' 5차 수련과 v28 장착 복원', () => {
    assert.deepEqual(added.map(s => s.rank), [4,5]);
    const old = newSave('모험가',0,3);
    old.level = 200;
    old.career.job = job;
    old.career.ranks[job] = old.career.trials[job] = 4;
    const original = ACADEMY_SKILLS.slice(0,48).find(s => s.job === job && s.rank === 4)!.id;
    old.career.learned = [original];
    old.career.loadouts[job][0] = original;
    const save = validateSave(JSON.parse(JSON.stringify(old)));
    assert.deepEqual(save,old);
    const c = save.career;
    syncCareerRankSkills(c);
    assert.deepEqual(c.loadouts[job],old.career.loadouts[job]);
    assert.ok(equipCareerSkill(c,1,added[0].id,200));
    assert.equal(equipCareerSkill(c,2,added[1].id,200),false);
    assert.equal(startCareerMathTrial(c,job,199),false);
    assert.ok(startCareerMathTrial(c,job,200));
    for (let i=1;i<=24;i++) assert.equal(recordCareerMathAnswer(c,200,'forest')?.correct,i);
    assert.equal(advanceJob(c,job,200),false);
    assert.ok(recordCareerMathAnswer(c,200,'arena')?.complete);
    assert.ok(advanceJob(c,job,200));
    assert.equal(careerMathTrialView(c,200),null);
    assert.ok(equipCareerSkill(c,2,added[1].id,200));
    assert.ok(equipCareerSkill(c,3,ACADEMY_SKILLS.find(s => s.job === job && s.rank === 5)!.id,200));
    assert.equal(save.version,28);
    assert.deepEqual(validateSave(JSON.parse(JSON.stringify(save))),save);
  });

  test(job + ' 새 스킬의 그림, 타격 수, 묶기와 재사용 대기', () => {
    for (const {id,rank} of added) {
      assert.ok(dawnSkillArt(id));
      const runtime = new HuntingRuntime({zone:0,level:200,power:1,job,learned:[id],practice:true,practiceMode:'multi'});
      const player = {x:0,z:2};
      const events = runtime.cast(id,player);
      assert.equal(events.filter(e => e.type==='hit' && e.skill===id).length,rank===4?1:3);
      assert.equal(runtime.snapshot().enemies.filter(e => e.state==='rooted').length,rank===4?0:3);
      assert.deepEqual(runtime.cast(id,player),[]);
    }
  });
}
