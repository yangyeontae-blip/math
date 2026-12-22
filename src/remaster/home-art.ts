import * as T from 'three';
import { storybookMaterial } from '../storybook-art';
import { REMASTER_PALETTE as P, mergeByMaterial, paint, remasterTexture, outlineFor, fxGroup, flowerShape, rand, vertexPaint } from './village-details';

/**
 * 베리숲 2.0 · 나의 집(집 밖 오두막, 집 안 방, 방 가구) 모델.
 * 저장 위치·충돌·출입구 좌표는 world.ts가 그대로 정하고, 여기서는 모양만 만들어요.
 */

// ---------- 작은 도구 ----------
type G=T.Object3D;
const mk=(g:G,geo:T.BufferGeometry,mat:T.Material,x:number,y:number,z:number)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;g.add(m);return m;};
const bx=(g:G,c:number,x:number,y:number,z:number,w:number,h:number,d:number)=>mk(g,new T.BoxGeometry(w,h,d),paint(c),x,y,z);
const cy=(g:G,c:number,x:number,y:number,z:number,rt:number,rb:number,h:number,seg=12)=>mk(g,new T.CylinderGeometry(rt,rb,h,seg),paint(c),x,y,z);
const sp=(g:G,c:number,x:number,y:number,z:number,r:number,sx=1,sy=1,sz=1,seg=10)=>{const m=mk(g,new T.SphereGeometry(r,seg,Math.max(4,Math.round(seg*.7))),paint(c),x,y,z);m.scale.set(sx,sy,sz);return m;};
const to=(g:G,c:number,x:number,y:number,z:number,r:number,t:number,arc=Math.PI*2,seg=20)=>mk(g,new T.TorusGeometry(r,t,6,seg,arc),paint(c),x,y,z);
const wood=(c:number)=>storybookMaterial('wood',c);
const glow=(c:number,i=.6)=>paint(c,{emissive:c,emissiveIntensity:i,rough:.5});
function archShape(w:number,h:number){const s=new T.Shape(),r=w/2;s.moveTo(-r,0);s.lineTo(r,0);s.lineTo(r,h-r);s.absarc(0,h-r,r,0,Math.PI,false);s.lineTo(-r,0);return s;}
function archRing(w:number,h:number,frame:number){const s=archShape(w+frame*2,h+frame);const inner=archShape(w,h);const path=new T.Path(inner.getPoints(12).map(p=>new T.Vector2(p.x,p.y+0)).reverse());s.holes.push(path);return s;}
// ---------- 그림 자산(없으면 캔버스 폴백) ----------
export function windowForestTexture(){
 return remasterTexture('home-window-forest.png',[512,256],(c,w,h)=>{
  const sky=c.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#bfe2ee');sky.addColorStop(.55,'#fff1d2');sky.addColorStop(1,'#f8e3b8');c.fillStyle=sky;c.fillRect(0,0,w,h);
  const sun=c.createRadialGradient(w*.68,h*.32,4,w*.68,h*.32,90);sun.addColorStop(0,'rgba(255,240,190,.95)');sun.addColorStop(1,'rgba(255,240,190,0)');c.fillStyle=sun;c.fillRect(0,0,w,h);
  const ridge=(y:number,amp:number,color:string,seed:number)=>{c.fillStyle=color;c.beginPath();c.moveTo(0,h);for(let x=0;x<=w;x+=8)c.lineTo(x,y+Math.sin(x*.012+seed)*amp+Math.sin(x*.037+seed*2)*amp*.4);c.lineTo(w,h);c.fill();};
  ridge(h*.5,16,'#b9cfd0',1);ridge(h*.6,14,'#a6c59a',3);ridge(h*.72,12,'#86b276',5);
  for(let i=0;i<26;i++){const x=rand(i)*w,y=h*.68+rand(i+40)*h*.25,r=12+rand(i+9)*16;c.fillStyle=i%3?'#5f9562':'#4f8257';c.beginPath();c.ellipse(x,y,r*.75,r,0,0,Math.PI*2);c.fill();if(i%4===0){c.fillStyle='#e9788b';c.beginPath();c.arc(x+r*.3,y-r*.2,3,0,Math.PI*2);c.fill();}}
  ridge(h*.92,6,'#9fc77f',7);
  for(let i=0;i<500;i++){c.fillStyle=i%2?'rgba(255,255,255,.12)':'rgba(80,60,40,.05)';c.fillRect(rand(i+3)*w,rand(i+5)*h,3,1);}
 });
}
function rugTexture(){
 return remasterTexture('home-flower-rug.png',[512,512],(c,w,h)=>{
  c.clearRect(0,0,w,h);c.translate(w/2,h/2);
  const flower=(r:number,fill:string,stroke:string,lw:number)=>{c.beginPath();for(let i=0;i<=360;i++){const a=i/360*Math.PI*2,rr=r*(.72+.28*Math.pow(Math.abs(Math.cos(3*a)),.6));i?c.lineTo(Math.cos(a)*rr,Math.sin(a)*rr):c.moveTo(Math.cos(a)*rr,Math.sin(a)*rr);}c.closePath();c.fillStyle=fill;c.fill();c.lineWidth=lw;c.strokeStyle=stroke;c.stroke();};
  flower(248,'#b0784e','#7a4a34',6);flower(232,'#ecd3a6','#b0784e',3);
  c.setLineDash([10,9]);flower(205,'rgba(0,0,0,0)','#b07a52',3);c.setLineDash([]);
  for(let i=0;i<6;i++){c.save();c.rotate(i/6*Math.PI*2+Math.PI/6);c.fillStyle='#f6c6cd';c.beginPath();c.ellipse(0,130,34,58,0,0,Math.PI*2);c.fill();c.restore();}
  c.fillStyle='#e9a23b';c.beginPath();c.arc(0,0,62,0,Math.PI*2);c.fill();c.strokeStyle='#c27c22';c.lineWidth=4;for(let r=14;r<60;r+=12){c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.stroke();}
  c.setTransform(1,0,0,1,0,0);
  for(let y=0;y<h;y+=5){c.fillStyle='rgba(98,71,57,.04)';c.fillRect(0,y,w,1.5);}
 });
}
function sunbeamTexture(){
 return remasterTexture('home-sunbeam.png',[64,256],(c,w,h)=>{
  c.clearRect(0,0,w,h);
  const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(255,236,170,.95)');g.addColorStop(.7,'rgba(255,226,150,.45)');g.addColorStop(1,'rgba(255,226,150,0)');c.fillStyle=g;c.fillRect(0,0,w,h);
  const side=c.createLinearGradient(0,0,w,0);side.addColorStop(0,'rgba(0,0,0,1)');side.addColorStop(.25,'rgba(0,0,0,0)');side.addColorStop(.75,'rgba(0,0,0,0)');side.addColorStop(1,'rgba(0,0,0,1)');
  c.globalCompositeOperation='destination-out';c.fillStyle=side;c.fillRect(0,0,w,h);c.globalCompositeOperation='source-over';
 });
}
function wallpaperTexture(){
 return remasterTexture('home-wallpaper.png',[128,128],(c,w,h)=>{
  c.fillStyle='#fbefd6';c.fillRect(0,0,w,h);
  for(const [x,y] of [[32,32],[96,96]]){c.strokeStyle='#9cbf86';c.lineWidth=3;c.beginPath();c.moveTo(x-10,y+12);c.quadraticCurveTo(x,y,x+8,y-12);c.stroke();c.fillStyle='#b5d39a';c.beginPath();c.ellipse(x-4,y+2,6,3,-.6,0,Math.PI*2);c.fill();c.fillStyle='#e9788b';c.beginPath();c.arc(x+9,y-13,4.5,0,Math.PI*2);c.fill();}
  for(let i=0;i<60;i++){c.fillStyle='rgba(98,71,57,.05)';c.fillRect(rand(i)*w,rand(i+2)*h,2,2);}
 },true,false);
}

