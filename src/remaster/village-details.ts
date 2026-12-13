import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/**
 * 베리숲 2.0 환경 리마스터(광장·집) 공용 도구.
 * - 그림 자산은 public/art/remaster/ 의 확정 파일명으로 불러오고, 없으면 캔버스 그림(폴백)을 그대로 써요.
 * - 문서(DOM)가 없는 시험 환경에서는 텍스처를 만들지 않아요(모델 모양만 만들어요).
 * - 움직이는 조각은 userData.remasterFx 표시가 있는 묶음에 따로 담아, 정적 장식 병합(mergeStaticScenery)과 섞이지 않게 해요.
 */
export const ENV_REMASTER = true;
export const REMASTER_PALETTE = { paper:0xfff3d8, forest:0x568b62, sprout:0xa9cf73, berry:0xe9788b, lake:0x67c5c3, gold:0xf2be58, crayon:0x624739, dusk:0x7567ad } as const;

const hasDom = () => typeof document !== 'undefined' && typeof document.createElement === 'function';
export const reducedMotion = () => !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

// ---------- 공유 재질 ----------
const solid = new Map<string, T.MeshStandardMaterial>();
/** 평면 음영 수채 재질(공유, 지우지 않음). */
export function paint(color:number, opts:{rough?:number;flat?:boolean;emissive?:number;emissiveIntensity?:number}={}){
 const key=[color,opts.rough??.9,opts.flat??true,opts.emissive??0,opts.emissiveIntensity??0].join('/');
 let m=solid.get(key);
 if(!m){m=new T.MeshStandardMaterial({color,roughness:opts.rough??.9,flatShading:opts.flat??true,emissive:opts.emissive??0,emissiveIntensity:opts.emissiveIntensity??0});m.userData.sharedStorybookAsset=true;solid.set(key,m);}
 return m;
}
let outlineMaterial:T.MeshBasicMaterial|null=null;
/** 크레용 갈색 윤곽선(뒤집힌 껍질) 재질. */
export function crayonOutline(){
 if(!outlineMaterial){outlineMaterial=new T.MeshBasicMaterial({color:REMASTER_PALETTE.crayon,side:T.BackSide});outlineMaterial.userData.sharedStorybookAsset=true;}
 return outlineMaterial;
}

let vertexMaterial:T.MeshStandardMaterial|null=null;
/** 꼭짓점 색 재질(흰 바탕). 겨울 장식이 재질 색을 바꿔도 칠한 색이 남아요. */
export function vertexPaint(){if(!vertexMaterial){vertexMaterial=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.95,flatShading:true});vertexMaterial.userData.sharedStorybookAsset=true;}return vertexMaterial;}

// ---------- 그림 자산 + 폴백 ----------
const textures = new Map<string, T.Texture>();
/**
 * public/art/remaster/<name> 을 불러와요. 불러오기 전과 실패 때는 draw()로 그린 캔버스를 보여 줘요.
 * DOM이 없으면 null(시험 환경).
 */
export function remasterTexture(name:string, size:[number,number], draw:(ctx:CanvasRenderingContext2D,w:number,h:number)=>void, repeat=false, load=true){
 if(!hasDom())return null;
 const cached=textures.get(name);if(cached)return cached;
 const canvas=document.createElement('canvas');canvas.width=size[0];canvas.height=size[1];
 const ctx=canvas.getContext('2d');if(ctx)draw(ctx,size[0],size[1]);
 const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;texture.userData.sharedStorybookAsset=true;
 if(repeat)texture.wrapS=texture.wrapT=T.RepeatWrapping;
 textures.set(name,texture);
 if(load&&typeof Image!=='undefined'){
  const image=new Image();image.decoding='async';
  image.onload=()=>{texture.image=image;texture.needsUpdate=true;};
  image.src='./art/remaster/'+name;
 }
 return texture;
}
/** 작은 해시 난수(같은 그림이 늘 같은 모양). */
export const rand=(seed:number)=>{const s=Math.sin(seed*127.1+311.7)*43758.5453;return s-Math.floor(s);};

// ---------- 모양 도구 ----------
export function petalShape(width:number,length:number){
 const s=new T.Shape();s.moveTo(0,0);
 s.bezierCurveTo(width*.95,length*.22,width*.72,length*.86,0,length);
 s.bezierCurveTo(-width*.72,length*.86,-width*.95,length*.22,0,0);return s;
}
/** 꽃 외곽선(lobes개 꽃잎) 점들. */
export function flowerOutline(radius:number,lobes:number,depth=.18,steps=18){
 const pts:T.Vector2[]=[];const n=lobes*steps;
 for(let i=0;i<n;i++){const a=i/n*Math.PI*2,r=radius*(1-depth+depth*Math.pow(Math.abs(Math.cos(lobes*a/2)),.7));pts.push(new T.Vector2(Math.cos(a)*r,Math.sin(a)*r));}
 return pts;
}
export function flowerShape(radius:number,lobes:number,depth=.18,hole=0,steps=18){
 const s=new T.Shape(flowerOutline(radius,lobes,depth,steps));
 if(hole>0)s.holes.push(new T.Path(flowerOutline(radius*hole,lobes,depth,steps).reverse()));
 return s;
}
/** 바닥에 눕힌 모양 판(위를 봐요). */
export function flatShape(shape:T.Shape,material:T.Material,y:number,parent:T.Object3D,segments=10){
 const m=new T.Mesh(new T.ShapeGeometry(shape,segments),material);m.rotation.x=-Math.PI/2;m.position.y=y;m.receiveShadow=true;parent.add(m);return m;
}

