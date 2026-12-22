import * as T from 'three';
import {Kit,heart,maple,petal,star} from './home-kit';
import {CATALOG,type HomeObject} from './homestead';
import {reducedMotion} from './remaster/village-details';

/** 나의 집의 움직임: 놓을 때 톡, 누를 때 저마다 다른 반응, 늘 흐르는 물과 도는 날개. 정원·꾸미기·첫 장면이 함께 써요. */
type Shape='drop'|'petal'|'star'|'snow'|'bubble'|'heart'|'note'|'puff'|'leaf'|'candy';
type Motion='up'|'fall'|'float'|'ring'|'pop'|'orbit'|'bounce';
interface Bit {shape:Shape;color:T.Color;x:number;y:number;z:number;vx:number;vy:number;vz:number;g:number;born:number;life:number;size:number;spin:number;sway:number;orbit:number;floor:boolean;grow:number}
interface Actor {g:T.Object3D;born:number;life:number;tick(t:number):void}
type Scene2=(l:HomeLife,x:number,z:number,h:number)=>void;
interface React {say:string;move:Motion;shape:Shape;colors:number[];n?:number;h?:number;from?:number;act?:Scene2}

const flat=(s:T.Shape)=>new T.ShapeGeometry(s,6);
const note=()=>{const s=new T.Shape();s.absellipse(-.35,-.6,.42,.32,0,Math.PI*2,false,.3);const g=new T.ExtrudeGeometry(s,{depth:.12,bevelEnabled:false,curveSegments:8});const stem=new T.BoxGeometry(.14,1.5,.12);stem.translate(0,.15,.06);const flag=new T.BoxGeometry(.55,.2,.12);flag.rotateZ(-.45);flag.translate(.25,.75,.06);return [g,stem.toNonIndexed(),flag.toNonIndexed()];};
const merge=(list:T.BufferGeometry[])=>{const at:number[]=[];for(const g of list){const n=g.index?g.toNonIndexed():g;at.push(...(n.getAttribute('position').array as Float32Array));}const out=new T.BufferGeometry();out.setAttribute('position',new T.Float32BufferAttribute(at,3));return out;};
const shapes:Record<Shape,()=>T.BufferGeometry>={
 drop:()=>new T.SphereGeometry(.6,7,5),petal:()=>flat(petal(.55,1.4)),star:()=>flat(star(1,.5)),snow:()=>flat(star(1,.3,6)),bubble:()=>new T.TorusGeometry(.75,.13,5,16),
 heart:()=>flat(heart(.75)),note:()=>merge(note()),puff:()=>new T.IcosahedronGeometry(.9,1),leaf:()=>flat(maple(1)),candy:()=>new T.CapsuleGeometry(.42,.5,3,8)
};
const CAP=72,dummy=new T.Object3D(),rnd=Math.random;

// ── 나와서 움직이는 작은 친구들 ──
const butterflies=(colors:number[]):Scene2=>(l,x,z,h)=>{colors.forEach((c,i)=>{const g=new T.Group(),k=new Kit(.02);k.cyl(0x5a4338,0,0,0,.03,.03,.3,{r:[1.57,0,0],line:false});g.add(k.done());const wings=[-1,1].map(d=>{const w=new Kit(.02);w.cut(c,petal(.2,.42),.02,0,0,0,{r:[-1.57,0,-d*1.1],line:false});w.cut(0xfff0b8,petal(.1,.26),.03,0,.01,0,{r:[-1.57,0,-d*1.1],line:false});w.cut(c,petal(.16,.3),.02,0,0,0,{r:[-1.57,0,-d*2.2],line:false});g.add(w.done());return w.root;});
  l.actor(g,3.4,t=>{const a=t*1.9+i*2.1,r=.55+.3*Math.sin(t*1.3+i);g.position.set(x+Math.cos(a)*r,h*.6+.35+t*.32+Math.sin(t*3+i)*.18,z+Math.sin(a)*r);g.rotation.y=-a;wings.forEach((w,j)=>w.rotation.z=(j?1:-1)*(.35+Math.sin(t*20+i)*.75));g.scale.setScalar(1.25*Math.min(1,t*4,(3.4-t)*3));});});};