// ---------- 집 밖: 베리 오두막 ----------
/**
 * 둥근 벽 + 세 겹 둥근 지붕(이끼 초록 → 베리 분홍 → 작은 베리) + 꼭대기 큰 베리,
 * 굴뚝(연기), 덩굴·베리가 감긴 아치 현관, 둥근 창과 꽃상자. 앞(+z)이 현관이에요.
 * 바닥 폭은 기존 충돌 원(반지름 2.7) 안이에요.
 */
export function createHomeExterior(roofColor?:number,wallColor?:number){
 // 벽지 색을 고르면 바깥 벽도 같은 색을 옅게 칠해요.
 const plaster=wallColor===undefined?0xefcf9c:new T.Color(wallColor).lerp(new T.Color(0xfff1d6),.3).getHex();
 const root=new T.Group();root.name='berry-cottage';const outline:T.Mesh[]=[];
 // 꽃 모양 돌 기단
 const plinth=new T.Mesh(new T.ExtrudeGeometry(flowerShape(2.55,10,.1),{depth:.32,bevelEnabled:false,curveSegments:4}),paint(0xcdb995));plinth.rotation.x=-Math.PI/2;plinth.castShadow=plinth.receiveShadow=true;root.add(plinth);
 for(let i=0;i<18;i++){const a=i/18*Math.PI*2;sp(root,i%2?0xbfa985:0xd7c6a2,Math.cos(a)*2.18,.38,Math.sin(a)*2.18,.2,1.5,.5,1,6);}
 // 둥근 벽(크림 회벽) + 나무 기둥
 // 벽은 눈보다 진한 따뜻한 회벽 + 아래 돌 띠 + 가로 나무띠로 '두꺼운 집 벽'처럼 읽혀요.
 const wall=mk(root,new T.CylinderGeometry(2.04,2.12,2.5,28,1,false),paint(plaster,{flat:false}),0,1.55,0);outline.push(wall);
 outline.push(mk(root,new T.CylinderGeometry(2.2,2.26,.78,28),paint(0xa8957a),0,.7,0));
 for(let i=0;i<22;i++){const a=i/22*Math.PI*2+(i%2)*.07;const st=sp(root,i%3?0x9c876b:0xbcaa8c,Math.cos(a)*2.24,.52+(i%2)*.34,Math.sin(a)*2.24,.22,1.35,.7,.6,6);st.rotation.y=-a;}
 to(root,0x8a5a3a,0,2.05,0,2.09,.07,Math.PI*2,28).rotation.x=Math.PI/2;
 cy(root,0xf3e1bb,0,2.85,0,2.12,2.12,.14,28);
 for(let i=0;i<10;i++){const a=i/10*Math.PI*2+Math.PI/10;if(Math.abs(Math.sin(a)-1)<.15)continue;const p=mk(root,new T.BoxGeometry(.16,2.5,.12),wood(0x9a6f4c),Math.cos(a)*2.06,1.55,Math.sin(a)*2.06);p.rotation.y=-a+Math.PI/2;}
 // 지붕 1층: 이끼 초록 돔 + 물결 처마
 const dome=(r:number,sy:number,y:number,c:number)=>{const m=mk(root,new T.SphereGeometry(r,26,12,0,Math.PI*2,0,Math.PI/2),paint(c),0,y,0);m.scale.y=sy;outline.push(m);return m;};
 dome(2.38,.7,2.85,0x6f9e61);
 for(let i=0;i<20;i++){const a=i/20*Math.PI*2;sp(root,i%2?0x5d8c55:0x76a866,Math.cos(a)*2.3,2.88,Math.sin(a)*2.3,.3,1,.5,1,8);}
 // 지붕 2층: 베리 분홍 돔
 dome(2.0,.72,3.55,roofColor??0xd9677f);
 for(let i=0;i<14;i++){const a=i/14*Math.PI*2+.2;sp(root,0xf3c0c8,Math.cos(a)*1.93,3.6,Math.sin(a)*1.93,.2,1,.6,1,6);}
 // 지붕 3층: 작은 진분홍 돔 + 씨앗 점
 dome(1.18,.8,4.42,roofColor??0xc84f6b);
 for(let i=0;i<16;i++){const a=i*2.4,phi=.35+(i%4)*.28,rr=Math.cos(phi)*1.2;sp(root,0xfff0b8,Math.cos(a)*rr,4.42+Math.sin(phi)*1.2*.8,Math.sin(a)*rr,.05,1,1.3,1,5);}
 // 꼭대기 베리(라즈베리처럼 알갱이) + 잎 왕관 + 꼭지
 const top=new T.Group();top.position.y=5.42;root.add(top);
 for(let i=0;i<16;i++){const phi=Math.acos(1-2*(i+.5)/16),th=i*2.4;const r=.36;outline.push(sp(top,i%2?0xe9788b:0xd65a76,Math.sin(phi)*Math.cos(th)*r,Math.cos(phi)*r*1.15,Math.sin(phi)*Math.sin(th)*r,.16,1,1,1,7));}
 for(let i=0;i<5;i++){const a=i/5*Math.PI*2;const leaf=sp(top,0x5f9a5d,Math.cos(a)*.22,.44,Math.sin(a)*.22,.26,1,.16,.5,8);leaf.rotation.set(0,-a,.45);}
 cy(top,0x6b4a2f,0,.62,0,.04,.06,.28,6);
 // 굴뚝(벽돌 색 둥근 굴뚝)
 const chimney=new T.Group();chimney.position.set(1.15,3.9,-.85);root.add(chimney);
 outline.push(cy(chimney,0xb4735a,0,.55,0,.28,.33,1.3,10));cy(chimney,0x8d5644,0,1.25,0,.36,.36,.16,10);
 for(let i=0;i<4;i++)bx(chimney,0xc98a6c,Math.cos(i*1.6)*.31,.25+i*.24,Math.sin(i*1.6)*.31,.16,.1,.08);
 // 현관: 둥근 아치문 + 덩굴 아치 + 계단
 const front=2.05;
 // 현관 앞벽: 두께 있는 네모 벽 + 박공 지붕(집 모양 실루엣) — 둥근 벽 앞에 붙은 불투명한 정면
 {const fw=2.5,fh=2.55,fz=1.72,fd=.66;
  outline.push(bx(root,plaster,0,.32+fh/2,fz,fw,fh,fd));
  for(const x of [-fw/2,fw/2])bx(root,0x8a5a3a,x,.32+fh/2,fz+fd/2+.02,.16,fh,.06);
  bx(root,0x8a5a3a,0,.32+fh-.06,fz+fd/2+.02,fw+.1,.14,.06);
  bx(root,0xa8957a,0,.62,fz-.03,fw+.12,.6,fd);
  const gable=new T.Shape();gable.moveTo(-fw/2-.3,0);gable.lineTo(fw/2+.3,0);gable.lineTo(0,1.05);gable.lineTo(-fw/2-.3,0);
  const gableWall=mk(root,new T.ExtrudeGeometry(gable,{depth:fd+.05,bevelEnabled:false}),paint(plaster),0,.32+fh,fz-fd/2);outline.push(gableWall);
  for(const side of [-1,1]){const roof=bx(root,roofColor??0xc84f6b,side*.78,.32+fh+.55,fz+.02,1.78,.16,fd+.5);roof.rotation.z=-side*.6;outline.push(roof);}
  sp(root,0xe9788b,0,.32+fh+1.12,fz+.05,.17);
  const vent=mk(root,new T.CircleGeometry(.2,14),glow(0xffe3a3,.55),0,.32+fh+.42,fz+fd/2+.06);vent.castShadow=false;to(root,0x8a5a3a,0,.32+fh+.42,fz+fd/2+.06,.21,.05,Math.PI*2,14);}
 const doorFrame=mk(root,new T.ExtrudeGeometry(archRing(1.05,1.75,.16),{depth:.16,bevelEnabled:false,curveSegments:10}),paint(0xbcaa8c),0,.32,front-.04);outline.push(doorFrame);
 const door=mk(root,new T.ExtrudeGeometry(archShape(1.05,1.75),{depth:.12,bevelEnabled:false,curveSegments:10}),wood(0x8a5a3a),0,.32,front-.02);outline.push(door);
 for(const x of [-.25,0,.25])bx(root,0x74482e,x,1.05,front+.11,.05,1.3,.02);
 sp(root,P.gold,.33,1.08,front+.14,.06);
 const doorWin=mk(root,new T.CircleGeometry(.16,12),glow(0xffe3a3,.5),0,1.62,front+.115);doorWin.castShadow=false;
 const porch=new T.Group();porch.position.set(0,0,front+.55);root.add(porch);
 for(const x of [-.9,.9]){outline.push(mk(porch,new T.CylinderGeometry(.09,.11,2.2,8),wood(0x8a5a3a),x,1.1+.32,0));}
 to(porch,0x7a5a3c,0,2.52,0,.9,.08,Math.PI,18);
 for(let i=0;i<=16;i++){const a=i/16*Math.PI,x=Math.cos(a)*.92,y=2.52+Math.sin(a)*.92;const leaf=sp(porch,i%2?0x6aa35e:0x8bbd6b,x,y,.08,.17,1,.55,.7,7);leaf.rotation.z=a+.6;if(i%3===1)sp(porch,0xd54d73,x*1.05,y+.06,.2,.09,1,1,1,6);}
 for(const x of [-.9,.9])for(let k=0;k<5;k++){const leaf=sp(porch,k%2?0x6aa35e:0x8bbd6b,x+Math.sin(k*1.7)*.12,.6+k*.38,.1,.15,1,.55,.7,6);leaf.rotation.z=k;}
 for(let i=0;i<2;i++){const step=new T.Mesh(new T.ExtrudeGeometry(flowerShape(.85-i*.1,6,.12),{depth:.12,bevelEnabled:false,curveSegments:3}),paint(i?0xe9dcc0:0xd8c7a3));step.rotation.x=-Math.PI/2;step.scale.set(1.3,.75,1);step.position.set(0,.2+i*.12,front+.75-i*.28);step.receiveShadow=true;root.add(step);}
 // 둥근 창 + 꽃상자(앞쪽 좌우와 오른쪽 옆)
 for(const a of [Math.PI/2-.95,Math.PI/2+.95,-.15]){
  const x=Math.cos(a)*2.08,z=Math.sin(a)*2.08,win=new T.Group();win.position.set(x,1.85,z);win.rotation.y=Math.PI/2-a;root.add(win);
  to(win,0x8a5a3a,0,0,.04,.42,.08,Math.PI*2,18);
  const glass=mk(win,new T.CircleGeometry(.4,16),glow(0xffe2a0,.45),0,0,.03);glass.castShadow=false;
  bx(win,0x8a5a3a,0,0,.07,.05,.8,.03);bx(win,0x8a5a3a,0,0,.07,.8,.05,.03);
  bx(win,0xa86c47,0,-.62,.2,.95,.24,.3);
  for(let k=0;k<5;k++)sp(win,[0xf3a9b4,0xfff0b8,0xb987c2,0xf3a9b4,0xfff0b8][k],-.36+k*.18,-.43,.22,.1,1,.8,1,6);
  for(let k=0;k<4;k++)sp(win,0x76a866,-.3+k*.2,-.5,.3,.1,1.2,.6,.8,6);
 }
 // 담쟁이(벽 아래)
 for(let i=0;i<9;i++){const a=Math.PI/2+1.6+i*.13,r=2.12;sp(root,i%2?0x6aa35e:0x86b46a,Math.cos(a)*r,.6+(i%4)*.38,Math.sin(a)*r,.2,1,.7,.5,6);}
 const line=outlineFor(outline,.045,root);
 // ---- 움직임: 굴뚝 연기 ----
 const smokeMat=new T.MeshStandardMaterial({color:0xfffaf0,roughness:1,transparent:true,opacity:.7,depthWrite:false});
 const puffs:T.Mesh[]=[];
 const fx=fxGroup('berry-cottage-fx',(time,_dt,low)=>{puffs.forEach((p,i)=>{p.visible=!low||i<2;const t=(time*.22+i/puffs.length)%1;p.position.set(1.15+t*.5+Math.sin(time+i)*.08,5.3+t*1.8,-.85-t*.2);const s=.18+t*.42;p.scale.set(s,s*.85,s);(p.material as T.MeshStandardMaterial).opacity=.75*(1-t);});});
 for(let i=0;i<4;i++){const p=new T.Mesh(new T.IcosahedronGeometry(1,1),smokeMat.clone());p.castShadow=false;fx.add(p);puffs.push(p);}
 // 윤곽선은 정적 병합을 막지 않게 움직임 묶음 쪽에 둬요.
 if(line)fx.add(line);
 return {root,fx};
}
/** world.enterHomestead에서 기존 house() 자리에 놓아요. 충돌 원은 world가 그대로 추가해요. */
export function addHomeExterior(parent:T.Object3D,x:number,z:number){
 const {root,fx}=createHomeExterior();root.position.set(x,0,z);fx.position.set(x,0,z);parent.add(root,fx);return root;
}

