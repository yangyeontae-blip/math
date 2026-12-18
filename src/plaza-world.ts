import { graphics } from './graphics';
import {renderTitle,titleDefinition,titleTier,type TitleDefinition} from './titles';
import {createTitleAura} from './title-aura';
import {nameFontState} from './name-font';
import {animateSkywardTree} from './skyward-art';
import type {PlazaChatMessage} from './plaza-social';
import * as T from 'three';
import {applyCharacterMotion,EMOTE_DURATION,type CharacterEmoteKind} from './character-motion';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {profileTitles,PLAZA_EMOTES,PLAZA_CAPACITY,type PlazaProfile,type PlazaPlayer,type PlazaEmote} from './plaza-protocol';
const PLAZA_EMOTE_KIND:Record<PlazaEmote,CharacterEmoteKind>={wave:'wave',heart:'heart',cheer:'cheer',play:'dance'};
type Model={root:T.Group;avatar:T.Group;pet:T.Group|null;dispose:()=>void};
type Actor={state:PlazaPlayer;position:T.Vector3;angle:number;label:HTMLDivElement;name:HTMLElement;title:HTMLElement;bubble:HTMLElement;emoteUntil:number;emoteStart:number;speed:number;emoteKind:CharacterEmoteKind|null;phase:number;signature:string;appearance:string;model:Model|null};
/** Merge opaque static pieces, keeping legs/arms and shader/instanced hair available for animation. */
export function mergePlazaAvatar(root:T.Group){
 root.updateMatrixWorld(true);const body=root.userData.body as T.Group|undefined;
 const keep=new Set<T.Object3D>([...(root.userData.feet??[]),...(root.userData.arms??[]),...(root.userData.hands??[]),...(root.userData.eyes??[])]);
 root.traverse(o=>{for(const part of o.userData.skywardMotion??[])keep.add(part.object);});
 const groups=new Map<T.Object3D,{geometry:T.BufferGeometry;mesh:T.Mesh}[]>();
 root.traverse(o=>{if(!(o instanceof T.Mesh)||o instanceof T.InstancedMesh||Array.isArray(o.material)||!o.visible)return;let at:T.Object3D|null=o,anchor:T.Object3D=root;while(at&&at!==root){if(!at.visible||keep.has(at))return;if(at===body)anchor=body;at=at.parent;}
  // Toon ramps and back-face ink shells must retain their own shading and culling.
  // Flattening an ink shell into a double-sided batch hides the coloured equipment.
  const material=o.material as T.MeshStandardMaterial;if(o.material instanceof T.MeshToonMaterial||material.side===T.BackSide||!material.color||material.map||material.transparent||material.emissive?.getHex())return;
  let geo=o.geometry.clone();if(geo.index){const next=geo.toNonIndexed();geo.dispose();geo=next;}geo.applyMatrix4(new T.Matrix4().copy(anchor.matrixWorld).invert().multiply(o.matrixWorld));if(!geo.getAttribute('normal'))geo.computeVertexNormals();for(const key of Object.keys(geo.attributes))if(!['position','normal'].includes(key))geo.deleteAttribute(key);
  const colors=new Float32Array(geo.getAttribute('position').count*3);for(let i=0;i<colors.length;i+=3){colors[i]=material.color.r;colors[i+1]=material.color.g;colors[i+2]=material.color.b;}geo.setAttribute('color',new T.BufferAttribute(colors,3));const parts=groups.get(anchor)??[];parts.push({geometry:geo,mesh:o});groups.set(anchor,parts);
 });
 const owned:T.Material[]=[];for(const [anchor,parts] of groups){const merged=mergeGeometries(parts.map(p=>p.geometry));parts.forEach(p=>p.geometry.dispose());if(!merged)continue;const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.82,side:T.DoubleSide}),mesh=new T.Mesh(merged,material);mesh.name='plaza-preserved-body';mesh.castShadow=mesh.receiveShadow=true;anchor.add(mesh);parts.forEach(p=>p.mesh.visible=false);owned.push(material);}
 return ()=>owned.forEach(m=>m.dispose());
}

