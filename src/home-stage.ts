import * as T from 'three';
import {CATALOG,homeReachable,homeRoute} from './homestead';
import {colors,gardenObjects} from './home-plus';
import {guestModel,homeItemModel,homeScenery} from './homestead-models';
import {animateGuest} from './home-guests';
import {HomeLife,tickPart} from './home-life';
import {createHomeExterior,createRoomShell,roomFurnitureModel} from './remaster/home-art';
import {reducedMotion} from './remaster/village-details';
import {farmGateModel,homesteadGarden} from './village-art';
import {applyWatercolorScene,disposeSky,mountSky,paintFloor} from './watercolor';
import {roomFurniturePosition,type Save} from './rules';

/** 나의 집 화면에 들어가는 작은 3D 창과 물건 사진. */
const lights=(scene:T.Scene,shadow=0)=>{scene.add(new T.HemisphereLight(0xfff8e6,0xa9c08c,2.45));const sun=new T.DirectionalLight(0xfff3da,2.5);sun.position.set(-14,28,22);if(shadow){sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-shadow,right:shadow,top:shadow,bottom:-shadow,near:1,far:90});sun.shadow.bias=-.0012;sun.shadow.normalBias=.05;}scene.add(sun,sun.target);return sun;};
const disposeTree=(o:T.Object3D)=>o.traverse(m=>{if(m instanceof T.Mesh&&!m.geometry.userData.sharedStorybookAsset){m.geometry.dispose();if(m instanceof T.InstancedMesh)m.dispose();}});

/** 그래픽 준비를 뒤에서 마친 뒤 그려요. 준비하는 동안에도 단추는 바로 눌려요. */
export const warmUp=async(renderer:T.WebGLRenderer,scene:T.Scene,view:T.Camera,wait=60)=>{renderer.debug.checkShaderErrors=false;if(wait)await new Promise(r=>setTimeout(r,wait));return Promise.race([renderer.compileAsync(scene,view),new Promise(r=>setTimeout(r,8000))]).catch(()=>{});};

// ── 물건 사진: 처음 보일 때 한 번 찍어 두고 다시 써요 ──
const photos=new Map<string,string>(),queue=new Map<string,Set<HTMLImageElement>>();
let camera:T.WebGLRenderer|null=null,shooting=0,failed=false,closeTimer=0,warmed=0;
const BLANK='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
async function snap(key:string){
 const [type,id]=key.split(':'),n=Number(id),size=type==='guest'?300:168;
 camera??=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});camera.setPixelRatio(1);camera.setSize(size,size,false);
 const scene=new T.Scene();lights(scene);const model=type==='guest'?guestModel(n):type==='room'?roomFurnitureModel(n):homeItemModel(n);scene.add(model);
 if(type==='guest')model.rotation.y=.12;
 const view=new T.OrthographicCamera(-1,1,1,-1,.1,60),box=new T.Box3().setFromObject(model),mid=box.getCenter(new T.Vector3());
 view.position.copy(mid).add(type==='guest'?new T.Vector3(3,4,15):type==='item'&&n<3?new T.Vector3(8,13,14):new T.Vector3(8,8.5,14));view.lookAt(mid);view.updateMatrixWorld();
 const p=new T.Vector3(),frame=new T.Box3();model.updateMatrixWorld(true);model.traverse(m=>{if(!(m instanceof T.Mesh))return;const at=m.geometry.getAttribute('position');for(let i=0;i<at.count;i+=3)frame.expandByPoint(p.fromBufferAttribute(at,i).applyMatrix4(m.matrixWorld).applyMatrix4(view.matrixWorldInverse));});
 const half=Math.max(frame.max.x-frame.min.x,frame.max.y-frame.min.y)/2*1.06,cx=(frame.max.x+frame.min.x)/2,cy=(frame.max.y+frame.min.y)/2;Object.assign(view,{left:cx-half,right:cx+half,top:cy+half,bottom:cy-half});view.updateProjectionMatrix();
 if(warmed<8){warmed++;await warmUp(camera,scene,view,0);}
 camera.render(scene,view);const url=camera.domElement.toDataURL('image/webp',.92);disposeTree(model);return url;
}
/** 느린 기기에서는 한 장 찍고 그만큼 더 쉬어서, 그동안에도 단추가 바로 눌려요. */
const later=(ms:number)=>{shooting=window.setTimeout(()=>requestAnimationFrame(shoot),ms);};
async function shoot(){clearTimeout(closeTimer);const start=performance.now();
 for(const [key,images] of queue){queue.delete(key);if(![...images].some(i=>i.isConnected))continue;let url=photos.get(key);
  if(!url){try{url=await snap(key);photos.set(key,url);}catch{failed=true;queue.clear();break;}}
  images.forEach(i=>{i.src=url!;i.classList.add('ready');});if(performance.now()-start>9)break;}
 const took=performance.now()-start;if(queue.size)later(took>30?Math.min(600,took*2):0);else shooting=0;
 if(!queue.size){closeTimer=window.setTimeout(()=>{if(!queue.size&&camera){camera.dispose();camera.forceContextLoss();camera=null;warmed=0;}},20000);}
}
/** 화면에 들어온 `data-photo` 그림부터 차례로 채워요. */
export function fillPhotos(root:ParentNode){
 const want=(img:HTMLImageElement)=>{const key=img.dataset.photo!,ready=photos.get(key);if(ready){img.src=ready;img.classList.add('ready');return;}if(failed)return;(queue.get(key)??queue.set(key,new Set()).get(key)!).add(img);if(!shooting)later(camera?0:350);};
 const images=[...root.querySelectorAll<HTMLImageElement>('img[data-photo]:not(.ready)')];
 if(typeof IntersectionObserver==='undefined'){images.forEach(want);return;}
 const see=new IntersectionObserver(list=>list.forEach(e=>{if(e.isIntersecting){see.unobserve(e.target);want(e.target as HTMLImageElement);}}),{rootMargin:'160px'});images.forEach(i=>photos.has(i.dataset.photo!)?want(i):see.observe(i));
}
export const photo=(key:string,alt='',cls='')=>`<img class="home-photo ${cls}" data-photo="${key}" src="${BLANK}" alt="${alt}" ${alt?'':'aria-hidden="true"'} draggable="false">`;

