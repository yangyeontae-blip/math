import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {WEAPONS,OUTFITS,PETS,RIDES,newSave,validateSave,buy,buyPet,buyRide} from '../src/rules';
import {V2_START,v2Banner,v2Order} from '../src/v2-collection';
import {itemRarity,ITEM_RARITIES} from '../src/item-rarity';
import {itemIcon} from '../src/item-icons';
import {plazaProfile} from '../src/plaza-identity';
import {paintWeapon,paintOutfit,paintPet,paintRide} from '../src/v2-art';
import {animateSkywardTree,type SkywardKit} from '../src/skyward-art';

const catalog={weapon:WEAPONS,outfit:OUTFITS,pet:PETS,ride:RIDES};
const kinds=Object.keys(catalog) as (keyof typeof catalog)[];
test('2.0 catalogue IDs, permanent shop, prices, rarity and artwork',()=>{
  const ids=new Set<string>(),names=new Set<string>();
  let bytes=0;
  for(const kind of kinds){
    const items=catalog[kind],start=V2_START[kind];
    assert.equal(items.length-start,kind==='ride'?4:6);
    assert.match(v2Banner(kind),/2\.0 기념 상점/);
    assert.equal(v2Order(kind,start,items.map((_,id)=>id))[0],start);
    for(const [id,item] of items.entries()){
      const key=kind+'-'+id;
      assert.ok(!ids.has(key));ids.add(key);
      if(id<start)continue;
      assert.ok(item.name.trim()&&!names.has(item.name));names.add(item.name);
      assert.ok('desc' in item&&item.desc.trim()&&'icon' in item&&item.icon.trim());
      assert.ok(Number.isInteger(item.price)&&item.price>0&&item.price<=Math.max(...items.slice(0,start).map(x=>x.price)));
      const rank=itemRarity(kind,id,item.price);
      assert.ok(ITEM_RARITIES.includes(rank));
      assert.ok(itemIcon(kind,id).includes(key+'.webp'));
      const image=readFileSync('public/art/berry-items-v3/'+key+'.webp');
      assert.equal(image.toString('ascii',8,12),'WEBP');bytes+=image.length;
      for(const v of [1,2]){
        const svg=readFileSync('public/art/berry-items-v'+v+'/v2-'+key+'.svg');
        assert.ok(svg.includes('data-rarity="'+rank.id+'"'));bytes+=svg.length;
      }
    }
  }
  assert.equal(names.size,22);assert.ok(bytes<=1_000_000);
});

test('legacy v28 load and all 22 purchases preserve old gear and charge once',()=>{
  const old=newSave('그림친구',0,3);
  old.weapon=44;old.weapons[44]=3;old.outfit=34;old.outfits[34]=2;
  old.pet=25;old.pets[25]=true;old.ride=25;old.rides[25]=true;
  const s=validateSave(JSON.parse(JSON.stringify(old)));
  assert.equal(s.version,28);assert.deepEqual(s,old);
  for(const kind of kinds)for(let id:number=V2_START[kind];id<catalog[kind].length;id++){
    const purchase=()=>kind==='pet'?buyPet(s,id):kind==='ride'?buyRide(s,id):buy(s,kind,id);
    s.berries=catalog[kind][id].price-1;
    const before=structuredClone(s);assert.throws(purchase);assert.deepEqual(s,before);
    s.berries++;purchase();purchase();assert.equal(s.berries,0);assert.equal(s[kind],id);
    if(kind==='outfit')s.discoveries.outfits.push(id);
    if(kind==='pet')s.discoveries.pets.push(id);
    assert.deepEqual(validateSave(JSON.parse(JSON.stringify(s))),s);
    const p=plazaProfile(s);assert.ok(p&&p[kind]<V2_START[kind]);
  }
  assert.equal(s.weapons[44],3);assert.equal(s.outfits[34],2);
  assert.ok(s.pets[25]&&s.rides[25]);
});
function mesh(geo:T.BufferGeometry,color:number,x=0,y=0,z=0,parent?:T.Object3D){const m=new T.Mesh(geo,new T.MeshStandardMaterial({color}));m.position.set(x,y,z);parent?.add(m);return m;}
const sphere=new T.SphereGeometry(1,12,8),kit:SkywardKit={mesh,ball(p,c,x,y,z,sx=1,sy=sx,sz=sx){const m=mesh(sphere,c,x,y,z,p);m.scale.set(sx,sy,sz);return m;},box:(p,c,x,y,z,w,h,d)=>mesh(new T.BoxGeometry(w,h,d),c,x,y,z,p),cylinder:(p,c,x,y,z,a,b,h,n)=>mesh(new T.CylinderGeometry(a,b,h,n),c,x,y,z,p)};
test('2.0 previews have finite bounds and lightweight models',()=>{
  const create={weapon:paintWeapon,outfit:paintOutfit,pet:paintPet,ride:paintRide};
  for(const kind of kinds)for(let id:number=V2_START[kind];id<catalog[kind].length;id++){
    const model=create[kind](id,kit);
    let count=0;model.traverse(o=>{if(o instanceof T.Mesh)count++;});
    assert.ok(count>=5&&count<=40);
    for(const reduced of [false,true]){
      animateSkywardTree(model,1,true,reduced);
      const size=new T.Box3().setFromObject(model).getSize(new T.Vector3());
      assert.ok(size.toArray().every(n=>n>0&&n<4));
    }
  }
});

test('2.0 pets expose the body that the necklace and poses attach to, so a saved companion never stops the forest from loading',()=>{
  for(let id:number=V2_START.pet;id<catalog.pet.length;id++){
    const pet=paintPet(id,kit),body=pet.userData.petBody;
    assert.ok(body instanceof T.Group,`pet ${id}`);
    assert.equal(body.parent,pet);
    assert.ok(body.children.length>10);
  }
});