const book:Scene2=(l,x,z,h)=>{const g=new T.Group(),pages=[-1,1].map(d=>{const k=new Kit(.025);k.box(0xb85b6e,d*.34,-.03,0,.68,.06,.9);k.box(0xfffaf0,d*.32,.03,0,.6,.07,.8,{line:false});for(let i=0;i<4;i++)k.box(0xc9b79c,d*.32,.075,-.24+i*.16,.42,.01,.03,{line:false});g.add(k.done());return k.root;});
 l.actor(g,3.2,t=>{const up=Math.min(1,t*2.2),s=Math.min(1,t*4,(3.2-t)*4);g.position.set(x,h*.55+up*(h*.5+.35)+Math.sin(t*3)*.06,z+.3*up);g.rotation.set(.55,.5,0);g.scale.setScalar(s*1.05);const open=Math.max(.12,1.5-Math.max(0,t-.35)*3);pages.forEach((p,i)=>p.rotation.z=(i?1:-1)*open*(i?1:1));});};
const letter:Scene2=(l,x,z)=>{const k=new Kit(.03);k.box(0xfff6de,0,0,0,1,.68,.08);k.rope(0xc9a27a,[[-.48,.31,.06],[0,-.04,.07],[.48,.31,.06]],.02,{line:false});k.cut(0xe5705f,heart(.13),.05,0,-.02,.07,{line:false});const g=new T.Group();g.add(k.done());l.actor(g,3,t=>{const y=t<.5?t*3.6:1.8+Math.sin(t*4)*.09;g.position.set(x,y+.6,z+.2);g.rotation.set(0,.7+Math.sin(t*3)*.25,Math.sin(t*5)*.12);g.scale.setScalar(Math.min(1,t*4,(3-t)*4)*1.05);});};
/** 물에서 폴짝: 물건마다 다른 친구가 튀어 올라요. */
const jump=(draw:(k:Kit)=>void):Scene2=>(l,x,z)=>{const k=new Kit(.025);draw(k);const g=new T.Group();g.add(k.done());l.actor(g,2.3,t=>{const p=(t%1.15)/1.15,side=t<1.15?-1:1;g.position.set(x+side*(p-.5)*1,.15+1.9*4*p*(1-p)*.5,z);g.rotation.set(0,.75,-side*(p-.5)*1.7);g.scale.setScalar(1.1*Math.min(1,p*8,(1-p)*8));});};
const halo=(color:number,y:number,r=1.25,beam=false):Scene2=>(l,x,z)=>{const g=new T.Group();g.position.set(x,y,z);const m=new T.MeshBasicMaterial({color,transparent:true,opacity:.4,depthWrite:false,blending:T.NormalBlending});const orb=new T.Mesh(new T.SphereGeometry(r*.62,16,10),m);g.add(orb);const rays=new T.Group();g.add(rays);
 if(beam)for(const d of [-1,1]){const c=new T.Mesh(new T.ConeGeometry(.55,3.2,14,1,true),m);c.rotation.z=d*1.57;c.position.x=d*1.6;rays.add(c);}else for(let i=0;i<8;i++){const b=new T.Mesh(new T.BoxGeometry(.07,.42,.07),m),a=i*.785;b.position.set(Math.cos(a)*r,Math.sin(a)*r,0);b.rotation.z=a-1.57;rays.add(b);}
 l.actor(g,3,t=>{const s=Math.min(1,t*5);orb.scale.setScalar(s*(1+Math.sin(t*5)*.09));m.opacity=.42*Math.min(1,(3-t)*1.6);if(beam)rays.rotation.y=t*2.4;else{rays.rotation.set(0,.75,t*.7);rays.scale.setScalar(s*(1+Math.sin(t*5)*.12));}},m);};
const birds:Scene2=(l,x,z,h)=>{for(const i of [0,1]){const g=new T.Group(),k=new Kit(.022),c=i?0xf0b04e:0x5fa7c4;k.ball(c,0,0,0,.2,{s:[1,.95,1.3]});k.ball(c,0,.16,.2,.15);k.cone(0xef8b3c,0,.15,.38,.05,.14,{r:[1.57,0,0],line:false});for(const d of [-1,1])k.ball(0x43342f,d*.08,.2,.31,.025);g.add(k.done());const wings=[-1,1].map(d=>{const w=new Kit(.02);w.ball(c,d*.2,0,0,.18,{s:[1.4,.22,.8]});g.add(w.done());return w.root;});
  l.actor(g,3,t=>{const a=i*3.1+t*1.6,r=.35+t*.75;g.position.set(x+Math.cos(a)*r,h*.8+t*.75,z+Math.sin(a)*r);g.rotation.y=-a;wings.forEach((w,j)=>w.rotation.z=(j?1:-1)*Math.sin(t*22+i)*.8);g.scale.setScalar(1.2*Math.min(1,t*5,(3-t)*3));});}};
