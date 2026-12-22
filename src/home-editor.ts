import {colors,daily,gardenObjects,plus,themes} from './home-plus';
import {burningNow} from './burning';
import {disposeSky,mountSky,applyWatercolorScene,paperLayer,paintFloor} from './watercolor';
import {gradeNames,itemRarity} from './item-rarity';
import * as T from 'three';
import {CATALOG as HOME_ITEMS,STARTER_BLUEPRINTS,GARDEN_PRESETS,applyGardenPreset,availableHome,blueprintIds,layoutError,presetReady,type HomeObject} from './homestead';
import {homeItemModel} from './homestead-models';
import {HomeEditorSession,homeCellAt} from './home-editor-state';
import {HomeLife,footprint,tickPart} from './home-life';
import {fillPhotos,photo,warmUp} from './home-stage';
import {reducedMotion} from './remaster/village-details';
import type {Save} from './rules';
import type {HomeHooks} from './homestead-view';
import './home-editor.css';

const icon=(d:string)=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const I={back:'M15 5l-7 7 7 7',undo:'M8 5L4 9l4 4M4 9h9a6 6 0 0 1 0 12h-3',photo:'M4 8h4l2-3h4l2 3h4v11H4zM12 10a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7',more:'M5 12h.01M12 12h.01M19 12h.01',turn:'M19 8a8 8 0 1 0 1 6M20 4v5h-5',box:'M4 8l8-4 8 4v9l-8 4-8-4zM4 8l8 4 8-4M12 12v9',close:'M6 6l12 12M18 6L6 18'};
const FILTERS=['전체','내 물건',...themes,'선물','길·울타리','식물','생활 시설','장식'];