// ---------- 집 안: 햇살이 드는 동화책 방 ----------
const roomEditing=()=>typeof document!=='undefined'&&!!document.querySelector('.room-layout-cell');
/**
 * 방의 바닥·벽·아치창(창밖 숲 그림)·커튼·꽃잎 러그·햇살·출입문 아치.
 * 크기와 문 자리는 이전 방과 같아요(바닥 15×12, 뒤 벽 z=-5.8, 앞 문 폭 2.7).
 * 꾸미기 화면(배치 칸)이 열려 있으면 햇살·앞쪽 장식을 약하게 해요.
 */
export function createRoomShell(parent:T.Object3D,wall?:number,floor?:number){
 const raw=new T.Group();raw.name='room-shell';
 // 바닥: 받침 + 꿀빛 마루 + 판자 + 가장자리 몰딩
 mk(raw,new T.BoxGeometry(15,1.15,12),wood(0xa9845e),0,-.58,0);
 mk(raw,new T.BoxGeometry(14.4,.08,11.4),wood(0xe2c79c),0,.02,0);
 for(let i=0;i<18;i++){const m=mk(raw,new T.BoxGeometry(.76,.025,11.35),wood(floor??(i%3===0?0xd4b68a:i%3===1?0xe8d0a6:0xdcc196)),-6.8+i*.8,.075,0);m.castShadow=false;}
 for(let i=0;i<40;i++){const col=i%18,row=Math.floor(rand(i)*5);bx(raw,0xbf9f74,-6.8+col*.8,.09,-5+row*2.3+rand(i+7)*1.2,.74,.012,.02).castShadow=false;}
 // 뒤 벽: 벽지 + 세이지 징두리 + 크림 몰딩
 const wallMat=new T.MeshStandardMaterial({color:0xffffff,roughness:.95});const wp=wallpaperTexture();if(wp){wp.repeat.set(10,3.2);wallMat.map=wp;}else wallMat.color.setHex(0xf7ead0);if(wall)wallMat.color.setHex(wall);wallMat.userData.sharedStorybookAsset=true;
 mk(raw,new T.BoxGeometry(15,4.6,.4),wallMat,0,2.3,-5.8);
 bx(raw,0x8fb59c,0,.62,-5.56,14.4,1.24,.1);
 for(let i=0;i<14;i++)bx(raw,0x7ea48b,-6.5+i*1,.62,-5.5,.06,1.1,.04);
 bx(raw,0xfff1d6,0,1.28,-5.48,14.5,.12,.16);
 mk(raw,new T.BoxGeometry(15,.24,.5),wood(0x9e795e),0,4.55,-5.8);
 // 옆·앞 낮은 벽(카메라 시야 확보, 이전과 같은 높이)
 for(const side of [-1,1]){mk(raw,new T.BoxGeometry(.4,1.16,12),paint(0xebcdb9),side*7.3,.58,0);mk(raw,new T.BoxGeometry(.5,.12,12.1),wood(0x9e795e),side*7.3,1.19,0);for(let i=0;i<6;i++)bx(raw,0xdcb8a2,side*7.08,.55,-4.6+i*1.9,.04,.8,.9);}
 for(const side of [-1,1]){mk(raw,new T.BoxGeometry(5.2,.76,.4),paint(0xebcdb9),side*4.9,.38,5.8);mk(raw,new T.BoxGeometry(5.3,.1,.5),wood(0x9e795e),side*4.9,.8,5.8);}
 // 큰 아치창(가운데) + 작은 아치창 둘: 창밖 숲 그림
 const forest=windowForestTexture();
 const glassMat=new T.MeshBasicMaterial({color:forest?0xffffff:0xbfe2ee,map:forest??null,toneMapped:false});glassMat.userData.sharedStorybookAsset=true;
 const windows:[number,number,number,number][]=[[0,3.7,3.0,1.35],[-4.8,1.7,2.4,1.55],[4.8,1.7,2.4,1.55]];
 for(const [x,w,h,y0] of windows){
  const glassGeo=new T.ShapeGeometry(archShape(w,h),16);
  // 창밖 그림 UV: 큰 창은 그림 전체, 작은 창은 가장자리 일부
  {const uv=glassGeo.getAttribute('uv'),pos=glassGeo.getAttribute('position');for(let i=0;i<pos.count;i++){const u=(pos.getX(i)+x+7)/14,v=(pos.getY(i)+y0-1)/7+.15;uv.setXY(i,Math.min(1,Math.max(0,u)),Math.min(1,Math.max(0,v)));}}
  const glass=mk(raw,glassGeo,glassMat,x,y0,-5.57);glass.castShadow=false;
  const frame=mk(raw,new T.ExtrudeGeometry(archRing(w,h,.18),{depth:.16,bevelEnabled:false,curveSegments:16}),wood(0x8d6a4e),x,y0,-5.62);frame.castShadow=false;
  bx(raw,0x8d6a4e,x,y0+(h-w/2)*.55,-5.5,w,.07,.06).castShadow=false;
  bx(raw,0x8d6a4e,x,y0+h*.5,-5.5,.07,h,.06).castShadow=false;
  if(w>3){for(const k of [-1,1])bx(raw,0x8d6a4e,x+k*w/4,y0+(h-w/2)*.5,-5.5,.05,(h-w/2),.05).castShadow=false;}
  bx(raw,0xf3e3c2,x,y0-.06,-5.38,w+.5,.12,.5);
  // 창턱 화분
  for(let k=0;k<(w>3?3:1);k++){const px=x+(w>3?(k-1)*1.1:0);cy(raw,0xc98a63,px,y0+.16,-5.32,.13,.1,.22,8);sp(raw,k%2?0x7fb26b:0x6aa35e,px,y0+.38,-5.32,.17,1,.8,1,7);if(k!==1)sp(raw,0xf3a9b4,px+.08,y0+.5,-5.25,.06,1,1,1,5);}
 }
 // 커튼(큰 창 양옆) + 봉 + 술 장식
 cy(raw,0x8d6a4e,0,4.35,-5.35,.05,.05,5.2,8).rotation.z=Math.PI/2;
 for(const side of [-1,1]){sp(raw,P.gold,side*2.65,4.35,-5.35,.1);
  for(let k=0;k<4;k++){const c=mk(raw,new T.CylinderGeometry(.13,.2,3.05,8),paint(k%2?0xf3b7bd:0xf7c9cd,{flat:false}),side*(1.95+k*.17),2.8,-5.28+(k%2)*.05);c.scale.z=.6;}
  to(raw,P.gold,side*2.2,2.2,-5.12,.2,.04,Math.PI*2,12).rotation.x=Math.PI/2;
 }
 for(let i=0;i<11;i++)sp(raw,i%2?0xf3b7bd:0xf7c9cd,-2.5+i*.5,4.18,-5.2,.27,1,.55,.45,8);
 // 벽 위 잎 가랜드(뒤 벽 꼭대기)
 for(let i=0;i<29;i++){const x=-7+i*.5,y=4.15-Math.abs(Math.sin(i/28*Math.PI*3))*.35;if(Math.abs(x)<2.9)continue;const leaf=sp(raw,i%2?0x6aa35e:0x8bbd6b,x,y,-5.5,.16,1,.5,.5,6);leaf.rotation.z=i;if(i%4===0)sp(raw,0xe9788b,x,y-.12,-5.45,.07,1,1,1,5);}
 // 벽 선반 + 액자(뒤 벽 오른쪽 위, 가구 자리와 겹치지 않는 높이)
 for(const x of [-6.4,6.4]){mk(raw,new T.BoxGeometry(1,.08,.4),wood(0x9e795e),x,3.45,-5.4);bx(raw,0xc98a63,x-.25,3.62,-5.4,.18,.26,.18);sp(raw,0x7fb26b,x-.25,3.86,-5.4,.16,1,.8,1,7);bx(raw,[0xd88984,0x83b6ae,0xefd18c][0],x+.15,3.72,-5.4,.12,.45,.28);bx(raw,0x83b6ae,x+.3,3.7,-5.4,.12,.4,.28);}
 // 꽃잎 러그(꽃 모양 테두리 + 짠 꽃 그림)
 const rugMat=new T.MeshStandardMaterial({color:0xffffff,roughness:1,alphaTest:.4});const rt=rugTexture();if(rt)rugMat.map=rt;else rugMat.color.setHex(0xf3d6d4);rugMat.userData.sharedStorybookAsset=true;
 // 꽃 모양 러그(그림 테두리 그대로, 바깥은 alphaTest로 비워요)
 // 러그 테두리 띠: 바깥 초록 띠 + 진한 베리 바탕(꽃잎 사이로 비쳐 바닥과 갈라져요). 겨울 장식이 재질색을 바꿔도 남게 꼭짓점 색으로 칠해요.
 for(const [r,c,y] of [[4.12,0x4f7d4b,.112],[3.86,0x9c2f52,.116],[3.62,0xc8506f,.118]] as const){
  const geo=new T.CircleGeometry(r,56),col=new T.Color(c),n=geo.getAttribute('position').count,arr=new Float32Array(n*3);
  for(let i=0;i<n;i++)col.toArray(arr,i*3);geo.setAttribute('color',new T.BufferAttribute(arr,3));
  const band=new T.Mesh(geo,vertexPaint());band.rotation.x=-Math.PI/2;band.position.y=y;band.scale.set(1.12,.8,1);band.receiveShadow=true;raw.add(band);
 }
 const rug=new T.Mesh(new T.PlaneGeometry(7.4,7.4),rugMat);rug.rotation.x=-Math.PI/2;rug.position.y=.12;rug.scale.set(1.12,.8,1);rug.receiveShadow=true;raw.add(rug);
 // 출입문: 아치 문틀 + 덩굴
 for(const x of [-1.35,1.35])mk(raw,new T.BoxGeometry(.24,2.5,.28),wood(0x9e795e),x,1.25,5.48);
 to(raw,0x9e795e,0,2.5,5.48,1.35,.13,Math.PI,18);
 for(let i=0;i<=12;i++){const a=i/12*Math.PI;const leaf=sp(raw,i%2?0x6aa35e:0x8bbd6b,Math.cos(a)*1.38,2.5+Math.sin(a)*1.38,5.62,.15,1,.55,.6,6);leaf.rotation.z=a+.5;if(i%3===0)sp(raw,0xe9788b,Math.cos(a)*1.45,2.48+Math.sin(a)*1.45,5.68,.07,1,1,1,5);}
 const root=mergeByMaterial(raw);root.name='room-shell';parent.add(root);

 // ---- 움직임·앞쪽 장식 묶음: 햇살, 바닥 빛 웅덩이, 떠다니는 먼지, 앞 벽 화분 ----
 const beamTex=sunbeamTexture();
 const beamMat=new T.MeshBasicMaterial({color:0xfff0c4,map:beamTex??null,transparent:true,opacity:.32,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,toneMapped:false});
 const poolMat=new T.MeshBasicMaterial({color:0xffe9a8,transparent:true,opacity:.24,depthWrite:false,toneMapped:false,side:T.DoubleSide});
 const moteMat=new T.MeshBasicMaterial({color:0xfff4cf,transparent:true,opacity:.8,depthWrite:false,toneMapped:false});
 const fgMats:T.MeshStandardMaterial[]=[];
 const motes=new T.InstancedMesh(new T.SphereGeometry(1,5,4),moteMat,28);motes.frustumCulled=false;motes.castShadow=false;
 let edit=0,checkAt=0;const at=new T.Object3D();
 const fx=fxGroup('room-sun-fx',(time,dt,low)=>{
  motes.visible=!low;
  if(time===0||time-checkAt>.3||time<checkAt){checkAt=time;edit=roomEditing()?1:0;}
  const k=edit?.25:1;
  beamMat.opacity+=(.32*k-beamMat.opacity)*Math.min(1,dt*6||1);
  poolMat.opacity+=(.24*k-poolMat.opacity)*Math.min(1,dt*6||1);
  moteMat.opacity=.8*k;
  for(const m of fgMats)m.opacity+=((edit?.3:1)-m.opacity)*Math.min(1,dt*6||1);
  for(let i=0;i<28;i++){const t=(time*.05+rand(i))%1;at.position.set(-1.6+rand(i+3)*3.2+Math.sin(time*.6+i)*.15,3.4-t*3.1,-4.9+t*3.6+rand(i+9)*.6);const s=.025+rand(i+5)*.03;at.scale.set(s,s,s);at.updateMatrix();motes.setMatrixAt(i,at.matrix);}
  motes.instanceMatrix.needsUpdate=true;
 });
 // 햇살 판: 큰 창에서 바닥으로 비스듬히
 for(const [x,w] of [[-1.05,1.1],[0,1.25],[1.05,1.1]] as const){
  const beam=new T.Mesh(new T.PlaneGeometry(w,6.6),beamMat);beam.position.set(x*1.05+.4,2.2,-2.9);beam.rotation.set(-.98,0,-.12);beam.renderOrder=3;beam.castShadow=false;fx.add(beam);
 }
 // 바닥 위 창 모양 빛 웅덩이(창살 그림자 포함)
 const pool=new T.Group();pool.position.set(.6,.15,-2.1);pool.scale.set(1,1,.9);fx.add(pool);
 for(const [px,pw] of [[-1.4,1.25],[0,1.25],[1.4,1.25]] as const){const geo=new T.ShapeGeometry(archShape(pw,2.2),10);geo.rotateX(Math.PI/2);const m=new T.Mesh(geo,poolMat);m.position.x=px;m.renderOrder=2;pool.add(m);}
 fx.add(motes);
 // 앞 벽 위 화분·담쟁이(가까운 전경, 꾸미기 중엔 흐리게)
 const fg=new T.Group();fx.add(fg);
 const fgPaint=(c:number)=>{const m=new T.MeshStandardMaterial({color:c,roughness:.9,flatShading:true,transparent:true,opacity:1});fgMats.push(m);return m;};
 const potM=fgPaint(0xc98a63),leafA=fgPaint(0x6aa35e),leafB=fgPaint(0x8bbd6b),flowerM=fgPaint(0xf3a9b4);
 for(const [x,z] of [[-6.6,5.8],[-3.4,5.8],[3.4,5.8],[6.6,5.8],[-7.3,2.5],[7.3,2.5],[-7.3,-1.5],[7.3,-1.5]] as const){
  const y=z>5?.85:1.25;const pot=new T.Mesh(new T.CylinderGeometry(.24,.18,.3,8),potM);pot.position.set(x,y+.15,z);fg.add(pot);
  for(let k=0;k<5;k++){const leaf=new T.Mesh(new T.SphereGeometry(.2,7,5),k%2?leafA:leafB);leaf.position.set(x+Math.cos(k*1.3)*.18,y+.42+(k%2)*.12,z+Math.sin(k*1.3)*.18);leaf.scale.set(1,.7,1);fg.add(leaf);}
  for(let k=0;k<3;k++){const vine=new T.Mesh(new T.SphereGeometry(.12,6,4),leafA);vine.position.set(x+(z>5?(k-1)*.22:0)+(z>5?0:(x>0?.22:-.22)),y-.15-k*.25,z+(z>5?.24:(k-1)*.2));vine.scale.set(1,.6,.7);fg.add(vine);}
  const fl=new T.Mesh(new T.SphereGeometry(.08,6,4),flowerM);fl.position.set(x+.1,y+.62,z);fg.add(fl);
 }
 fx.remove(fg);fx.add(mergeByMaterial(fg));
 parent.add(fx);
 return {root,fx};
}