const sleepy=(c:number):Scene2=>(l,x,z)=>{for(let i=0;i<3;i++){const k=new Kit(.03),s=.16+.07*i;k.rope(c,[[-s,s,0],[s*.96,s,0],[s,s*.96,0],[-s*.96,-s,0],[-s,-s,0],[s,-s,0]],.05,{seg:5});const g=new T.Group();g.add(k.done());l.actor(g,3.2,t=>{const u=t-i*.45;g.visible=u>0;g.position.set(x-.8+u*.34+Math.sin(u*3)*.12,1.35+u*.62,z);g.rotation.set(0,.75,Math.sin(u*2)*.2);g.scale.setScalar(Math.max(.001,Math.min(1,u*4,(3.2-t)*3)));});}};
const guestHop=(c:number,ear:number):Scene2=>(l,x,z)=>{const k=new Kit(.025);k.ball(c,0,.24,0,.25);k.ball(c,0,.58,.03,.22);for(const d of [-1,1]){k.ball(c,d*.12,.76+ear*.1,0,.08,{s:[1,1+ear*2,.7]});k.ball(0x43342f,d*.08,.62,.22,.026);}k.ball(0xffffff,0,.24,-.24,.1);const g=new T.Group();g.add(k.done());l.actor(g,3,t=>{const a=t*2.1;g.position.set(x+Math.cos(a)*1.5,Math.abs(Math.sin(t*8))*.38,z+Math.sin(a)*1.5);g.rotation.y=-a;g.scale.setScalar(1.15*Math.min(1,t*5,(3-t)*4));});};