// ── 작은 3D 창 ──
class Window3D {
 readonly scene=new T.Scene();readonly camera=new T.PerspectiveCamera(30,1,1,140);readonly renderer:T.WebGLRenderer;readonly layer=document.createElement('div');
 host:HTMLElement|null=null;private frame=0;private last=0;private away=0;private dead=false;private ready=false;private seen=new ResizeObserver(()=>this.resize());
 onResize:(w:number,h:number)=>void=()=>{};onFrame:(time:number,dt:number)=>void=()=>{};onDispose:()=>void=()=>{};
 constructor(private low:boolean){this.renderer=new T.WebGLRenderer({antialias:!low,alpha:true,preserveDrawingBuffer:false});this.renderer.setPixelRatio(Math.min(devicePixelRatio,low?1:2));this.renderer.shadowMap.enabled=!low;this.renderer.shadowMap.type=T.PCFSoftShadowMap;this.layer.className='home-window';this.layer.append(this.renderer.domElement);}
 get gone(){return this.dead;}
 attach(host:HTMLElement){if(this.host!==host){this.seen.disconnect();this.host=host;host.prepend(this.layer);this.seen.observe(host);}this.away=0;this.resize();if(!this.frame){this.warm();this.frame=requestAnimationFrame(this.loop);}}
 resize(){const w=this.host?.clientWidth??0,h=this.host?.clientHeight??0;if(!w||!h)return;this.renderer.setSize(w,h);this.camera.aspect=w/h;this.onResize(w,h);this.camera.updateProjectionMatrix();this.draw();}
 private draw(){if(this.ready)this.renderer.render(this.scene,this.camera);}
 private warm(){void warmUp(this.renderer,this.scene,this.camera).then(()=>{if(this.dead)return;this.ready=true;this.layer.classList.add('ready');this.draw();});}
 private loop=(ms:number)=>{if(this.dead)return;this.frame=requestAnimationFrame(this.loop);const connected=this.layer.isConnected&&!!this.layer.closest('dialog[open],body>*:not(dialog)');
  if(!connected){if(!this.away)this.away=ms;else if(ms-this.away>1500)this.dispose();return;}this.away=0;if(document.hidden||ms-this.last<(this.low?90:31))return;const dt=Math.min(.1,(ms-this.last)/1000);this.last=ms;this.onFrame(ms/1000,dt);this.draw();};
 dispose(){if(this.dead)return;this.dead=true;cancelAnimationFrame(this.frame);this.seen.disconnect();this.onDispose();disposeSky(this.scene);disposeTree(this.scene);this.renderer.dispose();this.renderer.forceContextLoss();this.layer.remove();}
 pick(e:PointerEvent,targets:T.Object3D[]){const r=this.renderer.domElement.getBoundingClientRect(),ray=new T.Raycaster();ray.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),this.camera);return ray.intersectObjects(targets,true);}
}
const inkPaint=(i:number|undefined)=>i===undefined||i<0?undefined:colors[i];

