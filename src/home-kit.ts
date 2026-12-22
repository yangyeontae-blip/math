import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {crayonOutline,rand} from './remaster/village-details';

/**
 * 나의 집 모델 도구. 조각마다 꼭짓점 색을 칠해 한 덩어리로 합쳐요.
 * 물건 하나가 몸통·빛·윤곽선 세 번 안에 그려지고, 정원 전체를 합칠 때도 재질이 늘지 않아요.
 */
let soft:T.MeshStandardMaterial|null=null,glow:T.MeshBasicMaterial|null=null;
const softPaint=()=>{if(!soft){soft=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.92});soft.userData.sharedStorybookAsset=true;}return soft;};
const glowPaint=()=>{if(!glow){glow=new T.MeshBasicMaterial({color:0xffffff,vertexColors:true});glow.userData.sharedStorybookAsset=true;}return glow;};

export interface Opt {r?:[number,number,number];s?:[number,number,number];line?:boolean;glow?:boolean;seg?:number;arc?:number}
type Point=[number,number,number];
const euler=new T.Euler(),spin=new T.Quaternion(),matrix=new T.Matrix4(),normalMatrix=new T.Matrix3();

export class Kit {
 readonly root=new T.Group();
 private paint:T.BufferGeometry[]=[];private light:T.BufferGeometry[]=[];private edge:T.BufferGeometry[]=[];private kids:Kit[]=[];
 constructor(private thickness=.032){}
 private add(geometry:T.BufferGeometry,color:number,x:number,y:number,z:number,o:Opt={}){
  let g=geometry;if(g.index){g=geometry.toNonIndexed();geometry.dispose();}
  for(const key of Object.keys(g.attributes))if(key!=='position'&&key!=='normal')g.deleteAttribute(key);
  const [rx,ry,rz]=o.r??[0,0,0],[sx,sy,sz]=o.s??[1,1,1];
  matrix.compose(new T.Vector3(x,y,z),spin.setFromEuler(euler.set(rx,ry,rz)),new T.Vector3(sx,sy,sz));
  normalMatrix.getNormalMatrix(matrix);
  g.applyMatrix4(matrix);g.normalizeNormals();
  const p=g.getAttribute('position'),n=g.getAttribute('normal'),c=new T.Color(color),colors=new Float32Array(p.count*3);
  g.computeBoundingBox();const low=g.boundingBox!.min.y,tall=Math.max(.001,g.boundingBox!.max.y-low);
  for(let i=0;i<p.count;i++){
   // 아래는 조금 짙게, 위는 밝게. 물감이 고인 듯한 결이 생겨요.
   const shade=o.glow?1:.84+.2*(p.getY(i)-low)/tall+.035*Math.sin(p.getX(i)*7+p.getZ(i)*9+p.getY(i)*5);
   colors[i*3]=Math.min(1,c.r*shade);colors[i*3+1]=Math.min(1,c.g*shade);colors[i*3+2]=Math.min(1,c.b*shade);
  }
  g.setAttribute('color',new T.BufferAttribute(colors,3));
  (o.glow?this.light:this.paint).push(g);
  if(o.line!==false&&!o.glow){
   const line=new T.BufferGeometry(),at=new Float32Array(p.count*3);
   for(let i=0;i<p.count;i++){at[i*3]=p.getX(i)+n.getX(i)*this.thickness;at[i*3+1]=p.getY(i)+n.getY(i)*this.thickness;at[i*3+2]=p.getZ(i)+n.getZ(i)*this.thickness;}
   line.setAttribute('position',new T.BufferAttribute(at,3));line.setAttribute('normal',n.clone());this.edge.push(line);
  }
  return this;
 }
 ball(c:number,x:number,y:number,z:number,r:number,o:Opt={}){const seg=o.seg??(r<.12?6:r<.36?10:14);return this.add(new T.SphereGeometry(r,seg,Math.max(5,Math.round(seg*.7))),c,x,y,z,r<.09?{line:false,...o}:o);}
 box(c:number,x:number,y:number,z:number,w:number,h:number,d:number,o:Opt={}){const small=Math.min(w,h,d);return this.add(small<.07?new T.BoxGeometry(w,h,d):new RoundedBoxGeometry(w,h,d,1,Math.min(.07,small*.3)),c,x,y,z,o);}
 cyl(c:number,x:number,y:number,z:number,top:number,bottom:number,h:number,o:Opt={}){return this.add(new T.CylinderGeometry(top,bottom,h,o.seg??(Math.max(top,bottom)<.15?7:16)),c,x,y,z,o);}
 cone(c:number,x:number,y:number,z:number,r:number,h:number,o:Opt={}){return this.add(new T.ConeGeometry(r,h,o.seg??10),c,x,y,z,o);}
 ring(c:number,x:number,y:number,z:number,r:number,t:number,o:Opt={}){return this.add(new T.TorusGeometry(r,t,6,o.seg??20,o.arc??Math.PI*2),c,x,y,z,o);}
 dome(c:number,x:number,y:number,z:number,r:number,o:Opt={}){return this.add(new T.SphereGeometry(r,o.seg??18,7,0,Math.PI*2,0,Math.PI/2),c,x,y,z,o);}
 turn(c:number,points:[number,number][],x:number,y:number,z:number,o:Opt={}){return this.add(new T.LatheGeometry(points.map(p=>new T.Vector2(...p)),o.seg??16),c,x,y,z,o);}
 /** 앞(+z)을 보는 두께 있는 그림 조각. */
 cut(c:number,shape:T.Shape,depth:number,x:number,y:number,z:number,o:Opt={}){const g=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:depth>.05,bevelThickness:.025,bevelSize:.025,bevelSegments:1,curveSegments:o.seg??10});g.translate(0,0,-depth/2);return this.add(g,c,x,y,z,o);}
 rope(c:number,points:Point[],r:number,o:Opt={}){return this.add(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),Math.max(6,points.length*4),r,o.seg??6,false),c,0,0,0,o);}
 /** 따로 움직이는 조각. home-life가 이름을 보고 흔들어요. */
 part(name:string,x:number,y:number,z:number){const kid=new Kit(this.thickness);kid.root.name=name;kid.root.position.set(x,y,z);kid.root.userData.homeRotor=true;this.kids.push(kid);this.root.add(kid.root);return kid;}
 done(){
  const put=(list:T.BufferGeometry[],material:T.Material,shadow:boolean)=>{if(!list.length)return;const g=mergeGeometries(list);list.forEach(x=>x.dispose());const m=new T.Mesh(g,material);m.castShadow=m.receiveShadow=shadow;this.root.add(m);};
  put(this.paint,softPaint(),true);put(this.light,glowPaint(),false);put(this.edge,crayonOutline(),false);this.kids.forEach(k=>k.done());
  return this.root;
 }
}