/** 여러 조각의 겉면을 노멀 방향으로 조금 부풀린 크레용 윤곽선 한 덩어리(그리기 1번). */
export function outlineFor(parts:T.Mesh[],thickness=.04,root?:T.Object3D){
 const list:T.BufferGeometry[]=[];
 const base=new T.Matrix4();if(root){root.updateMatrixWorld(true);base.copy(root.matrixWorld).invert();}
 for(const part of parts){
  part.updateWorldMatrix(true,false);
  let g=part.geometry.clone();if(g.index)g=g.toNonIndexed();
  for(const key of Object.keys(g.attributes))if(key!=='position'&&key!=='normal')g.deleteAttribute(key);
  if(!g.getAttribute('normal'))g.computeVertexNormals();
  g.applyMatrix4(new T.Matrix4().multiplyMatrices(base,part.matrixWorld));
  const p=g.getAttribute('position'),n=g.getAttribute('normal');
  for(let i=0;i<p.count;i++)p.setXYZ(i,p.getX(i)+n.getX(i)*thickness,p.getY(i)+n.getY(i)*thickness,p.getZ(i)+n.getZ(i)*thickness);
  list.push(g);
 }
 const merged=list.length?mergeGeometries(list):null;list.forEach(g=>g.dispose());
 if(!merged)return null;
 const mesh=new T.Mesh(merged,crayonOutline());mesh.name='crayon-outline';mesh.castShadow=false;mesh.receiveShadow=false;return mesh;
}

/** 움직임 묶음: 정적 병합에서 빠지고, 보일 때만 tick이 돌아요. */
export function fxGroup(name:string,tick:(time:number,dt:number,low:boolean)=>void){
 const g=new T.Group();g.name=name;g.userData.remasterFx=true;
 // 보이지 않는 작은 판 하나가 매 그림마다 tick을 불러요(그룹은 onBeforeRender가 없어서).
 const driver=new T.Mesh(new T.PlaneGeometry(.001,.001),new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));
 driver.frustumCulled=false;driver.renderOrder=-1;let last=-1;
 // 그래픽 가볍게(그림자 끔)일 때는 low=true로 알려 작은 입자를 줄여요.
 driver.onBeforeRender=(renderer)=>{const now=performance.now()/1000;const dt=last<0?0:Math.min(.1,now-last);if(now===last)return;last=now;tick(reducedMotion()?0:now,dt,!renderer.shadowMap.enabled);};
 g.add(driver);return g;
}

/** 정적 조각을 재질별로 합쳐 그리기 횟수를 줄여요(방은 world의 병합을 거치지 않아요). */
export function mergeByMaterial(src:T.Group){
 src.updateMatrixWorld(true);const out=new T.Group();out.name=src.name;
 const groups=new Map<string,{mat:T.Material;list:T.BufferGeometry[];cast:boolean}>();
 src.traverse(o=>{if(!(o instanceof T.Mesh)||o instanceof T.InstancedMesh)return;const mat=o.material as T.Material;let g=o.geometry.clone();
  const keep=['position','normal','uv',...((mat as T.MeshStandardMaterial).vertexColors?['color']:[])];for(const k of Object.keys(g.attributes))if(!keep.includes(k))g.deleteAttribute(k);if(!g.getAttribute('uv'))g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(g.getAttribute('position').count*2),2));
  if(g.index)g=g.toNonIndexed();g.applyMatrix4(o.matrixWorld);const key=mat.uuid+'|'+o.castShadow;const e=groups.get(key)??{mat,list:[],cast:o.castShadow};e.list.push(g);groups.set(key,e);});
 for(const {mat,list,cast} of groups.values()){const geo=mergeGeometries(list);list.forEach(g=>g.dispose());if(!geo)continue;const m=new T.Mesh(geo,mat);m.castShadow=cast;m.receiveShadow=true;out.add(m);}
 src.traverse(o=>{if(o instanceof T.Mesh&&!(o instanceof T.InstancedMesh))o.geometry.dispose();});
 for(const child of [...src.children])if(child instanceof T.InstancedMesh)out.add(child);
 return out;
}


