import { paintFloor } from './watercolor';
import * as T from 'three';
import { applyStorybookSurface, storybookMaterial } from './storybook-art';
import { leafMaterial } from './storybook-scene';
import { ENV_REMASTER, plazaPetalPaving, academyCrown } from './remaster/village-details';

/** Shared architectural language. Pure scenery: no rewards, storage or interactions. */
export const VILLAGE_ART = { grass:0xc6d99c, earth:0x9bb778, cream:0xf4e6c8, edge:0xd3bb94, wood:0x997151, mint:0x659d91, trim:0xfff4d9, leaf:0x76a866, berry:0xe36685 };
const mats=new Map<number,T.MeshStandardMaterial>();
function piece(g:T.Object3D,c:number,geo:T.BufferGeometry,x:number,y:number,z:number){
 if(!mats.has(c))mats.set(c,c===VILLAGE_ART.wood?storybookMaterial('wood',c):applyStorybookSurface(new T.MeshStandardMaterial({color:c,roughness:.88,flatShading:true}),c));
 const m=new T.Mesh(geo,mats.get(c));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;g.add(m);return m;
}
const block=(g:T.Object3D,c:number,x:number,y:number,z:number,w:number,h:number,d:number)=>piece(g,c,new T.BoxGeometry(w,h,d),x,y,z);
const orb=(g:T.Object3D,c:number,x:number,y:number,z:number,r:number,sy=1)=>{const m=piece(g,c,new T.IcosahedronGeometry(r,1),x,y,z);m.scale.y=sy;return m;};
const post=(g:T.Object3D,c:number,x:number,y:number,z:number,r:number,h:number)=>piece(g,c,new T.CylinderGeometry(r,r,h,10),x,y,z);
// Repeated little stones share one draw call, even on the longer market lanes.
function stoneDetails(g:T.Object3D,c:number,positions:{x:number;y:number;z:number;scaleX:number;scaleZ:number;angle:number}[]){
 if(!positions.length)return;
 if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.96,flatShading:true}));
 const stones=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),mats.get(c),positions.length),at=new T.Object3D();
 positions.forEach((p,i)=>{at.position.set(p.x,p.y,p.z);at.rotation.set(0,p.angle,0);at.scale.set(p.scaleX,.075,p.scaleZ);at.updateMatrix();stones.setMatrixAt(i,at.matrix);});
 stones.instanceMatrix.needsUpdate=true;stones.receiveShadow=true;g.add(stones);
}
export const PLAZA_BERRY_TREES=[{x:-5.7,z:-5.5,scale:.9},{x:-2.8,z:-6.7,scale:1.08},{x:5.7,z:-7.2,scale:.86},{x:-9.2,z:-1.9,scale:.85},{x:-10.6,z:-4.2,scale:1},{x:8.9,z:-5.7,scale:1},{x:10.4,z:-3.4,scale:.86}] as const;
export function berryTreeModel(variant=0){
 const g=new T.Group(),a=VILLAGE_ART;
 post(g,a.wood,0,1.15,0,.23,2.3);
 for(const side of [-1,1]){const b=post(g,a.wood,side*.35,1.9,0,.12,1.15);b.rotation.z=-side*.55;}
 const shape=((variant%3)+3)%3,lean=shape===1?.15:shape===2?-.13:0;
 for(const [i,[x,y,z,r]]of [[0,2.7,0,1.25],[-.72,2.4,.1,.83],[.72,2.5,.16,.87],[-.2,3.5,-.1,.85],[.6,3.25,.1,.68]].entries()){
  const c=i%2?0x6f9e61:a.leaf,crown=orb(g,c,x+lean*(y-2),y,z,r,shape===1?1.12:shape===2?.9:1);crown.material=leafMaterial(c);crown.rotation.y=i*.7;
 }
 orb(g,0x97bd76,-.45+lean,3.65,.25,.65).material=leafMaterial(0x97bd76);orb(g,0xb1cd83,.65,3.1,.65,.57).material=leafMaterial(0xb1cd83);
 for(let i=0;i<7;i++){const angle=i*2.4,x=Math.cos(angle)*.98,z=Math.sin(angle)*.95,y=2.25+(i%3)*.42;for(const side of [-1,1])orb(g,side<0?a.berry:0xd54d73,x+side*.1,y,z,.18,1.15);const leaf=orb(g,0x447e57,x,y+.22,z,.15,.35);leaf.rotation.z=.4;}
 return g;
}
/** 2026-11-21 Codex 시안: 나무 화단 상자에 크림 · 분홍 · 라벤더 꽃과 둥근 잎. */
export function flowerBed(g:T.Object3D,x:number,z:number,length=2.4,rotation=0){
 const bed=new T.Group();bed.position.set(x,0,z);bed.rotation.y=rotation;g.add(bed);
 block(bed,0xe09b57,0,.2,0,length+.3,.4,1.05);block(bed,0x8a5a33,0,.42,0,length+.36,.06,1.11);block(bed,0x6f5a3a,0,.4,0,length+.1,.05,.85);
 for(const side of [-1,1])block(bed,0xc27d42,side*(length/2+.12),.2,0,.08,.42,1.08);
 const colors=[0xfee4b4,0xfca5a2,0xb987c2];
 for(let i=0;i<Math.ceil(length/.5);i++){const px=-length/2+.25+i*.5;orb(bed,0x9dbb5a,px,.55,(i%2?.18:-.18),.24,.6);
  const c=colors[i%3];if(c===0xb987c2){for(let k=0;k<3;k++)orb(bed,c,px+(k-1)*.07,.7+k*.07,.0,.07,1.6);}else{for(let k=0;k<5;k++){const a=k*Math.PI*2/5;orb(bed,c,px+Math.cos(a)*.11,.7,Math.sin(a)*.11,.08,.6);}orb(bed,0xf4a420,px,.72,0,.05);}}
}
/** 광장·상점거리 벤치 자리 [x, z, 회전]. 앉기(world.sitOnBench)도 같은 자리를 써요. */
export const PLAZA_BENCHES = [[-8, -1, .15], [7.4, -2, -.2]] as const;
export const MARKET_BENCHES = [[-8, 9, 0], [8, 9, 0]] as const;
/** 2026-11-21 Codex 시안: 둥근 팔걸이와 등받이의 나무 벤치 · 쇠띠 · 이끼. */
export function gardenBench(g:T.Object3D,x:number,z:number,rotation=0){
 const b=new T.Group();b.position.set(x,0,z);b.rotation.y=rotation;g.add(b);
 for(const px of [-1.1,1.1])for(const pz of [-.3,.3])block(b,0x8a5a33,px,.33,pz,.16,.66,.16);
 for(let i=0;i<3;i++)block(b,0xb5713d,0,.68,-.28+i*.28,2.6,.13,.25);
 for(let i=0;i<3;i++)block(b,0xc88550,0,.98+i*.2,-.44,2.5,.15,.1);
 const back=block(b,0xb5713d,0,1.62,-.44,2.7,.16,.14);back.scale.y=1.2;
 for(const side of [-1,1]){const arm=piece(b,0xb5713d,new T.CylinderGeometry(.13,.13,.8,8),side*1.26,.9,0);arm.rotation.x=Math.PI/2;block(b,0x84654f,side*1.1,.68,0,.18,.16,.8);}
 orb(b,0xaeb042,-.9,1.74,-.44,.2,.4);orb(b,0xaeb042,1.05,.78,.25,.16,.4);
}
/** 2026-11-21 Codex 시안: 돌 받침 · 덩굴 감긴 나무 기둥 · 검은 쇠 등갓의 따뜻한 등불 · 잎사귀 꼭지. */
export function gardenLamp(g:T.Object3D,x:number,z:number){
 orb(g,0xb89478,x,.14,z,.36,.45);post(g,0xa86537,x,1.25,z,.1,2.3);
 for(let i=0;i<3;i++)orb(g,0x9fae4a,x+Math.cos(i*2.1)*.1,.6+i*.42,z+Math.sin(i*2.1)*.1,.1,.6);
 block(g,0x5a4131,x,2.3,z,.5,.08,.5);block(g,0xffe08a,x,2.58,z,.38,.48,.38);
 for(const sx of [-1,1])for(const sz of [-1,1])block(g,0x5a4131,x+sx*.2,2.58,z+sz*.2,.05,.52,.05);
 const cap=piece(g,0x6f7377,new T.ConeGeometry(.42,.32,4),x,3,z);cap.rotation.y=Math.PI/4;orb(g,0xaeb042,x,3.22,z,.12,1.3);
}
export function stoneLane(g:T.Object3D,x:number,z:number,width:number,length:number){
 const a=VILLAGE_ART;block(g,a.edge,x,.035,z,width+.24,.07,length+.24);paintFloor(block(g,a.cream,x,.08,z,width,.08,length),'path',width,length);
 // Broad paving stones rather than dense geometric noise.
 for(let row=0;row<Math.floor(length/1.4);row++)for(let col=0;col<Math.floor(width/1.45);col++){
  const px=x-width/2+.73+col*1.45,pz=z-length/2+.7+row*1.4;
  paintFloor(block(g,(row+col)%3===0?0xefdfbf:0xf8ecd5,px,.127,pz,1.35,.015,1.28),'path',1.35,1.28);
 }
 const edging:{x:number;y:number;z:number;scaleX:number;scaleZ:number;angle:number}[]=[];
 // Small irregular shoulders soften the straight strip without covering its walking surface.
 for(const side of [-1,1])for(let i=0;i<Math.min(12,Math.ceil(length/1.8));i++){
  const t=(i+.5)/Math.min(12,Math.ceil(length/1.8));
  edging.push({x:x+side*(width/2+.1+(i%3)*.025),y:.105,z:z-length/2+t*length,scaleX:.16+(i%2)*.035,scaleZ:.25+(i%3)*.07,angle:i*.77});
 }
 stoneDetails(g,0xc5b99a,edging);
}
export function plazaGarden(){
 const g=new T.Group(),a=VILLAGE_ART;
 if(ENV_REMASTER){
  // 베리숲 2.0: 10잎 꽃 모양 광장 · 분수 둘레 꽃잎 상감 · 목적지별 색 돌길 · 불규칙한 풀 가장자리.
  plazaPetalPaving(g);
 }else{
 const disc=piece(g,a.edge,new T.CylinderGeometry(7.8,7.8,.12,64),0,.06,2);
 disc.receiveShadow=true;
 paintFloor(piece(g,a.cream,new T.CylinderGeometry(7.55,7.55,.09,64),0,.16,2),'path',15.1,15.1);
 for(let i=0;i<40;i++){const angle=i*Math.PI/20;const stone=block(g,i%2?a.trim:a.edge,Math.cos(angle)*7.6,.23,2+Math.sin(angle)*7.6,.78,.12,.3);stone.rotation.y=-angle+Math.PI/2;}
 // Inset arcs provide paving detail without obscuring navigation.
 for(const r of [3.4,5.5]){const ring=piece(g,0xe3d0ab,new T.TorusGeometry(r,.025,4,64),0,.215,2);ring.rotation.x=Math.PI/2;ring.castShadow=false;}
 }
 for(const [x,z,angle]of PLAZA_BENCHES){gardenBench(g,x,z,angle);flowerBed(g,x,z-1.15,3);}
 for(const [x,z]of [[-6,8],[6,8],[-10,-7],[10,-8]])gardenLamp(g,x,z);
 for(const [x,z,len,angle]of [[-5,-8.5,3.6,0],[5,-8.5,3.6,0],[-13,6,3.2,0],[12,2,3.2,0],[-5,12,2.4,0],[5,12,2.4,0]])flowerBed(g,x,z,len,angle);
 return g;
}
/** 광장의 연꽃 호수(장식 전용). 가운데가 (0,0)이고, 물 판정과 같은 둥근 사각형 모양이에요. */
export function lotusLake(halfX:number,halfZ:number,corner:number){
 const g=new T.Group();
 const shape=(hx:number,hz:number,r:number)=>{const s=new T.Shape();s.moveTo(-hx+r,-hz);s.lineTo(hx-r,-hz);s.quadraticCurveTo(hx,-hz,hx,-hz+r);s.lineTo(hx,hz-r);s.quadraticCurveTo(hx,hz,hx-r,hz);s.lineTo(-hx+r,hz);s.quadraticCurveTo(-hx,hz,-hx,hz-r);s.lineTo(-hx,-hz+r);s.quadraticCurveTo(-hx,-hz,-hx+r,-hz);return s;};
 const flat=(hx:number,hz:number,r:number,c:number,y:number)=>{const m=piece(g,c,new T.ShapeGeometry(shape(hx,hz,Math.max(.2,r)),12),0,y,0);m.rotation.x=-Math.PI/2;m.castShadow=false;
 paintFloor(m,c===0xe9d8aa?'sand':c===0x9fc98b?'grass':'water');return m;};
 flat(halfX+.65,halfZ+.65,corner+.65,0xe9d8aa,.035); // 모래 둑
 flat(halfX+.2,halfZ+.2,corner+.2,0x9fc98b,.05); // 물가 풀
 flat(halfX,halfZ,corner,0x86d3d0,.075); // 얕은 물
 flat(halfX-1.1,halfZ-1.1,corner-1,0x5fb5c4,.085); // 깊은 물
 flat(halfX-2.2,halfZ-2.4,corner-1.4,0x4fa3b8,.09);
 // 물가 돌: 둘레를 따라 고르게
 const edge:{x:number;y:number;z:number;scaleX:number;scaleZ:number;angle:number}[]=[];
 for(let i=0;i<46;i++){const a=i/46*Math.PI*2,cx=Math.cos(a),cz=Math.sin(a),k=1/Math.max(Math.abs(cx)/(halfX+.35),Math.abs(cz)/(halfZ+.35));edge.push({x:cx*k,y:.1,z:cz*k,scaleX:.22+(i%3)*.06,scaleZ:.3+(i%4)*.05,angle:i*1.3});}
 stoneDetails(g,0xcfc3a3,edge);
 // 물결
 for(const [x,z,r]of [[-1,-2,.55],[1.2,1.8,.4],[-.6,3.1,.32]]){const ring=piece(g,0xd9f3ef,new T.TorusGeometry(r,.025,4,28),x,.1,z);ring.rotation.x=Math.PI/2;ring.castShadow=false;}
 // 연잎과 연꽃
 const pads=[[-1.9,-3.4,.55],[1.6,-2.6,.48],[-.4,-1,.42],[2,.4,.6],[-2,1.6,.5],[.7,2.9,.46],[-1.2,3.9,.4],[1.9,3.8,.52],[.2,-3.9,.38]];
 pads.forEach(([x,z,r],i)=>{const pad=piece(g,i%2?0x5c9d57:0x74b268,new T.CircleGeometry(r,18,.25,Math.PI*2-.5),x,.11,z);pad.rotation.x=-Math.PI/2;pad.rotation.z=i*1.7;pad.castShadow=false;
  if(i%2===0){const s=i%4===0?1.35:1.1;for(let k=0;k<8;k++){const a=k/8*Math.PI*2,petal=orb(g,k%2?0xf7b6cc:0xf08fb0,x+Math.cos(a)*.2*s,.27,z+Math.sin(a)*.2*s,.15*s,1.6);petal.rotation.z=Math.cos(a)*.65;petal.rotation.x=Math.sin(a)*.65;}for(let k=0;k<5;k++){const a=k/5*Math.PI*2+.3;orb(g,0xffe3ec,x+Math.cos(a)*.09*s,.38,z+Math.sin(a)*.09*s,.09*s,1.5);}orb(g,0xffd966,x,.45,z,.07*s);}});
 // 갈대
 for(const [x,z]of [[halfX-.35,halfZ-.6],[halfX-.75,halfZ-.25],[-halfX+.4,-halfZ+.55],[-halfX+.8,-halfZ+.3],[halfX-.3,-halfZ+.9]]){const h=.9+((x*7+z*3)%3+3)%3*.18;post(g,0x7a9b52,x,h/2+.05,z,.03,h);orb(g,0x7a5236,x,h+.08,z,.07,2.2);const leaf=post(g,0x8db361,x+.08,.4,z,.025,.7);leaf.rotation.z=.35;}
 // 작은 나무 선착장(광장 쪽)
 for(let i=0;i<4;i++)block(g,VILLAGE_ART.wood,-halfX+.55,.2,-.9+i*.6,1.5,.08,.5);
 for(const z of [-1.1,1.1])for(const x of [-halfX+.05,-halfX+1.15])post(g,0x7c5a3e,x,.12,z,.07,.4);
 return g;
}
export function fountainModel(){
 const g=new T.Group(),a=VILLAGE_ART;
 piece(g,a.edge,new T.CylinderGeometry(1.9,2,.25,16),0,.2,0);
 piece(g,a.trim,new T.CylinderGeometry(1.75,1.85,.48,16),0,.5,0);
 piece(g,0x8dcfc6,new T.CylinderGeometry(1.53,1.53,.05,32),0,.76,0);
 post(g,a.edge,0,1.05,0,.25,.7);piece(g,a.trim,new T.CylinderGeometry(.8,.63,.2,16),0,1.35,0);
 piece(g,0xa0ded4,new T.CylinderGeometry(.65,.65,.05,24),0,1.46,0);
 post(g,0xb8e6dd,0,1.7,0,.09,.5);orb(g,0xd4f1e5,0,1.98,0,.19,1.5);
 for(let i=0;i<8;i++){const angle=i*Math.PI/4;const water=post(g,0xb8e6dd,Math.cos(angle)*.57,1.09,Math.sin(angle)*.57,.027,.55);water.rotation.z=Math.cos(angle)*.35;}
 return g;
}
export function cottageModel(roof=VILLAGE_ART.mint,wall=0xf4e3bf,school=false){
 const g=new T.Group(),a=VILLAGE_ART,w=school?7:4.8,d=school?4.6:4.1,h=school?3.6:3;
 const roofEdge=new T.Color(roof).lerp(new T.Color(a.trim),.2).getHex(),ridge=new T.Color(roof).multiplyScalar(.78).getHex();
 block(g,a.edge,0,.2,0,w+.6,.4,d+.5);block(g,wall,0,h/2+.4,0,w,h,d);
 block(g,a.trim,0,.62,0,w+.12,.3,d+.12);
 for(const side of [-1,1]){block(g,a.trim,side*(w/2-.16),h/2+.45,d/2+.06,.23,h,.16);const roofHalf=block(g,roof,0,h+.95,side*(d/4+.15),w+.85,.2,d/2+.65);roofHalf.rotation.x=side*.43;}
 block(g,ridge,0,h+1.46,0,w+.9,.18,.18);
 for(let row=0;row<4;row++)for(const side of [-1,1]){const pz=side*(.2+row*.6),py=h+1.4-row*.25;block(g,roofEdge,0,py,pz,w+.7,.045,.07);}
 const front=d/2;
 // Dark reveals, pale lintels and paired shutters keep the windows readable at village scale.
 for(const side of [-1,1]){
  const x=side*(school?2.25:1.5);
  for(const shutter of [-1,1]){block(g,roof,x+shutter*.7,2,front+.14,.22,1.25,.12);block(g,a.trim,x+shutter*.7,1.82,front+.22,.23,.055,.03);}
  block(g,a.trim,x,2.75,front+.18,1.48,.14,.28);
 }
 for(const side of [-1,1]){
  block(g,a.wood,side*(w/2+.12),h+.48,0,.16,.2,d+.55);
  block(g,a.wood,side*(w/2-.18),1.65,-d/2-.035,.15,2.6,.12);
 }
 const courses=[];
 for(let i=0;i<Math.floor(w/.72);i++)courses.push({x:-w/2+.36+i*.72,y:.23,z:front+.26,scaleX:.31,scaleZ:.15,angle:(i%2)*.13});
 stoneDetails(g,0xb9a487,courses);
 block(g,a.wood,0,1.45,front+.1,1.22,2.15,.18);block(g,0xb1d4c5,0,1.65,front+.21,.84,1.25,.045);post(g,0xe7c078,.34,1.25,front+.27,.065,.13);
 for(const px of [-.38,0,.38])block(g,0xb78a61,px,.77,front+.215,.28,.55,.035);
 block(g,a.trim,0,2.57,front+.16,1.5,.16,.26);
 for(let i=0;i<3;i++)block(g,i%2?a.trim:a.edge,0,.12+i*.12,front+.9-i*.22,2.05,.24,.95);
 for(const side of [-1,1]){const x=side*(school?2.25:1.5);block(g,a.wood,x,2,front+.08,1.18,1.4,.18);block(g,0xb7d8cf,x,2,front+.19,.92,1.1,.05);block(g,a.trim,x,2,front+.23,.07,1.12,.04);block(g,a.trim,x,2,front+.23,.95,.07,.04);block(g,a.wood,x,1.25,front+.3,1.4,.22,.5);flowerBed(g,x,front+.6,1.2);}
 if(school){
  block(g,wall,0,h+1.45,-.5,1.65,2.1,1.65);const cap=piece(g,roof,new T.ConeGeometry(1.5,1.2,4),0,h+3,-.5);cap.rotation.y=Math.PI/4;
  block(g,a.wood,0,h+1.65,.36,.72,1,.1);orb(g,0xf0c879,0,h+1.65,.45,.27,1.25);
  // A large leaf crest over the entrance, entirely modeled and locally rendered.
  const crest=piece(g,a.trim,new T.CylinderGeometry(.66,.66,.12,20),0,h+.1,front+.15);crest.rotation.x=Math.PI/2;
  const leaf=orb(g,0x74a073,0,h+.13,front+.25,.32,.5);leaf.rotation.z=-.5;
 }else{block(g,a.edge,1.3,h+1.4,-.9,.6,1.8,.65);block(g,a.trim,1.3,h+2.3,-.9,.8,.16,.8);}
 return g;
}
/** 2026-11-21 Codex 시안: 이끼 낀 통나무 울타리(둥근 기둥머리 · 밧줄 매듭 · 이끼 얹은 가로대). */
const FENCE={post:0xc07e4f,cap:0xd99a5f,rail:0xb8774a,moss:0xa9b04a,rope:0xf3dcae};
function fencePost(g:T.Object3D,x:number,z:number){const p=piece(g,FENCE.post,new T.CylinderGeometry(.15,.17,1.3,8),x,.65,z);p.rotation.y=.3;orb(g,FENCE.cap,x,1.36,z,.17,.7);piece(g,FENCE.rope,new T.CylinderGeometry(.19,.19,.1,8),x,.95,z);}
function fenceRail(g:T.Object3D,x:number,z:number,length:number,alongX:boolean){for(const [i,y] of [.48,.9].entries()){const r=piece(g,FENCE.rail,new T.CylinderGeometry(.075,.085,length,7),x,y,z);if(alongX)r.rotation.z=Math.PI/2;else r.rotation.x=Math.PI/2;if(i===1){const m=orb(g,FENCE.moss,x+(alongX?.4:0),y+.07,z+(alongX?0:.4),.2,.35);m.scale.x=alongX?2.2:1;m.scale.z=alongX?1:2.2;}}}
export function districtBorder(g:T.Object3D,width:number,depth:number,offsetZ=0){
 for(let x=-width/2+1;x<width/2;x+=3){for(const z of [-depth/2,depth/2]){if(z>0&&Math.abs(x)<4)continue;const at=z+offsetZ;fencePost(g,x,at);if(x+3<width/2)fenceRail(g,x+1.5,at,3,true);}}
 for(const side of [-1,1])for(let z=-depth/2+1;z<depth/2;z+=3){fencePost(g,side*width/2,z+offsetZ);if(z+3<depth/2)fenceRail(g,side*width/2,z+1.5+offsetZ,3,false);}
}
export function marketGarden(){
 const g=new T.Group();districtBorder(g,48,37);
 stoneLane(g,0,5,5,14);stoneLane(g,0,-8,42,3);stoneLane(g,0,2,42,3);
 for(const x of [-19,-6,6,19]){gardenLamp(g,x,5);flowerBed(g,x,6.5,2);}
 for(const x of [-20,-6,6,20]){flowerBed(g,x,-17,2.5);gardenLamp(g,x,-9);}
 for(const [x,z,angle]of MARKET_BENCHES)gardenBench(g,x,z,angle);return g;
}
export function homesteadGarden(){
 const g=new T.Group();districtBorder(g,26,41,8);
 stoneLane(g,0,20,4,15);stoneLane(g,-5,20,7,2);
 for(const side of [-1,1]){gardenLamp(g,side*2.8,13.8);flowerBed(g,side*5,27,3);for(const z of [-9,-2,6])flowerBed(g,side*13.7,z,2,Math.PI/2);}
 gardenBench(g,7.5,18.5);flowerBed(g,7.5,17.2,3);return g;
}