/** 정원 꾸미기. 화면 대부분은 정원이고, 아래 서랍에는 물건 또는 지금 든 물건의 단추만 보여요. */
export function showHomeEditor(s:Save,h:HomeHooks,initialKind?:number){
  const edit=new HomeEditorSession(s,h.full);
  h.open(`<section data-home-editor class="he">
<header class="he-top"><button id="editor-back" class="he-round" aria-label="이전 메뉴">${icon(I.back)}</button><h2>정원 꾸미기</h2><span id="editor-wallet"></span><button id="editor-finish" class="he-go">다 했어요</button></header>
<main class="he-stage"><div class="he-view" id="editor-view" tabindex="0" role="group" aria-label="3D 정원. 물건을 고르고 바닥을 누르세요. 방향키로 옮기고 Enter로 놓을 수 있어요."></div>
<div class="he-quest" id="editor-quest"></div><div class="he-side"><button id="editor-photo" class="he-round" aria-label="사진 저장">${icon(I.photo)}</button><button id="editor-undo" class="he-round" aria-label="되돌리기">${icon(I.undo)}</button><button id="editor-more" class="he-round" aria-label="더 보기" aria-expanded="false" aria-controls="editor-menu">${icon(I.more)}</button></div>
<div class="he-menu" id="editor-menu" hidden><b>보는 방법</b><div><button id="editor-camera-left">왼쪽으로 돌리기</button><button id="editor-camera-right">오른쪽으로 돌리기</button><button id="editor-zoom-in">가까이</button><button id="editor-zoom-out">멀리</button><button id="editor-fit">전체 보기</button><button id="editor-grid" aria-pressed="true">칸 숨기기</button></div><b>한 번에 꾸미기</b><div id="editor-presets"></div><div><button id="editor-align">같은 물건끼리 줄 세우기</button></div></div>
<div class="he-say" id="editor-message" role="status" aria-live="polite"></div><div class="he-cheer" id="editor-cheer" hidden></div></main>
<aside class="he-drawer"><div class="he-hand" id="editor-hand" hidden><div class="he-held"><span id="editor-picture"></span><p><b id="editor-selection"></b><small id="editor-note"></small></p><button id="editor-cancel" class="he-round" aria-label="내려놓기">${icon(I.close)}</button></div><div class="he-actions"><button id="editor-craft" class="he-go">만들기</button><button id="editor-place" class="he-go">여기에 놓기</button><button id="editor-rotate">${icon(I.turn)}돌리기</button><button id="editor-row">한 줄 놓기</button><button id="editor-store">${icon(I.box)}보관하기</button><button id="editor-sell">팔기</button></div></div>
<div class="he-shelf" id="editor-shelf"><div class="he-tabs" id="editor-category" role="group" aria-label="물건 종류">${FILTERS.map((f,i)=>`<button type="button" data-filter="${f}" aria-pressed="${!i}">${f}</button>`).join('')}</div><div id="editor-items" class="he-items"></div></div></aside></section>`);
  const $=<E extends HTMLElement=HTMLElement>(id:string)=>document.getElementById(id)! as E;
  const host=$('editor-view'),dialog=host.closest('dialog')!,calm=reducedMotion(),low=s.settings.lowQuality;
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-22,22,22,-22,.1,140),ray=new T.Raycaster(),point=new T.Vector2();
  let renderer:T.WebGLRenderer;
  try{renderer=new T.WebGLRenderer({antialias:!low,alpha:true});}catch{host.textContent='3D 꾸미기를 열지 못했어요. 그래픽 가속을 켠 브라우저에서 다시 열어 주세요.';$('editor-back').onclick=h.back;$('editor-finish').onclick=h.enter;return;}
  renderer.setPixelRatio(Math.min(devicePixelRatio,low?1:2));renderer.outputColorSpace=T.SRGBColorSpace;renderer.shadowMap.enabled=!low;renderer.shadowMap.type=T.PCFSoftShadowMap;host.append(renderer.domElement);
  host.style.position='relative';mountSky(scene,host);applyWatercolorScene(scene,0xd9eddd);paperLayer(scene,host,low);
  scene.add(new T.HemisphereLight(0xfff8e6,0xa9c08c,2.35));const sun=new T.DirectionalLight(0xfff3da,2.5);sun.position.set(-12,28,16);if(!low){sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-19,right:19,top:19,bottom:-19,near:1,far:70});sun.shadow.bias=-.0012;sun.shadow.normalBias=.05;}scene.add(sun);
  const ownedMaterials:T.Material[]=[];
  const material=(color:number)=>{const m=new T.MeshStandardMaterial({color,roughness:.9});ownedMaterials.push(m);return m;};
  const ground=new T.Mesh(new T.BoxGeometry(25,.5,25),material(0xbcd49d));ground.position.y=-.29;scene.add(ground);
  const lawn=new T.Mesh(new T.PlaneGeometry(24,24),material(0xd7e4b8));lawn.rotation.x=-Math.PI/2;lawn.position.y=-.01;lawn.receiveShadow=true;scene.add(lawn);
  paintFloor(ground,'grass',25,25);paintFloor(lawn,'grass',24,24);
  const grid=new T.GridHelper(24,12,0x9db884,0x9db884);grid.position.y=.015;(grid.material as T.Material).transparent=true;(grid.material as T.Material).opacity=.6;scene.add(grid);
  const entry=new T.Mesh(new T.BoxGeometry(3.8,.08,1.8),material(0xe4c79a));entry.position.set(0,.03,11);entry.receiveShadow=true;scene.add(entry);paintFloor(entry,'path',3.8,1.8);
  const root=new T.Group();scene.add(root);const life=new HomeLife(low);scene.add(life.root);
  let ghost:T.Group|null=null,ghostKind=-1,home=host.clientWidth<host.clientHeight?0:Math.PI/4,angle=home,zoom=1,frame=0,last=0,disposed=false,category='전체',cheerTimer=0,stale=false;
  const focus=new T.Vector3(),eye={angle,zoom,x:0,z:0};
  const markMaterial=new T.MeshBasicMaterial({color:0x4c946c,transparent:true,opacity:.42,depthWrite:false});ownedMaterials.push(markMaterial);
  const mark=new T.Mesh(new T.BoxGeometry(1,.05,1),markMaterial);scene.add(mark);
  const disposeGroup=(g:T.Object3D)=>g.traverse(o=>{if(o instanceof T.Mesh)o.geometry.dispose();});
  const position=(g:T.Object3D,o:HomeObject)=>{const f=footprint(o);g.position.set(f.x,0,f.z);g.rotation.y=o.rotation*Math.PI/2;};
  let ready=false;const draw=()=>{if(!disposed&&ready)renderer.render(scene,camera);};
  const aim=()=>{const w=host.clientWidth,hgt=host.clientHeight;if(!w||!hgt)return;const aspect=w/hgt,half=(aspect<1?12.9+4.6*Math.abs(Math.sin(eye.angle*2)):13.6)/eye.zoom,wide=half*Math.max(1,aspect),tall=aspect<1?wide/aspect:half;camera.left=-(aspect<1?half:wide);camera.right=-camera.left;camera.top=aspect<1?half/aspect:tall;camera.bottom=-camera.top;const lift=aspect<1?3:0;const far=32;camera.position.set(eye.x+Math.sin(eye.angle)*far,aspect<1?37:35,eye.z+Math.cos(eye.angle)*far);camera.lookAt(eye.x,lift,eye.z);camera.updateProjectionMatrix();};
  const resize=()=>{if(disposed)return;const w=host.clientWidth,hgt=host.clientHeight;if(!w||!hgt)return;renderer.setSize(w,hgt);aim();draw();};
  const settle=()=>{Object.assign(eye,{angle,zoom,x:focus.x,z:focus.z});aim();};
  const held=()=>edit.selection?.uid?root.children.find(g=>g.userData.uid===edit.selection!.uid)??null:ghost;
  const loop=(ms:number)=>{if(disposed)return;frame=requestAnimationFrame(loop);const still=!edit.selection&&!life.busy&&!fingers.size&&Math.abs(angle-eye.angle)+Math.abs(zoom-eye.zoom)<.004;
    // 가벼운 화면에서는 가만히 있을 때 쉬엄쉬엄 그려요(분수와 바람개비만 천천히).
    if(document.hidden||ms-last<(low?still?400:50:22))return;const dt=Math.min(still?.4:.1,(ms-last)/1000),time=ms/1000;last=ms;
    const pull=calm?1:1-Math.exp(-dt*9);eye.angle+=(angle-eye.angle)*pull;eye.zoom+=(zoom-eye.zoom)*pull;eye.x+=(focus.x-eye.x)*pull;eye.z+=(focus.z-eye.z)*pull;aim();
    for(const g of root.children)if(g.userData.parts)for(const part of g.userData.parts as T.Object3D[])tickPart(part,time,dt);
    // 손에 든 물건은 살짝 떠서 둥실거리고, 새 칸으로 미끄러져요.
    const hand=held();if(hand&&edit.selection){const f=footprint(edit.selection),k=calm?1:1-Math.exp(-dt*20);hand.position.x+=(f.x-hand.position.x)*k;hand.position.z+=(f.z-hand.position.z)*k;hand.position.y=.5+(calm?0:Math.sin(time*4)*.1);markMaterial.opacity=.42+(calm?0:Math.sin(time*5)*.1);}
    life.face=eye.angle;life.update(time);draw();};
  /** 바뀐 물건만 새로 만들어요. */
  const rebuild=()=>{const now=gardenObjects(s),keep=new Map(now.map(o=>[o.uid,o]));
    for(const g of [...root.children]){const o=keep.get(g.userData.uid);if(o&&o.kind===g.userData.kind){position(g,o);keep.delete(o.uid);}else{root.remove(g);disposeGroup(g);}}
    for(const o of keep.values()){const g=homeItemModel(o.kind);g.userData.uid=o.uid;g.userData.kind=o.kind;const parts:T.Object3D[]=[];g.traverse(p=>{if(p.userData.homeRotor)parts.push(p);});if(parts.length)g.userData.parts=parts;position(g,o);root.add(g);}life.flow(now);};
  const message=(text:string,error=false)=>{const m=$('editor-message');m.textContent=text;m.classList.toggle('invalid',error);m.classList.remove('pop');void m.offsetWidth;m.classList.add('pop');};
  /** 다음에 놓기 좋은 빈칸. 방금 놓은 자리의 오른쪽부터 찾아요. */
  const freeSpot=(kind:number,rotation=0,from=7*12+4)=>{const others=gardenObjects(s);for(let i=0;i<144;i++){const c=(from+i)%144,o={uid:1e9,kind,column:c%12,row:Math.floor(c/12),rotation};if(!layoutError([...others,o]))return o;}return null;};
  const take=(kind:number,rotation=0,from?:number)=>{edit.choose(kind);const spot=freeSpot(kind,rotation,from);if(edit.selection){edit.selection.rotation=rotation;if(spot)edit.move(spot.column,spot.row);}};
  const quest=()=>{const q=daily(s,burningNow()),done=plus(s).done===q.day;$('editor-quest').innerHTML=done?`<small>오늘의 부탁 완성!</small><b>${q.math}</b>`:`<small>오늘의 부탁 <em>${q.have} / ${q.need}</em></small><b>${q.scattered?'좋아요! 이제 줄을 나란히 맞춰 보세요.':q.task}</b>`;$('editor-quest').classList.toggle('done',done);};
  const updatePreview=()=>{
    const selected=edit.selection,item=selected&&HOME_ITEMS[selected.kind];
    for(const g of root.children)if(g.userData.uid!==selected?.uid){const o=gardenObjects(s).find(x=>x.uid===g.userData.uid);if(o)position(g,o);}
    if(!selected||selected.uid){if(ghost)ghost.visible=false;}
    else{if(ghostKind!==selected.kind){if(ghost){scene.remove(ghost);disposeGroup(ghost);}ghost=homeItemModel(selected.kind);scene.add(ghost);ghostKind=selected.kind;position(ghost,selected);}ghost!.visible=true;}
    const error=edit.error(),stock=selected?availableHome(s,selected.kind):0;mark.visible=!!selected;
    if(selected){const hand=held(),f=footprint(selected);if(hand)hand.rotation.y=selected.rotation*Math.PI/2;mark.position.set(f.x,.05,f.z);mark.scale.set(f.w-.12,1,f.d-.12);markMaterial.color.setHex(stock||selected.uid?error?0xd9604f:0x3f9a62:0xe0a93c);}
    $('editor-hand').hidden=!selected;$('editor-shelf').classList.toggle('holding',!!selected);document.querySelectorAll<HTMLElement>('[data-editor-kind]').forEach(b=>b.classList.toggle('held',selected?.kind===Number(b.dataset.editorKind)));
    if(selected&&item){const empty=!selected.uid&&!stock,price=selected.kind>=24||s.homestead.owned[selected.kind]?item.price:0;
      if($('editor-picture').dataset.kind!==String(item.id)){$('editor-picture').dataset.kind=String(item.id);$('editor-picture').innerHTML=photo('item:'+item.id);fillPhotos($('editor-picture'));}
      $('editor-selection').textContent=item.name;$('editor-note').textContent=selected.uid?'옮길 칸을 톡 누르세요':empty?`${price.toLocaleString()}베리로 만들 수 있어요`:`${stock}개 있어요 · 놓을 칸을 톡!`;
      $('editor-place').hidden=empty;$('editor-row').hidden=!!selected.uid||stock<2;$('editor-store').hidden=!selected.uid;$('editor-sell').hidden=!!selected.uid||selected.kind<24||selected.kind>=60||!stock;$('editor-sell').textContent=`${Math.floor(item.price/2).toLocaleString()}베리에 팔기`;
      $('editor-craft').hidden=!!selected.uid||selected.kind>=60;$('editor-craft').textContent=empty?`만들기 · ${price.toLocaleString()}베리`:`하나 더 · ${price.toLocaleString()}베리`;$('editor-craft').classList.toggle('he-go',empty);}
    $<HTMLButtonElement>('editor-place').disabled=!selected||!!error;$<HTMLButtonElement>('editor-undo').disabled=!edit.canUndo;$<HTMLButtonElement>('editor-align').disabled=!gardenObjects(s).length;
    $('editor-wallet').textContent=`${s.berries.toLocaleString()}베리`;$('editor-wallet').title=`${gardenObjects(s).length}/60개 놓았어요`;
    host.setAttribute('aria-label',`3D 정원. ${selected?`${item!.name}, ${selected.column+1}열 ${selected.row+1}행. ${error||'여기에 놓을 수 있어요.'}`:`물건 ${gardenObjects(s).length}개가 놓여 있어요. 물건을 고르고 바닥을 누르세요.`}`);
    if(calm){settle();draw();}
  };
  const catalog=()=>{
    const list=$('editor-items'),scroll=[list.scrollLeft,list.scrollTop],blueprints=blueprintIds(s.exploration.solved.length);
    const items=HOME_ITEMS.filter(i=>(blueprints.includes(i.id)||i.id>=24&&(i.id<60||plus(s).owned[i.id-24]))&&(h.full()||STARTER_BLUEPRINTS.includes(i.id))&&(category==='전체'||category===i.category||category==='내 물건'&&availableHome(s,i.id)>0));
    list.innerHTML=items.map(i=>{const stock=availableHome(s,i.id),rarity=itemRarity('garden',i.id,i.price),theme=i.id>=24&&i.id<60?Math.floor((i.id-24)/6):-1;return `<button data-editor-kind="${i.id}" class="he-item" aria-label="${i.name}, ${gradeNames[rarity.id]}, ${stock?stock+'개 있어요':i.price.toLocaleString()+'베리'}" ${theme<0?'':`style="--theme:#${colors[theme].toString(16).padStart(6,'0')}"`}>${photo('item:'+i.id)}<b>${i.name}</b><small>${stock?`${stock}개 있어요`:i.id>=60?'놓은 선물':i.id>=24||s.homestead.owned[i.id]?`${i.price.toLocaleString()}베리`:'첫 개는 공짜'}</small>${rarity.id==='common'?'':`<i class="he-grade ${rarity.id}" aria-hidden="true">${gradeNames[rarity.id]}</i>`}</button>`;}).join('')||'<p class="he-empty">아직 없어요. 다른 칸에서 만들어 보세요!</p>';
    [list.scrollLeft,list.scrollTop]=scroll;fillPhotos(list);
    list.querySelectorAll<HTMLButtonElement>('[data-editor-kind]').forEach(b=>b.onclick=()=>{const kind=Number(b.dataset.editorKind);let first=false;
      if(kind<24&&!s.homestead.owned[kind]){const error=edit.craft(kind);if(error){message(error,true);return;}first=true;}
      take(kind);if(first)changed();else updatePreview();message(first?'첫 물건은 공짜예요! 놓을 칸을 톡 누르세요.':availableHome(s,kind)?'놓고 싶은 칸을 톡 누르세요.':kind>=60?'이미 정원에 놓은 선물이에요.':'만들기를 누르면 바로 놓을 수 있어요.');});
  };
  const cheer=(math:string)=>{const c=$('editor-cheer');c.hidden=false;c.innerHTML=`<div>${photo('item:'+daily(s,burningNow()).kind)}<div><h3>해냈어요!</h3><p>${math}</p></div><button class="he-go" id="editor-cheer-close">좋아요</button></div>`;fillPhotos(c);const close=()=>{clearTimeout(cheerTimer);c.hidden=true;};$('editor-cheer-close').onclick=close;clearTimeout(cheerTimer);cheerTimer=window.setTimeout(close,6500);life.cheer();h.cheer?.();};
  const changed=()=>{const q=daily(s,burningNow()),fresh=q.ok&&plus(s).done!==q.day;if(q.ok)plus(s).done=q.day;stale=true;h.save();rebuild();catalog();presets();quest();updatePreview();if(fresh)cheer(q.math);};
  // 한 번에 꾸미기: 열린 도안으로 예쁜 배치를 놓아요(겹치는 자리·잠긴 도안은 건너뛰어요).
  const presets=()=>{
    $('editor-presets').innerHTML=GARDEN_PRESETS.map(p=>{const r=presetReady(s,p.id,h.full());return `<button class="editor-preset" data-preset="${p.id}" ${r.usable?'':'disabled'} title="${r.usable?p.note:'숲에서 도안을 더 모아요'}">${p.name}</button>`;}).join('');
    document.querySelectorAll<HTMLButtonElement>('[data-preset]').forEach(b=>b.onclick=()=>{edit.cancel();menu(false);const before=new Set(gardenObjects(s).map(o=>o.uid));let r!:ReturnType<typeof applyGardenPreset>;edit.batch(()=>{r=applyGardenPreset(s,b.dataset.preset!,h.full())});changed();for(const o of gardenObjects(s))if(!before.has(o.uid))life.land(o,null,root.children.find(g=>g.userData.uid===o.uid)??null);message(r.placed?`${r.placed}개를 놓았어요${r.spent?` · ${r.spent}베리를 썼어요`:''}${r.short?' · 베리가 모자라 일부만 놓았어요':''}. 되돌리기도 할 수 있어요.`:r.short?'베리가 모자라요. 숲에서 베리를 모아 와요.':'놓을 자리가 없어요. 몇 개를 보관하고 다시 눌러 보세요.',!r.placed);});
  };
  const menu=(open=$('editor-menu').hidden)=>{$('editor-menu').hidden=!open;$('editor-more').setAttribute('aria-expanded',String(open));};
  $('editor-more').onclick=()=>menu();
  $('editor-grid').onclick=()=>{grid.visible=!grid.visible;$('editor-grid').textContent=grid.visible?'칸 숨기기':'칸 보기';$('editor-grid').setAttribute('aria-pressed',String(grid.visible));draw();};
  $('editor-photo').onclick=()=>{
    const visible=[grid.visible,mark.visible,ghost?.visible];grid.visible=mark.visible=false;if(ghost)ghost.visible=false;draw();
    const a=document.createElement('a');a.download='berry-garden.png';a.href=renderer.domElement.toDataURL('image/png');a.click();
    grid.visible=visible[0]!;mark.visible=visible[1]!;if(ghost)ghost.visible=visible[2]!;draw();message('찰칵! 우리 정원 사진을 저장했어요.');
  };
  $('editor-align').onclick=()=>{menu(false);
    if(!edit.align()){message('길을 남길 자리가 모자라요. 원래 자리를 지켰어요.');return}
    changed();h.pop?.();message('같은 물건끼리 줄을 섰어요. 되돌리기도 할 수 있어요.');
  };
  const landed=(before:Set<number>)=>{for(const o of gardenObjects(s))if(!before.has(o.uid))life.land(o,null,root.children.find(g=>g.userData.uid===o.uid)??null);};
  $('editor-row').onclick=()=>{const before=new Set(gardenObjects(s).map(o=>o.uid)),n=edit.row();if(n){changed();landed(before);h.pop?.()}message(n?n+'개를 나란히 놓았어요!':'빈칸을 골라 주세요.')};
  const place=()=>{const o=edit.selection;if(!o)return;const {kind,rotation}=o,moving=o.uid,before=new Set(gardenObjects(s).map(x=>x.uid)),error=edit.place();if(error){message(error,true);updatePreview();return;}
    const object=gardenObjects(s).find(x=>moving?x.uid===moving:!before.has(x.uid));if(ghost&&!moving)ghost.visible=false;const wasDone=plus(s).done;changed();h.pop?.();
    if(object){const node=root.children.find(g=>g.userData.uid===object.uid)??null;life.land(object,null,node);}
    if(plus(s).done!==wasDone){message('오늘의 부탁 완성!');return;}
    // 같은 물건이 남아 있으면 바로 다음 칸으로 이어서 놓아요.
    if(!moving&&object&&availableHome(s,kind)>0){take(kind,rotation,object.row*12+object.column+1);updatePreview();message(`${HOME_ITEMS[kind].name}, 하나 더!`);}
    else message(HOME_ITEMS[kind].name+', 톡! 눌러 보면 반응해요.');};
  const hit=(x:number,y:number)=>{const rect=renderer.domElement.getBoundingClientRect();point.set((x-rect.left)/rect.width*2-1,-(y-rect.top)/rect.height*2+1);ray.setFromCamera(point,camera);const p=ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),new T.Vector3());return p?homeCellAt(p.x,p.z):null;};
  const uidAt=()=>{let o:T.Object3D|null=ray.intersectObjects(root.children,true)[0]?.object??null;while(o&&o.parent!==root)o=o.parent;return o?.userData.uid as number|undefined;};
  const fingers=new Map<number,{x:number;y:number}>();let down:{x:number;y:number;uid?:number;angle:number;fresh:boolean}|null=null,dragged=false,pinch=0;
  const canvas=renderer.domElement;
  canvas.onpointerdown=e=>{host.focus({preventScroll:true});menu(false);fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});canvas.setPointerCapture(e.pointerId);
    if(fingers.size===2){const [a,b]=[...fingers.values()];pinch=Math.hypot(a.x-b.x,a.y-b.y)/zoom;down=null;return;}
    hit(e.clientX,e.clientY);const uid=uidAt(),fresh=!!uid&&(!edit.selection||!!edit.selection.uid&&edit.selection.uid!==uid);down={x:e.clientX,y:e.clientY,uid,angle,fresh};dragged=false;};
  canvas.onpointermove=e=>{const f=fingers.get(e.pointerId);if(f){f.x=e.clientX;f.y=e.clientY;}
    if(fingers.size===2){const [a,b]=[...fingers.values()];zoom=T.MathUtils.clamp(Math.hypot(a.x-b.x,a.y-b.y)/pinch,.8,2.4);return;}
    if(down&&!dragged&&Math.hypot(e.clientX-down.x,e.clientY-down.y)>8){dragged=true;if(down.fresh){edit.select(down.uid!);updatePreview();}}
    if(!edit.selection){if(down&&dragged)angle=down.angle-(e.clientX-down.x)*.008;return;}
    const p=hit(e.clientX,e.clientY);if(p&&(down&&dragged||!down&&e.pointerType!=='touch')&&(p.column!==edit.selection.column||p.row!==edit.selection.row)&&p.column>=0&&p.column<12&&p.row>=0&&p.row<12){edit.move(p.column,p.row);updatePreview();}};
  canvas.onpointerup=e=>{fingers.delete(e.pointerId);const start=down;down=null;if(!start)return;const p=hit(e.clientX,e.clientY);
    if(start.fresh&&!dragged){const o=gardenObjects(s).find(x=>x.uid===start.uid);if(!o)return;edit.cancel();rebuild();edit.select(o.uid);updatePreview();const g=root.children.find(x=>x.userData.uid===o.uid)??null;h.pop?.();message(life.play(o,null,g));return;}
    if(!edit.selection||!p)return;if(!dragged&&start.uid===edit.selection.uid&&edit.selection.uid){const o=gardenObjects(s).find(x=>x.uid===start.uid)!;message(life.play(o,null,held()));h.pop?.();return;}
    if(!dragged)edit.move(p.column,p.row);
    // 물건이 없으면 자리만 고르고, 있으면 누른 칸에 바로 톡 놓아요.
    if(!edit.selection.uid&&!availableHome(s,edit.selection.kind)){updatePreview();message('먼저 만들기를 눌러 주세요.');return;}place();};
  canvas.onpointercancel=e=>{fingers.delete(e.pointerId);down=null;};
  canvas.onwheel=e=>{e.preventDefault();zoom=T.MathUtils.clamp(zoom*(e.deltaY>0?.92:1.08),.8,2.4);};
  $('editor-place').onclick=place;$('editor-rotate').onclick=()=>{edit.rotate();updatePreview();};$('editor-cancel').onclick=()=>{edit.cancel();rebuild();updatePreview();message('물건을 내려놓았어요.');};
  $('editor-store').onclick=()=>{if(edit.store()){changed();message('보관했어요. 언제든 다시 놓을 수 있어요.');}};
  $('editor-undo').onclick=()=>{if(edit.undo()){changed();message('방금 한 일을 되돌렸어요.');}};
  $('editor-sell').onclick=()=>{if(!edit.selection)return;const value=edit.sell(edit.selection.kind);if(value)changed();message(value?value.toLocaleString()+'베리를 받았어요.':'지금은 팔 수 없어요.')};
  $('editor-craft').onclick=()=>{if(!edit.selection)return;const {kind,rotation,column,row}=edit.selection,error=edit.craft(kind);if(!error){take(kind,rotation,row*12+column);h.pop?.();changed();}message(error||'만들었어요! 놓을 칸을 톡 누르세요.',!!error);};
  const nudge=(dx:number,dz:number)=>{const o=edit.selection;if(o){edit.move(Math.max(0,Math.min(11,o.column+dx)),Math.max(0,Math.min(11,o.row+dz)));updatePreview();}};
  host.onkeydown=e=>{const directions:Record<string,number[]>={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};if(directions[e.key]){e.preventDefault();nudge(...directions[e.key] as [number,number]);}if(e.key==='Enter'){e.preventDefault();place();}if(e.key.toLowerCase()==='r'){edit.rotate();updatePreview();}};
  document.querySelectorAll<HTMLButtonElement>('[data-filter]').forEach(b=>b.onclick=()=>{category=b.dataset.filter!;document.querySelectorAll('[data-filter]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));$('editor-items').scrollTo(0,0);catalog();});
  const look=()=>{if(calm){settle();draw();}};
  $('editor-camera-left').onclick=()=>{angle-=Math.PI/4;look();};$('editor-camera-right').onclick=()=>{angle+=Math.PI/4;look();};$('editor-zoom-in').onclick=()=>{zoom=Math.min(2.4,zoom+.25);look();};$('editor-zoom-out').onclick=()=>{zoom=Math.max(.8,zoom-.25);look();};$('editor-fit').onclick=()=>{zoom=1;focus.set(0,0,0);angle=home;look();};
  $('editor-back').onclick=()=>{edit.cancel();dispose();h.back();};$('editor-finish').onclick=()=>{edit.cancel();stale=false;dispose();h.enter();};
  const resizeObserver=new ResizeObserver(resize);resizeObserver.observe(host);
  const observer=new MutationObserver(()=>{if(!host.isConnected||!dialog.open)dispose();});observer.observe(dialog,{childList:true,subtree:true,attributes:true,attributeFilter:['open']});
  // 걷는 정원은 꾸미기를 닫을 때 한 번만 다시 지어요. 놓을 때마다 멈칫하지 않아요(저장은 그때그때).
  function dispose(){if(disposed)return;disposed=true;if(stale)h.changed();clearTimeout(cheerTimer);disposeSky(scene);cancelAnimationFrame(frame);resizeObserver.disconnect();observer.disconnect();life.dispose();disposeGroup(root);if(ghost)disposeGroup(ghost);for(const o of [ground,lawn,grid,entry,mark]){o.geometry.dispose();}ownedMaterials.forEach(m=>m.dispose());(Array.isArray(grid.material)?grid.material:[grid.material]).forEach(m=>m.dispose());renderer.dispose();}
  rebuild();catalog();presets();quest();updatePreview();
  // 부탁에서 넘어왔으면 그 물건을 목록 맨 앞에 보이고 반짝여요.
  const wanted=initialKind===undefined?null:document.querySelector<HTMLElement>(`[data-editor-kind="${initialKind}"]`);if(wanted){wanted.classList.add('wanted');const list=$('editor-items');list.scrollTo(wanted.offsetLeft-list.offsetLeft-8,wanted.offsetTop-list.offsetTop-8);}settle();resize();message(wanted?`반짝이는 ${HOME_ITEMS[initialKind!].name}, 눌러 볼까요?`:gardenObjects(s).length?'놓인 물건을 눌러 보고, 끌어서 옮겨요.':'마음에 드는 물건을 골라 보세요!');frame=requestAnimationFrame(loop);
  void warmUp(renderer,scene,camera).then(()=>{ready=true;host.classList.add('ready');draw();});
}