const SPEECH_MS=7000;
type Speech={id:string;senderId:string;expires:number;width:number;height:number;viewport:number};
/** soft: 채팅창처럼 가능하면 피하지만, 빈자리가 없으면 말하는 친구 이름표가 위에 겹쳐도 되는 영역이에요. */
type LabelRect={x:number;top:number;bottom:number;width:number;soft?:boolean};
/** Prefer above the avatar; stay strictly near the character so crowded plazas never fling nameplates into empty space. */
export function placePlazaLabel(x:number,y:number,width:number,height:number,viewportWidth:number,viewportHeight:number,occupied:readonly LabelRect[]){
 const minX=8+width/2,maxX=viewportWidth-8-width/2;if(minX>maxX||height>viewportHeight-33)return null;
 const clamp=(v:number)=>Math.max(minX,Math.min(maxX,v));
 const anchorX=clamp(x);
 const maxDx=Math.min(165,Math.max(Math.round(width*.85)+12,140));
 const maxUp=height+48;
 const maxDown=height+55;
 const nearbySide=[clamp(anchorX+width/2+28),clamp(anchorX-width/2-28)];
 const columns=[...new Set([anchorX,...nearbySide,...occupied.flatMap(r=>[clamp(r.x+(r.width+width)/2+6),clamp(r.x-(r.width+width)/2-6)])])]
  .filter(candidate=>Math.abs(candidate-anchorX)<=maxDx)
  .sort((a,b)=>Math.abs(a-anchorX)-Math.abs(b-anchorX));
 for(const candidate of columns){let bottom=Math.min(y,viewportHeight-8);
  for(let attempt=0;attempt<=occupied.length;attempt++){const overlap=occupied.filter(r=>Math.abs(r.x-candidate)<(r.width+width)/2+4&&bottom>r.top-4&&bottom-height<r.bottom+4);if(!overlap.length)break;bottom=Math.min(...overlap.map(r=>r.top))-5;}
  if(bottom-height>=25&&y-bottom<=maxUp)return {x:candidate,y:bottom};
 }
 // Prefer a side column below the toolbar. On narrow phones, use the nearest free vertical slot close to the avatar.
 const fallbackColumns=[...columns].sort((a,b)=>Number(Math.abs(a-anchorX)<width/2+24)-Number(Math.abs(b-anchorX)<width/2+24)||Math.abs(a-anchorX)-Math.abs(b-anchorX));
 for(const candidate of fallbackColumns){
  const bottoms=[Math.max(y,25+height),...occupied.map(r=>r.bottom+5+height)]
   .filter(bottom=>bottom-height>=25&&bottom<=viewportHeight-8&&bottom-y<=maxDown&&y-bottom<=maxUp)
   .sort((a,b)=>Math.abs(a-y)-Math.abs(b-y));
  for(const bottom of bottoms){
   if(occupied.some(r=>Math.abs(r.x-candidate)<(r.width+width)/2+4&&bottom>r.top-4&&bottom-height<r.bottom+4))continue;
   return {x:candidate,y:bottom};
  }
 }
 return null;
}
export class PlazaWorld {
 private titleAuras=new Map<string,{id:string;art:ReturnType<typeof createTitleAura>}>();
 /** Browser-test builds only (VITE_BROWSER_TEST=1): force the own title aura so offline captures can show it. undefined = normal rules. */
 private debugOwnTitle:TitleDefinition|null|undefined=undefined;
 private installTitleTestHook(){
  if(import.meta.env?.VITE_BROWSER_TEST!=='1'||typeof window==='undefined')return;
  const force=(id:string|null|undefined)=>{this.debugOwnTitle=id===undefined?undefined:id===null?null:titleDefinition(id)??null;const own=this.own.title;if(this.debugOwnTitle!==undefined)own.innerHTML=renderTitle(this.debugOwnTitle);return this.debugOwnTitle?.id??null;};
  const target=window as unknown as {__berryTitleAura?:typeof force;__berry?:Record<string,unknown>};
  target.__berryTitleAura=force;
  const attach=()=>{if(target.__berry)target.__berry.forceTitleAura=force;else setTimeout(attach,250);};attach();
 }
 private ownAuraPosition=new T.Vector3();
 private hudBoxes:LabelRect[]=[];private hudKey='';private hudDirty=true;
 private hudObserver?:ResizeObserver;private observedHud=new WeakSet<Element>();
 private hudObstacles(width:number,height:number){
  if(typeof document==='undefined')return this.hudBoxes;
  const key=width+':'+height+':'+(document.getElementById('hud')?.className??'')+':'+nameFontState();
  if(!this.hudDirty&&key===this.hudKey)return this.hudBoxes;
  this.hudDirty=false;this.hudKey=key;
  if(!this.hudObserver&&typeof ResizeObserver!=='undefined')this.hudObserver=new ResizeObserver(()=>{this.hudDirty=true;});
  this.hudBoxes=[];
  for(const node of document.querySelectorAll<HTMLElement>('#hud .player-card,#hud .wallet,#hud .phone-dock,#hud .top-actions,#hud .brand-mini,#hud .display-controls,#hud .plaza-tools,#hud .plaza-chat,#hud .location-pill,#joystick,.touch-actions')){
   if(!this.observedHud.has(node)){this.hudObserver?.observe(node);this.observedHud.add(node);}
   const r=node.getBoundingClientRect();if(r.width>0&&r.height>0)this.hudBoxes.push({x:r.x+r.width/2,top:r.top-6,bottom:r.bottom+6,width:r.width+12,soft:node.classList.contains('plaza-chat')});
  }
  return this.hudBoxes;
 }