/** 내 농장 문(2026-12-22): 통나무 기둥과 나무 간판, 양옆 울타리, 열매 상자. 문은 +z 쪽이에요. */
export function farmGateModel(){
 const g=new T.Group(),wood=0xa67c52,dark=0x86613f,cream=0xf6e7c6;
 for(const side of [-1,1]){post(g,wood,side*1.55,1.6,0,.2,3.2);orb(g,0x8fb765,side*1.55,3.35,0,.42,.8);
  for(const y of [.5,1])block(g,wood,side*2.6,y,0,1.9,.16,.12);for(const x of [2.2,2.8,3.4])block(g,dark,side*x,.7,.05,.16,1.35,.14);}
 block(g,dark,0,3.05,0,3.5,.22,.3);block(g,cream,0,2.55,.06,2.3,.75,.14);
 // 간판 그림: 사과 한 알과 새싹
 orb(g,0xd9574a,-.45,2.52,.18,.24,1);block(g,0x7a5c42,-.45,2.8,.18,.05,.16,.05);orb(g,0x7fae52,.4,2.66,.18,.2,.6);orb(g,0x9cc56b,.66,2.6,.18,.17,.6);block(g,0x6f9548,.5,2.42,.18,.05,.36,.05);
 block(g,0xb98f5f,2.35,.3,.75,1,.5,.7);for(let i=0;i<6;i++)orb(g,i%2?0xd9574a:0xf0c04f,2.05+(i%3)*.3,.62,.6+Math.floor(i/3)*.28,.15,1);
 return g;
}