// ---------- 광장: 꽃잎 포장 ----------
const PLAZA_CENTER={x:0,z:2},PLAZA_R=7.8,FOUNTAIN={x:-3,z:0};
function petalRosetteTexture(){
 return remasterTexture('plaza-petal-floor.png',[512,512],(c,w,h)=>{
  c.clearRect(0,0,w,h);c.translate(w/2,h/2);const R=w/2-6;
  const petal=(n:number,inner:number,outer:number,width:number,fill:string,rot:number)=>{for(let i=0;i<n;i++){c.save();c.rotate(i/n*Math.PI*2+rot);c.beginPath();c.moveTo(0,inner);c.bezierCurveTo(width,inner+(outer-inner)*.25,width*.8,inner+(outer-inner)*.9,0,outer);c.bezierCurveTo(-width*.8,inner+(outer-inner)*.9,-width,inner+(outer-inner)*.25,0,inner);c.fillStyle=fill;c.fill();c.lineWidth=5;c.strokeStyle='#a88a72';c.stroke();c.restore();}};
  c.fillStyle='#f6ead6';c.beginPath();c.arc(0,0,R,0,Math.PI*2);c.fill();c.lineWidth=6;c.strokeStyle='#a88a72';c.stroke();
  petal(10,R*.38,R*.98,R*.2,'#f6ead6',Math.PI/10);petal(10,R*.34,R*.86,R*.17,'#f0cdd1',0);petal(10,R*.3,R*.62,R*.1,'#f6ead6',Math.PI/10);
  c.fillStyle='#f6e3c4';c.beginPath();c.arc(0,0,R*.3,0,Math.PI*2);c.fill();
 });
}
function plazaFloorTexture(){
 return remasterTexture('plaza-paper-floor',[512,512],(c,w,h)=>{
  c.fillStyle='#f6e8c9';c.fillRect(0,0,w,h);
  // 수채 얼룩
  for(let i=0;i<140;i++){const x=rand(i)*w,y=rand(i+50)*h,r=18+rand(i+90)*60;const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,i%3?'rgba(236,214,174,.35)':'rgba(255,246,226,.5)');g.addColorStop(1,'rgba(236,214,174,0)');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);}
  // 가운데에서 퍼지는 꽃잎 줄눈
  c.translate(w/2,h/2);c.strokeStyle='rgba(150,112,80,.28)';c.lineWidth=2.2;
  for(const [count,inner,outer] of [[10,40,150],[20,150,250]] as const)for(let i=0;i<count;i++){c.save();c.rotate(i/count*Math.PI*2+(count===20?Math.PI/20:0));c.beginPath();c.moveTo(0,inner);c.bezierCurveTo(outer*.32,inner+(outer-inner)*.3,outer*.24,outer*.9,0,outer);c.bezierCurveTo(-outer*.24,outer*.9,-outer*.32,inner+(outer-inner)*.3,0,inner);c.stroke();c.restore();}
  c.setTransform(1,0,0,1,0,0);
  for(let i=0;i<900;i++){c.fillStyle=i%2?'rgba(98,71,57,.06)':'rgba(255,255,255,.18)';c.fillRect(rand(i+7)*w,rand(i+11)*h,2,1);}
 },false,false);
}
/**
 * 광장 바닥: 꽃 모양 외곽(10잎) + 분수 둘레 꽃잎 상감 + 목적지별 색 돌길 + 불규칙한 풀 가장자리.
 * 걷는 높이·충돌은 그대로(납작한 판만 놓아요).
 */
