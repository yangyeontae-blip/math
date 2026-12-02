import * as T from 'three';
import { storybookMaterial } from './storybook-art';

/** Shared architectural language. Pure scenery: no rewards, storage or interactions. */
export const VILLAGE_ART = { grass:0xc6d99c, earth:0x9bb778, cream:0xf4e6c8, edge:0xd3bb94, wood:0x997151, mint:0x659d91, trim:0xfff4d9, leaf:0x76a866, berry:0xe36685 };
const mats=new Map<number,T.MeshStandardMaterial>();
function piece(g:T.Object3D,c:number,geo:T.BufferGeometry,x:number,y:number,z:number){
 if(!mats.has(c))mats.set(c,c===VILLAGE_ART.wood?storybookMaterial('wood',c):new T.MeshStandardMaterial({color:c,roughness:.92,flatShading:true}));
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
  const crown=orb(g,i%2?0x6f9e61:a.leaf,x+lean*(y-2),y,z,r,shape===1?1.12:shape===2?.9:1);crown.rotation.y=i*.7;
 }
 orb(g,0x97bd76,-.45+lean,3.65,.25,.65);orb(g,0xb1cd83,.65,3.1,.65,.57);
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
 const a=VILLAGE_ART;block(g,a.edge,x,.035,z,width+.24,.07,length+.24);block(g,a.cream,x,.08,z,width,.08,length);
 // Broad paving stones rather than dense geometric noise.
 for(let row=0;row<Math.floor(length/1.4);row++)for(let col=0;col<Math.floor(width/1.45);col++){
  const px=x-width/2+.73+col*1.45,pz=z-length/2+.7+row*1.4;
  block(g,(row+col)%3===0?0xefdfbf:0xf8ecd5,px,.127,pz,1.35,.015,1.28);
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
 const disc=piece(g,a.edge,new T.CylinderGeometry(7.8,7.8,.12,64),0,.06,2);
 disc.receiveShadow=true;piece(g,a.cream,new T.CylinderGeometry(7.55,7.55,.09,64),0,.16,2);
 for(let i=0;i<40;i++){const angle=i*Math.PI/20;const stone=block(g,i%2?a.trim:a.edge,Math.cos(angle)*7.6,.23,2+Math.sin(angle)*7.6,.78,.12,.3);stone.rotation.y=-angle+Math.PI/2;}
 // Inset arcs provide paving detail without obscuring navigation.
 for(const r of [3.4,5.5]){const ring=piece(g,0xe3d0ab,new T.TorusGeometry(r,.025,4,64),0,.215,2);ring.rotation.x=Math.PI/2;ring.castShadow=false;}
 for(const [x,z,angle]of PLAZA_BENCHES){gardenBench(g,x,z,angle);flowerBed(g,x,z-1.15,3);}
 for(const [x,z]of [[-6,8],[6,8],[-10,-7],[10,-8]])gardenLamp(g,x,z);
 for(const [x,z,len,angle]of [[-5,-8.5,3.6,0],[5,-8.5,3.6,0],[-13,6,3.2,0],[12,2,3.2,0],[-5,12,2.4,0],[5,12,2.4,0]])flowerBed(g,x,z,len,angle);
 return g;
}
/** 광장의 연꽃 호수(장식 전용). 가운데가 (0,0)이고, 물 판정과 같은 둥근 사각형 모양이에요. */
export function lotusLake(halfX:number,halfZ:number,corner:number){
 const g=new T.Group();
 const shape=(hx:number,hz:number,r:number)=>{const s=new T.Shape();s.moveTo(-hx+r,-hz);s.lineTo(hx-r,-hz);s.quadraticCurveTo(hx,-hz,hx,-hz+r);s.lineTo(hx,hz-r);s.quadraticCurveTo(hx,hz,hx-r,hz);s.lineTo(-hx+r,hz);s.quadraticCurveTo(-hx,hz,-hx,hz-r);s.lineTo(-hx,-hz+r);s.quadraticCurveTo(-hx,-hz,-hx+r,-hz);return s;};
 const flat=(hx:number,hz:number,r:number,c:number,y:number)=>{const m=piece(g,c,new T.ShapeGeometry(shape(hx,hz,Math.max(.2,r)),12),0,y,0);m.rotation.x=-Math.PI/2;m.castShadow=false;return m;};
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
 const cap=piece(g,0x447e72,new T.ConeGeometry(1.5,1.65,4),3.2,8,-1);cap.rotation.y=Math.PI/4;orb(g,0xe3bf70,3.2,8.95,-1,.18);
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
 block(g,a.wood,0,-.35,0,19,.7,15);block(g,0xf1e3c3,0,.025,0,18,.05,14);
 for(let i=0;i<22;i++)block(g,i%3?0xdac29a:0xcdb089,-8.55+i*.8,.065,0,.76,.03,13.7);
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

/** 2026-11-21 물약 공방: 돌 기초·반목조 벽·이끼 지붕·가마솥(Codex 시안 색). 문은 +z 쪽이에요. */
export function potionWorkshopModel(){
 const g=new T.Group(),stone=0xa69f8c,beam=0x654b3e,plaster=0xf4ebdd,slate=0x71858e,moss=0x91a77a,copper=0xc98862,mint=0x8fd6be,gold=0xf3d58b;
 block(g,VILLAGE_ART.edge,0,.15,0,4.9,.3,4.3);
 block(g,stone,0,.62,0,4,.9,3.4);
 block(g,plaster,0,1.9,0,3.9,1.75,3.3);
 // 앞면 반목조: 세로 기둥, 가로 띠, 사선 버팀대.
 for(const x of [-1.9,-.45,1.9])block(g,beam,x,1.9,1.68,.16,1.8,.1);
 for(const y of [1.07,2.72])block(g,beam,0,y,1.68,3.95,.14,.1);
 for(const side of [-1,1]){const brace=block(g,beam,side*1.2,1.95,1.7,.12,1.45,.08);brace.rotation.z=side*.55;}
 // 옆면 반목조: 모서리 기둥과 가로 띠, 가운데 기둥.
 for(const x of [-1.96,1.96]){for(const z of [-1.62,0,1.62])block(g,beam,x,1.9,z,.1,1.8,.16);for(const y of [1.07,2.72])block(g,beam,x,y,0,.1,.14,3.32);}
 // 가파른 슬레이트 지붕과 이끼, 앞쪽 박공.
 for(const side of [-1,1]){const half=block(g,slate,0,3.55,side*1.05,4.5,.22,2.55);half.rotation.x=side*.72;}
 block(g,beam,0,4.36,0,4.6,.16,.18);
 // 앞뒤 박공: 세운 삼각기둥(밑변은 벽 위, 꼭짓점은 용마루 아래).
 const tri=new T.Shape();tri.moveTo(-1.66,0);tri.lineTo(1.66,0);tri.lineTo(0,1.55);tri.closePath();
 const gableGeo=new T.ExtrudeGeometry(tri,{depth:.12,bevelEnabled:false});gableGeo.translate(0,0,-.06);
 for(const side of [-1,1]){const gable=piece(g,plaster,gableGeo,side*1.9,2.77,0);gable.rotation.y=Math.PI/2;block(g,beam,side*1.97,3.25,0,.06,.95,.12);}
 for(const [x,z] of [[-1.4,.7],[.9,1.2],[1.6,-.5],[-.3,-1.1],[.2,.2]])orb(g,moss,x,3.75+Math.abs(z)*-.25,z,.32,.35);
 // 굴뚝과 민트빛 김.
 block(g,stone,-1.35,3.7,-.75,.72,2.4,.72);block(g,0x8f8878,-1.35,4.95,-.75,.86,.16,.86);
 for(const [i,y] of [4.0,5.5,5.95,6.4].entries())if(i)orb(g,mint,-1.35+i*.12,y,-.75,.26-i*.03,.8);
 // 둥근 나무문, 등불 두 개.
 block(g,stone,-.45,1.2,1.72,1.15,1.95,.12);block(g,beam,-.45,1.15,1.8,.82,1.7,.1);orb(g,beam,-.45,2,1.8,.41,1).scale.z=.25;
 orb(g,0x3a3330,-.2,1.15,1.88,.07);
 for(const x of [-1.2,.3]){post(g,0x3a3330,x,2.05,1.86,.03,.3);orb(g,gold,x,1.8,1.9,.13,1.3);}
 // 물약 병이 반짝이는 큰 창.
 block(g,beam,1.15,1.95,1.75,1.2,1.1,.1);block(g,0xffe6a6,1.15,1.95,1.79,1,.92,.04);
 for(const [i,x] of [.8,1.05,1.3,1.5].entries())orb(g,i%2?gold:mint,x,1.75+(i%2)*.4,1.84,.11,1.2);
 block(g,beam,1.15,1.95,1.82,.06,.92,.04);block(g,beam,1.15,1.95,1.82,1,.06,.04);
 // 처마 밑 약초 다발(세이지·라벤더).
 for(const [i,x] of [.4,.8,1.2,1.6].entries()){post(g,0x8a6a4c,x,2.98,1.95,.02,.25);orb(g,i%2?0x9b86c4:moss,x,2.72,1.95,.12,1.6);}
 // 걸린 간판: 물약병 그림.
 post(g,beam,-2.25,2.95,1.6,.06,.9).rotation.z=Math.PI/2;block(g,beam,-2.55,2.4,1.6,.7,.6,.08);orb(g,mint,-2.55,2.36,1.66,.16,1.1);block(g,0xd9e4dc,-2.55,2.58,1.66,.07,.14,.04);
 // 바깥 가마솥과 돌 화덕, 나무통.
 const hearth=post(g,stone,1.75,.3,2.75,.62,.6);hearth.scale.set(1,1,.9);orb(g,0xf29a4a,1.75,.34,3.32,.14,.8);
 const pot=orb(g,copper,1.75,.95,2.75,.55,.8);pot.scale.x=1.05;orb(g,mint,1.75,1.28,2.75,.42,.18);
 for(const [x,z] of [[1.6,2.7],[1.9,2.85]])orb(g,0xd9fbef,x,1.4,z,.07);
 const barrel=post(g,0x8a6343,-2.05,.55,2.35,.36,.85);barrel.rotation.y=.4;post(g,0x5c4a3e,-2.05,.55,2.35,.38,.08);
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

/** Permanent woodland finance houses, facing the entrance lane (+z). No animated lights. */
export function financeStallModel(bank=false){
 const g=new T.Group(),wood=VILLAGE_ART.wood,beam=0x79583f,cream=0xf6e8ca,stone=0xb3ad97,gold=0xe4bd72;
 const roof=bank?0x709582:0xa67c60,roofLight=bank?0x9db39a:0xc3a078,leaf=0x8da977;
 g.name=bank?'berry-bank-cottage':'forest-exchange-house';
 const group=(name:string)=>{const a=new T.Group();a.name=name;g.add(a);return a;};
 const between=(parent:T.Object3D,c:number,a:T.Vector3,b:T.Vector3,r=.055)=>{const v=b.clone().sub(a),m=piece(parent,c,new T.CylinderGeometry(r,r,v.length(),6),0,0,0);m.position.copy(a).add(b).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return m;};
 const glow=new T.MeshStandardMaterial({color:0xffe7aa,roughness:.7,emissive:0x9e7035,emissiveIntensity:.17});
 const roundWindow=(parent:T.Group,x:number,y:number,z:number,r:number)=>{
  const pane=piece(parent,0xffe7aa,new T.CircleGeometry(r,20),x,y,z);pane.material=glow;
  piece(parent,cream,new T.TorusGeometry(r+.035,.065,6,24),x,y,z+.025);
  block(parent,beam,x,y,z+.06,r*2,.055,.06);block(parent,beam,x,y,z+.06,.055,r*2,.06);
 };
 const foundation=group('stone-foundation');
 block(foundation,stone,0,.16,0,4.65,.32,3.5);block(foundation,cream,0,.34,0,4.4,.13,3.22);
 for(let i=0;i<6;i++)block(foundation,i%2?0xc6bda5:0xa8a38e,(i-2.5)*.72,.22,1.77,.65,.24,.12);
 const house=group('enclosed-house');
 block(house,cream,0,1.73,0,4.2,2.75,3);block(house,0xe2d0ac,0,.58,0,4.27,.22,3.07);
 for(const x of [-2.04,2.04])for(const z of [-1.44,1.44])block(house,wood,x,1.78,z,.18,2.95,.18);
 for(const y of [1.1,3.05])block(house,wood,0,y,1.56,4.35,.15,.16);
 const triangle=new T.Shape();triangle.moveTo(-2.1,0);triangle.lineTo(2.1,0);triangle.lineTo(0,1.45);triangle.closePath();
 const gable=new T.ExtrudeGeometry(triangle,{depth:.12,bevelEnabled:false});gable.translate(0,0,-.06);
 for(const z of [-1.48,1.48])piece(house,cream,gable,0,3.04,z);
 const top=group('tiled-roof');
 for(const side of [-1,1]){
  const half=block(top,roof,side*1.19,3.84,0,2.85,.2,3.85);half.rotation.z=-side*.51;
  for(let i=0;i<5;i++)block(top,i%2?roofLight:roof,side*(.22+i*.47),4.47-i*.263,0,.065,.065,3.94);
  between(top,beam,new T.Vector3(side*2.43,3.15,1.96),new T.Vector3(0,4.55,1.96),.085);
 }
 const ridge=piece(top,roofLight,new T.CylinderGeometry(.11,.11,4,8),0,4.56,0);ridge.rotation.x=Math.PI/2;
 // Arched door, round windows and planted sills make both buildings recognisable at game scale.
 const front=group('front-porch'),door=new T.Shape();door.moveTo(-.48,0);door.lineTo(.48,0);door.lineTo(.48,1.46);door.absarc(0,1.46,.48,0,Math.PI,false);door.closePath();
 piece(front,bank?0x709582:0x9f7855,new T.ExtrudeGeometry(door,{depth:.08,bevelEnabled:false}),0,.36,1.55);
 for(const x of [-.55,.55])block(front,beam,x,1.08,1.65,.12,1.5,.14);
 piece(front,beam,new T.TorusGeometry(.55,.065,6,20,Math.PI),0,1.82,1.65);
 for(const x of [-.29,0,.29])block(front,roofLight,x,.83,1.65,.035,.82,.035);
 roundWindow(front,0,1.85,1.68,.235);orb(front,gold,.29,1.12,1.74,.065);
 for(const x of [-1.38,1.38]){
  roundWindow(front,x,1.98,1.58,.43);block(front,wood,x,1.43,1.67,1.08,.14,.28);
  for(const side of [-1,1]){block(front,roof,x+side*.55,1.98,1.6,.16,.98,.1);block(front,roofLight,x+side*.55,1.77,1.67,.18,.055,.035);}
 }
 for(let i=0;i<3;i++)block(front,i%2?0xcfc2a5:stone,0,.06+i*.1,2.32-i*.21,1.72,.12,.72);
 // A short porch roof and lanterns are modeled scenery, not extra point lights.
 for(const side of [-1,1]){const cap=block(front,roof,side*.45,2.88,1.93,1.04,.12,.84);cap.rotation.z=-side*.27;between(front,wood,new T.Vector3(side*.8,2.5,1.65),new T.Vector3(side*.8,2.82,2.15),.04);}
 for(const x of [-.86,.86]){block(front,beam,x,2.25,1.81,.07,.32,.08);const lamp=orb(front,gold,x,2.08,1.86,.105,1.35);lamp.material=glow;block(front,beam,x,2.23,1.86,.2,.055,.19);}
 for(const x of [-1.87,1.87]){
  piece(front,0xb48662,new T.CylinderGeometry(.23,.17,.36,10),x,.51,1.98);
  orb(front,leaf,x,.83,1.98,.28,.7);for(const d of [-.13,.13])orb(front,bank?0xf4dfad:0xe8b1a6,x+d,.91,2.02,.09);
 }
 const sideWindows=group('side-windows');
 for(const side of [-1,1]){const frame=new T.Group();frame.position.set(side*2.12,1.96,-.32);frame.rotation.y=side*Math.PI/2;sideWindows.add(frame);roundWindow(frame,0,0,0,.46);}
 const sign=group(bank?'acorn-sign':'market-news-sign');
 block(sign,wood,-2.28,2.95,1.34,.7,.1,.12);for(const x of [-2.52,-2.18])block(sign,beam,x,2.69,1.35,.025,.35,.025);
 const plaque=piece(sign,gold,new T.CylinderGeometry(.43,.43,.12,20),-2.35,2.38,1.35);plaque.rotation.x=Math.PI/2;
 const face=piece(sign,cream,new T.CylinderGeometry(.37,.37,.13,20),-2.35,2.38,1.38);face.rotation.x=Math.PI/2;
 if(bank){
  const nut=orb(sign,0xbf925a,-2.35,2.33,1.49,.2,1.1);nut.scale.z=.35;
  const cap=orb(sign,beam,-2.35,2.48,1.5,.23,.48);cap.scale.z=.4;block(sign,beam,-2.35,2.65,1.49,.045,.14,.05);
  const crown=group('acorn-roof-crest');orb(crown,gold,0,4.92,0,.26,1.1);orb(crown,beam,0,5.1,0,.3,.45);block(crown,beam,0,5.3,0,.065,.22,.065);
  for(const side of [-1,1]){const l=orb(crown,leaf,side*.3,5.19,0,.22,.4);l.rotation.z=side*.5;}
  roundWindow(house,0,3.6,1.6,.35);
 }else{
  for(const [i,c]of [0xc69a60,0x7f9b77,0xb1a0bf].entries()){block(sign,c,-2.54+i*.19,2.34+i*.04,1.5,.12,.25+i*.06,.045);}
  const turret=group('exchange-clock-tower');block(turret,cream,0,4.95,-.26,1.05,.96,1.05);
  for(const x of [-.49,.49])block(turret,wood,x,4.96,.3,.09,.96,.1);
  const cap=piece(turret,roof,new T.ConeGeometry(.98,.72,4),0,5.78,-.26);cap.rotation.y=Math.PI/4;
  const clock=piece(turret,cream,new T.CircleGeometry(.29,20),0,5.05,.29);clock.material=glow;
  piece(turret,gold,new T.TorusGeometry(.31,.04,6,20),0,5.05,.31);block(turret,beam,0,5.12,.34,.035,.18,.03);const hand=block(turret,beam,.075,5.04,.35,.17,.035,.03);hand.rotation.z=.2;
  const news=group('exchange-bulletin');news.position.set(2.14,1.87,-.2);news.rotation.y=Math.PI/2;block(news,wood,0,0,0,1,.95,.1);block(news,0xf9f0d6,0,0,.07,.85,.79,.04);
  for(const [i,c]of [0xd0dcb4,0xedd4a5,0xd6d9e0].entries())block(news,c,(i-1)*.23,(i%2)*.15-.08,.11,.2,.4,.025);
 }
 return g;
}