function leafCrest(g:T.Object3D,x:number,y:number,z:number,scale=1){
 const shape=new T.Shape();shape.moveTo(0,-.45);shape.bezierCurveTo(-.75,-.1,-.65,.65,.45,.75);shape.bezierCurveTo(.67,.05,.42,-.3,0,-.45);
 const m=piece(g,0xc9ac62,new T.ShapeGeometry(shape,12),x,y,z);m.scale.setScalar(scale);
 const stem=block(g,0xffe0a0,x,y+.08*scale,z+.015,.045*scale,.85*scale,.025);stem.rotation.z=-.42;
}

/** Academy architecture shares the village palette but has a distinct guild silhouette. */
export function academyBuilding(){
 const g=new T.Group(),a=VILLAGE_ART;
 const core=cottageModel(0x477f77,0xf3e4c5,true);core.scale.setScalar(1.08);g.add(core);
 for(const side of [-1,1]){const wing=cottageModel(side<0?0x568f84:0x629d8d,0xefddba);wing.scale.setScalar(.7);wing.position.set(side*4.4,0,.1);g.add(wing);block(g,a.edge,side*3.1,2.7,2.65,.32,4.7,.42);orb(g,0xe2c482,side*3.1,5.13,2.65,.25);flowerBed(g,side*4.5,2.2,2.3);}
 // Tower with a gilded clock and contrasting roof courses.
 block(g,0xe6d1a6,3.2,4.1,-1,1.65,6.6,1.7);block(g,a.trim,3.2,6.2,-1,1.9,.2,1.95);
 for(const side of [-1,1])block(g,a.wood,3.2+side*.55,6.8,-.12,.12,1.2,.15);
 block(g,0x5b725c,3.2,6.85,-.12,1.1,1.15,.1);orb(g,0xeec879,3.2,6.8,0,.34,1.2);
 if(ENV_REMASTER)academyCrown(g);else{const cap=piece(g,0x447e72,new T.ConeGeometry(1.5,1.65,4),3.2,8,-1);cap.rotation.y=Math.PI/4;orb(g,0xe3bf70,3.2,8.95,-1,.18);}
 for(const side of [-1,1]){
  // Arched amber window and dark timber reveal.
  const arch=piece(g,0xc8a767,new T.TorusGeometry(.56,.075,6,20,Math.PI),side*2.15,3.1,2.59);
  block(g,0xf3ce7f,side*2.15,2.65,2.62,1,.9,.04);block(g,a.wood,side*2.15,2.8,2.68,.065,1.4,.05);
  block(g,a.wood,side*2.15,2.6,2.68,1.06,.065,.05);
  const lantern=new T.Group();gardenLamp(lantern,0,0);lantern.scale.setScalar(.65);lantern.position.set(side*1.7,.75,3.1);g.add(lantern);
 }
 // Entrance canopy, gold leaf crest, broad stone approach.
 for(let i=0;i<4;i++)block(g,i%2?a.trim:a.edge,0,.08+i*.16,4.35-i*.38,3.8,.2,1.15);
 const doorArch=piece(g,0xd4af60,new T.TorusGeometry(.9,.11,7,28,Math.PI),0,2.32,2.68);
 for(const side of [-1,1])block(g,0xd4af60,side*.9,1.63,2.68,.13,1.4,.13);

 // Timber balcony, leaf banners and gold eave trim give the facade a crafted guild identity.
 for(const side of [-1,1]){
  block(g,0x4a7160,side*5.1,2.4,1.64,.9,1.7,.08);block(g,0xd2b46a,side*5.1,3.3,1.72,1.1,.1,.12);leafCrest(g,side*5.1,2.5,1.73,.52);
  block(g,0xceb783,side*2,3.95,2.8,2,.16,.65);for(let i=0;i<5;i++)block(g,0xd4bd80,side*2-.8+i*.4,4.25,3.05,.06,.55,.06);block(g,0xe7d5a2,side*2,4.55,3.05,2,.08,.1);
 }
 leafCrest(g,0,4.4,2.74,.55);
 flowerBed(g,-5.8,-.8,2,Math.PI/2);flowerBed(g,5.8,-.8,2,Math.PI/2);
 return g;
}
export function academyInterior(){
 const g=new T.Group(),a=VILLAGE_ART;
 paintFloor(block(g,a.wood,0,-.35,0,19,.7,15),'wood',19,15);paintFloor(block(g,0xf1e3c3,0,.025,0,18,.05,14),'wood',18,14);
 for(let i=0;i<22;i++)paintFloor(block(g,i%3?0xdac29a:0xcdb089,-8.55+i*.8,.065,0,.76,.03,13.7),'wood',0.76,13.7);
 block(g,0xf4e7cb,0,2.7,-7,19,5.4,.35);block(g,0x527e6e,0,.8,-6.78,18,1.6,.12);
 for(let i=0;i<19;i++)block(g,0xc9bd8c,-8.6+i*.95,.8,-6.66,.07,1.55,.06);
 block(g,0xd8bd7b,0,1.63,-6.6,18,.12,.15);
 for(const side of [-1,1]){block(g,0xe3d2ac,side*9,.6,0,.3,1.2,14);block(g,a.wood,side*9,1.24,0,.42,.12,14);}
 block(g,0xe4c98c,0,.11,.6,5.4,.07,10.6);block(g,0x416f62,0,.16,.6,5,.04,10.2);
 for(const x of [-2.2,2.2])block(g,0xc5ad72,x,.19,.6,.06,.02,9.8);
 const crest=piece(g,0xd7b973,new T.TorusGeometry(1.5,.04,5,32),0,.21,.8);crest.rotation.x=Math.PI/2;

 // Ornate interior corner pilasters, pennants and wall lamps frame the open play area.
 for(const x of [-8,-3.2,3.2,8]){
  block(g,0xc2a478,x,2.5,-6.5,.25,5,.32);block(g,0xe5d1a0,x,4.9,-6.35,.55,.18,.5);
 }
 for(const side of [-1,1]){
  block(g,0x3c6b57,side*3.1,3.35,-6.25,1.2,2.3,.08);block(g,0xcdb36b,side*3.1,4.55,-6.15,1.4,.12,.16);leafCrest(g,side*3.1,3.5,-6.13,.65);
  for(const z of [-5,2]){post(g,0xb59a5f,side*8.3,.25,z,.45,.5);orb(g,0x69996b,side*8.3,.83,z,.62,.85);orb(g,0x8eae76,side*8.3,1.45,z,.4);}
 }
 for(const side of [-1,1])for(const z of [-3,3]){const motif=piece(g,0xcbb579,new T.TorusGeometry(.22,.035,4,16),side*2,.2,z);motif.rotation.x=Math.PI/2;}
 const window=piece(g,0xd4b36a,new T.TorusGeometry(1.2,.14,7,24,Math.PI),0,3.7,-6.65);block(g,0x9bc9b4,0,3.1,-6.65,2.25,1.3,.1);orb(g,0xeedba2,0,3.6,-6.56,.67);const leaf=orb(g,0x548c6d,0,3.6,-6.45,.45,.6);leaf.rotation.z=.6;
 // Skill lectern and the luminous open book.
 post(g,0xb99a60,-4,.28,-2,1.5,.5);post(g,0x6c9b83,-4,.9,-2,.72,1);block(g,0xd8b568,-4,1.42,-2,2.2,.18,1.5);
 for(const side of [-1,1]){const cover=block(g,0x466c58,-4+side*.48,1.72,-2,.96,.13,1.3);cover.rotation.z=side*-.18;const page=block(g,0xffedb5,-4+side*.45,1.82,-2,.87,.08,1.18);page.rotation.z=side*-.18;for(let i=0;i<4;i++)block(g,0xb2b788,-4+side*.45,1.88,-2.35+i*.2,.52,.012,.025);}

 const bookGlow=new T.Mesh(new T.TorusGeometry(1.18,.035,6,40),new T.MeshStandardMaterial({color:0xffdf8e,emissive:0xffd16c,emissiveIntensity:.5}));bookGlow.rotation.x=Math.PI/2;bookGlow.position.set(-4,1.5,-2);g.add(bookGlow);
 // Safe practice dummy, with no attack requirement or damage counter.
 post(g,0xcba779,4,.25,-1,1.1,.45);post(g,0x997150,4,1,-1,.18,1.3);orb(g,0xd4b887,4,1.8,-1,.45,1.2);block(g,0x997150,4,1.2,-1,1.7,.15,.15);orb(g,0x7fab83,4,1.8,-.6,.23,.8);
 const target=piece(g,0xb6a16f,new T.TorusGeometry(1.5,.04,4,32),4,.12,-1);target.rotation.x=Math.PI/2;
 // Library walls, books and a comfortable record alcove.
 for(const x of [-6,6]){block(g,a.wood,x,1.55,-6,3,3.1,.65);for(let shelf=0;shelf<3;shelf++){block(g,0xe9d1a3,x,.45+shelf*.9,-5.55,2.8,.1,.7);for(let i=0;i<6;i++)block(g,[0x568b79,0xc4a66f,0xa88d9f,0x7d9cae][i%4],x-1.15+i*.43,.78+shelf*.9,-5.55,.28,.55+(i%2)*.14,.4);}}
 gardenBench(g,5,4,Math.PI);flowerBed(g,7.5,3.5,2,Math.PI/2);
 for(const x of [-7,7])gardenLamp(g,x,0);
 for(const side of [-1,1]){block(g,a.wood,side*1.5,1.3,6.8,.2,2.6,.3);block(g,0xd5b573,side*1.5,2.7,6.8,.4,.16,.5);}
 return g;
}
export function skillEffectModel(id:'shield'|'wind'|'lantern'){
 const g=new T.Group(),color=id==='shield'?0x8bd19a:id==='wind'?0xa2dce3:0xffdb83;
 const material=new T.MeshBasicMaterial({color,transparent:true,opacity:.65,depthWrite:false,side:T.DoubleSide,toneMapped:false});
 const ring=new T.Mesh(new T.TorusGeometry(id==='shield'?1:.8,.04,6,32),material);ring.rotation.x=Math.PI/2;ring.position.y=.18;g.add(ring);
 if(id==='shield'){const dome=new T.Mesh(new T.SphereGeometry(1.1,16,10,0,Math.PI*2,0,Math.PI*.65),new T.MeshBasicMaterial({color,transparent:true,opacity:.16,depthWrite:false,side:T.DoubleSide,toneMapped:false}));dome.position.y=.6;g.add(dome);for(let i=0;i<6;i++){const a=i*Math.PI/3;const leaf=new T.Mesh(new T.OctahedronGeometry(.15),material);leaf.position.set(Math.cos(a),.9+(i%2)*.3,Math.sin(a));leaf.scale.y=1.8;g.add(leaf);}}
 else if(id==='wind'){for(let i=0;i<3;i++){const ribbon=new T.Mesh(new T.TorusGeometry(.6+i*.12,.025,5,24,Math.PI*1.5),material);ribbon.rotation.x=Math.PI/2;ribbon.position.y=.25+i*.3;g.add(ribbon);}}
 else{const lamp=new T.Mesh(new T.OctahedronGeometry(.25),material);lamp.position.set(.8,1.9,0);g.add(lamp);const arch=new T.Mesh(new T.TorusGeometry(.34,.025,5,24),material);arch.position.set(.8,1.9,0);g.add(arch);}
 return g;
}