export interface HomeWindowHooks {low:boolean;guest?:number;avatar?():T.Object3D;say(text:string):void;room():void;farm():void;album():void;sound():void}
let homeWindow:{view:Window3D;paint(s:Save):void}|null=null;
/** 첫 장면: 내가 꾸민 정원과 색칠한 집이 그대로 보여요. 눌러서 놀고, 집을 누르면 방으로 들어가요. */
export function mountHome(host:HTMLElement,s:Save,h:HomeWindowHooks){
 homeWindow?.view.dispose();homeWindow=null;let view:Window3D;try{view=new Window3D(h.low);}catch{host.classList.add('no-window');return;}
 const {scene,camera}=view,objects=gardenObjects(s);mountSky(scene,view.layer);applyWatercolorScene(scene,0xd5eddb,70,130);lights(scene,h.low?0:24);
 const floor=(w:number,d:number,x:number,z:number,y:number,kind:'grass'|'path',color:number)=>{const m=new T.Mesh(new T.BoxGeometry(w,kind==='grass'?1:.05,d),new T.MeshStandardMaterial({color,roughness:.95}));m.position.set(x,y,z);m.receiveShadow=true;scene.add(m);paintFloor(m,kind,w,d);};
 floor(29,43,0,8,-.5,'grass',0xc6d99c);floor(3.8,17,0,19.5,.02,'path',0xe5d0a5);floor(9,1.8,-4,20,.04,'path',0xe5d0a5);floor(8,1.6,5.6,21.3,.04,'path',0xe5d0a5);scene.add(homesteadGarden());
 const built=homeScenery(objects);scene.add(built.root);const life=new HomeLife(h.low);life.face=.1;life.flow(objects);scene.add(life.root);
 let house=new T.Group();const paint=(save:Save)=>{scene.remove(house);disposeTree(house);const p=save.homePlus?.paint,home=createHomeExterior(inkPaint(p?.[2]),inkPaint(p?.[0]));house=new T.Group();house.add(home.root,home.fx);house.position.set(-7.4,0,16.7);house.scale.setScalar(1.12);house.traverse(o=>{o.userData.spot='room';});scene.add(house);};paint(s);
 const gate=farmGateModel();gate.position.set(9.6,0,20.6);gate.rotation.y=.35;gate.traverse(o=>{o.userData.spot='farm';});scene.add(gate);
 if(h.avatar){const me=h.avatar();me.position.set(-2.2,0,18.6);me.rotation.y=.35;me.scale.setScalar(1.12);scene.add(me);}
 // 오늘 온 손님은 길을 따라 정원을 거닐어요.
 let guest:T.Group|null=null,cell=137,path:number[]=[],rest=1.5,turn=0;const at=(c:number)=>new T.Vector3((c%12-5.5)*2,0,(Math.floor(c/12)-5.5)*2);
 if(h.guest!==undefined){guest=guestModel(h.guest);guest.scale.setScalar(1.3);guest.position.set(1.4,0,14.2);guest.rotation.y=.2;guest.traverse(o=>{o.userData.spot='guest';});scene.add(guest);}
 const open=[...homeReachable(objects)];
 view.onResize=(w,hgt)=>{const tall=w/hgt;camera.fov=tall<1.15?34:27;const look=new T.Vector3(tall>1.6?-.3:-.8,1.7,tall>1.6?10:11);camera.position.set(look.x+(tall>1.6?3:5),19.5,tall>1.6?43:47);camera.lookAt(look);};
 view.onFrame=(time,dt)=>{for(const r of built.rotors)tickPart(r,time,dt);life.update(time);
  if(guest){let walking=false;if(rest>0)rest-=dt;else{if(!path.length&&open.length){const to=open[(turn+=7)%open.length];path=homeRoute(objects,cell,to).slice(1,5);if(!path.length)rest=1;}const next=path[0];if(next!==undefined){const p=at(next),d=p.clone().sub(guest.position).setY(0),step=Math.min(d.length(),dt*1.5);walking=true;if(d.length()<.06){cell=next;path.shift();if(!path.length)rest=3;}else{guest.position.addScaledVector(d.normalize(),step);guest.rotation.y=Math.atan2(d.x,d.z);}}}if(!walking&&rest>1)guest.rotation.y+=(.2-guest.rotation.y)*Math.min(1,dt*3);if(!reducedMotion())animateGuest(guest,time,walking);}};
 view.onDispose=()=>life.dispose();
 let down:{x:number;y:number}|null=null;const canvas=view.renderer.domElement;canvas.onpointerdown=e=>{down={x:e.clientX,y:e.clientY};};canvas.onpointerup=e=>{if(!down||Math.hypot(e.clientX-down.x,e.clientY-down.y)>10)return;for(const hit of view.pick(e,[built.root,house,gate,...(guest?[guest]:[])])){const spot=hit.object.userData.spot;if(spot==='room')return h.room();if(spot==='farm')return h.farm();if(spot==='guest')return h.album();const uid=hit.object.userData.homeUid??(hit.object as T.Mesh).geometry?.getAttribute('homeUid')?.getX(hit.face?.a??0),o=objects.find(x=>x.uid===uid);if(o){h.sound();h.say(CATALOG[o.kind].name+' · '+life.play(o,built.root));return;}}};
 homeWindow={view,paint};view.attach(host);
}
/** 다른 화면으로 넘어갈 때 첫 장면을 바로 닫아 약한 기기의 짐을 덜어요. */
export function leaveHome(){homeWindow?.view.dispose();homeWindow=null;roomWindow?.view.dispose();roomWindow=null;}
export function repaintHome(s:Save){homeWindow?.paint(s);}