export function plazaPetalPaving(g:T.Object3D){
 const P=REMASTER_PALETTE,root=new T.Group();root.name='plaza-petal-paving';root.position.set(PLAZA_CENTER.x,0,PLAZA_CENTER.z);g.add(root);
 // 1) 꽃 모양 테두리(진한 돌) + 바닥(꽃잎 포장 그림)
 const rim=new T.Mesh(new T.ExtrudeGeometry(flowerShape(PLAZA_R+.35,10,.13),{depth:.14,bevelEnabled:false,curveSegments:4}),paint(0xcfb489));rim.rotation.x=-Math.PI/2;rim.position.y=.08;rim.receiveShadow=true;root.add(rim);
 const floorMat=new T.MeshStandardMaterial({color:0xffffff,roughness:.95});
 const tex=plazaFloorTexture();
 if(tex){floorMat.map=tex;}else floorMat.color.setHex(0xf3e3c2);
 floorMat.userData.sharedStorybookAsset=true;
 const floorGeo=new T.ShapeGeometry(flowerShape(PLAZA_R,10,.13),12);
 // 그림의 가운데가 분수 자리에 오도록 UV를 맞춰요(그림 한 장 = 지름 16칸).
 {const uv=floorGeo.getAttribute('uv'),pos=floorGeo.getAttribute('position');for(let i=0;i<pos.count;i++){const x=pos.getX(i)+PLAZA_CENTER.x,z=-pos.getY(i)+PLAZA_CENTER.z;uv.setXY(i,(x-FOUNTAIN.x)/16+.5,1-((z-FOUNTAIN.z)/16+.5));}}
 const floor=new T.Mesh(floorGeo,floorMat);floor.rotation.x=-Math.PI/2;floor.position.y=.225;floor.receiveShadow=true;root.add(floor);
 // 2) 분수 둘레 꽃잎 장미창(그림 plaza-petal-floor.png, 없으면 같은 구도의 캔버스 그림)
 //    흰 재질 + 그림이라 겨울 장식이 재질 색을 바꿔도 꽃잎 색이 남아요. alphaTest라 불투명 병합 대상이에요.
 const fx=FOUNTAIN.x-PLAZA_CENTER.x,fz=FOUNTAIN.z-PLAZA_CENTER.z;
 const rosetteMat=new T.MeshStandardMaterial({color:0xffffff,roughness:.95,alphaTest:.4});rosetteMat.userData.sharedStorybookAsset=true;
 const rosetteTex=petalRosetteTexture();if(rosetteTex)rosetteMat.map=rosetteTex;else rosetteMat.color.setHex(0xf3c9b8);
 const rosette=new T.Mesh(new T.CircleGeometry(4.5,48),rosetteMat);rosette.rotation.x=-Math.PI/2;rosette.position.set(fx,.236,fz);rosette.receiveShadow=true;root.add(rosette);
 // 분수 바로 둘레의 금빛 고리 돌
 const ring:T.Vector3[]=[];for(let i=0;i<30;i++){const a=i/30*Math.PI*2;ring.push(new T.Vector3(fx+Math.cos(a)*2.12,.24,fz+Math.sin(a)*2.12));}
 instancedStones(root,ring,0xe6c27a,.2,.13);
 // 3) 목적지별 돌판 띠(북=학교 금빛, 서=사냥·상점 연두, 남=수학숲 청록, 동=나의 집 분홍)
 //    끊긴 점 대신 이어 붙인 넓은 돌판 + 양옆 색 테두리. 색은 바닥과 어울리게 채도를 낮췄어요.
 const lanes:[number,number,number][]=[[0,-1,P.gold],[-1,0,P.sprout],[0,1,P.lake],[1,0,P.berry]];
 const slabs:Slab[]=[];
 for(const [dx,dz,color] of lanes){
  const face=new T.Color(color).lerp(new T.Color(P.paper),.55),edgeC=new T.Color(color).lerp(new T.Color(P.crayon),.12),rot=Math.atan2(dx,dz);
  for(let k=0;k<6;k++){const r=4.75+k*.6;slabs.push({x:dx*r,z:dz*r,rot,sx:1.6,sz:.55,color:k%2?face.clone().offsetHSL(0,0,-.03):face});}
  for(const side of [-1,1])slabs.push({x:dx*6.25+dz*side*.9,z:dz*6.25-dx*side*.9,rot,sx:.2,sz:3.6,color:edgeC});
 }
 instancedSlabs(root,slabs);
 // 4) 꽃 외곽을 따라 둥근 테 돌 + 불규칙한 풀 무더기
 const edge:T.Vector3[]=[],tufts:T.Vector3[]=[];
 const outline=flowerOutline(PLAZA_R+.12,10,.13,8);
 const onLane=(x:number,z:number)=>{const wx=x+PLAZA_CENTER.x,wz=z+PLAZA_CENTER.z;return Math.abs(wx)<2.8||(wx<0&&wz>-.6&&wz<4.6)||(wx>0&&wz>-4.6&&wz<.6);};
 outline.forEach((p,i)=>{edge.push(new T.Vector3(p.x,.25,-p.y));if(i%2===0){const k=1+(.05+rand(i)*.06);if(!onLane(p.x*k,-p.y*k))tufts.push(new T.Vector3(p.x*k,0,-p.y*k));}});
 instancedStones(root,edge,0xf1e2c0,.3,.2);
 grassTufts(root,tufts);
 return root;
}
type Slab={x:number,z:number,rot:number,sx:number,sz:number,color:T.Color};
function instancedSlabs(parent:T.Object3D,items:Slab[]){
 const mesh=new T.InstancedMesh(new T.BoxGeometry(1,1,1),paint(0xffffff,{rough:.94}),items.length),at=new T.Object3D();
 items.forEach((b,i)=>{at.position.set(b.x,.255,b.z);at.rotation.set(0,b.rot,0);at.scale.set(b.sx,.06,b.sz);at.updateMatrix();mesh.setMatrixAt(i,at.matrix);mesh.setColorAt(i,b.color);});
 if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;mesh.instanceMatrix.needsUpdate=true;mesh.receiveShadow=true;mesh.name='plaza-lane-slabs';parent.add(mesh);return mesh;
}
function instancedStones(parent:T.Object3D,points:T.Vector3[],color:number,sx:number,sz:number){
 if(!points.length)return null;
 const mesh=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),paint(0xffffff,{rough:.96}),points.length),at=new T.Object3D(),tint=new T.Color(color);
 points.forEach((p,i)=>{at.position.copy(p);at.rotation.set(0,i*1.37,0);at.scale.set(sx*(.85+rand(i)*.3),.07,sz*(.85+rand(i+3)*.3));at.updateMatrix();mesh.setMatrixAt(i,at.matrix);mesh.setColorAt(i,tint);});
 if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
 mesh.instanceMatrix.needsUpdate=true;mesh.receiveShadow=true;mesh.castShadow=false;parent.add(mesh);return mesh;
}
export function grassTufts(parent:T.Object3D,points:T.Vector3[],color=0x86ad62){
 if(!points.length)return null;
 const blade=new T.ConeGeometry(.12,.55,4);blade.translate(0,.27,0);
 const parts=[0,1,2].map(i=>{const g=blade.clone();g.rotateZ((i-1)*.38);g.translate((i-1)*.1,0,(i%2)*.06);return g;});
 const geo=mergeGeometries(parts.map(p=>p.toNonIndexed()));parts.forEach(p=>p.dispose());blade.dispose();
 const mesh=new T.InstancedMesh(geo,paint(color,{rough:1}),points.length),at=new T.Object3D();
 points.forEach((p,i)=>{at.position.copy(p);at.rotation.set(0,rand(i)*6.3,0);const s=.75+rand(i+9)*.6;at.scale.set(s,s*(.8+rand(i+4)*.5),s);at.updateMatrix();mesh.setMatrixAt(i,at.matrix);});
 mesh.instanceMatrix.needsUpdate=true;mesh.castShadow=false;mesh.receiveShadow=true;parent.add(mesh);return mesh;
}