 private clearTitleAura(key:string){const item=this.titleAuras.get(key);if(item){item.art.dispose();this.titleAuras.delete(key);}}
 private updateTitleAura(key:string,definition:TitleDefinition|null|undefined,position:T.Vector3,enabled:boolean,moving:boolean,riding:boolean){
  if(!enabled||!definition){this.clearTitleAura(key);return;}
  let item=this.titleAuras.get(key);
  if(item?.id!==definition.id){this.clearTitleAura(key);item={id:definition.id,art:createTitleAura(definition)};this.titleAuras.set(key,item);this.scene.add(item.art.root);}
  item.art.root.position.copy(position);if(riding)item.art.root.position.y+=.7;
  item.art.update(this.clock,moving);
 }

 private labelSizes=new WeakMap<HTMLElement,{width:number;height:number;viewport:number;fonts:string;speech:string;emote:boolean}>();
 private peers=new Map<string,Actor>();private speeches=new Map<HTMLElement,Speech>();private self:T.Group|null=null;private own:ReturnType<PlazaWorld['label']>;private selfProfile:PlazaProfile|null=null;private selfSignature='';
 private farRoot=new T.Group();private far:{mesh:T.InstancedMesh;offset:T.Vector3;scale:T.Vector3;color:(p:PlazaProfile)=>number}[]=[];private matrix=new T.Matrix4();private quaternion=new T.Quaternion();private projected=new T.Vector3();private targetPosition=new T.Vector3();private partPosition=new T.Vector3();private partColor=new T.Color();private clock=0;
 constructor(private scene:T.Scene,private layer:HTMLElement,private factory:(p:PlazaProfile)=>Model,private colors:(p:PlazaProfile)=>{body:number;hair:number;skin:number}){
  this.own=this.label(true);this.installTitleTestHook();
  const part=(geometry:T.BufferGeometry,offset:T.Vector3,scale:T.Vector3,color:(p:PlazaProfile)=>number)=>{const mesh=new T.InstancedMesh(geometry,new T.MeshStandardMaterial({roughness:.9}),PLAZA_CAPACITY);mesh.count=0;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.frustumCulled=false;this.farRoot.add(mesh);this.far.push({mesh,offset,scale,color});};
  part(new T.CylinderGeometry(.31,.46,.88,10),new T.Vector3(0,.67,0),new T.Vector3(1,1,1),p=>colors(p).body);
  part(new T.SphereGeometry(.53,12,8),new T.Vector3(0,1.5,0),new T.Vector3(1,.98,.87),p=>colors(p).skin);
  part(new T.SphereGeometry(.555,12,8,0,Math.PI*2,0,Math.PI*.455),new T.Vector3(0,1.51,-.04),new T.Vector3(1,1.03,.89),p=>colors(p).hair);
  for(const x of [-.15,.15])part(new T.SphereGeometry(.065,6,5),new T.Vector3(x,1.53,.47),new T.Vector3(1,1,1),()=>0x362b26);
  for(const x of [-.18,.18])part(new T.SphereGeometry(.17,6,5),new T.Vector3(x,.18,.07),new T.Vector3(1,1,1.4),()=>0x574840);
  for(const side of [-1,1]){part(new T.CylinderGeometry(.17,.2,.55,8),new T.Vector3(side*.4,.85,0),new T.Vector3(1,1,1),p=>colors(p).body);part(new T.SphereGeometry(.16,8,6),new T.Vector3(side*.49,.57,.02),new T.Vector3(1,1,1),p=>colors(p).skin);}
  part(new T.TorusGeometry(.075,.018,4,10,Math.PI),new T.Vector3(0,1.3,.47),new T.Vector3(1,1,1),()=>0x694438);
  this.farRoot.name='plaza-distant-avatars';
 }
 private label(self=false){const root=document.createElement('div');root.className='plaza-nameplate'+(self?' is-self':'');root.hidden=true;const name=document.createElement('strong'),title=document.createElement('span'),bubble=document.createElement('b');bubble.className='plaza-emote';bubble.hidden=true;const speech=document.createElement('div'),text=document.createElement('span');speech.className='plaza-speech';speech.hidden=true;speech.setAttribute('aria-hidden','true');speech.append(text);root.append(speech,name,title,bubble);this.layer.append(root);return {root,name,title,bubble};}
 private identity(label:ReturnType<PlazaWorld['label']>,p:PlazaProfile,role='player'){this.labelSizes.delete(label.root);const text=profileTitles(p);const level=document.createElement('small'),nickname=document.createElement('span');level.className='nameplate-level';level.textContent='Lv. '+p.level;nickname.className='nameplate-nickname';nickname.textContent=text.nickname;label.name.replaceChildren(level,document.createTextNode(' '),nickname);if(role==='operator'){const badge=document.createElement('small');badge.className='operator-mark';badge.textContent='운영자';label.name.append(badge);}label.title.innerHTML=text.definition?renderTitle(text.definition):'';if(text.definition)label.root.dataset.titleTier=titleTier(text.definition);else delete label.root.dataset.titleTier;label.root.classList.toggle('is-legendary',text.legendary);label.root.dataset.nameLength=String(text.nickname.length+String(p.level).length+5+(role==='operator'?4:0));label.root.dataset.titleLength=String(text.title.length);label.root.dataset.plateWidth=String(Math.min(210,Math.max((text.nickname.length+String(p.level).length+7)*14,(text.title.length+2)*11)));}
 setSelf(profile:PlazaProfile|null,player:T.Group,role='player'){this.self=player;this.selfProfile=profile;const signature=JSON.stringify([profile,role]);if(profile&&signature!==this.selfSignature)this.identity(this.own,profile,role);if(!profile)this.own.root.hidden=true;this.selfSignature=signature;}
 upsert(player:PlazaPlayer){let actor=this.peers.get(player.id);const signature=JSON.stringify([player.profile,player.role]);const p=player.profile,appearance=JSON.stringify([p.character,p.outfit,p.weapon,p.outfitLevel,p.weaponLevel,p.hairstyle,p.face,p.pet,p.ride]);
  if(!actor){const label=this.label();actor={state:player,position:new T.Vector3(player.pose.x,player.pose.y,player.pose.z),angle:player.pose.angle,label:label.root,name:label.name,title:label.title,bubble:label.bubble,emoteUntil:0,emoteStart:0,speed:0,emoteKind:null,phase:0,signature,appearance,model:null};this.peers.set(player.id,actor);label.root.dataset.playerId=player.id;this.identity(label,player.profile,player.role);}
  else {actor.state=player;if(signature!==actor.signature){if(appearance!==actor.appearance){actor.model?.root.removeFromParent();actor.model?.dispose();actor.model=null;actor.appearance=appearance;}actor.signature=signature;this.identity({root:actor.label,name:actor.name,title:actor.title,bubble:actor.bubble},player.profile,player.role);}}
 }
 remove(id:string){this.clearTitleAura('peer:'+id);const actor=this.peers.get(id);if(!actor)return;this.removeSpeech(actor.label);actor.label.remove();actor.model?.root.removeFromParent();actor.model?.dispose();this.peers.delete(id);}
 clearPeers(){this.clearSpeech();for(const id of [...this.peers.keys()])this.remove(id);for(const part of this.far)part.mesh.count=0;}
 detach(){this.clearPeers();for(const key of [...this.titleAuras.keys()])this.clearTitleAura(key);this.hudObserver?.disconnect();this.hudObserver=undefined;this.observedHud=new WeakSet<Element>();this.hudDirty=true;this.farRoot.removeFromParent();}
 emote(id:string,emote:PlazaEmote){const actor=this.peers.get(id);if(!actor)return;actor.bubble.textContent=PLAZA_EMOTES[emote];actor.bubble.hidden=true;actor.emoteUntil=this.clock+3;actor.emoteStart=this.clock;actor.emoteKind=PLAZA_EMOTE_KIND[emote];}
 selfEmote(emote:PlazaEmote){this.own.bubble.textContent=PLAZA_EMOTES[emote];this.own.bubble.hidden=true;this.own.bubble.dataset.until=String(this.clock+3);}
 speak(playerId:string|null,message:PlazaChatMessage){
  const label=playerId===null?this.own.root:this.peers.get(playerId)?.label;if(!label)return;
  const speech=label.firstElementChild as HTMLElement;const existing=this.speeches.get(label);if(existing?.id===message.id)return;
  speech.firstElementChild!.textContent=message.text;speech.hidden=false;label.classList.add('is-speaking');
  this.speeches.set(label,{id:message.id,senderId:message.senderId,expires:performance.now()+SPEECH_MS,width:speech.offsetWidth,height:speech.offsetHeight,viewport:this.layer.clientWidth});
 }
 clearSpeech({messageId,senderId}:{messageId?:string;senderId?:string}={}){
  for(const [label,speech] of this.speeches)if((!messageId||speech.id===messageId)&&(!senderId||speech.senderId===senderId))this.removeSpeech(label);
 }
 private removeSpeech(label:HTMLElement){
  if(!this.speeches.delete(label))return;const speech=label.firstElementChild as HTMLElement;speech.hidden=true;speech.firstElementChild!.textContent='';label.classList.remove('is-speaking');
 }
 private place(label:HTMLElement,position:T.Vector3,height:number,camera:T.Camera,width:number,heightPx:number,visible:boolean,occupied:LabelRect[]){
  this.projected.copy(position);this.projected.y+=height;this.projected.project(camera);let hidden=!visible||this.projected.z>1||Math.abs(this.projected.x)>1.05||Math.abs(this.projected.y)>1.05;
  const speech=this.speeches.get(label);
  // Only read layout after a new message or a viewport resize, never on every frame.
  if(speech&&!label.hidden&&(speech.viewport!==width||!speech.height)){const bubble=label.firstElementChild as HTMLElement;speech.width=bubble.offsetWidth;speech.height=bubble.offsetHeight;speech.viewport=width;}
  const x=(this.projected.x*.5+.5)*width,y=(-this.projected.y*.5+.5)*heightPx;const compact=width<650,identityWidth=Math.min(compact?165:210,Number(label.dataset.plateWidth??160)),plateWidth=speech?Math.max(identityWidth,speech.width||(compact?165:210)):identityWidth,titleRows=Math.max(1,Math.ceil(Number(label.dataset.titleLength??0)*(compact?10:11)/(identityWidth-16))),nameRows=Math.max(1,Math.ceil(Number(label.dataset.nameLength??0)*(compact?11:12)/(Math.min(identityWidth,compact?150:190)-16))),plateHeight=(compact?28:31)*nameRows+titleRows*(compact?22:24)+13+(speech?(speech.height?speech.height+11:compact?70:76):(label.lastElementChild as HTMLElement)?.hidden===false?46:0);
  let actualWidth=plateWidth,actualHeight=plateHeight;
  if(!hidden){
   const fonts=nameFontState(),speechId=speech?.id??'',emote=(label.lastElementChild as HTMLElement)?.hidden===false;
   let size=this.labelSizes.get(label);
   if(!size||size.viewport!==width||size.fonts!==fonts||size.speech!==speechId||size.emote!==emote){
    // Measure only after identity, message, font or viewport changes. Fonts differ between web and app.
    label.hidden=false;const bubble=label.lastElementChild as HTMLElement;
    size={width:label.offsetWidth,height:label.offsetHeight+(emote?bubble.offsetHeight+5:0),viewport:width,fonts,speech:speechId,emote};this.labelSizes.set(label,size);
   }
   actualWidth=Math.max(plateWidth,size.width);actualHeight=Math.max(plateHeight,size.height);
  }
  // 휴대폰에서 채팅창이 화면을 많이 덮으면 말하는 친구 이름표가 숨지 않도록, 빈자리가 없을 때만 채팅창 위에 겹쳐 보여 줘요.
  const placed=hidden?null:placePlazaLabel(x,y,actualWidth,actualHeight,width,heightPx,occupied)??(occupied.some(r=>r.soft)?placePlazaLabel(x,y,actualWidth,actualHeight,width,heightPx,occupied.filter(r=>!r.soft)):null);hidden=!placed;
  if(label.hidden!==hidden)label.hidden=hidden;if(placed){const transform='translate(-50%,-100%) translate('+Math.round(placed.x)+'px,'+Math.round(placed.y)+'px)';if(label.style.transform!==transform)label.style.transform=transform;occupied.push({x:placed.x,top:placed.y-actualHeight,bottom:placed.y,width:actualWidth});}
 }

