import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {gradeNames,ITEM_RARITIES,itemRarity} from '../src/item-rarity';
import {itemSlotArt} from '../src/item-presentation';
import {ITEM_ICON_PATHS} from '../src/item-icon-paths';
import {WEAPONS,OUTFITS,RIDES,PETS} from '../src/rules';
import {equipmentPlate,ramp} from '../src/equipment-style';
import {styleEquipment,updateEquipmentEffects} from '../src/equipment-models';
import {createPpojjakiAura,animatePpojjakiAura,createPpojjakiPet,disposePpojjakiAssets} from '../src/legendary-pet';

test('다섯 등급은 쉬운 이름과 서로 다른 별 개수로 읽힌다',()=>{
  assert.deepEqual(ITEM_RARITIES.map(r=>gradeNames[r.id]),['보통','귀함','빛나는','별빛','전설']);
  const css=readFileSync('src/shop-first.css','utf8');
  ITEM_RARITIES.forEach(({id},i)=>{
    assert.ok(css.includes(`[data-slot-rarity=${id}]`));
    assert.ok(css.includes(`--rim:${i+1}px;--stars:"${'★'.repeat(i)}"`));
  });
});

test('카드 그림의 등급과 경로가 실제 장비와 일치한다',()=>{
  const data={weapon:WEAPONS,outfit:OUTFITS,ride:RIDES,pet:PETS};
  for(const kind of Object.keys(data) as (keyof typeof data)[]){
    ITEM_ICON_PATHS[kind].forEach((path,id)=>{
      if(!path.includes('/dawn-') && !(kind==='weapon' && id<45))return;
      assert.ok(itemSlotArt(kind,id).includes(path));
      const svg=readFileSync('public/'+path,'utf8');
      assert.ok(svg.includes(`data-rarity="${itemRarity(kind,id,data[kind][id].price).id}"`));
      if(path.includes('/dawn-'))assert.match(svg,/#a5c7de/i);
    });
  }
});

test('같은 판만 재사용하고 해제 뒤에는 새로 만들며 저사양에서 외곽선을 그리지 않는다',()=>{
  const points=[[0,0],[1,0],[0,1]];
  const geo=equipmentPlate(points,.05);
  assert.equal(geo,equipmentPlate(points,.05));
  const deep=equipmentPlate(points,.1);
  assert.notEqual(geo,deep);
  geo.dispose();deep.dispose();
  const fresh=equipmentPlate(points,.05);
  assert.notEqual(geo,fresh);
  const root=new T.Mesh(fresh,new T.MeshStandardMaterial());
  const original=root.material;
  styleEquipment(root,0,0);
  const shell=root.getObjectByName('equipment-outline')!;
  updateEquipmentEffects(root,0,true);
  assert.equal(shell.layers.mask,0);
  updateEquipmentEffects(root,1,false);
  assert.ok(shell.layers.isEnabled(0));
  fresh.dispose();original.dispose();
});

test('뽀짝이의 색 단계와 저사양 꽃빛 갱신 주기를 확인한다',()=>{
  const pet=createPpojjakiPet(),aura=createPpojjakiAura();
  const toon=pet.getObjectsByProperty('isMesh',true).filter(o=>(o as T.Mesh).material instanceof T.MeshToonMaterial);
  assert.ok(toon.length);
  for(const o of toon)assert.equal(((o as T.Mesh).material as T.MeshToonMaterial).gradientMap,ramp);
  const stars=aura.userData.ppoAuraParts.stars as T.InstancedMesh;
  assert.equal((stars.material as T.Material).depthTest,true);
  animatePpojjakiAura(aura,1,true,false);
  const version=stars.instanceMatrix.version;
  animatePpojjakiAura(aura,2,true,false);
  assert.equal(stars.instanceMatrix.version,version);
  animatePpojjakiAura(aura,3,true,false);
  assert.equal(stars.instanceMatrix.version,version+1);
  disposePpojjakiAssets(pet);disposePpojjakiAssets(aura);
});