// ---------- 광장: 겹꽃 베리 대분수 ----------
function rippleTexture(){
 return remasterTexture('fountain-ripple.png',[256,256],(c,w,h)=>{
  c.clearRect(0,0,w,h);c.translate(w/2,h/2);
  for(let i=0;i<5;i++){const r=26+i*21;c.strokeStyle=`rgba(255,255,255,${.55-i*.08})`;c.lineWidth=5-i*.6;c.beginPath();
   for(let k=0;k<=64;k++){const a=k/64*Math.PI*2,rr=r+Math.sin(a*6+i)*3;k?c.lineTo(Math.cos(a)*rr,Math.sin(a)*rr):c.moveTo(Math.cos(a)*rr,Math.sin(a)*rr);}c.stroke();}
 });
}
/**
 * 겹꽃 수반 · 높이 핀 꽃잎 위층 · 가운데 베리 수정 · 잎사귀 물줄기 · 번지는 물결.
 * 바닥 지름은 기존 충돌 반경(1.95) 안에 두고, 위층 꽃잎만 넓게 벌어져요(걷는 바닥은 그대로).
 * root(정적, 병합 가능)와 fx(움직임·반투명·윤곽선)를 따로 돌려줘요.
 */
export function berryBloomFountain(opts:{animated?:boolean;scale?:number}={}){
 const P=REMASTER_PALETTE,root=new T.Group();root.name='berry-bloom-fountain';
 const add=(geo:T.BufferGeometry,mat:T.Material,x:number,y:number,z:number,parent:T.Object3D=root)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;};
 const outlineParts:T.Mesh[]=[];
 // 수반: 8잎 겹꽃 벽(속이 빈 꽃 모양) — 장밋빛 벽 + 크림 테
 const basin=new T.Mesh(new T.ExtrudeGeometry(flowerShape(1.92,8,.2,.84,9),{depth:.5,bevelEnabled:true,bevelThickness:.08,bevelSize:.07,bevelSegments:1,curveSegments:4}),paint(0xf0b3ba,{rough:.8}));
 basin.rotation.x=-Math.PI/2;basin.position.y=.08;basin.castShadow=basin.receiveShadow=true;root.add(basin);outlineParts.push(basin);
 const rimTop=new T.Mesh(new T.ShapeGeometry(flowerShape(1.97,8,.2,.84,9),4),paint(0xfff1dc,{rough:.8}));rimTop.rotation.x=-Math.PI/2;rimTop.position.y=.67;root.add(rimTop);
 const under=new T.Mesh(new T.ExtrudeGeometry(flowerShape(2.0,8,.2,0,6),{depth:.12,bevelEnabled:false,curveSegments:4}),paint(0xd9a35a));under.rotation.x=-Math.PI/2;under.rotation.z=Math.PI/8;under.position.y=.02;root.add(under);
 // 수반 꽃잎 끝마다 진분홍 꽃잎 입술(밖으로 젖혀짐)
 for(let i=0;i<8;i++){const a=i/8*Math.PI*2;const arm=new T.Group();arm.rotation.y=a;root.add(arm);const lip=add(new T.SphereGeometry(1,10,6),paint(i%2?0xe9788b:0xf08ea0,{rough:.75}),0,.72,1.72,arm);lip.scale.set(.46,.1,.36);lip.rotation.x=.35;outlineParts.push(lip);}
 // 물(아래층)
 const water=new T.Mesh(new T.ShapeGeometry(flowerShape(1.62,8,.2,0,9),4),paint(0x86d6cf,{rough:.35,flat:false}));water.rotation.x=-Math.PI/2;water.position.y=.55;root.add(water);
 // 기둥: 잎이 감긴 높은 줄기
 outlineParts.push(add(new T.CylinderGeometry(.24,.36,1.8,12),paint(0xf6e6c8),0,1.42,0));
 for(let i=0;i<6;i++){const a=i*1.15+.4;const arm=new T.Group();arm.rotation.y=a;arm.position.y=.85+i*.24;root.add(arm);const leaf=add(new T.SphereGeometry(1,8,5),paint(i%2?P.forest:0x76a866),0,0,.32,arm);leaf.scale.set(.18,.07,.36);leaf.rotation.x=-.5;outlineParts.push(leaf);}
 // 위층 꽃(높이 2.3): 바깥 8장은 넓게, 가운데 8장은 반쯤 오므림
 const bloom=new T.Group();bloom.position.y=2.3;root.add(bloom);
 add(new T.CylinderGeometry(.78,.34,.32,18),paint(0xf6e6c8),0,0,0,bloom);
 const upperWater=new T.Mesh(new T.CircleGeometry(.72,20),paint(0x9fe0d8,{rough:.3,flat:false}));upperWater.rotation.x=-Math.PI/2;upperWater.position.y=.165;bloom.add(upperWater);
 for(const [count,r,tilt,len,wid,color,tipColor,y,off] of [[8,.98,.42,1.6,.58,0xe9788b,0xfbd3d8,0,0],[8,.7,.95,1.05,.42,0xf5aab4,0xfff0f1,.1,Math.PI/8]] as const){
  for(let i=0;i<count;i++){
   const a=i/count*Math.PI*2+off,arm=new T.Group();arm.rotation.y=a;bloom.add(arm);
   const petal=add(new T.SphereGeometry(1,10,6),paint(color,{rough:.7}),0,0,0,arm);
   petal.scale.set(wid,.08,len/2);petal.position.set(0,y+Math.sin(tilt)*len*.45,r+Math.cos(tilt)*len*.3);petal.rotation.x=-tilt;outlineParts.push(petal);
   const tip=add(new T.SphereGeometry(1,8,5),paint(tipColor,{rough:.7}),0,y+Math.sin(tilt)*len*.82+.03,r+Math.cos(tilt)*len*.62,arm);tip.scale.set(wid*.5,.06,.16);tip.rotation.x=-tilt;
  }
 }
 // 가운데 베리 수정(정적 받침 잎) — 수정 본체는 움직임 묶음에서 숨을 쉬어요.
 for(let i=0;i<4;i++){const a=i/4*Math.PI*2+.4;const arm=new T.Group();arm.rotation.y=a;arm.position.y=2.55;root.add(arm);const leaf=add(new T.SphereGeometry(1,8,5),paint(0x5f9a5d),0,0,.32,arm);leaf.scale.set(.2,.06,.36);leaf.rotation.x=-.35;outlineParts.push(leaf);}
 // 수정은 꽃잎(분홍)과 다른 진한 베리색 + 굵은 윤곽선, 1.4배 크기로 꽃잎 위에 올라앉아 폰에서도 열매로 읽혀요.
 const BS=1.4,BERRY_Y=3.5;
 const berryGroup=new T.Group();berryGroup.position.y=BERRY_Y;
 const berry=add(new T.IcosahedronGeometry(.52*BS,2),paint(0xa8264f,{rough:.38,emissive:0x8a1d40,emissiveIntensity:.22}),0,0,0,berryGroup);berry.scale.set(1,1.12,1);
 add(new T.SphereGeometry(.11*BS,8,6),paint(0xffffff,{rough:.2,emissive:0xffffff,emissiveIntensity:.6}),-.2*BS,.22*BS,.36*BS,berryGroup).scale.set(1,1.4,.6);
 for(let i=0;i<18;i++){const phi=.5+(i%5)*.45,th=i*2.4;add(new T.SphereGeometry(.045*BS,5,4),paint(0xffe08a,{rough:.6}),Math.sin(phi)*Math.cos(th)*.53*BS,Math.cos(phi)*.58*BS,Math.sin(phi)*Math.sin(th)*.53*BS,berryGroup);}
 for(let i=0;i<3;i++){const a=i/3*Math.PI*2;const arm=new T.Group();arm.rotation.y=a;arm.position.y=.6*BS;berryGroup.add(arm);const leaf=add(new T.SphereGeometry(1,8,5),paint(0x4f8a4f),0,0,.17*BS,arm);leaf.scale.set(.13*BS,.05*BS,.28*BS);leaf.rotation.x=.5;}
 add(new T.CylinderGeometry(.035*BS,.045*BS,.24*BS,5),paint(0x5f7d4a),0,.68*BS,0,berryGroup);
 // 꽃 가운데에서 수정까지 올라오는 짧은 줄기(떠 보이지 않게)
 add(new T.CylinderGeometry(.11,.16,BERRY_Y-2.45,7),paint(0x5f9a5d),0,(BERRY_Y+2.45)/2-.3,0,root);
 const outline=outlineFor(outlineParts,.04,root);const berryLine=outlineFor([berry],.075,berryGroup);if(berryLine)berryGroup.add(berryLine);
 root.scale.setScalar(opts.scale??1);
 if(opts.animated===false){root.add(berryGroup);if(outline)root.add(outline);return {root,fx:null as T.Group|null};}
 // ---- 움직임: 잎사귀 물줄기 물방울, 번지는 물결, 수정의 숨쉬기 ----
 const jets:T.QuadraticBezierCurve3[]=[];const at=new T.Object3D();
 const droplets=new T.InstancedMesh(new T.SphereGeometry(1,6,4),new T.MeshStandardMaterial({color:0xd9f7f3,roughness:.2,transparent:true,opacity:.9}),8*5);
 droplets.castShadow=false;droplets.frustumCulled=false;
 const ripples:T.Mesh[]=[];const rTex=rippleTexture();
 const fx=fxGroup('berry-fountain-fx',(time,_dt,low)=>{
  droplets.visible=!low;let n=0;
  for(const curve of jets)for(let k=0;k<5;k++){const t=((time*.5+k/5)%1);curve.getPoint(t,at.position);const s=.075*(1-t*.4);at.scale.set(s,s*1.4,s);at.updateMatrix();droplets.setMatrixAt(n++,at.matrix);}
  droplets.instanceMatrix.needsUpdate=true;
  ripples.forEach((r,i)=>{const t=(time*.3+i/ripples.length)%1;const s=.35+t*1.15;r.scale.set(s,s,1);(r.material as T.MeshBasicMaterial).opacity=.75*(1-t);});
  const breathe=1+Math.sin(time*1.6)*.04;berryMerged.scale.setScalar(breathe);berryMerged.rotation.y=time*.25;
 });
 // 잎사귀 모양 물줄기: 위층 물에서 솟아 꽃잎 위로 휘어 수반에 떨어져요(반투명 관 8줄을 한 번에 그려요).
 const jetMat=new T.MeshStandardMaterial({color:0xb4ece5,roughness:.2,transparent:true,opacity:.66,depthWrite:false});
 const tubes:T.BufferGeometry[]=[];
 for(let i=0;i<8;i++){
  const a=i/8*Math.PI*2+Math.PI/8,c=Math.cos(a),s=-Math.sin(a);
  const p0=new T.Vector3(c*.55,2.5,s*.55),p1=new T.Vector3(c*2.05,3.55,s*2.05),p2=new T.Vector3(c*1.5,.6,s*1.5);
  const curve=new T.QuadraticBezierCurve3(p0,p1,p2);jets.push(curve);
  tubes.push(new T.TubeGeometry(curve,16,.06,6,false));
  const splash=new T.SphereGeometry(1,8,5);splash.scale(.2,.05,.2);splash.translate(p2.x,.6,p2.z);tubes.push(splash.toNonIndexed());splash.dispose();
 }
 const jetGeo=mergeGeometries(tubes.map(t=>t.index?t.toNonIndexed():t));tubes.forEach(t=>t.dispose());
 if(jetGeo){const jet=new T.Mesh(jetGeo,jetMat);jet.castShadow=false;jet.renderOrder=2;fx.add(jet);}
 fx.add(droplets);
 for(let i=0;i<3;i++){const r=new T.Mesh(new T.RingGeometry(.55,1.25,32),new T.MeshBasicMaterial({color:0xffffff,map:rTex??null,transparent:true,opacity:.5,depthWrite:false,side:T.DoubleSide}));r.rotation.x=-Math.PI/2;r.position.y=.57;r.renderOrder=2;fx.add(r);ripples.push(r);}
 berryGroup.position.y=0;const berryMerged=mergeByMaterial(berryGroup);berryMerged.position.y=BERRY_Y;fx.add(berryMerged);if(outline)fx.add(outline);
 fx.scale.setScalar(opts.scale??1);
 return {root,fx};
}
/** 광장 분수 자리(기존 (-3,0) · 충돌 1.95 그대로)에 새 대분수를 놓아요. */
export function addGrandFountain(parent:T.Object3D,x:number,z:number){
 const {root,fx}=berryBloomFountain();root.position.set(x,0,z);root.scale.set(.9,.78,.9);parent.add(root);
 if(fx){fx.position.set(x,0,z);parent.add(fx);}
 return root;
}