 update(dt:number,camera:T.Camera,player:T.Group,showPeers:boolean,active:boolean,low:boolean,reduced:boolean,reserved:readonly LabelRect[]=[],tier=low?1:3){
  this.clock+=dt;const now=performance.now();for(const [label,speech] of this.speeches)if(speech.expires<=now)this.removeSpeech(label);const width=this.layer.clientWidth,height=this.layer.clientHeight;const occupied:LabelRect[]=[...this.hudObstacles(width,height),...reserved];
  const forced=this.debugOwnTitle!==undefined;
  const ownEffect=forced?!reduced:active&&!low&&!reduced;
  const ownMoving=this.ownAuraPosition.distanceToSquared(player.position)>.000004;this.ownAuraPosition.copy(player.position);
  this.updateTitleAura('self',forced?this.debugOwnTitle:this.selfProfile?profileTitles(this.selfProfile).definition:null,player.position,ownEffect,ownMoving,(this.selfProfile?.ride??-1)>=0);
  if(this.own.root.classList.contains('has-title-effects')!==ownEffect)this.own.root.classList.toggle('has-title-effects',ownEffect);
  this.own.bubble.hidden=Number(this.own.bubble.dataset.until??0)<=this.clock;
  if(this.selfProfile)this.place(this.own.root,player.position,this.selfProfile.ride>=0?4.55:3.15,camera,width,height,active,occupied);
  if(!showPeers){if(this.peers.size)this.clearPeers();this.farRoot.removeFromParent();return;}
  if(this.farRoot.parent!==this.scene)this.scene.add(this.farRoot);
  const sorted=[...this.peers.values()].sort((a,b)=>a.position.distanceToSquared(player.position)-b.position.distanceToSquared(player.position));let farCount=0,nearCount=0,effectCount=0;
  for(const actor of sorted){
   const target=actor.state.pose,p=actor.state.profile,beforeX=actor.position.x,beforeZ=actor.position.z;
   actor.position.lerp(this.targetPosition.set(target.x,target.y,target.z),1-Math.exp(-dt*8));actor.angle+=Math.atan2(Math.sin(target.angle-actor.angle),Math.cos(target.angle-actor.angle))*(1-Math.exp(-dt*8));
   const moving=Math.hypot(actor.position.x-beforeX,actor.position.z-beforeZ)>.002;actor.phase+=dt*(moving?12:2);
   const detail=nearCount<graphics[tier].peers&&actor.position.distanceToSquared(player.position)<625;if(detail)nearCount++;
   if(detail&&!actor.model){actor.model=this.factory(p);this.scene.add(actor.model.root);}
   if(actor.model){actor.model.root.visible=detail;actor.model.root.position.copy(actor.position);actor.model.avatar.rotation.y=actor.angle;
    actor.speed=actor.speed+((moving?1:0)-actor.speed)*(1-Math.exp(-dt*10));
    const kind=actor.emoteKind,elapsed=this.clock-actor.emoteStart,emoteNow=kind&&elapsed<EMOTE_DURATION[kind]?{kind,elapsed}:null;
    applyCharacterMotion(actor.model.avatar,this.clock,actor.speed,null,Infinity,reduced,p.ride>=0,emoteNow);
    if(actor.model.pet){actor.model.pet.position.set(-1,.1+(moving&&!reduced?Math.abs(Math.sin(actor.phase))*.12:0),1);actor.model.pet.rotation.y=actor.angle;}
    animateSkywardTree(actor.model.root,this.clock,moving,reduced);
    if(!detail&&actor.position.distanceToSquared(player.position)>625){actor.model.root.removeFromParent();actor.model.dispose();actor.model=null;}
   }
   if(!detail){for(const part of this.far){const offset=this.partPosition.copy(part.offset);if(p.ride>=0)offset.y+=.7;offset.applyAxisAngle(T.Object3D.DEFAULT_UP,actor.angle).add(actor.position);this.quaternion.setFromAxisAngle(T.Object3D.DEFAULT_UP,actor.angle);this.matrix.compose(offset,this.quaternion,part.scale);part.mesh.setMatrixAt(farCount,this.matrix);part.mesh.setColorAt(farCount,this.partColor.setHex(part.color(p)));}farCount++;}
   actor.bubble.hidden=this.clock>actor.emoteUntil;
   const effect=active&&!low&&!reduced&&effectCount<graphics[tier].effects&&actor.position.distanceToSquared(player.position)<225&&!!profileTitles(p).definition;if(effect)effectCount++;this.updateTitleAura('peer:'+actor.state.id,profileTitles(p).definition,actor.position,effect,moving,p.ride>=0);if(actor.label.classList.contains('has-title-effects')!==effect)actor.label.classList.toggle('has-title-effects',effect);
  }
  // Place speaking or emoting peers first, then nearest peers, so crowded plazas keep active labels anchored above their owners.
  const labelOrder=[...sorted].sort((a,b)=>{
   const aActive=Number(this.speeches.has(a.label)||!a.bubble.hidden);
   const bActive=Number(this.speeches.has(b.label)||!b.bubble.hidden);
   if(aActive!==bActive)return bActive-aActive;
   return a.position.distanceToSquared(player.position)-b.position.distanceToSquared(player.position);
  });
  // 작은 화면에서는 가까운 두 친구와 말하거나 손짓하는 친구를 먼저 보여 줘요.
  let quietLabels = 0;
  for(const actor of labelOrder){
   const p=actor.state.profile;
   const visible = (width > 600 && height > 500) || this.speeches.has(actor.label) || !actor.bubble.hidden
    || (actor.position.distanceToSquared(player.position) <= 100 && quietLabels < 2);
   if (visible && actor.bubble.hidden && !this.speeches.has(actor.label)) quietLabels++;
   this.place(actor.label,actor.position,p.ride>=0?4.55:3.15,camera,width,height,active && visible,occupied);
  }
  const cached=sorted.filter(a=>a.model&&!a.model.root.visible).reverse();let total=sorted.filter(a=>a.model).length;for(const a of cached){if(total<=(low?8:14))break;a.model!.root.removeFromParent();a.model!.dispose();a.model=null;total--;}
  for(const part of this.far){part.mesh.count=farCount;part.mesh.instanceMatrix.needsUpdate=true;if(part.mesh.instanceColor)part.mesh.instanceColor.needsUpdate=true;}
 }
}
