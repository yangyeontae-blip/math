import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { financeStallModel, academyBuilding, academyInterior, PLAZA_BERRY_TREES, berryTreeModel, cottageModel, plazaGarden, fountainModel, marketGarden, homesteadGarden } from '../src/village-art';
import { FINANCE_STALLS, MARKET_SHOPS, MARKET_RADIUS, VILLAGE_SPOTS } from '../src/village-layout';

test('plaza landscape keeps all entrances, the notice board and teacher approaches clear',()=>{
 assert.equal(PLAZA_BERRY_TREES.length,7);
 for(const tree of PLAZA_BERRY_TREES){
  for(const goal of [{x:0,z:3},{x:0,z:8},{x:-20,z:2},VILLAGE_SPOTS.home,VILLAGE_SPOTS.notice])assert.ok(Math.hypot(tree.x-goal.x,tree.z-goal.z)>3);
  assert.ok(tree.z<0,'trees stay behind the main foreground');assert.ok(tree.z>=-4||Math.abs(tree.x)>2.5,'school doorway approach stays clear');
 }
});

test('all redesigned scenery builds finite geometry without a DOM or external textures',()=>{
 for(const factory of [academyBuilding,academyInterior,berryTreeModel,cottageModel,plazaGarden,fountainModel,marketGarden,homesteadGarden,()=>financeStallModel(false),()=>financeStallModel(true)]){
  const g=factory();let count=0;
  g.traverse(o=>{if(o instanceof T.Mesh){count++;const a=o.geometry.getAttribute('position');for(let i=0;i<a.array.length;i++)assert.ok(Number.isFinite(a.array[i]));assert.ok(!(o.material as T.MeshStandardMaterial).map);o.geometry.dispose();}});
  assert.ok(count>10);assert.ok(!new T.Box3().setFromObject(g).isEmpty());
 }
});

test('fixed homestead landscape leaves the saved 12 by 12 placement footprint untouched',()=>{
 const g=homesteadGarden();g.updateMatrixWorld(true);
 g.traverse(o=>{if(o instanceof T.Mesh){const b=new T.Box3().setFromObject(o);assert.ok(b.max.x<=-12||b.min.x>=12||b.max.z<=-12||b.min.z>=12,'fixed decoration must stay outside editable cells');o.geometry.dispose();}});
});

test('finance houses leave room for clerks, the entrance lane and neighbouring shops',()=>{
 const spots=Object.values(FINANCE_STALLS);
 for(const at of spots){
  assert.ok(at.doorZ-at.z>at.r+.6,'clerk is in front of the enclosing collision circle');
  assert.ok(at.doorZ<18,'clerk stays inside the front garden fence');
  assert.ok(Math.hypot(at.x,at.z-11)>at.r+2,'central exit remains clear');
  for(const shop of MARKET_SHOPS)assert.ok(Math.hypot(at.x-shop.x,at.z-shop.z)>at.r+MARKET_RADIUS+1);
 }
 assert.ok(Math.hypot(spots[0].x-spots[1].x,spots[0].z-spots[1].z)>spots[0].r+spots[1].r+1.4);
 for(const bank of [false,true]){
  const model=financeStallModel(bank),size=new T.Box3().setFromObject(model).getSize(new T.Vector3());let triangles=0;
  model.traverse(o=>{assert.ok(!(o instanceof T.PointLight));if(o instanceof T.Mesh){triangles+=(o.geometry.index?.count??o.geometry.getAttribute('position').count)/3;o.geometry.dispose();}});
  assert.ok(size.x<5.8&&size.z<5,'houses keep a small entrance-side footprint');assert.ok(size.y>=5&&size.y<6.6);
  assert.ok(triangles<12000,'static decorations remain light enough for the shopping street');
 }
});