// ---------- 광장 건물 실루엣: 모험학교 ----------
/**
 * 모험학교 지붕 실루엣: 휘어 오른 마법사 모자 첨탑 + 금빛 별 바람개비 + 베리색 깃발,
 * 용마루 위 펼친 책 장식, 날개 건물의 줄무늬 천막과 처마 등불. (글자 없이도 '학교'로 보여요.)
 * 좌표는 academyBuilding() 안쪽 기준(탑 중심 3.2,-1).
 */
export function academyCrown(g:T.Object3D){
 const P=REMASTER_PALETTE,add=(geo:T.BufferGeometry,c:number,x:number,y:number,z:number,o:{emissive?:number;emissiveIntensity?:number}={})=>{const m=new T.Mesh(geo,paint(c,o));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;g.add(m);return m;};
 // 휘어 오른 첨탑(곡선 원뿔) + 처마 고리
 const profile=[[1.42,0],[1.3,.35],[1.02,.95],[.66,1.7],[.36,2.45],[.16,3.05],[.05,3.45],[0,3.55]].map(([r,y])=>new T.Vector2(r,y));
 const spire=add(new T.LatheGeometry(profile,12),0x3f7768,3.2,7.15,-1);spire.rotation.z=-.06;
 add(new T.TorusGeometry(1.36,.11,6,20),0xe3bf70,3.2,7.2,-1).rotation.x=Math.PI/2;
 for(let i=0;i<8;i++){const a=i/8*Math.PI*2;add(new T.SphereGeometry(.12,6,4),0xe3bf70,3.2+Math.cos(a)*1.2,7.55,-1+Math.sin(a)*1.2);}
 // 금빛 별 바람개비
 const star=add(new T.OctahedronGeometry(.36,0),P.gold,3.32,10.95,-1,{emissive:0xf2be58,emissiveIntensity:.45});star.scale.set(1,1.35,.4);
 add(new T.CylinderGeometry(.03,.03,.8,5),0x8a6a3a,3.27,10.55,-1);
 // 베리색 깃발
 add(new T.CylinderGeometry(.035,.035,1.5,5),0x8a6a3a,1.05,6.45,-.2);
 const flag=new T.Shape();flag.moveTo(0,0);flag.lineTo(1.0,-.22);flag.lineTo(.75,-.38);flag.lineTo(1.0,-.6);flag.lineTo(0,-.62);
 const f=add(new T.ShapeGeometry(flag),P.berry,1.08,7.15,-.2);(f.material as T.MeshStandardMaterial).side=T.DoubleSide;
 // 용마루 위 펼친 책(금빛 책등 + 크림 책장)
 const book=new T.Group();book.position.set(0,5.75,.1);g.add(book);
 for(const side of [-1,1]){const cover=new T.Mesh(new T.BoxGeometry(1.05,.07,.82),paint(0x8a3f52));cover.position.set(side*.5,.12,0);cover.rotation.z=side*.32;book.add(cover);const page=new T.Mesh(new T.BoxGeometry(.95,.08,.74),paint(0xfff3d8));page.position.set(side*.48,.18,0);page.rotation.z=side*.32;book.add(page);}
 const spine=new T.Mesh(new T.CylinderGeometry(.07,.07,.84,6),paint(P.gold));spine.rotation.x=Math.PI/2;spine.position.y=-.02;book.add(spine);
 const bookStar=new T.Mesh(new T.OctahedronGeometry(.2,0),paint(P.gold,{emissive:0xf2be58,emissiveIntensity:.35}));bookStar.scale.set(1,1.3,.4);bookStar.position.y=.62;book.add(bookStar);
 book.traverse(o=>{if(o instanceof T.Mesh){o.castShadow=true;}});
 // 날개 건물 줄무늬 천막(베리·크림)과 조가비 끝단
 for(const side of [-1,1]){
  const aw=new T.Group();aw.position.set(side*3.55,2.55,2.05);aw.rotation.x=.42;g.add(aw);
  for(let i=0;i<6;i++){const m=new T.Mesh(new T.BoxGeometry(.2,.05,.75),paint(i%2?0xfff3d8:0xe9788b));m.position.set(-.5+i*.2,0,0);m.castShadow=true;aw.add(m);}
  for(let i=0;i<6;i++){const m=new T.Mesh(new T.SphereGeometry(.1,8,4,0,Math.PI*2,0,Math.PI/2),paint(i%2?0xfff3d8:0xe9788b));m.rotation.x=Math.PI;m.position.set(-.5+i*.2,-.02,.37);aw.add(m);}
  const lamp=add(new T.SphereGeometry(.13,8,6),0xffe08a,side*3.55,2.05,2.6,{emissive:0xffc45e,emissiveIntensity:.6});lamp.castShadow=false;
  add(new T.CylinderGeometry(.015,.015,.3,4),0x5a4131,side*3.55,2.3,2.6);
 }
}