const flower=[0xf27d95,0xffc4d6,0xffe08a],sea=[0x2f9fc4,0x7fd6e4,0xffffff],night=[0xf3b93c,0xffe084,0x8d86d6],sweet=[0xe96f86,0x55bfb4,0xf4b83f,0x9d84c4],snow=[0xffffff,0xaedcf0,0x7fbfe0],spore=[0xdf6b60,0xf0a35e,0xfff1d2];
const fish=(c:number)=>(k:Kit)=>{k.ball(c,0,0,0,.24,{s:[1.5,.9,.6]});k.cone(c,-.42,0,0,.17,.24,{r:[0,0,-1.57],s:[1,1,.4]});k.ball(0xffffff,.2,.05,.13,.06);k.ball(0x43342f,.21,.05,.17,.035);};
const frog=(k:Kit)=>{k.ball(0x7fb85f,0,0,0,.25,{s:[1.1,.85,1]});for(const d of [-1,1]){k.ball(0x7fb85f,d*.13,.2,.1,.09);k.ball(0x43342f,d*.13,.23,.17,.04);k.ball(0x6fa556,d*.24,-.12,.05,.1,{s:[.7,.6,1.6]});}};
/** 0~23은 처음 물건, 24~59는 테마 물건, 60~71은 손님 선물이에요. */
export const REACTIONS:React[]=[
 {say:'흙먼지가 퐁퐁!',move:'ring',shape:'puff',colors:[0xd9bd90,0xc4a271]},
 {say:'조약돌이 또르르!',move:'bounce',shape:'drop',colors:[0xb9b6a6,0x98a0a0,0xd9d4c4]},
 {say:'나무 위에서 통통!',move:'up',shape:'note',colors:[0xb87b45,0xe0a24a]},
 {say:'꽃잎이 살랑살랑!',move:'fall',shape:'petal',colors:flower,h:2},
 {say:'작은 새가 앉았다 가요!',move:'pop',shape:'note',colors:[0x4c8fb0],n:4,act:birds},
 {say:'똑똑! 어서 와요!',move:'float',shape:'heart',colors:[0xe5705f,0xf79ab4],n:7},
 {say:'딸기 향에 나비가 왔어요!',move:'float',shape:'petal',colors:[0xffffff,0xf27d95],n:6,act:butterflies([0xf27d95,0xf4b83f])},
 {say:'해바라기가 빙그르르!',move:'orbit',shape:'petal',colors:[0xf4b83f,0xffdb63],act:butterflies([0xf0913f])},
 {say:'보랏빛 향기가 퍼져요!',move:'ring',shape:'petal',colors:[0x9d84c4,0xc9b5e8],n:14,act:butterflies([0x8f74c9,0xf79ab4])},
 {say:'버섯 씨가 폴폴!',move:'float',shape:'puff',colors:[0xe6a19d,0xfff1d2],n:12},
 {say:'나뭇잎 비가 내려요!',move:'fall',shape:'petal',colors:[0x6fa556,0x9ccb6d,0x4f8a55],n:16,h:3.4,act:birds},
 {say:'열매가 툭툭!',move:'bounce',shape:'drop',colors:[0xd95262,0xe99782],n:8,h:2.7},
 {say:'물이 하늘까지 솟아요!',move:'up',shape:'drop',colors:sea,n:40,h:2.2,from:3.8},
 {say:'그늘 아래 노래가 들려요!',move:'orbit',shape:'note',colors:[0x5f9a5d,0xe5705f,0xe0a24a],h:2.6},
 {say:'냠냠, 소풍 시간!',move:'pop',shape:'candy',colors:sweet,h:1.2},
 {say:'토끼가 같이 뛰재요!',move:'pop',shape:'star',colors:[0xf4b83f,0xc9b2db],n:8,act:guestHop(0xf3e6d2,1)},
 {say:'새싹이 쑥쑥!',move:'up',shape:'petal',colors:[0x7fb069,0xb0dd8b],n:16,h:2.4},
 {say:'물레방아가 힘차게!',move:'up',shape:'drop',colors:sea,n:24,h:1.6},
 {say:'나란히 앉아 쉬어요!',move:'float',shape:'heart',colors:[0xf27d95,0xe5705f],n:8,h:1.2},
 {say:'등불이 반짝 켜졌어요!',move:'float',shape:'star',colors:[0xf4b83f],n:6,h:2.4,act:halo(0xffcf4a,2.1)},
 {say:'편지가 왔어요!',move:'pop',shape:'heart',colors:[0xe5705f],n:6,h:1.6,act:letter},
 {say:'새가 길을 알려 줘요!',move:'pop',shape:'star',colors:[0xf0b04e],n:5,h:1.6,act:birds},
 {say:'씽씽! 바람이 불어요!',move:'orbit',shape:'petal',colors:[0x9ccb6d,0xffffff,0xf79ab4],n:18,h:2.6},
 {say:'꽃비가 내려요!',move:'fall',shape:'petal',colors:flower,n:26,h:3.8},
 // 버섯 마을
 {say:'버섯 갓이 환해졌어요!',move:'float',shape:'puff',colors:spore,n:7,h:1.4,act:halo(0xffb35c,1.8,1.3)},
 {say:'폭신! 버섯이 통통 튀어요!',move:'ring',shape:'puff',colors:spore,n:14},
 {say:'개구리가 폴짝!',move:'up',shape:'drop',colors:sea,n:12,h:1,act:jump(frog)},
 {say:'버섯 이야기책이 열렸어요!',move:'float',shape:'puff',colors:spore,n:8,h:2.2,act:book},
 {say:'버섯 그네가 흔들흔들!',move:'orbit',shape:'note',colors:[0xdf6b60,0xf0a35e],n:8,h:2},
 {say:'버섯 갓 아래서 콜콜',move:'fall',shape:'puff',colors:spore,n:8,h:2.2,act:sleepy(0xdf6b60)},
 // 바닷가
 {say:'등대가 빙글빙글 비춰요!',move:'float',shape:'bubble',colors:sea,n:5,h:1.8,act:halo(0xffd24a,1.9,.9,true)},
 {say:'진주가 데구루루!',move:'bounce',shape:'drop',colors:[0xffffff,0xffe3ea],n:10,h:1},
 {say:'물고기가 첨벙!',move:'up',shape:'drop',colors:sea,n:22,h:1.3,act:jump(fish(0xf0913f))},
 {say:'파도 소리 나는 책이에요!',move:'float',shape:'bubble',colors:sea,n:12,h:2.2,act:book},
 {say:'출렁출렁 파도를 타요!',move:'ring',shape:'drop',colors:sea,n:20},
 {say:'조개 속에서 쿨쿨',move:'float',shape:'bubble',colors:sea,n:10,h:1,act:sleepy(0x2f86a6)},
 // 별밤
 {say:'달님이 불을 켰어요!',move:'orbit',shape:'star',colors:night,n:8,h:1.8,act:halo(0xffdf6a,1.5,1.2)},
 {say:'달을 타고 두둥실!',move:'float',shape:'star',colors:night,n:12,h:.8},
 {say:'별똥별이 풍덩!',move:'fall',shape:'star',colors:night,n:9,h:3.6,act:jump(k=>k.cut(0xffd24a,star(.32,.55),.12,0,0,0))},
 {say:'별자리 책을 펼쳤어요!',move:'orbit',shape:'star',colors:night,n:14,h:2.6,act:book},
 {say:'별까지 닿을 것 같아!',move:'pop',shape:'star',colors:night,n:16,h:2},
 {say:'별을 세다 잠들어요',move:'fall',shape:'star',colors:night,n:12,h:3,act:sleepy(0x6a64b0)},
 // 과자집
 {say:'사탕 불빛이 달콤해요!',move:'pop',shape:'candy',colors:sweet,n:12,h:1.8,act:halo(0xff9db0,1.86,1.2)},
 {say:'바삭! 과자 가루가 날려요!',move:'ring',shape:'candy',colors:[0xe0a868,0xf6a5b8,0xfff6dc],n:14},
 {say:'우유가 퐁당!',move:'up',shape:'drop',colors:[0xffffff,0xbfeae4],n:20,h:1.2,act:jump(k=>{k.ball(0xe0586e,0,0,0,.24);k.rope(0x5f9a5d,[[0,.2,0],[.06,.42,0]],.03);})},
 {say:'요리책에서 사탕이 쏟아져요!',move:'fall',shape:'candy',colors:sweet,n:16,h:3,act:book},
 {say:'달콤한 바람이 솔솔!',move:'orbit',shape:'heart',colors:[0xe96f86,0x55bfb4],n:10,h:1.8},
 {say:'케이크 위에서 새근새근',move:'float',shape:'heart',colors:[0xf6a5b8,0xe0586e],n:8,h:1,act:sleepy(0xe0586e)},
 // 겨울 오두막
 {say:'눈사람이 등불을 들었어요!',move:'fall',shape:'snow',colors:snow,n:10,h:2.8,act:halo(0xffcf6a,1,1.1)},
 {say:'눈길을 슝슝!',move:'pop',shape:'snow',colors:snow,n:16,h:.4},
 {say:'빙글빙글 스케이트!',move:'orbit',shape:'snow',colors:snow,n:14,h:.6,act:guestHop(0x4f6f86,0)},
 {say:'따뜻한 겨울 이야기예요!',move:'fall',shape:'snow',colors:snow,n:14,h:3.2,act:book},
 {say:'나무에서 눈이 쏟아져요!',move:'fall',shape:'puff',colors:[0xffffff,0xe2f2fa],n:24,h:3.2},
 {say:'얼음집은 포근해요, 쿨쿨',move:'fall',shape:'snow',colors:snow,n:10,h:2.6,act:sleepy(0x4c83a0)},
 // 꽃 정원
 {say:'딸랑! 방울꽃이 울려요!',move:'float',shape:'note',colors:[0xb58ad6,0xf4b83f],n:7,h:1.6,act:halo(0xffe07a,1.5,1.1)},
 {say:'꽃잎이 포옥 안아 줘요!',move:'pop',shape:'petal',colors:flower,n:16,h:1.2},
 {say:'연잎 위로 개구리가 폴짝!',move:'up',shape:'petal',colors:flower,n:12,h:1.4,act:jump(frog)},
 {say:'꽃말 책이 활짝!',move:'float',shape:'petal',colors:flower,n:14,h:2.2,act:(l,x,z,h)=>{book(l,x,z,h);butterflies([0xf27d95])(l,x,z,h);}},
 {say:'장미 향이 흔들흔들!',move:'fall',shape:'petal',colors:flower,n:22,h:3.2},
 {say:'해님꽃도 꾸벅꾸벅',move:'fall',shape:'petal',colors:flower,n:10,h:2.4,act:sleepy(0x4f8a55)},
 // 손님 선물
 {say:'종이배가 출렁!',move:'up',shape:'drop',colors:sea,n:14,h:.9},
 {say:'꽃 바람개비가 팽그르르!',move:'orbit',shape:'petal',colors:[0xf7a4c4,0xc9a4e6],n:12,h:1.4},
 {say:'책벌레가 고개를 까딱!',move:'float',shape:'note',colors:[0x9d84c4],n:6,h:1,act:book},
 {say:'솔방울이 톡톡!',move:'bounce',shape:'drop',colors:[0x966341,0xb07b50],n:8,h:1.7},
 {say:'당근이 쏙 올라와요!',move:'up',shape:'petal',colors:[0x7fb069,0xf0913f],n:14,h:1.3},
 {say:'작은 달이 떠올라요!',move:'orbit',shape:'star',colors:night,n:10,h:1.2,act:halo(0xffe07a,1,1)},
 {say:'낙엽이 와르르!',move:'pop',shape:'leaf',colors:[0xe0693f,0xf0a24e,0xc94f3e],n:20,h:.8},
 {say:'꿀벌이 윙윙!',move:'orbit',shape:'drop',colors:[0xf4b83f],n:10,h:1.4},
 {say:'구름에서 비가 톡톡!',move:'fall',shape:'drop',colors:sea,n:14,h:1.4},
 {say:'실뭉치가 데굴데굴!',move:'ring',shape:'bubble',colors:[0x6fb3b8,0xe5705f],n:10},
 {say:'연잎에서 물방울이 또르르!',move:'bounce',shape:'drop',colors:sea,n:12,h:1.4},
 {say:'이슬이 반짝반짝!',move:'float',shape:'star',colors:[0x9fdcec,0xffffff,0xf4b83f],n:12,h:.8}
];

