import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {claimIntro,quietBackground,readLook} from '../src/look';
import {applyWatercolorScene,disposeSky,mountSky,setLook,skyPicture} from '../src/watercolor';

test('problem panels set and clear the background quiet class',()=>{
  const classes=new Set<string>();
  const host={classList:{toggle:(key:string,on:boolean)=>on?classes.add(key):classes.delete(key)}} as unknown as HTMLElement;
  quietBackground(host,true);
  assert.ok(classes.has('wc-quiet'));
  quietBackground(host,false);
  assert.equal(classes.size,0);
});

test('one notice, three stored modes and only the current mobile sky stays loaded',async t=>{
  const data=new Map<string,string>(), urls:string[]=[];
  const layer={style:{},dataset:{look:''},classList:{add(){}},setAttribute(){},replaceChildren(){}};
  const props={document:{createElement:()=>layer},localStorage:{
    getItem:(k:string)=>data.get(k),setItem:(k:string,v:string)=>data.set(k,v)
  },matchMedia:(q:string)=>({matches:!q.includes('portrait'),addEventListener(){}})}; // 폰 가로 화면(세로 화면은 아래 skyPicture 시험)
  for(const [key,value] of Object.entries(props)){
    const old=Object.getOwnPropertyDescriptor(globalThis,key);
    Object.defineProperty(globalThis,key,{value,configurable:true});
    t.after(()=>{if(old)Object.defineProperty(globalThis,key,old);else Reflect.deleteProperty(globalThis,key);});
  }
  let disposed=0;
  t.mock.method(T.TextureLoader.prototype,'load',(url:string,done:(map:T.Texture)=>void)=>{
    urls.push(url);
    const tex=new T.Texture();
    tex.addEventListener('dispose',()=>disposed++);
    done(tex); return tex;
  });
  const scene=new T.Scene();
  mountSky(scene,{style:{},prepend(){}} as unknown as HTMLElement);
  assert.equal(readLook(),'normal');
  assert.equal(claimIntro(),true);
  assert.equal(claimIntro(),false);
  applyWatercolorScene(scene,0xd0eade);
  applyWatercolorScene(scene,0xffe9bf);
  assert.equal(urls.length,0);
  await Promise.resolve();
  assert.deepEqual(urls,['./art/crayon/bg_gold_1024.jpg']);
  setLook(scene,'weak');
  assert.equal(readLook(),'weak');
  assert.equal(layer.dataset.look,'weak');
  assert.equal(urls.length,1);
  applyWatercolorScene(scene,0x23284a);
  await Promise.resolve();
  assert.equal(disposed,1);
  assert.equal(urls[1],'./art/crayon/bg_moon_1024.jpg');
  setLook(scene,'classic');
  assert.equal(readLook(),'classic');
  assert.equal(disposed,2);
  applyWatercolorScene(scene,0xd0eade);
  await Promise.resolve();
  assert.equal(urls.length,2);
  setLook(scene,'normal');
  assert.equal(layer.dataset.look,'normal');
  assert.equal(data.get('berry-look'),'normal');
  assert.equal(claimIntro(),false);
  disposeSky(scene);
  assert.equal(disposed,3);
});

test('폰 세로 화면은 큰 그림을 써서 1024 그림이 4~5배로 늘어나지 않는다(2026-12-14)',()=>{
  assert.equal(skyPicture('snow',false,true,false),'./art/crayon/bg_snow_1024.jpg');
  assert.equal(skyPicture('snow',true,false,false),'./art/crayon/bg_snow_1024.jpg');
  assert.equal(skyPicture('snow',false,true,true),'./art/crayon/bg_snow.webp');
  assert.equal(skyPicture('snow',true,true,true),'./art/crayon/bg_snow.webp');
  assert.equal(skyPicture('snow',false,false,false),'./art/crayon/bg_snow.webp');
});
