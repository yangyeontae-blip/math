import { fountainModel, gardenBench } from './village-art';
import { ENV_REMASTER, berryBloomFountain, outlineFor } from './remaster/village-details';
import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {plusModel} from './home-props';
import { CATALOG as HOME_ITEMS, type HomeObject } from './homestead';
const materials=new Map<number,T.MeshStandardMaterial>();
function piece(g:T.Group,color:number,geometry:T.BufferGeometry,x:number,y:number,z:number){if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:.85}));const m=new T.Mesh(geometry,materials.get(color));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;g.add(m);return m;}
const box=(g:T.Group,c:number,x:number,y:number,z:number,w:number,h:number,d:number)=>piece(g,c,new T.BoxGeometry(w,h,d),x,y,z);
const ball=(g:T.Group,c:number,x:number,y:number,z:number,r:number)=>piece(g,c,new T.SphereGeometry(r,8,6),x,y,z);
const post=(g:T.Group,c:number,x:number,y:number,z:number,r:number,h:number)=>piece(g,c,new T.CylinderGeometry(r,r,h,8),x,y,z);
function baseItemModel(kind:number){
 if(kind===12)return ENV_REMASTER?berryBloomFountain({animated:false,scale:.86}).root:fountainModel();
 if(kind===18){const bench=new T.Group();gardenBench(bench,0,0);return bench;}
 const g=new T.Group(),wood=0xa7815d,green=0x91ba75,cream=0xf2dfb0,pink=0xefacc3,blue=0x89ccdb;
 const flower=(x:number,z:number,c=pink)=>{post(g,green,x,.4,z,.035,.7);ball(g,c,x,.8,z,.22);ball(g,0xffe28f,x,.85,z+.08,.1);};
 if(kind<=1){const color=kind===0?0xcbaa81:0xd5d0bb;for(let row=0;row<2;row++)for(let col=0;col<2;col++){const slab=box(g,(row+col)%2?color:kind===0?0xd6b98f:0xdfd9c5,-.46+col*.92,.065,-.46+row*.92,.86,.13,.86);slab.rotation.y=((row+col)%2?1:-1)*.025;}}
 else if(kind===2){box(g,[0xd4b68b,0xc6c7ad,wood][kind],0,.06,0,kind===2?3.8:1.85,.12,1.85);if(kind===2)for(let i=0;i<5;i++)box(g,cream,-1.5+i*.75,.14,0,.035,.02,1.8);}
 else if(kind<=5){if(kind===5){for(const x of [-.7,.7])post(g,wood,x,.8,0,.12,1.6);box(g,cream,0,1.6,0,1.8,.2,.2);}else{for(const x of [-1.5,0,1.5])post(g,wood,x,.7,0,.1,1.4);for(const y of [.45,1])box(g,wood,0,y,0,3.8,.16,.16);if(kind===3)for(const x of [-1.1,0,1.1])ball(g,pink,x,1.2,0,.23);}}
 else if(kind<=9){box(g,0x9e7658,0,.04,0,1.75,.08,1.75);for(const side of [-1,1])box(g,wood,0,.13,side*.86,1.86,.2,.12);for(const [x,z] of [[-.5,-.5],[.5,-.5],[-.5,.5],[.5,.5]]){if(kind===9){post(g,cream,x,.28,z,.08,.55);ball(g,0xe6a19d,x,.55,z,.3);}else flower(x,z,[0xe99cab,0xf8d378,0xb5a1d3][kind-6]);}}
 else if(kind<=11){
  post(g,wood,0,1,0,.25,2);
  const branch=post(g,wood,-.24,1.52,.03,.11,.8);branch.rotation.z=.6;
  const crown=piece(g,green,new T.IcosahedronGeometry(1,1),.12,2.2,0);crown.scale.set(kind===10?.9:1.06,kind===10?1.16:.9,.95);
  const shade=piece(g,0x79a765,new T.IcosahedronGeometry(.7,1),-.48,1.8,.1);shade.rotation.y=.55;
  const tip=piece(g,0xb0cd8e,new T.IcosahedronGeometry(.52,1),.3,2.75,.12);tip.scale.y=kind===10?1.1:.8;
  if(kind===11)for(const x of [-.6,.2,.6])ball(g,0xe99782,x,2.4,.6,.2);
 }
 else if(kind===12){post(g,cream,0,.25,0,1.6,.5);post(g,blue,0,.52,0,1.4,.05);post(g,cream,0,1,0,.23,1);post(g,blue,0,1.65,0,.1,.8);ball(g,blue,0,2.1,0,.25);}
 else if(kind===13||kind===16){box(g,cream,0,.15,0,3.6,.3,3.6);for(const x of [-1.4,1.4])for(const z of [-1.4,1.4])post(g,wood,x,1.1,z,.1,2.2);if(ENV_REMASTER&&kind===13){const dome=piece(g,0xd9677f,new T.SphereGeometry(2.3,18,8,0,Math.PI*2,0,Math.PI/2),0,2.25,0);dome.scale.y=.52;for(let i=0;i<12;i++){const a=i/12*Math.PI*2;ball(g,i%2?0x76a866:0x5d8c55,Math.cos(a)*2.15,2.3,Math.sin(a)*2.15,.28);}ball(g,0xe9788b,0,3.55,0,.34);ball(g,0x5f9a5d,0,3.9,0,.16);}else{const roof=piece(g,kind===16?0xb7d9c7:0xcb9e85,new T.ConeGeometry(2.6,1,4),0,2.7,0);roof.rotation.y=Math.PI/4;}for(const side of [-1,1]){box(g,wood,0,2.18,side*1.4,3,.15,.16);box(g,wood,side*1.4,2.18,0,.16,.15,3);}if(kind===16)for(const x of [-.8,0,.8])flower(x,0,green);else box(g,wood,0,.65,0,2.4,.2,1);}
 else if(kind===14||kind===18){box(g,wood,0,.8,0,3.5,.22,kind===14?1.5:.65);for(const x of [-1.3,1.3])post(g,wood,x,.4,0,.1,.8);if(kind===18)box(g,wood,0,1.2,.35,3.5,.55,.15);else for(const x of [-.5,.3,.8])ball(g,0xe7ac85,x,1,0,.2);}
 else if(kind===15){box(g,0xb8ce8d,0,.05,0,3.8,.1,3.8);for(const x of [-1.3,1.3])post(g,wood,x,.6,0,.08,1.2);const ramp=box(g,0xefc692,0,.7,0,2.4,.18,1);ramp.rotation.z=.25;for(const z of [-1.4,1.4])ball(g,0xc9b2db,.7,.3,z,.25);}
 else if(kind===17||kind===22){
  const rotor=new T.Group();rotor.userData.homeRotor=true;g.add(rotor);
  if(kind===17){
   box(g,blue,0,.06,0,3.7,.12,3.7);box(g,cream,.55,.75,-.35,1.9,1.5,1.7);const roof=piece(g,0xd9786a,new T.ConeGeometry(1.75,1.15,4),.55,2.05,-.35);roof.rotation.y=Math.PI/4;box(g,wood,.75,.6,.52,.55,1,.08);
   box(g,wood,-1.1,2.1,-.5,.5,.14,1.7);rotor.position.set(-1.1,1.2,.72);
   piece(rotor,wood,new T.TorusGeometry(.98,.09,6,20),0,0,0);for(let i=0;i<8;i++){const a=i*Math.PI/4,m=box(rotor,wood,Math.cos(a)*.62,Math.sin(a)*.62,0,1.2,.1,.12);m.rotation.z=a;const paddle=box(rotor,0xc99a63,Math.cos(a)*1.05,Math.sin(a)*1.05,0,.12,.36,.5);paddle.rotation.z=a;}
  }else{
   piece(g,cream,new T.CylinderGeometry(.72,1.12,2.5,10),0,1.25,0);piece(g,0xe08a7c,new T.ConeGeometry(1,1.05,10),0,3,0);box(g,wood,0,.55,1.02,.6,1.1,.12);piece(g,blue,new T.CylinderGeometry(.2,.2,.1,10),0,1.65,.93).rotation.x=Math.PI/2;
   rotor.position.set(0,2.55,1.15);piece(rotor,wood,new T.SphereGeometry(.2,8,6),0,0,.05);
   for(let i=0;i<4;i++){const a=i*Math.PI/2+.4,arm=box(rotor,wood,Math.cos(a)*.85,Math.sin(a)*.85,0,1.7,.1,.1);arm.rotation.z=a;const sail=box(rotor,i%2?0xf6c1c9:0xfff3d6,Math.cos(a)*1.05-Math.sin(a)*.26,Math.sin(a)*1.05+Math.cos(a)*.26,.02,1.2,.46,.05);sail.rotation.z=a;}
  }}
 else if(kind===19){post(g,wood,0,1,0,.09,2);ball(g,0xffe4a6,0,2.1,0,.35);for(const x of [-.25,.25])box(g,wood,x,2.1,0,.045,.6,.48);const cap=piece(g,0x659d91,new T.ConeGeometry(.4,.25,4),0,2.48,0);cap.rotation.y=Math.PI/4;}
 else if(kind===20){post(g,wood,0,.5,0,.1,1);box(g,pink,0,1.2,0,.9,.8,.65);box(g,cream,0,1.25,.35,.65,.08,.04);const cap=piece(g,0xb97c7b,new T.ConeGeometry(.68,.35,4),0,1.74,0);cap.rotation.y=Math.PI/4;box(g,0x805e4c,.28,1.05,.35,.1,.1,.05);}
 else if(kind===21){post(g,wood,0,.7,0,.1,1.4);box(g,cream,0,1.3,0,1.6,.65,.15);}
 else if(ENV_REMASTER){for(const x of [-1.5,1.5])post(g,wood,x,1,0,.12,2);const arch=piece(g,0x7a5a3c,new T.TorusGeometry(1.5,.09,6,18,Math.PI),0,2,0);arch.castShadow=true;for(let i=0;i<=14;i++){const a=i/14*Math.PI,x=Math.cos(a)*1.52,y=2+Math.sin(a)*1.52;ball(g,i%2?0x6aa35e:0x8bbd6b,x,y,0,.2);if(i%2===0){ball(g,[pink,0xfff0b8,0xb9abd4][i%3],x,y+.05,.18,.2);ball(g,0xffe28f,x,y+.05,.32,.07);}}for(const x of [-1.5,1.5])for(let k=0;k<4;k++)ball(g,k%2?0x6aa35e:0x8bbd6b,x+Math.sin(k*1.9)*.14,.4+k*.42,.08,.17);}
 else {for(const x of [-1.5,1.5])post(g,wood,x,1,0,.12,2);for(let i=0;i<9;i++)ball(g,[pink,cream,0xb9abd4][i%3],-1.5+i*.375,2+Math.sin(i/8*Math.PI)*.5,0,.27);}
 return g;
}
/** 베리숲 2.0: 정원 설치물에도 크레용 갈색 윤곽선(재질 하나라 병합 뒤 그리기 1번). */
export function homeItemModel(kind:number){
 if(kind>=24)return plusModel(kind);
 const g=baseItemModel(kind);
 if(ENV_REMASTER&&kind!==12&&kind>2){const parts:T.Mesh[]=[];g.traverse(o=>{if(o instanceof T.Mesh&&!o.parent?.userData.homeRotor&&!o.userData.homeRotor)parts.push(o);});const line=outlineFor(parts,.03,g);if(line)g.add(line);}
 return g;
}
export function homeScenery(objects:HomeObject[]){
 const root=new T.Group(),raw=new T.Group(),rotors:T.Group[]=[];
 for(const o of objects){const item=HOME_ITEMS[o.kind],w=o.rotation%2?item.h:item.w,h=o.rotation%2?item.w:item.h,g=homeItemModel(o.kind);g.position.set((o.column+(w-1)/2-5.5)*2,0,(o.row+(h-1)/2-5.5)*2);g.rotation.y=o.rotation*Math.PI/2;g.traverse(part=>part.userData.homeUid=o.uid);raw.add(g);}
 raw.updateMatrixWorld(true);const groups=new Map<T.Material,T.BufferGeometry[]>();
 raw.traverse(o=>{if(o.userData.homeRotor){const rotation=new T.Quaternion(),scale=new T.Vector3(),position=new T.Vector3();o.matrixWorld.decompose(position,rotation,scale);const inner=o.clone(true) as T.Group,copy=new T.Group();inner.position.set(0,0,0);inner.rotation.set(0,0,0);copy.userData.homeUid=o.userData.homeUid;copy.position.copy(position);copy.quaternion.copy(rotation);copy.scale.copy(scale);copy.add(inner);rotors.push(inner);}if(o instanceof T.Mesh&&!o.parent?.userData.homeRotor){const m=o.material as T.Material;const list=groups.get(m)??[];const geo=o.geometry.clone().applyMatrix4(o.matrixWorld);
 // Keep picking exact even after combining meshes by material.
 if(!geo.index)geo.setIndex(Array.from({length:geo.attributes.position.count},(_,i)=>i));
 geo.setAttribute('homeUid',new T.BufferAttribute(new Float32Array(geo.attributes.position.count).fill(o.userData.homeUid),1));
 list.push(geo);groups.set(m,list);}});
 for(const [material,list]of groups){const geometry=mergeGeometries(list);list.forEach(g=>g.dispose());if(geometry){const m=new T.Mesh(geometry,material);m.receiveShadow=true;m.castShadow=true;root.add(m);}}
 raw.traverse(o=>{if(o instanceof T.Mesh&&!o.parent?.userData.homeRotor)o.geometry.dispose();});rotors.forEach(r=>root.add(r.parent!));return {root,rotors};
}

export { guestModel } from './home-guests';