export function footprint(o:HomeObject){const item=CATALOG[o.kind],w=o.rotation%2?item.h:item.w,d=o.rotation%2?item.w:item.h;return {x:(o.column+(w-1)/2-5.5)*2,z:(o.row+(d-1)/2-5.5)*2,w:w*2,d:d*2};}
/** 정해진 모양이 있는 조각의 평소 움직임(그네·바람개비·날개). */
export function tickPart(o:T.Object3D,time:number,dt:number){
 if(reducedMotion())return;const fast=(o.userData.fast??0)>time;
 if(o.name==='swing'){const t=time-(o.userData.start??-99);o.rotation.x=(t>=0&&t<4?Math.sin(t*4)*.62*(1-t/4):0)+Math.sin(time*1.3+o.id)*.045;}
 else if(o.name==='bob'){o.position.y=(o.userData.y??=o.position.y)+Math.sin(time*(fast?9:2)+o.id)*(fast?.16:.05);}
 else o.rotation.z-=dt*(fast?7:o.name==='pinwheel'?1.1:.8);
}
interface Squash {uid:number;at:number;node:T.Object3D|null;land:boolean;ranges?:{attr:T.BufferAttribute;from:number;raw:Float32Array}[];x:number;z:number;parts:{o:T.Object3D;y:number}[]}