// ---------- 방 가구 20종(입체) ----------
/**
 * 가구 번호(main.ts FURNITURE 순서)별 모델. 이전과 같은 칸 크기·높이(앉기 0번, 읽기 5번 자세가 맞게)를 지켜요.
 * world.updateRoomFurniture가 저장된 칸 위치로 옮겨요.
 */
export function roomFurnitureModel(id:number){
 const g=new T.Group();g.name='room-furniture-'+id;const out:T.Mesh[]=[];const o=<M extends T.Mesh>(m:M)=>{out.push(m);return m;};
 if(id===0){ // 버섯 의자: 둥근 버섯 갓 + 흰 점 + 굵은 기둥
  o(cy(g,0xf6e8cf,0,.3,0,.3,.4,.6,12));
  const cap=o(sp(g,0xe56f86,0,.6,0,.62,1,.45,1,16));cap.position.y=.62;
  for(let i=0;i<7;i++){const a=i/7*Math.PI*2+.3,r=i%2?.38:.26;sp(g,0xfff6e4,Math.cos(a)*r,.83-r*.25,Math.sin(a)*r,.07,1,.35,1,6);}
  sp(g,0xfff6e4,0,.89,0,.09,1,.3,1,6);
  for(let i=0;i<5;i++){const a=i/5*Math.PI*2;sp(g,0x8bbd6b,Math.cos(a)*.42,.05,Math.sin(a)*.42,.14,1,.35,1,6);}
 }else if(id===1){ // 새싹 화분: 테라코타 화분 + 큰 떡잎 둘 + 덩굴손
  o(mk(g,new T.LatheGeometry([new T.Vector2(.0,0),new T.Vector2(.28,0),new T.Vector2(.36,.45),new T.Vector2(.42,.5),new T.Vector2(.42,.6),new T.Vector2(.0,.6)],14),paint(0xc9805a),0,0,0));
  cy(g,0x6b4a2f,0,.58,0,.37,.37,.04,12);
  cy(g,0x579a68,0,.95,0,.035,.05,.8,6);
  for(const side of [-1,1]){const leaf=o(sp(g,side<0?0x87bf79:0x9bd08a,side*.32,1.38,0,.36,1,.16,.6,10));leaf.rotation.z=side*.45;sp(g,0x6aa35e,side*.32,1.4,0,.3,.08,.06,.04,4);}
  const curl=to(g,0x6aa35e,.08,1.52,0,.1,.018,Math.PI*1.5,10);curl.rotation.y=.4;
 }else if(id===2){ // 곰 인형: 몸·머리·귀·주둥이·팔다리·리본
  const fur=0xc0905f,light=0xe8c79a;
  o(sp(g,fur,0,.5,0,.44,1,1.05,.9,14));sp(g,light,0,.48,.3,.26,1,1.1,.5,10);
  o(sp(g,fur,0,1.08,.03,.34,1,.95,.95,14));sp(g,light,0,1.02,.3,.15,1.1,.8,.8,10);sp(g,0x3d2a20,0,1.07,.43,.05,1.2,.8,.8,6);
  for(const s of [-1,1]){o(sp(g,fur,s*.25,1.36,0,.12,1,1,.6,8));sp(g,light,s*.25,1.36,.05,.07,1,1,.4,6);sp(g,0x2b1d16,s*.12,1.15,.31,.035,1,1,.6,5);
   const arm=o(sp(g,fur,s*.42,.62,.08,.14,1,1.6,1,8));arm.rotation.z=s*.6;o(sp(g,fur,s*.22,.12,.22,.16,1,.8,1.4,8));sp(g,light,s*.22,.12,.38,.09,1,1,.4,6);}
  for(const s of [-1,1]){const bow=sp(g,0xe9788b,s*.1,.86,.27,.09,1.3,.8,.6,6);bow.rotation.z=s*.4;}sp(g,0xd65a76,0,.86,.29,.045,1,1,1,5);
 }else if(id===3){ // 둥근 창문: 받침대 위 둥근 창(창밖 숲 그림)
  const tex=windowForestTexture();
  const winGeo=new T.CircleGeometry(.62,24);{const uv=winGeo.getAttribute('uv');for(let i=0;i<uv.count;i++)uv.setXY(i,.25+uv.getX(i)*.5,uv.getY(i));}
  const glass=mk(g,winGeo,new T.MeshBasicMaterial({color:tex?0xffffff:0xbfe2ee,map:tex??null,toneMapped:false}),0,1.55,.02);glass.castShadow=false;
  o(to(g,0x8c6957,0,1.55,0,.66,.09,Math.PI*2,24));bx(g,0x8c6957,0,1.55,.05,.05,1.25,.04);bx(g,0x8c6957,0,1.55,.05,1.25,.05,.04);
  bx(g,0xa98063,0,.86,.08,1.2,.1,.32);for(let k=0;k<3;k++)sp(g,[0xf3a9b4,0xfff0b8,0xb987c2][k],-.35+k*.35,.98,.12,.09,1,.8,1,6);
  o(cy(g,0x8c6957,0,.42,0,.06,.08,.8,8));cy(g,0x8c6957,0,.04,0,.4,.45,.08,12);
  for(let i=0;i<6;i++){const a=i/6*Math.PI*2;const leaf=sp(g,0x8bbd6b,Math.cos(a)*.7,1.55+Math.sin(a)*.7,.06,.09,1,.6,.6,5);leaf.rotation.z=a;}
 }else if(id===4){ // 구름 침대: 아치 머리판 + 둥근 매트리스 + 구름 이불 + 베개
  o(mk(g,new T.ExtrudeGeometry(archShape(1.75,1.45),{depth:.14,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,bevelSegments:1,curveSegments:12}),wood(0xc99a6e),0,0,-1.12));
  sp(g,0xffe08a,0,1.1,-.96,.1,1,1,.4,6);
  o(mk(g,new T.BoxGeometry(1.72,.36,2.1),wood(0xd8b086),0,.3,.03));
  for(const x of [-.78,.78])for(const z of [-.98,1.02])cy(g,0xb98a62,x,.12,z,.07,.08,.24,8);
  o(mk(g,new T.CapsuleGeometry(.24,1.25,4,10),paint(0xf6eee0,{flat:false}),0,.6,.05)).rotation.set(Math.PI/2,0,0);
  (g.children[g.children.length-1] as T.Mesh).scale.set(3.3,1,1);
  for(let i=0;i<9;i++){const x=-.55+(i%3)*.55,z=-.05+Math.floor(i/3)*.42;o(sp(g,i%2?0xcfe8f2:0xe4f3f8,x,.78,z,.36,1,.42,.8,10));}
  for(const s of [-1,1])o(sp(g,0xfff7e9,s*.38,.86,-.75,.3,1.1,.42,.7,10));
 }else if(id===5){ // 모험 책장: 아치 꼭대기 + 옆판 + 높이·색이 다른 책등 + 화분
  for(const s of [-1,1])o(mk(g,new T.BoxGeometry(.1,2.1,.58),wood(0x906b50),s*.62,1.05,0));
  mk(g,new T.BoxGeometry(1.25,2.1,.06),wood(0x7d5c44),0,1.05,-.27);
  o(mk(g,new T.ExtrudeGeometry(archShape(1.34,.4),{depth:.58,bevelEnabled:false,curveSegments:10}),wood(0xa77a57),0,2.1,-.29));
  sp(g,0xf2be58,0,2.4,.3,.08,1,1,.5,6);
  const colors=[0xd88984,0x83b6ae,0xefd18c,0xa98ac7,0x7fb26b,0xe9788b,0xc4a07a];
  for(const [si,y] of [.12,.78,1.44].entries()){mk(g,new T.BoxGeometry(1.2,.07,.55),wood(0xc49a70),0,y,0);
   let x=-.52;for(let b=0;b<7&&x<.48;b++){const w=.1+rand(si*10+b)*.07,h=.38+rand(si*10+b+4)*.2;const book=bx(g,colors[(b+si*2)%colors.length],x+w/2,y+.04+h/2,.04,w,h,.38);if(b===4){book.rotation.z=-.25;book.position.x+=.04;}bx(g,0xfff3d8,x+w/2,y+.04+h*.7,.235,w*.8,.04,.01);x+=w+.015;}}
  cy(g,0xc98a63,.38,2.16+.0,.05,.1,.08,.16,8).position.y=2.2;sp(g,0x7fb26b,.38,2.38,.05,.14,1,.8,1,7);
 }else if(id===6){ // 별빛 조명: 굽은 기둥 + 꽃잎 갓 + 빛나는 별
  cy(g,0x8a6850,0,.05,0,.32,.36,.1,14);
  const pole=o(mk(g,new T.TubeGeometry(new T.QuadraticBezierCurve3(new T.Vector3(0,.1,0),new T.Vector3(0,1.5,0),new T.Vector3(.35,1.7,0)),10,.04,6,false),wood(0x9c795a),0,0,0));pole.castShadow=true;
  for(let i=0;i<6;i++){const a=i/6*Math.PI*2;const petal=o(sp(g,i%2?0xf7d9a0:0xf3c27a,.35+Math.cos(a)*.18,1.62,Math.sin(a)*.18,.2,1,.45,.6,8));petal.rotation.set(Math.sin(a)*.6,0,-Math.cos(a)*.6);}
  sp(g,0xffe699,.35,1.52,0,.14).material=glow(0xffe699,.9);
  const star=mk(g,new T.OctahedronGeometry(.13,0),glow(0xfff0a6,1),.35,1.92,0);star.scale.set(1,1.3,.5);
 }else if(id===7){ // 베리 바구니: 짠 바구니 + 손잡이 + 수북한 베리
  o(mk(g,new T.LatheGeometry([new T.Vector2(0,0),new T.Vector2(.36,0),new T.Vector2(.48,.42),new T.Vector2(.5,.48),new T.Vector2(0,.48)],14),wood(0xc08a58),0,0,0));
  for(const y of [.14,.28,.42])to(g,0xa06e44,0,y,0,.4+y*.22,.025,Math.PI*2,20).rotation.x=Math.PI/2;
  o(to(g,0xa06e44,0,.5,0,.46,.04,Math.PI,14));
  for(let i=0;i<11;i++){const a=i*2.4,r=i<3?.1:.3;sp(g,i%3?0xe84f70:0xd03a5c,Math.cos(a)*r,.55+(i<3?.12:0),Math.sin(a)*r,.12,1,1.1,1,8);}
  for(const s of [-1,1]){const leaf=sp(g,0x6aa35e,s*.2,.72,.1,.13,1,.3,.6,6);leaf.rotation.z=s*.5;}
 }else if(id===8){ // 해바라기 화분
  o(mk(g,new T.LatheGeometry([new T.Vector2(0,0),new T.Vector2(.34,0),new T.Vector2(.44,.55),new T.Vector2(.5,.6),new T.Vector2(0,.6)],14),paint(0xc9824b),0,0,0));
  cy(g,0x5d934b,0,1.05,0,.045,.06,1.1,7);
  for(const s of [-1,1]){const leaf=o(sp(g,0x6aa35e,s*.22,.95+(s>0?.2:0),0,.24,1,.12,.5,8));leaf.rotation.z=s*.5;}
  const head=new T.Group();head.position.set(0,1.68,.05);head.rotation.x=-.25;g.add(head);
  for(let i=0;i<14;i++){const a=i/14*Math.PI*2;const petal=o(sp(head,i%2?0xf6cb42:0xf2b938,Math.cos(a)*.38,Math.sin(a)*.38,0,.17,1,.42,.12,8));petal.rotation.z=a+Math.PI/2;}
  o(cy(head,0x6e512f,0,0,.05,.24,.24,.12,16)).rotation.x=Math.PI/2;
  for(let i=0;i<8;i++){const a=i*2.4,r=.06+rand(i)*.12;sp(head,0x4d3720,Math.cos(a)*r,Math.sin(a)*r,.12,.03,1,1,1,4);}
 }else if(id===9){ // 달빛 컴퍼스 장식: 세 다리 받침 + 황동 고리 + 초승달 + 바늘
  for(let i=0;i<3;i++){const a=i/3*Math.PI*2;const leg=o(cy(g,0x8665a5,Math.cos(a)*.22,.55,Math.sin(a)*.22,.03,.05,1.15,6));leg.rotation.set(Math.sin(a)*.22,0,-Math.cos(a)*.22);}
  const dial=new T.Group();dial.position.y=1.25;g.add(dial);
  o(to(dial,0xd4aa62,0,0,0,.52,.06,Math.PI*2,28));cy(dial,0xf7efd8,0,0,0,.48,.48,.04,24).rotation.x=Math.PI/2;
  const needle=mk(dial,new T.OctahedronGeometry(.1,0),paint(0xe9788b),0,.18,.04);needle.scale.set(.6,2.4,.3);const needle2=mk(dial,new T.OctahedronGeometry(.1,0),paint(0x7567ad),0,-.18,.04);needle2.scale.set(.6,2.4,.3);
  const moon=o(to(g,0xd9c6ff,.0,1.95,0,.22,.07,Math.PI*1.3,14));moon.rotation.z=-.4;sp(g,0xfff0a6,.32,2.1,0,.05).material=glow(0xfff0a6,.9);
 }else if(id===10){ // 조각케이크 쿠션: 두 층 케이크 + 크림 물결 + 딸기
  o(cy(g,0xf0bd70,0,.2,0,.74,.8,.38,20));cy(g,0xfff3e0,0,.42,0,.76,.76,.06,20);o(cy(g,0xf6c98a,0,.6,0,.62,.68,.3,20));
  for(let i=0;i<14;i++){const a=i/14*Math.PI*2;sp(g,0xfff3e0,Math.cos(a)*.64,.76,Math.sin(a)*.64,.11,1,.7,1,6);if(i%2)sp(g,0xfff3e0,Math.cos(a)*.69,.62,Math.sin(a)*.69,.06,1,1.6,1,5);}
  cy(g,0xfff3e0,0,.77,0,.6,.6,.05,20);
  for(let i=0;i<5;i++){const a=i/5*Math.PI*2;const s=sp(g,0xe84f70,Math.cos(a)*.35,.9,Math.sin(a)*.35,.12,1,1.2,1,8);s.rotation.z=.2;sp(g,0x6aa35e,Math.cos(a)*.35,1.02,Math.sin(a)*.35,.05,1.5,.4,1.5,5);}
  sp(g,0xe84f70,0,.96,0,.15,1,1.2,1,8);
 }else if(id===11){ // 물방울 저울
  o(cy(g,0x8f6949,0,.1,0,.5,.6,.2,14));o(cy(g,0x8f6949,0,.85,0,.06,.08,1.3,8));
  const beam=o(bx(g,0xd6b878,0,1.48,0,1.4,.08,.1));beam.rotation.z=.08;sp(g,0xd6b878,0,1.56,0,.09);
  for(const s of [-1,1]){const x=s*.62,yb=1.48+s*-.05;for(const dz of [-.12,.12])cy(g,0xb7a17a,x,yb-.28,dz,.008,.008,.55,4);
   o(mk(g,new T.SphereGeometry(.3,14,6,0,Math.PI*2,Math.PI/2,Math.PI/2),paint(0x9bd6df,{flat:false}),x,yb-.45,0));
   const drop=sp(g,0x7fd0e0,x,yb-.38,0,.09,1,1,1,8);drop.material=paint(0x7fd0e0,{rough:.2,flat:false});const tip=mk(g,new T.ConeGeometry(.07,.14,8),paint(0x7fd0e0,{rough:.2}),x,yb-.24,0);tip.castShadow=false;}
 }else if(id===12){ // 별빛 그래프판: 이젤 + 판 + 입체 막대 + 별
  for(const s of [-1,1]){const leg=o(mk(g,new T.BoxGeometry(.08,2.1,.08),wood(0x7f654f),s*.6,1.0,0));leg.rotation.z=s*.12;}
  const back=mk(g,new T.BoxGeometry(.08,1.9,.08),wood(0x7f654f),0,.95,-.45);back.rotation.x=-.3;
  o(mk(g,new T.BoxGeometry(1.7,1.4,.1),wood(0x8f7055),0,1.3,.05));bx(g,0xf8edca,0,1.3,.11,1.5,1.2,.03);
  const heights=[.35,.6,.85];heights.forEach((h,i)=>{bx(g,[0xf38aa3,0x83b6ae,0xf0c65f][i],-.45+i*.45,.78+h/2,.18,.28,h,.14);});
  bx(g,0x7f654f,0,.73,.15,1.3,.04,.06);
  const star=mk(g,new T.OctahedronGeometry(.14,0),glow(0xf2be58,.6),.45,1.82,.2);star.scale.set(1,1.2,.4);
 }else if(id===13){ // 학년 수학 수료장: 금테 액자 + 종이 + 리본 꽃장식
  o(mk(g,new T.BoxGeometry(1.72,1.52,.14),paint(0xd9b36d,{rough:.5}),0,1.28,0));bx(g,0xfff7dc,0,1.28,.08,1.42,1.22,.02);
  for(let i=0;i<4;i++)bx(g,0xcdbf9f,0,1.55-i*.16,.1,.9-(i%2)*.3,.035,.01);
  const rosette=new T.Group();rosette.position.set(.4,.95,.14);g.add(rosette);
  for(let p=0;p<10;p++){const a=p/10*Math.PI*2;sp(rosette,0xb58bd3,Math.cos(a)*.13,Math.sin(a)*.13,0,.08,1,1,.4,6);}sp(rosette,P.gold,0,0,.03,.09,1,1,.5,8);
  for(const s of [-1,1]){const tail=bx(rosette,0xb58bd3,s*.07,-.22,0,.08,.3,.02);tail.rotation.z=s*.25;}
  for(const s of [-1,1]){const leg=bx(g,0xa98063,s*.4,.3,-.18,.08,.7,.08);leg.rotation.x=.2;}
 }else if(id===14){ // 반듯반듯 도형 액자: 액자 밖으로 튀어나온 입체 도형
  o(mk(g,new T.BoxGeometry(1.65,1.55,.16),wood(0xa57959),0,1.3,0));bx(g,0xf8efd0,0,1.3,.09,1.38,1.28,.02);
  const tri=o(mk(g,new T.ConeGeometry(.3,.5,3),paint(0xe98983),-.4,1.5,.22));tri.rotation.x=Math.PI/2;tri.rotation.y=Math.PI;
  o(mk(g,new T.BoxGeometry(.4,.4,.2),paint(0x75a9a0),.38,1.5,.2));
  o(mk(g,new T.SphereGeometry(.2,12,8),paint(0xf2be58),0,.95,.2));
  for(const s of [-1,1]){const leg=bx(g,0x8a6448,s*.45,.3,-.15,.08,.7,.08);leg.rotation.x=.2;}
 }else if(id===15){ // 똑딱 숲시계: 아치 몸통 키다리 시계 + 시계판 + 추 + 잎 장식
  o(mk(g,new T.ExtrudeGeometry(archShape(.9,2.15),{depth:.5,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,bevelSegments:1,curveSegments:12}),wood(0x9a704d),0,0,-.25));
  const face=o(cy(g,0xf5db8c,0,1.72,.28,.36,.36,.06,24));face.rotation.x=Math.PI/2;
  to(g,P.gold,0,1.72,.3,.37,.03,Math.PI*2,24);
  for(let i=0;i<12;i++){const a=i/12*Math.PI*2;bx(g,0x5f4a38,Math.cos(a)*.29,1.72+Math.sin(a)*.29,.32,.03,.03,.01);}
  const hour=bx(g,0x3d2a20,0,1.8,.33,.04,.18,.01);hour.rotation.z=-.4;const minute=bx(g,0x3d2a20,.05,1.68,.335,.03,.28,.01);minute.rotation.z=-2.4;
  bx(g,0xf3e1bb,0,.85,.26,.5,.9,.02);cy(g,0x6f5a3a,0,.98,.28,.01,.01,.5,4);sp(g,P.gold,0,.7,.29,.11,1,1,.4,8);
  for(const s of [-1,1]){const leaf=sp(g,0x6aa35e,s*.2,2.28,.2,.15,1,.4,.5,6);leaf.rotation.z=s*.6;}sp(g,0xe9788b,0,2.3,.25,.07);
 }else if(id===16){ // 열칸 무지개 러그: 10칸 무지개 부채꼴
  const colors=[0xf19aa1,0xf4cd6a,0x80bca8,0xa98ac7,0xf0a86e];
  for(let p=0;p<10;p++){const ring=mk(g,new T.RingGeometry(.3,1.45,10,1,p/10*Math.PI*2,Math.PI*2/10-.03),paint(colors[p%5],{rough:1}),0,.05,0);ring.rotation.x=-Math.PI/2;ring.castShadow=false;}
  const c=mk(g,new T.CircleGeometry(.3,16),paint(0xfff3d8,{rough:1}),0,.055,0);c.rotation.x=-Math.PI/2;
  const edge=mk(g,new T.RingGeometry(1.45,1.55,40),paint(0xc98f7a,{rough:1}),0,.045,0);edge.rotation.x=-Math.PI/2;
  for(let p=0;p<10;p++){const a=p/10*Math.PI*2+.31;sp(g,0xfff3d8,Math.cos(a)*.9,.07,-Math.sin(a)*.9,.08,1,.3,1,5);}
 }else if(id===17){ // 숲 편지 액자: 입체 봉투 + 밀랍 도장
  o(mk(g,new T.BoxGeometry(1.65,1.35,.16),wood(0xa77858),0,1.12,0));bx(g,0xfff2d3,0,1.12,.09,1.35,1.05,.02);
  o(bx(g,0xf7e2c4,0,1.08,.16,.9,.56,.08));
  const flap=mk(g,new T.ConeGeometry(.45,.32,4),paint(0xecd2ae),0,1.22,.21);flap.rotation.set(Math.PI/2,Math.PI/4,0);flap.scale.set(1.4,1,.2);
  sp(g,0xd65a76,0,1.12,.26,.09,1,1,.4,10);
  for(const s of [-1,1]){const leg=bx(g,0x8a6448,s*.45,.25,-.15,.08,.6,.08);leg.rotation.x=.2;}
 }else if(id===18){ // 반짝 호수 유리병: 나무 받침 + 둥근 유리병 + 물고기 + 코르크
  o(cy(g,0xb8875f,0,.15,0,.55,.6,.3,14));
  o(mk(g,new T.SphereGeometry(.5,16,12),paint(0xbfe7f2,{rough:.15,flat:false}),0,.78,0));
  mk(g,new T.SphereGeometry(.47,16,8,0,Math.PI*2,Math.PI*.45,Math.PI*.55),paint(0x67c5c3,{rough:.2,flat:false}),0,.79,0);
  cy(g,0xbfe7f2,0,1.28,0,.2,.24,.2,12);o(cy(g,0xc7a074,0,1.42,0,.19,.17,.14,10));
  for(const [x,y,c] of [[-.15,.7,0xf2a65a],[.18,.82,0xe9788b]] as const){const fish=sp(g,c,x,y,.42,.08,1.5,1,.5,6);const tail=mk(g,new T.ConeGeometry(.06,.1,4),paint(c),x+.14,y,.42);tail.rotation.z=Math.PI/2;fish.castShadow=false;}
  for(const s of [-1,1])sp(g,0xffe9b5,s*.26,1.0,.35,.05).material=glow(0xffe9b5,.8);
 }else{ // 19 별빛 나무 장식: 화분 + 둥근 나무 + 빛나는 별 열매 + 꼭대기 별
  o(cy(g,0xb58c63,0,.2,0,.5,.42,.4,12));cy(g,0x6b4a2f,0,.42,0,.46,.46,.04,12);
  o(cy(g,0x8a6850,0,.75,0,.08,.12,.7,7));
  for(const [x,y,z,r] of [[0,1.3,0,.48],[-.3,1.15,.12,.32],[.32,1.18,-.05,.3],[0,1.62,0,.3]] as const)o(sp(g,0x7fb26b,x,y,z,r,1,.9,1,10));
  for(let p=0;p<7;p++){const a=p*2.1,y=1.05+(p%3)*.25;sp(g,0xffe7a5,Math.cos(a)*.42,y,Math.sin(a)*.42,.07).material=glow(0xffe7a5,.9);}
  const star=mk(g,new T.OctahedronGeometry(.15,0),glow(0xf2be58,.8),0,2.0,0);star.scale.set(1,1.25,.45);
 }
 const line=outlineFor(out,.022,g);if(line)g.add(line);
 const merged=mergeByMaterial(g);merged.name=g.name;return merged;
}