const mathGatewayGlow=new T.MeshBasicMaterial({color:0xc9f1ad,transparent:true,opacity:.13,depthWrite:false,side:T.DoubleSide,toneMapped:false});
/** The main learning entrance, with a book crest and a living woodland arch. */
export function mathForestGateway(){const g=new T.Group();g.name='math-forest-main-gateway';const a=VILLAGE_ART;const base=piece(g,0xddd4a5,new T.CylinderGeometry(2.5,2.7,.18,40),0,.09,0);base.receiveShadow=true;
 for(const side of [-1,1]){const trunk=post(g,a.wood,side*2.7,1.25,0,.3,2.5);trunk.rotation.z=side*.08;for(let i=0;i<3;i++){const leaf=orb(g,i%2?0x689a71:0x9cc87e,side*(2.5-i*.2),2.5+i*.85,0,1.05,.68);leaf.scale.z=.55;orb(g,0xf1ce79,side*2.4,1.45+i*.85,.26,.16);}}
 const arch=piece(g,0x9b8058,new T.TorusGeometry(2.7,.25,8,40,Math.PI),0,2.2,0);for(let i=0;i<9;i++){const angle=i*Math.PI/8;orb(g,i%2?0x78a971:0xb4ce89,Math.cos(angle)*2.7,2.2+Math.sin(angle)*2.7,-.06,.55,.65);}
 const rim=piece(g,0xf0d287,new T.TorusGeometry(2.3,.065,6,48,Math.PI),0,2.2,.16);rim.rotation.z=0;
 for(const side of [-1,1]){const cover=block(g,0xddbb68,side*.34,7.45,.2,.65,.53,.14);cover.rotation.z=-side*.14;const page=block(g,0xfff2cc,side*.32,7.49,.3,.57,.42,.045);page.rotation.z=-side*.14;for(let i=0;i<3;i++)block(g,0xb7bf91,side*.31,7.38+i*.1,.33,.35,.018,.015);}
 const star=new T.Shape();for(let i=0;i<10;i++){const angle=Math.PI/2+i*Math.PI/5,r=i%2?.13:.3;i?star.lineTo(Math.cos(angle)*r,Math.sin(angle)*r):star.moveTo(Math.cos(angle)*r,Math.sin(angle)*r);}star.closePath();piece(g,0xffdf88,new T.ShapeGeometry(star),0,8.15,.23);
 for(const side of [-1,1]){const lantern=piece(g,0xffe6a2,new T.SphereGeometry(.22,12,8),side*1.85,3.3,.25);lantern.scale.y=1.3;post(g,a.wood,side*1.85,3.75,.18,.025,.6);}
 const glowMaterial=mathGatewayGlow;const veil=new T.Mesh(new T.CircleGeometry(2.15,40),glowMaterial);veil.position.set(0,2.35,-.08);g.add(veil);const halo=piece(g,0xffe6a5,new T.RingGeometry(2.12,2.18,48),0,2.35,.12);for(let i=0;i<8;i++){const angle=i*Math.PI/4,twinkle=piece(g,0xffe7a5,new T.OctahedronGeometry(.1),Math.cos(angle)*1.75,2.35+Math.sin(angle)*1.75,.2);twinkle.scale.y=1.6;}
 const trail=piece(g,0xa5c99a,new T.CircleGeometry(1.7,40),0,.2,0);trail.rotation.x=-Math.PI/2;trail.scale.y=.6;return g;}

