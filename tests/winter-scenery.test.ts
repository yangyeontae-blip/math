import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { ChristmasOverlay } from '../src/christmas-overlay';
import { fountainModel, gardenLamp, berryTreeModel } from '../src/village-art';
import { iceLines, snowBanks } from '../src/winter-scenery';
import { VILLAGE_POND } from '../src/stages';

test('market winter preserves dark leaves, lights lanterns and restores shared materials', () => {
  const old = globalThis.matchMedia;
  globalThis.matchMedia = () => ({matches:false} as MediaQueryList);
  try {
    const scene=new T.Scene(), tree=berryTreeModel();
    scene.add(tree,fountainModel()); gardenLamp(scene,6,5);
    const meshes:T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>[]=[];
    scene.traverse(o=>{if(o instanceof T.Mesh) meshes.push(o);});
    const originals=meshes.map(m=>m.material);
    const find=(color:number)=>meshes[originals.findIndex(m=>m.color.getHex()===color)];
    const overlay=new ChristmasOverlay(scene,true,new Set(),{
      lights:[],market:true,dog:null,characters:[],camera:new T.Camera(),sign:()=>()=>{}
    });
    assert.equal(find(0x76a866).material.customProgramCacheKey(),'winter/canopy');
    assert.ok(find(0x76a866).material.color.g < .3);
    assert.equal(find(0xffe08a).material.emissive.getHex(),0xff9c42);
    assert.ok(find(0x8dcfc6).material.roughness < .3);
    assert.equal(scene.getObjectByName('winter-glow'),undefined);
    assert.equal(scene.getObjectByName('winter-sparkles'),undefined);
    overlay.dispose();
    meshes.forEach((m,i)=>assert.equal(m.material,originals[i]));
    assert.equal(scene.getObjectByName('christmas-overlay'),undefined);
  } finally { globalThis.matchMedia=old; }
});

test('snow banks leave central routes clear and glints stay on the pond',()=>{
  for(const market of [true,false]){
    let count=0;
    snowBanks(market,(x,z,w,h,d)=>{
      assert.ok(Math.abs(x)-w>1.2 || z+d< -10);
      assert.ok(h>0 && h<.6);
      count++;
    });
    assert.ok(count>60);
  }
  const ice=iceLines(), p=ice.getAttribute('position');
  for(let i=0;i<p.count;i++){
    assert.ok(Math.abs(p.getX(i)-VILLAGE_POND.x)<VILLAGE_POND.halfX);
    assert.ok(Math.abs(p.getZ(i)-VILLAGE_POND.z)<VILLAGE_POND.halfZ);
  }
  ice.dispose();
});

test('plaza batches warm glow and animated crystals and releases them on exit',t=>{
  t.mock.method(T.TextureLoader.prototype,'load',()=>new T.Texture());
  const context={createRadialGradient:()=>({addColorStop(){}}),fillRect(){}};
  for(const [key,value] of Object.entries({
    document:{createElement:()=>({getContext:()=>context})},matchMedia:()=>({matches:false})
  })){
    const old=Object.getOwnPropertyDescriptor(globalThis,key);
    Object.defineProperty(globalThis,key,{value,configurable:true});
    t.after(()=>{if(old) Object.defineProperty(globalThis,key,old); else Reflect.deleteProperty(globalThis,key);});
  }
  const scene=new T.Scene();
  const overlay=new ChristmasOverlay(scene,false,new Set(),{
    lights:[new T.Vector3(6,2.58,8)],market:false,dog:null,characters:[],camera:new T.Camera(),
    sign:parent=>{
      const plaque=new T.Group(); plaque.name='표지판: 메리 크리스마스'; parent.add(plaque);
      return ()=>plaque.removeFromParent();
    }
  });
  try {
    const glow=scene.getObjectByName('winter-glow'), flakes=scene.getObjectByName('winter-sparkles');
    assert.ok(glow instanceof T.InstancedMesh && glow.count>1);
    assert.ok(flakes instanceof T.InstancedMesh);
    const before=flakes.instanceMatrix.array.slice();
    overlay.update(1,new T.Vector3());
    assert.notDeepEqual(before,flakes.instanceMatrix.array);
    assert.ok(flakes.instanceMatrix.array.every(Number.isFinite));
  } finally { overlay.dispose(); }
  assert.equal(scene.children.length,0);
});