let roomWindow:{view:Window3D;update(s:Save):void}|null=null;
/** 방 그림: 실제 방에 놓인 가구와 벽지·바닥이 보이고, 놓을 칸 단추가 바닥 위에 얹혀요. */
export function mountRoom(host:HTMLElement,s:Save,low:boolean){
 if(!roomWindow||roomWindow.view.gone){
  let view:Window3D;try{view=new Window3D(low);}catch{host.classList.add('no-window');return;}
  const {scene,camera}=view;scene.background=new T.Color(0xf1dfc5);lights(scene,low?0:11).position.set(-7,18,14);let shell=new T.Group(),paint='';const furniture=new T.Group();scene.add(shell,furniture);let current=s;
  const cells=()=>{const w=view.host?.clientWidth??0,h=view.host?.clientHeight??0,v=new T.Vector3();camera.updateMatrixWorld();view.host?.querySelectorAll<HTMLElement>('[data-room-column]').forEach(b=>{v.set((Number(b.dataset.roomColumn)-2)*2.55,.1,-3.65+Number(b.dataset.roomRow)*2.05).project(camera);b.style.left=(v.x+1)/2*w+'px';b.style.top=(1-v.y)/2*h+'px';});};
  view.onResize=(w,h)=>{camera.fov=30;const wide=w/h,reach=13.6/(2*Math.tan(Math.PI/12)*wide),d=Math.max(18,reach,reach*wide/1.1);camera.position.set(0,d*.86,d*.56);camera.lookAt(0,.9,-.75);camera.updateProjectionMatrix();cells();};
  const update=(save:Save)=>{current=save;const p=save.homePlus?.paint??[],key=(p[0]??-1)+'/'+(p[1]??-1);if(key!==paint){paint=key;scene.remove(shell);disposeTree(shell);shell=new T.Group();createRoomShell(shell,inkPaint(p[0]),inkPaint(p[1]));scene.add(shell);}
   for(const c of [...furniture.children]){furniture.remove(c);disposeTree(c);}for(const id of current.room.furniture){const at=roomFurniturePosition(current,id),m=roomFurnitureModel(id);m.position.set((at.column-2)*2.55,0,-3.65+at.row*2.05);m.userData.id=id;furniture.add(m);}};
  roomWindow={view,update};
 }
 roomWindow.update(s);roomWindow.view.attach(host);
}
/** 방금 놓은 가구가 톡 튀어요. */
export function hopRoomFurniture(id:number){const w=roomWindow;if(!w||w.view.gone||reducedMotion())return;const m=w.view.scene.children.flatMap(c=>c.children).find(o=>o.userData.id===id);if(!m)return;let t=0;const old=w.view.onFrame;w.view.onFrame=(time,dt)=>{t+=dt;const drop=Math.min(1,t/.2);m.position.y=1.6*(1-drop*drop);const u=t-.2,y=u<0?1.06:1-.32*Math.exp(-u*6)*Math.cos(u*17);m.scale.set(1/Math.sqrt(y),y,1/Math.sqrt(y));if(t>1.1||!m.parent){m.scale.set(1,1,1);m.position.y=0;w.view.onFrame=old;}};}