/** 상점거리 건물 공통 뼈대(2026-12-18): 다른 가게와 같은 받침 4.6×4.2 · 벽 높이 2.8 · 지붕 3.1 · 앞문 z 1.77. 모두 +z 쪽이 정면이에요. */
const SHOP_WOOD=0x886348,SHOP_CREAM=0xf7e7c8;
function shopRoof(g:T.Object3D,color:number){for(const side of [-1,1]){const half=block(g,color,0,3.1,side*.95,4.7,.22,2.2);half.rotation.x=side*.35;}block(g,SHOP_WOOD,0,3.48,0,4.8,.14,.15);}
function shopDoor(g:T.Object3D,x=0){block(g,SHOP_WOOD,x,1.02,1.77,.9,1.95,.13);orb(g,SHOP_WOOD,x,2,1.77,.45,1).scale.z=.29;orb(g,0xf2ce78,x+.28,1,1.88,.07);block(g,0xd9c7a1,x,.16,2.1,1.6,.24,.7);}
/** 작은 유리병: 몸통·목·코르크. 공방 창가와 선반에 같이 써요. */
function vial(g:T.Object3D,color:number,x:number,y:number,z:number,s=1){orb(g,color,x,y,z,.1*s,1.15);post(g,0xe8f3ef,x,y+.14*s,z,.035*s,.09*s);post(g,0xb08a62,x,y+.2*s,z,.04*s,.05*s);}

/** 2026-12-18 물약 공방 다시 만들기: 돌 기초·반목조 벽·이끼 지붕, 유리병 진열창, 처마 밑 약초, 굴뚝의 민트빛 김, 바깥 가마솥. 문은 +z 쪽이에요. */
export function potionWorkshopModel(){
 const g=new T.Group(),stone=0xaaa28f,beam=0x6f5443,plaster=0xf4ebdd,roof=0x6f8a80,moss=0x91a77a,copper=0xc98862,mint=0x8fd6be,gold=0xf3d58b,plum=0x8a6f9a;
 const bottles=[mint,0xf1a7c0,gold,0x9cc3e6,0xb08cc6,mint];
 block(g,VILLAGE_ART.edge,0,.1,0,4.6,.2,4.2);flowerBed(g,-2.3,-1.4,1.4,Math.PI/2);flowerBed(g,2.3,-1.4,1.4,Math.PI/2);
 block(g,stone,0,.55,0,4,.7,3.5);block(g,plaster,0,1.85,0,3.9,1.9,3.4);
 for(const [x,z] of [[-1.5,1.76],[-.65,1.76],[.85,1.76],[1.65,1.76]])orb(g,0x968d7b,x,.55,z,.16,.55);
 // 앞면 반목조와 오른쪽 옆면 띠(카메라가 오른쪽 앞에서 봐요).
 for(const x of [-1.9,1.9])block(g,beam,x,1.85,1.72,.16,1.9,.1);
 for(const y of [.95,2.75])block(g,beam,0,y,1.72,3.95,.13,.1);
 for(const side of [-1,1]){const brace=block(g,beam,side*1.55,1.85,1.74,.1,1.15,.06);brace.rotation.z=side*.5;}
 for(const z of [-1.62,0,1.62])block(g,beam,1.96,1.85,z,.1,1.9,.14);block(g,beam,1.96,2.75,0,.1,.13,3.4);
 shopRoof(g,roof);
 for(const [x,z,r] of [[-1.5,1.25,.3],[1.4,.9,.26],[.5,1.5,.22],[-.6,.55,.2],[1.7,-.9,.28],[-1.2,-1.2,.25]])orb(g,moss,x,3.24-(z-.95*Math.sign(z))*.36*Math.sign(z),z,r,.4);
 // 굴뚝과 김(위로 갈수록 작고 옅어져요).
 block(g,stone,-1.25,3.6,-.65,.66,1.7,.66);block(g,0x8f8878,-1.25,4.48,-.65,.82,.16,.82);
 for(const [i,[x,y,r]] of ([[-1.15,4.85,.3],[-.95,5.3,.25],[-.72,5.68,.19]] as const).entries())orb(g,[0xe3f4ec,0xedf8f3,0xf5fbf8][i],x,y,-.65,r,.85);
 // 정면 장식: 박공 아래 큰 물약병 문장.
 orb(g,SHOP_CREAM,0,3.42,1.3,.5,.85).scale.z=.18;vial(g,mint,0,3.32,1.42,2.2);
 shopDoor(g);
 // 오른쪽 진열창: 선반 두 칸에 반짝이는 유리병.
 block(g,beam,1.2,1.75,1.78,1.05,1.15,.1);block(g,0xffe9b8,1.2,1.75,1.82,.88,.98,.04);
 for(const y of [1.38,1.82])block(g,beam,1.2,y,1.88,.9,.05,.12);
 bottles.forEach((c,i)=>vial(g,c,.92+(i%3)*.28,(i<3?1.5:1.94),1.9,.9));
 // 왼쪽 작은 창과 약초 화분 상자.
 block(g,beam,-1.2,1.85,1.78,.7,.8,.1);block(g,0xd6e6df,-1.2,1.85,1.82,.54,.64,.04);block(g,beam,-1.2,1.85,1.85,.05,.64,.03);
 block(g,0xa47a55,-1.2,1.33,1.95,.86,.22,.3);for(const [i,x] of [-1.45,-1.2,-.95].entries())orb(g,[0x8fb36c,0x9b86c4,0x7fa866][i],x,1.52,1.95,.15,.9);
 // 왼쪽 창 위 줄에 말리는 약초 다발(세이지·라벤더·민트).
 block(g,0x8a6a4c,-1.2,2.62,1.86,.95,.04,.04);for(const [i,x] of [-1.55,-1.2,-.85].entries()){post(g,0x8a6a4c,x,2.52,1.86,.012,.2);orb(g,[moss,0x9b86c4,0x7fb59a][i],x,2.36,1.86,.075,1.7);}
 // 왼쪽 모서리에 걸린 간판: 보랏빛 판에 물약병.
 const arm=post(g,beam,-2.25,2.62,1.72,.04,.7);arm.rotation.z=Math.PI/2;for(const x of [-2.42,-2.08])post(g,0x3a3330,x,2.46,1.72,.012,.3);
 block(g,plum,-2.25,2.1,1.72,.62,.52,.07);vial(g,mint,-2.25,2.04,1.78,1.4);
 // 오른쪽 앞: 돌 화덕 위 구리 가마솥과 보글보글 거품.
 for(let i=0;i<7;i++){const a=i/7*Math.PI*2;orb(g,stone,2.75+Math.cos(a)*.55,.2,1.75+Math.sin(a)*.5,.17,.75);}
 orb(g,0xf29a4a,2.75,.26,1.75,.18,.7);const pot=orb(g,copper,2.75,.72,1.75,.48,.82);pot.scale.x=1.08;orb(g,mint,2.75,1.04,1.75,.38,.16);
 for(const [x,z,r] of [[2.62,1.7,.08],[2.9,1.82,.06],[2.78,1.6,.05]])orb(g,0xd9fbef,x,1.14,z,r);
 // 왼쪽 앞: 나무통과 병이 놓인 작은 진열대.
 const barrel=post(g,0x8a6343,-2.8,.45,1.3,.32,.8);barrel.rotation.y=.4;post(g,0x5c4a3e,-2.8,.55,1.3,.34,.06);
 block(g,0xa47a55,-2.75,.55,2.2,.8,.12,.5);for(const x of [-2.55,-2.95])block(g,0x7b5a3e,x,.27,2.2,.08,.5,.08);
 [0xf1a7c0,gold,0x9cc3e6].forEach((c,i)=>vial(g,c,-3+i*.25,.72,2.2,.9));
 return g;
}