export const star=(r:number,inner=.48,points=5)=>{const s=new T.Shape();for(let i=0;i<points*2;i++){const a=i*Math.PI/points,d=i%2?r*inner:r;s[i?'lineTo':'moveTo'](Math.sin(a)*d,Math.cos(a)*d);}s.closePath();return s;};
/** 왼쪽이 볼록한 초승달. 안쪽은 오른쪽 위로 열려요. */
export const crescent=(r:number,bite=.62)=>{const s=new T.Shape(),n=26,from=.9,to=Math.PI*2-.9;for(let i=0;i<=n;i++){const a=from+(to-from)*i/n;s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r);}
 const end=[Math.cos(from)*r,Math.sin(from)*r],x=r*bite,ir=Math.hypot(end[0]-x,end[1]),a0=Math.atan2(end[1],end[0]-x);
 for(let i=1;i<n;i++){const a=-a0-(Math.PI*2-2*a0)*i/n;s.lineTo(x+Math.cos(a)*ir,Math.sin(a)*ir);}s.closePath();return s;};
export const heart=(r:number)=>{const s=new T.Shape();s.moveTo(0,-r);s.bezierCurveTo(-r*1.7,r*.2,-r*.8,r*1.2,0,r*.45);s.bezierCurveTo(r*.8,r*1.2,r*1.7,r*.2,0,-r);return s;};
export const petal=(w:number,h:number)=>{const s=new T.Shape();s.moveTo(0,0);s.bezierCurveTo(w,h*.2,w*.8,h*.95,0,h);s.bezierCurveTo(-w*.8,h*.95,-w,h*.2,0,0);return s;};
/** 손바닥 모양 단풍잎. */
export const maple=(r:number)=>{const s=new T.Shape(),tips=[[0,1],[.22,.42],[.62,.72],[.5,.3],[.98,.18],[.52,-.12],[.55,-.5],[.12,-.36],[.05,-.72]];tips.forEach(([x,y],i)=>s[i?'lineTo':'moveTo'](x*r,y*r));[...tips].reverse().forEach(([x,y])=>s.lineTo(-x*r,y*r));s.closePath();return s;};
export const arch=(w:number,h:number)=>{const s=new T.Shape(),r=w/2;s.moveTo(-r,0);s.lineTo(r,0);s.lineTo(r,h-r);s.absarc(0,h-r,r,0,Math.PI,false);s.closePath();return s;};
export {rand};