export class HomeLife {
 readonly root=new T.Group();
 private bits:Bit[]=[];private actors:(Actor&{material?:T.Material})[]=[];private squash:Squash[]=[];private pools=new Map<Shape,T.InstancedMesh>();
 private water:T.InstancedMesh|null=null;private springs:{x:number;z:number;kind:number}[]=[];
 private material=new T.MeshBasicMaterial({color:0xffffff,side:T.DoubleSide,fog:false});private now=0;
 /** 보는 방향. 납작한 별·하트·꽃잎이 이쪽을 봐요. */
 face=.785;
 constructor(private low=false){this.root.name='home-life';}
 get busy(){return this.bits.length+this.actors.length+this.squash.length>0;}
 /** 늘 흐르는 물: 분수, 물레방아, 작은 물결. */
 flow(objects:readonly HomeObject[]){
  if(this.water){this.water.removeFromParent();this.water.geometry.dispose();this.water.dispose();this.water=null;}
  this.springs=objects.filter(o=>o.kind===12||o.kind===17).map(o=>({...footprint(o),kind:o.kind})).slice(0,8);
  if(!this.springs.length||reducedMotion())return;const each=this.low?14:32;
  this.water=new T.InstancedMesh(new T.SphereGeometry(1,6,5),this.material,this.springs.length*each);this.water.frustumCulled=false;
  for(let i=0;i<this.water.count;i++)this.water.setColorAt(i,new T.Color(i%3?0x6cc6dc:0xf4fdff));this.root.add(this.water);
 }
 actor(g:T.Object3D,life:number,tick:(t:number)=>void,material?:T.Material){this.root.add(g);tick(0);this.actors.push({g,born:this.now,life,tick,material});}
 private spray(r:{move:Motion;shape:Shape;colors:number[];n?:number;h?:number;from?:number},x:number,z:number,radius:number,base:number){
  const n=Math.round((r.n??12)*(this.low?.5:1)),h=r.h??base;
  for(let i=0;i<n&&this.bits.length<260;i++){
   const a=i/n*Math.PI*2+rnd()*.5,u=.45+rnd()*.55,b:Bit={shape:r.shape,color:new T.Color(r.colors[i%r.colors.length]),x,y:h,z,vx:0,vy:0,vz:0,g:0,born:this.now+rnd()*.25,life:1.6+rnd()*.8,size:r.shape==='drop'?.23:r.shape==='puff'?.29:.34,spin:(rnd()-.5)*8,sway:0,orbit:0,floor:false,grow:0};
   const c=Math.cos(a),s=Math.sin(a);
   if(r.move==='up'){Object.assign(b,{x:x+c*.2,z:z+s*.2,y:r.from??Math.min(h,.6),vx:c*u*(r.from?2.4:1.5),vz:s*u*(r.from?2.4:1.5),vy:Math.sqrt(2*7*h)*(.75+rnd()*.35),g:-7,floor:true,life:2});}
   else if(r.move==='fall'){Object.assign(b,{x:x+c*radius*u*1.25,z:z+s*radius*u*1.25,y:h*(.85+rnd()*.3),vy:-h/2.3,sway:.35,born:this.now+rnd()*.9,life:2.3,floor:true});}
   else if(r.move==='float'){Object.assign(b,{x:x+c*radius*u*.8,z:z+s*radius*u*.8,y:h*.7,vy:.8+rnd()*.5,sway:.3,born:this.now+rnd()*.7,life:2.2});}
   else if(r.move==='ring'){Object.assign(b,{y:.18,vx:c*3,vz:s*3,vy:.7,g:-.9,life:.9+rnd()*.4,grow:1.1,floor:true});}
   else if(r.move==='pop'){Object.assign(b,{vx:c*u*2.3,vz:s*u*2.3,vy:2.6+rnd()*1.8,g:-5.4,floor:true,born:this.now,life:1.7});}
   else if(r.move==='bounce'){Object.assign(b,{x:x+c*radius*.6*u,z:z+s*radius*.6*u,vx:c*.8,vz:s*.8,g:-9,floor:true,life:2.2,size:.25});}
   else Object.assign(b,{orbit:radius*(.8+rnd()*.5),vy:.25+rnd()*.35,y:h*.55+rnd()*.5,vx:a,life:2.6});
   this.bits.push(b);
  }
 }
 /** 누른 물건의 반응. garden은 합쳐 그린 정원, node는 따로 그린 물건이에요. */
 play(o:HomeObject,garden:T.Object3D|null,node:T.Object3D|null=null){
  const r=REACTIONS[o.kind];if(!r)return '';if(reducedMotion())return r.say;
  const {x,z,w,d}=footprint(o),h=[12,13,16,17,22].includes(o.kind)?2.6:o.kind<3?.2:1.3;
  if(r.act)r.act(this,x,z,h);this.spray(r,x,z,Math.min(w,d)/2,h);this.push(o,garden,node,false);return r.say;
 }
 /** 물건이 내려앉을 때: 떨어지고, 눌리고, 먼지와 별이 퍼져요. */
 land(o:HomeObject,garden:T.Object3D|null,node:T.Object3D|null=null){
  if(reducedMotion())return;const {x,z,w}=footprint(o);this.push(o,garden,node,true);
  const wait=node?.2:0,from=this.bits.length;this.spray({move:'ring',shape:'puff',colors:[0xfffaf0,0xeadfc0],n:12},x,z,w/2,.2);this.spray({move:'pop',shape:'star',colors:[0xf4b83f,0xffe084,0xffffff],n:8,h:.6},x,z,w/2,.6);
  for(const b of this.bits.slice(from))b.born=this.now+wait;
 }
 cheer(){if(reducedMotion())return;for(const [x,z] of [[-7,-5],[7,-5],[0,1],[-7,7],[7,7]])this.spray({move:'fall',shape:x?'petal':'star',colors:[0xf27d95,0xf4b83f,0x6fb3a9,0x9d84c4,0xffffff],n:30,h:8},x,z,4.5,8);for(const [x,z] of [[-5,2],[5,2]])this.spray({move:'up',shape:'heart',colors:[0xf27d95,0xe5705f],n:10,h:4},x,z,1,1);}
 private push(o:HomeObject,garden:T.Object3D|null,node:T.Object3D|null,land:boolean){
  this.release(this.squash.filter(s=>s.uid===o.uid));const {x,z}=footprint(o),s:Squash={uid:o.uid,at:this.now,node,land,x,z,parts:[]};
  (node??garden)?.traverse(m=>{if(m.userData.homeRotor&&(node||m.userData.homeUid===o.uid)){m.userData.start=this.now;m.userData.fast=this.now+3;const outer=m.parent;if(!node&&outer)s.parts.push({o:outer,y:outer.position.y});}});
  if(!node&&garden){s.ranges=[];for(const m of garden.children){if(!(m instanceof T.Mesh))continue;const ids=m.geometry.getAttribute('homeUid') as T.BufferAttribute|undefined;if(!ids)continue;let from=-1;for(let i=0;i<=ids.count;i++){const hit=i<ids.count&&ids.getX(i)===o.uid;if(hit&&from<0)from=i;else if(!hit&&from>=0){const attr=m.geometry.getAttribute('position') as T.BufferAttribute;s.ranges.push({attr,from,raw:(attr.array as Float32Array).slice(from*3,i*3)});from=-1;}}}}
  this.squash.push(s);
 }
 private shape(s:Squash,sy:number,y=0){const wide=1/Math.sqrt(sy);if(s.node){s.node.scale.set(wide,sy,wide);s.node.position.y=y;return;}
  for(const r of s.ranges??[]){const a=r.attr.array as Float32Array;for(let i=0;i<r.raw.length;i+=3){a[r.from*3+i]=s.x+(r.raw[i]-s.x)*wide;a[r.from*3+i+1]=r.raw[i+1]*sy+y;a[r.from*3+i+2]=s.z+(r.raw[i+2]-s.z)*wide;}r.attr.addUpdateRange(r.from*3,r.raw.length);r.attr.needsUpdate=true;}
  for(const p of s.parts){p.o.scale.set(wide,sy,wide);p.o.position.y=p.y*sy+y;}}
 private release(list:Squash[]){for(const s of list){this.shape(s,1,0);this.squash.splice(this.squash.indexOf(s),1);}}
 update(time:number){
  this.now=time;
  for(const s of [...this.squash]){const t=time-s.at;if(t>(s.land?.95:.7)){this.release([s]);continue;}
   if(s.land&&s.node&&t<.2){this.shape(s,1.08,2.4*(1-(t/.2)**2));continue;}
   const u=s.land&&s.node?t-.2:t;this.shape(s,Math.max(.4,1-(s.land?.38:.2)*Math.exp(-u*6)*Math.cos(u*17)),0);}
  for(const a of [...this.actors]){const t=time-a.born;if(t<0||t>a.life){a.g.removeFromParent();a.g.traverse(m=>{if(m instanceof T.Mesh)m.geometry.dispose();});a.material?.dispose();this.actors.splice(this.actors.indexOf(a),1);}else a.tick(t);}
  this.bits=this.bits.filter(b=>time-b.born<b.life);const counts=new Map<Shape,number>();
  for(const b of this.bits){const t=time-b.born;if(t<0)continue;let pool=this.pools.get(b.shape);if(!pool){pool=new T.InstancedMesh(shapes[b.shape](),this.material,CAP);pool.frustumCulled=false;pool.setColorAt(0,b.color);this.pools.set(b.shape,pool);this.root.add(pool);}
   const i=counts.get(b.shape)??0;if(i>=CAP)continue;counts.set(b.shape,i+1);
   let x=b.x+b.vx*t+Math.sin(t*3+b.spin)*b.sway,y=b.y+b.vy*t+b.g*t*t/2,z=b.z+b.vz*t+Math.cos(t*2.6+b.spin)*b.sway;
   if(b.orbit){const a=b.vx+t*2.3;x=b.x+Math.cos(a)*b.orbit;z=b.z+Math.sin(a)*b.orbit;}
   if(b.floor&&y<.1){const land=(b.vy+Math.sqrt(Math.max(0,b.vy*b.vy-2*b.g*(b.y-.1))))/Math.max(.1,-b.g),u=t-land;y=b.g<-8&&u<.5?.1+Math.max(0,2.4*u-4.8*u*u):.1;}
   const s=b.size*(1+b.grow*t)*Math.min(1,t*9,(b.life-t)*3.2);dummy.position.set(x,y,z);
   // 납작한 모양은 보는 쪽으로 세우고 살짝만 흔들어요.
   dummy.rotation.set(-.35+Math.sin(t*2+b.spin)*.35,this.face+Math.cos(t*1.7+b.spin)*.5,b.shape==='note'||b.shape==='heart'?Math.sin(t*4+b.spin)*.3:b.spin*t*.5);dummy.scale.setScalar(Math.max(.001,s));dummy.updateMatrix();pool.setMatrixAt(i,dummy.matrix);pool.setColorAt(i,b.color);}
  for(const [shape,pool] of this.pools){pool.count=counts.get(shape)??0;pool.visible=pool.count>0;pool.instanceMatrix.needsUpdate=true;if(pool.instanceColor)pool.instanceColor.needsUpdate=true;}
  if(this.water){const each=this.water.count/this.springs.length;this.springs.forEach((p,j)=>{for(let i=0;i<each;i++){const t=(time*.62+i*.618)%1,a=i%8*.785+.39;
    if(p.kind===12){const r=.15+2.1*t;dummy.position.set(p.x+Math.cos(a)*r,3.9+2.6*t-6*t*t,p.z+Math.sin(a)*r);}
    else dummy.position.set(p.x-1.75+Math.sin(i*4.7)*.2-.25*t,2.1-2*t*t,p.z+.72+Math.cos(i*3.1)*.25);
    dummy.rotation.set(0,0,0);const s=(p.kind===12?.17:.16)*(1.1-t*.4);dummy.scale.set(s,s*1.35,s);dummy.updateMatrix();this.water!.setMatrixAt(j*each+i,dummy.matrix);}});this.water.instanceMatrix.needsUpdate=true;}
 }
 dispose(){this.release([...this.squash]);for(const a of this.actors){a.g.traverse(m=>{if(m instanceof T.Mesh)m.geometry.dispose();});a.material?.dispose();}this.actors=[];this.bits=[];for(const p of this.pools.values()){p.geometry.dispose();p.dispose();}this.pools.clear();if(this.water){this.water.geometry.dispose();this.water.dispose();this.water=null;}this.material.dispose();this.root.removeFromParent();}
}