/** 2026-12-18 농수산물 가게(2026-12-22에 이름을 바꾸고 열매 상자를 더했어요): 바다빛 판자벽·줄무늬 차양·얼음 상자·물고기 간판과 풍향계·나무 부두 마루. 문은 +z 쪽이에요. */
export function seafoodShopModel(){
 const g=new T.Group(),sea=0x5f93a3,seaDeep=0x4c7d8c,plank=0x8fabb2,foam=0xf6efe0,deck=0xb08b66,rope=0xd8c49a,coral=0xd9826f;
 const fishColors=[0x7fa7b8,0xe7a77f,0xb8c7cf,0xd88e86];
 const fish=(p:T.Object3D,c:number,x:number,y:number,z:number,s:number,turn=0)=>{const f=new T.Group();f.position.set(x,y,z);f.rotation.y=turn;p.add(f);const body=orb(f,c,0,0,0,.2*s,.5);body.scale.x=2.6;const tail=block(f,c,-.55*s,0,0,.22*s,.22*s,.05*s);tail.rotation.z=Math.PI/4;tail.scale.z=.5;orb(f,0x2f3a40,.36*s,.03*s,.07*s,.03*s);return f;};
 // 판자 아랫벽(바다빛) + 크림 윗벽, 판자 줄눈.
 block(g,plank,0,.82,0,3.92,1.25,3.42);block(g,foam,0,2.12,0,3.9,1.35,3.4);
 for(const y of [.52,.82,1.12])block(g,0x7795a0,0,y,1.72,3.93,.03,.02);for(const y of [.52,.82,1.12])block(g,0x7795a0,1.96,y,0,.02,.03,3.43);
 for(const x of [-1.94,1.94])block(g,SHOP_WOOD,x,1.48,1.72,.16,2.95,.16);block(g,SHOP_WOOD,0,1.47,1.73,3.95,.1,.08);
 shopRoof(g,sea);
 // 용마루 위 물고기 풍향계.
 post(g,0x6b5a4a,.9,3.95,0,.03,.8);fish(g,0xe7c58a,.9,4.35,0,.9,.3);
 shopDoor(g);
 // 왼쪽 둥근 배 창문(놋쇠 테).
 const ring=piece(g,0xc9a35e,new T.TorusGeometry(.34,.07,8,20),-1.2,1.85,1.76);ring.rotation.y=0;const glass=post(g,0xc0dce0,-1.2,1.85,1.74,.32,.05);glass.rotation.x=Math.PI/2;
 // 오른쪽 옆벽에 걸린 구명환(카메라 쪽 벽이에요).
 const buoy=piece(g,foam,new T.TorusGeometry(.3,.09,8,18),1.99,1.75,-.6);buoy.rotation.y=Math.PI/2;for(let i=0;i<4;i++){const a=i*Math.PI/2+.4;block(g,coral,2.02,1.75+Math.sin(a)*.3,-.6+Math.cos(a)*.3,.08,.17,.17).rotation.x=-a;}
 // 바다빛·크림 줄무늬 차양과 둥근 물결 테.
 for(let i=0;i<6;i++){const stripe=block(g,i%2?foam:sea,-1.5+i*.6,2.48,2.05,.6,.12,.9);stripe.rotation.x=.2;orb(g,i%2?foam:sea,-1.5+i*.6,2.32,2.5,.3,.45).scale.z=.35;}
 // 나무 부두 마루: 앞쪽 판자, 말뚝 두 개와 밧줄 사리.
 block(g,deck,0,.23,2.55,4.4,.12,1.05);for(let i=0;i<9;i++)block(g,0x8c6b4e,-2.0+i*.5,.3,2.55,.03,.02,1.05);
 for(const x of [-2.15,2.15]){post(g,0x7a5c42,x,.55,3,.12,1.05);post(g,rope,x,.9,3,.14,.1);}
 const coil=piece(g,rope,new T.TorusGeometry(.2,.06,6,14),-1.55,.33,3.05);coil.rotation.x=Math.PI/2;
 // 오른쪽 앞: 얼음 상자 위 싱싱한 물고기와 가격 쪽지.
 block(g,deck,1.3,.55,2.5,1.5,.5,.85);block(g,0xe7f2f5,1.3,.84,2.5,1.38,.1,.74);
 for(const [i,c] of fishColors.entries())fish(g,c,.88+i*.29,.93,2.5,.55,Math.PI/2+(i%2?.2:-.2));
 for(const [x,z] of [[.85,2.25],[1.75,2.78],[1.3,2.2]])block(g,0xffffff,x,.92,z,.09,.07,.09);
 block(g,foam,1.95,1.05,2.92,.3,.2,.02).rotation.x=-.3;
 // 왼쪽 모서리에 매달린 물고기 간판.
 const arm=post(g,SHOP_WOOD,-2.25,2.75,1.72,.04,.7);arm.rotation.z=Math.PI/2;for(const x of [-2.45,-2.05])post(g,0x3a3330,x,2.62,1.72,.012,.26);
 fish(g,seaDeep,-2.25,2.3,1.74,1.15);
 // 왼쪽 앞: 쌓은 생선 상자와 그물 바구니.
 block(g,0x9c7b58,-2.8,.3,1.5,.75,.45,.6);block(g,0xae8c66,-2.75,.72,1.5,.6,.38,.5);fish(g,fishColors[2],-2.75,.95,1.5,.45);
 // 농수산물 가게: 열매 상자(사과·황금 배)와 씨앗 자루. 가게 앞 왼쪽에 함께 놓아요.
 block(g,0xb98f5f,-2.75,.3,2.5,.95,.42,.7);block(g,0xd3ad78,-2.75,.5,2.5,.99,.07,.74);
 for(let i=0;i<8;i++)orb(g,i%4<2?0xd9574a:0xf0c04f,-3.07+(i%4)*.21,.6,2.34+Math.floor(i/4)*.28,.13,1);
 orb(g,0xd9c39a,-1.95,.4,2.75,.27,1.15);post(g,0xc2a472,-1.95,.72,2.75,.13,.12);orb(g,0x7fa552,-1.95,.84,2.75,.09,1);
 return g;
}