// ---------- 광장 대표 문: 사냥터(가시덩굴 뾰족 지붕) · 상점거리(줄무늬 천막) ----------
/**
 * 마법 문(기둥 ±1.35, 아치 꼭대기 y≈4) 위에 목적지마다 다른 지붕 실루엣을 얹어요.
 * 사냥터 = 어두운 초록 A자 뾰족 지붕 + 가시, 상점거리 = 넓고 납작한 크림·분홍 줄무늬 천막 + 깃발.
 * 흑백에서도 '어둡고 뾰족함' 대 '밝고 넓적함'으로 갈려요. 걷는 길·충돌은 그대로예요.
 */
export function gateCrown(g:T.Object3D,kind:'hunting'|'market'){
 const crown=new T.Group();const parts:T.Mesh[]=[];
 const add=(geo:T.BufferGeometry,c:number,x:number,y:number,z:number,outline=true)=>{const m=new T.Mesh(geo,paint(c,{rough:.8}));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;crown.add(m);if(outline)parts.push(m);return m;};
 if(kind==='hunting'){
  // 가시덩굴 A자 지붕(두꺼운 판 두 장) + 용마루 + 가시
  for(const side of [-1,1]){const slab=add(new T.BoxGeometry(2.35,.26,1.25),0x3f6b45,side*.86,4.55,0);slab.rotation.z=-side*.86;}
  add(new T.BoxGeometry(.24,.24,1.4),0x5a3f2e,0,5.42,0).rotation.z=Math.PI/4;
  for(const side of [-1,1])for(let i=0;i<4;i++){const t=(i+.5)/4,x=side*(.12+t*1.55),y=5.38-t*1.68;const thorn=add(new T.ConeGeometry(.11,.42,5),0x2f4f35,x+side*.16,y+.2,.66,false);thorn.rotation.set(.5,0,-side*.9);const thornB=thorn.clone();thornB.position.z=-.66;thornB.rotation.x=-.5;crown.add(thornB);}
  // 꼭대기 가시 왕관 + 빨간 열매
  for(let i=0;i<3;i++)add(new T.ConeGeometry(.09,.5,5),0x2f4f35,(i-1)*.24,5.78,0).rotation.z=(1-i)*.35;
  for(const [x,y] of [[-1.1,4.35],[.95,4.55],[.35,5.0]])add(new T.SphereGeometry(.13,8,6),0xb8324f,x,y,.72);
  // 처마 끝 덩굴 고리
  for(const side of [-1,1]){const vine=add(new T.TorusGeometry(.32,.06,5,12),0x4f7d4b,side*1.62,3.72,0);vine.rotation.y=Math.PI/2;}
 }else{
  // 넓은 줄무늬 천막: 앞으로 기울어진 판을 줄마다 색 바꿔 이어 붙이고, 끝에 반달 술
  const stripes=7,width=4.3,w=width/stripes;
  for(let i=0;i<stripes;i++){const x=-width/2+w*(i+.5);const s=add(new T.BoxGeometry(w+.01,.12,1.9),i%2?0xf6ead6:0xe58fa3,x,4.32,.25);s.rotation.x=.32;const tassel=add(new T.SphereGeometry(w*.48,10,6,0,Math.PI*2,0,Math.PI/2),i%2?0xf6ead6:0xe58fa3,x,4.0,1.15,false);tassel.rotation.x=Math.PI;tassel.scale.set(1,.7,.45);}
  // 천막 뒤 용마루와 양 끝 기둥 장식
  add(new T.CylinderGeometry(.09,.09,width+.3,8),0x8a6a3a,0,4.62,-.6).rotation.z=Math.PI/2;
  for(const side of [-1,1])add(new T.SphereGeometry(.2,10,8),0xf2be58,side*(width/2+.18),4.62,-.6);
  // 동전 간판(둥근 금빛 판)
  const coin=add(new T.CylinderGeometry(.42,.42,.12,20),0xf2be58,0,5.15,-.45);coin.rotation.x=Math.PI/2;
  add(new T.CylinderGeometry(.26,.26,.14,16),0xe3a845,0,5.15,-.42).rotation.x=Math.PI/2;
 }
 // 재질별로 한 덩어리로 합쳐 그리기 횟수를 줄여요(문 묶음은 투명 마법막 때문에 통째 병합 대상이 아니에요).
 const line=outlineFor(parts,.05,crown);const merged=mergeByMaterial(crown);merged.name=`gate-crown-${kind}`;if(line)merged.add(line);g.add(merged);
 return merged;
}
