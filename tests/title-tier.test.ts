import assert from 'node:assert/strict';
import {test} from 'node:test';
import * as T from 'three';
import {createTitleAura} from '../src/title-aura';
import {TITLES,TITLE_TIERS,titleTier,renderTitle,titleDefinition} from '../src/titles';
import {DAWN_SKILL_ART_IDS,REMASTER_SKILL_ART_IDS,SKILL2_ART_IDS,SKILL2_JOB_IDS,remasterSkillArtPath,dawnSkillArt,skill2ArtPath,skill2JobPortraitPath,skill2JobBannerPath} from '../src/skill-art';
import {renderSkillIcon} from '../src/career-ui';
import {ACADEMY_SKILLS} from '../src/academy';

test('every existing title maps to exactly one of five visual tiers, all tiers are used, grades share one tier',()=>{
  const used=new Set(TITLES.map(t=>titleTier(t)));
  assert.deepEqual([...used].sort(),[...TITLE_TIERS].sort());
  const grades=new Set(TITLES.filter(t=>t.id.startsWith('grade-')).map(titleTier));
  assert.equal(grades.size,1);
  assert.equal(titleTier(titleDefinition('level-50')!),'sprout');
  assert.equal(titleTier(titleDefinition('level-2000')!),'legend');
});

test('the five tiers draw five different floor emblems and the plate carries its tier ornament',()=>{
  const reps=['level-50','multiplication','level-100','level-300','level-2000'];
  const floors=new Set<string>();
  for(const id of reps){
    const t=titleDefinition(id)!,aura=createTitleAura(t);
    const floor=aura.root.children[0] as T.Mesh;
    assert.match(floor.name,/aura-floor-/);
    floors.add(JSON.stringify(Array.from(floor.geometry.attributes.position.array).slice(0,300)));
    assert.equal(aura.root.userData.titleTier,titleTier(t));
    aura.dispose();
    const html=renderTitle(t);
    assert.match(html,new RegExp('data-title-tier="'+titleTier(t)+'"'));
    assert.match(html,/class="title-frame"/);
    assert.equal((html.match(/<i style="--spark:/g)??[]).length,6);
  }
  assert.equal(floors.size,5);
});

test('legend light fills up and scatters on one shared cycle, deterministically',()=>{
  const aura=createTitleAura(titleDefinition('level-2000')!),floor=aura.root.children[0];
  aura.update(0);const low=floor.scale.y;aura.update(1.7);const high=floor.scale.y;aura.update(3.1);const late=floor.scale.y;
  assert.ok(high>low+.5&&late<high,JSON.stringify({low,high,late}));
  aura.update(1.7);assert.equal(floor.scale.y,high);
  aura.dispose();
});

test('twelve remaster skills have their own painting path, distinct from each other and from the 24 dawn cells',()=>{
  assert.equal(REMASTER_SKILL_ART_IDS.length,12);
  const paths=new Set(REMASTER_SKILL_ART_IDS.map(id=>remasterSkillArtPath(id)));
  assert.equal(paths.size,12);
  for(const id of REMASTER_SKILL_ART_IDS){
    assert.ok(ACADEMY_SKILLS.some(s=>s.id===id),id);
    assert.ok(!(DAWN_SKILL_ART_IDS as readonly string[]).includes(id));
    assert.ok(dawnSkillArt(id),'fallback cell for '+id);
    const html=renderSkillIcon(id,0);
    assert.match(html,new RegExp('art/skill2/'+id+'\\.webp')); // 2026-12-16: 새 그림이 먼저, 옛 칸은 대비용
    assert.match(html,/career-painted-dawn/);
  }
  for(const id of DAWN_SKILL_ART_IDS){assert.equal(remasterSkillArtPath(id),null);assert.match(renderSkillIcon(id,0),new RegExp('art/skill2/'+id+'\\.webp'));}
});

test('skill2: every academy skill has a new painting path, ids unchanged, job portraits and banners exist',()=>{
  for(const s of ACADEMY_SKILLS)assert.equal(skill2ArtPath(s.id),`art/skill2/${s.id}.webp`,s.id);
  assert.equal(skill2ArtPath('attack'),'art/skill2/attack.webp');
  assert.equal(skill2ArtPath('nope'),null);
  assert.equal(new Set(SKILL2_ART_IDS).size,SKILL2_ART_IDS.length);
  for(const j of SKILL2_JOB_IDS){assert.equal(skill2JobPortraitPath(j),`art/skill2/job-${j}.webp`);assert.equal(skill2JobBannerPath(j),`art/skill2/job-${j}-banner.webp`);}
  assert.equal(skill2JobPortraitPath('novice'),null);
  assert.match(renderSkillIcon('knight',3),/art\/skill2\/job-knight\.webp/);
  assert.match(renderSkillIcon('shield',0),/art\/skill2\/shield\.webp/);
});