/** 광장 우체통(아이들 의견 편지). Codex 시안(2026-11-23): 빨간 몸통·하트 구멍·놋쇠 종·편지 간판·파랑새·이끼 돌 받침. */
export function postboxModel(){
 const g=new T.Group(),red=0xd65a4c,deep=0x8f2f2a,cream=0xf6e7c6,roof=0xe8774f,stone=0xb3ab98,moss=0x8fb36c,gold=0xe8b84d,blue=0x5d9bd8;
 // 이끼 낀 돌 받침과 풀밭
 const lawn=piece(g,VILLAGE_ART.grass,new T.CylinderGeometry(1.35,1.45,.16,12),0,.08,0);lawn.receiveShadow=true;
 for(const [x,z,r] of [[-.75,.35,.34],[.7,.3,.3],[-.2,-.55,.32],[.55,-.5,.27],[0,.7,.25]])orb(g,stone,x,.28,z,r,.7);
 piece(g,stone,new T.CylinderGeometry(.34,.45,1.05,8),0,.65,0);
 orb(g,moss,0,1.16,0,.42,.35);
 // 몸통(빨강) + 크림 테두리
 block(g,red,0,1.82,0,1.35,1.05,.95);
 for(const y of [1.33,2.31])block(g,cream,0,y,0,1.43,.12,1.03);
 for(const x of [-.7,.7])block(g,cream,x,1.82,.49,.1,1.05,.08);
 // 하트 모양 편지 구멍(앞면)
 for(const side of [-1,1])orb(g,deep,side*.13,1.92,.49,.16,.9).scale.z=.35;
 const tip=block(g,deep,0,1.78,.49,.26,.26,.06);tip.rotation.z=Math.PI/4;
 // 살짝 삐져나온 편지들
 for(const [x,r] of [[-.18,.12],[.16,-.1]]){const letter=block(g,cream,x,2.47,.05,.5,.36,.05);letter.rotation.z=r;orb(g,deep,x,2.45,.09,.06,.5);}
 // 지붕(기와 두 장) + 굴뚝 모양 횃대 + 파랑새
 for(const side of [-1,1]){const half=block(g,roof,side*.42,2.62,0,1,.14,1.25);half.rotation.z=-side*.52;}
 block(g,cream,.38,2.95,-.2,.24,.36,.24);
 const bird=new T.Group();bird.position.set(.38,3.22,-.2);g.add(bird);
 orb(bird,blue,0,.06,0,.14);orb(bird,0xfaf4e6,0,.02,.07,.09);orb(bird,blue,0,.2,.05,.09);block(bird,gold,0,.2,.15,.05,.04,.08);
 // 놋쇠 종
 piece(g,gold,new T.CylinderGeometry(.05,.15,.2,8),-.82,2.05,.3);orb(g,gold,-.82,1.93,.3,.05);
 // 편지 간판(나무 팔 + 매달린 판)
 block(g,VILLAGE_ART.wood,.98,2.05,0,.7,.1,.12);
 block(g,VILLAGE_ART.wood,1.2,1.65,0,.55,.42,.08);
 block(g,cream,1.2,1.65,.05,.38,.26,.02);orb(g,red,1.2,1.62,.07,.05,.6);
 // 들꽃
 for(const [x,z,c] of [[-1,.75,0xf1a4c4],[-.55,1.05,0xb79ae0],[.95,.85,0xf7d36b],[1.05,-.2,0xfffbf0],[-1.1,-.3,0xf1a4c4]])orb(g,c as number,x as number,.32,z as number,.11);
 return g;
}

/** 광장 작은 기부함(2026-11-26): 나무 상자 + 하트 투입구 + 베리. 모두의 합계가 목표를 넘을 때마다 userData.goal 0~3 장식이 하나씩 보여요. */
export function donationBoxModel(){
 const g=new T.Group(),wood=VILLAGE_ART.wood,dark=0x6e4a32,cream=VILLAGE_ART.cream,gold=0xe8b84d,berry=VILLAGE_ART.berry,leaf=VILLAGE_ART.leaf,stone=0xb3ab98;
 const lawn=piece(g,VILLAGE_ART.grass,new T.CylinderGeometry(1.3,1.4,.16,12),0,.08,0);lawn.receiveShadow=true;
 for(const [x,z,r] of [[-.7,.4,.3],[.68,.32,.26],[.1,-.62,.28]])orb(g,stone,x,.26,z,r,.7);
 block(g,dark,0,.42,0,1.2,.22,.9);
 block(g,wood,0,.95,0,1.05,.86,.78);
 for(const y of [.62,1.3])block(g,gold,0,y,0,1.1,.08,.83);
 for(const x of [-.5,.5])block(g,dark,x,.95,.4,.1,.86,.06);
 const lid=block(g,wood,0,1.47,0,1.15,.18,.88);lid.rotation.x=-.04;
 block(g,dark,0,1.57,.05,.5,.05,.14);
 for(const side of [-1,1])orb(g,berry,side*.1,1.02,.4,.13,.9).scale.z=.35;
 const tip=block(g,berry,0,.95,.4,.2,.2,.05);tip.rotation.z=Math.PI/4;
 orb(g,berry,0,1.82,0,.22);orb(g,0xc44d6d,.08,1.88,.15,.05);
 for(const r of [-.6,.6]){const l=orb(g,leaf,r*.25,2.02,0,.12,.4);l.rotation.z=r;}
 const goal=(i:number)=>{const d=new T.Group();d.userData.goal=i;d.visible=false;g.add(d);return d;};
 const flowers=goal(0);for(let i=0;i<10;i++){const a=i/10*Math.PI*2;orb(flowers,[0xf4a6c0,0xfff1a8,0xb9d8ff][i%3],Math.cos(a)*1.15,.28,Math.sin(a)*1.15,.12);orb(flowers,leaf,Math.cos(a)*1.15,.18,Math.sin(a)*1.15,.1,.5);}
 const lamps=goal(1);for(const x of [-1.05,1.05]){piece(lamps,dark,new T.CylinderGeometry(.04,.05,1.4,6),x,.85,-.35);const glow=orb(lamps,0xfff2b0,x,1.62,-.35,.16);(glow.material as T.MeshStandardMaterial).emissive=new T.Color(0x8a6a10);}
 const flag=goal(2);piece(flag,dark,new T.CylinderGeometry(.04,.05,2.4,6),-.85,1.3,.45);
 for(const [i,c] of [0xe86a6a,0xf2b24c,0xf2e35c,0x7cc47a,0x6aa5e8].entries())block(flag,c,-.55,2.35-i*.14,.45,.56,.14,.03);
 const wreath=goal(3);for(let i=0;i<12;i++){const a=i/12*Math.PI*2;orb(wreath,i%2?berry:leaf,Math.cos(a)*.55,1.82+Math.sin(a)*.08,Math.sin(a)*.55,.1);}
 const path=goal(4);for(let i=0;i<16;i++){const x=(i%2?1:-1)*1.4,z=1+Math.floor(i/2)*.35;const flower=orb(path,0xffd985,x,.18,z,.12);(flower.material as T.MeshStandardMaterial).emissive=new T.Color(0x665522);}
 const rainbow=goal(5);for(let i=0;i<5;i++){const arc=piece(rainbow,[0xf07886,0xf6b763,0xf3dc7d,0x90c995,0x8cbdeb][i],new T.TorusGeometry(1.5+i*.11,.05,6,32,Math.PI),0,2.7,-.5);arc.rotation.z=0;}for(const x of [-1.9,1.9])orb(rainbow,0xffdf75,x,3.2,-.5,.18);
 return g;
}

/** Toy-like village finance facilities. Their large props explain their role without a house silhouette. */
export function financeStallModel(bank=false){
 const g=new T.Group(),cream=0xffefd3,trim=0xf8d89f,wood=0x94634c,gold=0xe5b85c,mint=0x72a59a,navy=0x345b61;
 g.name=bank?'berry-bank-branch':'forest-stock-exchange';
 const group=(name:string)=>{const a=new T.Group();a.name=name;g.add(a);return a;};
 const rounded=(parent:T.Object3D,c:number,x:number,y:number,z:number,w:number,h:number,d:number,r=.16)=>{
  const s=new T.Shape(),l=-w/2,b=-h/2;r=Math.min(r,w/2,h/2);
  s.moveTo(l+r,b);s.lineTo(l+w-r,b);s.quadraticCurveTo(l+w,b,l+w,b+r);s.lineTo(l+w,b+h-r);s.quadraticCurveTo(l+w,b+h,l+w-r,b+h);s.lineTo(l+r,b+h);s.quadraticCurveTo(l,b+h,l,b+h-r);s.lineTo(l,b+r);s.quadraticCurveTo(l,b,l+r,b);
  const geo=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:.035,bevelThickness:.035,bevelSegments:1,curveSegments:4});geo.translate(0,0,-d/2);return piece(parent,c,geo,x,y,z);
 };
 const disc=(parent:T.Object3D,c:number,x:number,y:number,z:number,r:number,d=.08)=>{const m=piece(parent,c,new T.CylinderGeometry(r,r,d,24),x,y,z);m.rotation.x=Math.PI/2;return m;};
 const ring=(parent:T.Object3D,c:number,x:number,y:number,z:number,r:number,t=.06)=>piece(parent,c,new T.TorusGeometry(r,t,6,28),x,y,z);
 const line=(parent:T.Object3D,c:number,x1:number,y1:number,x2:number,y2:number,z:number,t=.06)=>{const dx=x2-x1,dy=y2-y1,m=block(parent,c,(x1+x2)/2,(y1+y2)/2,z,Math.hypot(dx,dy),t,.06);m.rotation.z=Math.atan2(dy,dx);return m;};
 const coin=(parent:T.Object3D,x:number,y:number,z:number,r=.25)=>{disc(parent,gold,x,y,z,r);ring(parent,0xffe3a0,x,y,z+.05,r*.78,.025);disc(parent,0xe99768,x,y,z+.065,r*.38,.025);};
 const berry=(parent:T.Object3D,x:number,y:number,z:number,r=.2)=>{for(const side of [-1,1]){const m=orb(parent,side<0?0xe98190:0xcf697f,x+side*r*.47,y,z,r);m.scale.z=.45;}const leaf=orb(parent,0x7da777,x,y+r*.95,z,r*.8,.36);leaf.rotation.z=.4;};
 const plant=(x:number,z:number)=>{post(g,0xe8ba84,x,.48,z,.23,.4);orb(g,0x83aa78,x,.81,z,.31,.75);};
 const base=group('rounded-stone-plinth');rounded(base,0xc7bca6,0,.16,0,5.35,.3,3.85,.15);rounded(base,cream,0,.33,0,5.15,.15,3.65,.07);
 for(let i=0;i<3;i++)rounded(base,i%2?0xe4d7bb:0xcfc3a9,0,.07+i*.1,2.37-i*.21,1.85,.12,.8,.05);
 if(bank){
  const body=group('bank-civic-facade');rounded(body,0xf1dbb8,0,1.92,0,4.65,3.12,3.18,.3);
  for(const y of [.68,2.95])rounded(body,cream,0,y,1.64,4.78,.18,.18,.08);
  for(const side of [-1,1]){
   const x=side*2.06;post(body,cream,x,1.78,1.77,.18,2.55);post(body,trim,x,.57,1.77,.28,.18);post(body,trim,x,3.04,1.77,.28,.2);
   rounded(body,0xe1c8a3,side*2.34,1.75,-.15,.12,1.45,1.3,.06);
  }
  const roof=group('mint-mansard-roof');rounded(roof,cream,0,3.38,0,5.15,.3,3.7,.14);rounded(roof,mint,0,3.7,-.05,4.95,.43,3.55,.2);rounded(roof,0x548c83,0,4.03,-.05,4.27,.3,2.93,.15);
  post(roof,gold,0,4.24,-.12,.88,.15);const dome=piece(roof,mint,new T.SphereGeometry(.88,20,8,0,Math.PI*2,0,Math.PI/2),0,4.3,-.12);dome.scale.y=.65;
  const emblem=group('berry-currency-emblem');disc(emblem,gold,0,4.86,.78,.55,.12);ring(emblem,0xffe5a8,0,4.86,.86,.45,.045);berry(emblem,0,4.82,.96,.24);
  const vault=group('round-vault-door');disc(vault,0xb99b75,0,1.47,1.77,.9,.18);disc(vault,navy,0,1.47,1.9,.75,.12);ring(vault,gold,0,1.47,1.99,.77,.07);ring(vault,0x9bc3bd,0,1.47,2.0,.62,.035);
  for(let i=0;i<8;i++){const a=i*Math.PI/4;disc(vault,gold,Math.cos(a)*.69,1.47+Math.sin(a)*.69,2.06,.035,.035);}
  disc(vault,gold,0,1.47,2.09,.14,.09);for(let i=0;i<3;i++){const a=i*Math.PI*2/3;line(vault,gold,0,1.47,Math.cos(a)*.37,1.47+Math.sin(a)*.37,2.13,.07);}
  for(const y of [1.04,1.85])rounded(vault,gold,-.77,y,2.01,.14,.16,.16,.04);
  const teller=group('passbook-teller-window');rounded(teller,wood,-1.36,1.78,1.75,.86,1.3,.15,.18);rounded(teller,0xb6d5cb,-1.36,1.85,1.85,.65,.95,.08,.12);block(teller,cream,-1.36,1.85,1.93,.045,.95,.05);rounded(teller,wood,-1.36,1.12,1.96,1.1,.16,.52,.07);
  const passbook=rounded(teller,mint,-1.51,1.3,2.03,.31,.12,.4,.035);passbook.rotation.z=.12;rounded(teller,cream,-1.5,1.37,2.03,.24,.035,.34,.02);coin(teller,-1.13,1.35,2.08,.12);
  const atm=group('cash-machine');rounded(atm,mint,1.36,1.29,1.94,.86,1.66,.52,.16);rounded(atm,cream,1.36,1.66,2.23,.64,.7,.06,.08);rounded(atm,navy,1.36,1.78,2.28,.48,.35,.04,.04);coin(atm,1.36,1.79,2.33,.105);rounded(atm,navy,1.36,1.2,2.26,.47,.085,.04,.025);
  for(const x of [1.2,1.36,1.52])disc(atm,gold,x,1.43,2.29,.04,.03);rounded(atm,0xffe2a8,1.36,.88,2.26,.44,.22,.05,.035);
  for(const side of [-1,1])plant(side*2.27,2.02);
 }else{
  const hall=group('exchange-market-hall');rounded(hall,0xe5c3a6,0,1.98,0,4.7,3.22,3.2,.28);
  for(const x of [-2.12,2.12]){rounded(hall,wood,x,1.9,1.72,.2,3.05,.2,.07);rounded(hall,gold,x,3.3,1.74,.35,.18,.28,.06);}
  const roof=group('copper-trading-roof');rounded(roof,cream,0,3.58,0,5.15,.27,3.75,.12);rounded(roof,0xc48c6b,0,3.88,-.08,4.98,.42,3.6,.2);rounded(roof,0xa56f59,0,4.19,-.08,4.2,.28,2.88,.12);
  const board=group('three-shop-quote-board');rounded(board,wood,0,2.65,1.8,4.05,1.62,.25,.14);rounded(board,gold,0,2.65,1.96,3.84,1.42,.1,.09);rounded(board,navy,0,2.65,2.03,3.62,1.21,.06,.06);
  // Decorative trend lines identify a market board; no invented live prices are displayed.
  for(let i=0;i<3;i++){
   const y=3.04-i*.4,c=[0xffd587,0xe6afc5,0xadd3b2][i];disc(board,c,-1.43,y,2.1,.115,.04);block(board,0xa7c4bd,-.99,y,2.11,.39,.055,.035);
   const heights=[[.02,.1,-.04,.13,.04,.18],[.13,.04,.08,-.06,.03,-.08],[-.06,.04,.0,.1,.02,.15]][i];
   for(let j=0;j<heights.length-1;j++)line(board,c,-.56+j*.33,y+heights[j],-.56+(j+1)*.33,y+heights[j+1],2.12,.055);
   const arrow=new T.Shape();arrow.moveTo(-.1,-.09);arrow.lineTo(.1,-.09);arrow.lineTo(0,.1);arrow.closePath();const a=piece(board,c,new T.ShapeGeometry(arrow),1.5,y,2.13);if(i===1)a.rotation.z=Math.PI;
  }
  const counter=group('three-trading-windows');
  for(let i=0;i<3;i++){const x=(i-1)*1.23;rounded(counter,navy,x,1.23,1.79,1.06,.9,.12,.13);block(counter,cream,x,1.25,1.9,.045,.83,.05);rounded(counter,wood,x,.77,1.99,1.14,.16,.54,.07);coin(counter,x-.2,.98,2.1,.11);rounded(counter,[0xe8bd78,0xcf9aac,0x92b997][i],x+.16,.99,2.06,.3,.1,.34,.03);}
  const canopy=group('striped-trading-awning');for(let i=0;i<10;i++){const a=rounded(canopy,i%2?cream:mint,(i-4.5)*.4,1.95,2.12,.4,.12,.8,.055);a.rotation.x=.12;rounded(canopy,i%2?cream:mint,(i-4.5)*.4,1.83,2.53,.4,.22,.08,.08);}
  const crest=group('market-trend-emblem');rounded(crest,cream,0,4.96,.1,2.3,1.05,.26,.22);rounded(crest,navy,0,4.96,.27,2.08,.83,.1,.15);
  for(const [i,h]of [.22,.4,.62].entries())rounded(crest,[0xeac477,0xb2cd9b,0xe6a8b5][i],-.64+i*.35,4.68+h/2,.37,.22,h,.09,.04);
  line(crest,gold,.42,4.72,.85,5.16,.39,.09);line(crest,gold,.85,5.16,.55,5.13,.39,.07);line(crest,gold,.85,5.16,.84,4.87,.39,.07);
  for(const side of [-1,1]){const flag=group('shop-pennant');post(flag,gold,side*2.18,4.48,.1,.045,1.4);const s=new T.Shape();s.moveTo(0,0);s.lineTo(side*.42,-.12);s.lineTo(0,-.4);s.closePath();piece(flag,side<0?0x9dbba2:0xe1b0b1,new T.ShapeGeometry(s),side*2.18,5.12,.1);}
  for(const side of [-1,1])plant(side*2.28,2.02);
 }
 // Tall arched side windows and a planter keep the public-building walls warm at oblique camera angles.
 for(const side of [-1,1]){const w=new T.Group();w.position.set(side*2.37,1.98,-.22);w.rotation.y=side*Math.PI/2;g.add(w);rounded(w,cream,0,0,0,1.05,1.62,.12,.35);rounded(w,bank?0xb8d4cb:0xc6d6bd,0,0,.09,.8,1.35,.06,.28);block(w,wood,0,0,.15,.055,1.34,.05);block(w,wood,0,-.15,.15,.79,.055,.05);rounded(w,wood,0,-.87,.14,1.2,.16,.39,.06);for(const x of [-.32,0,.32])orb(w,0x88ab78,x,-.75,.25,.16,.7);}
 return g;
}
