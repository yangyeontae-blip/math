import {basketLeft,colors,daily,gardenObjects,ownHome,plus,syncBasket,themes} from './home-plus';
import {burningNow} from './burning';
import {homesteadGarden} from './village-art';
import {disposeSky,mountSky,applyWatercolorScene,paperLayer,paintFloor} from './watercolor';
import {gradeNames,itemRarity} from './item-rarity';
import * as T from 'three';
import {CATALOG as HOME_ITEMS,STARTER_BLUEPRINTS,GARDEN_PRESETS,applyGardenPreset,availableHome,blueprintIds,homePrice,layoutError,objectCells,presetCost,presetReady,type HomeObject} from './homestead';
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
<main class="he-stage"><div class="he-view" id="editor-view" tabindex="0" role="group" aria-label="3D 정원. 물건을 고르고 바닥을 누르세요. 빈 땅을 끌면 둘러봐요. 방향키로 옮기고 Enter로 놓을 수 있어요."></div>
<div class="he-quest" id="editor-quest"></div><div class="he-side"><button id="editor-photo" class="he-round" aria-label="사진 저장">${icon(I.photo)}</button><button id="editor-undo" class="he-round" aria-label="되돌리기">${icon(I.undo)}</button><button id="editor-more" class="he-round" aria-label="더 보기" aria-expanded="false" aria-controls="editor-menu">${icon(I.more)}</button></div>
<div class="he-menu" id="editor-menu" hidden><b>보는 방법</b><div><button id="editor-camera-left">왼쪽으로 돌리기</button><button id="editor-camera-right">오른쪽으로 돌리기</button><button id="editor-zoom-in">가까이</button><button id="editor-zoom-out">멀리</button><button id="editor-fit">전체 보기</button><button id="editor-grid" aria-pressed="true">칸 숨기기</button></div><b>한 번에 꾸미기</b><div id="editor-presets"></div><div><button id="editor-align">같은 물건끼리 줄 세우기</button></div></div>
<div class="he-say" id="editor-message" role="status" aria-live="polite"></div><div class="he-cheer" id="editor-cheer" hidden></div></main>
<aside class="he-drawer"><div class="he-hand" id="editor-hand" hidden><div class="he-held"><span id="editor-picture"></span><p><b id="editor-selection"></b><small id="editor-note"></small></p><button id="editor-cancel" class="he-swap">다른 물건</button></div><div class="he-actions"><button id="editor-forest" class="he-go">수학숲으로 가기</button><button id="editor-craft" class="he-go">만들기</button><button id="editor-place" class="he-go">여기에 놓기</button><button id="editor-rotate">${icon(I.turn)}돌리기</button><button id="editor-row">한 줄 놓기</button><button id="editor-store">${icon(I.box)}보관하기</button><button id="editor-sell">팔기</button></div></div>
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
  const grid=new T.GridHelper(24,12,0x7f9f63,0x7f9f63);grid.position.y=.015;(grid.material as T.Material).transparent=true;(grid.material as T.Material).opacity=.85;scene.add(grid);
  const entry=new T.Mesh(new T.BoxGeometry(3.8,.08,1.8),material(0xe4c79a));entry.position.set(0,.03,11);entry.receiveShadow=true;scene.add(entry);paintFloor(entry,'path',3.8,1.8);const hedge=homesteadGarden();scene.add(hedge);
  const root=new T.Group();scene.add(root);const life=new HomeLife(low);scene.add(life.root);
  let ghost:T.Group|null=null,ghostKind=-1,tall=host.clientWidth<host.clientHeight,home=Math.PI/4,angle=home,
    // 폰에서는 정원 한쪽을 크게 보고, 끌어서 둘러봐요.
    near=tall?T.MathUtils.clamp((host.clientWidth<500?33:36)*35/host.clientWidth,1,3.1):1,zoom=near,frame=0,last=0,disposed=false,category='전체',cheerTimer=0,stale=false;
  const focus=new T.Vector3(),eye={angle,zoom,x:0,z:0};
  /** 세로 화면은 처음에 정원 전체와 집을 한눈에 보여 준 뒤 다가가요. 손을 대면 바로 다가가요. */
  let opening=0;
  const markMaterial=new T.MeshBasicMaterial({color:0x4c946c,transparent:true,opacity:.42,depthWrite:false});ownedMaterials.push(markMaterial);
  const mark=new T.Mesh(new T.BoxGeometry(1,.05,1),markMaterial);scene.add(mark);
  // 놓일 칸 둘레의 흰 테두리. 물건에 가려도 어느 칸인지 보여요.
  const rim=new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(1,.02,1)),new T.LineBasicMaterial({color:0xffffff,depthTest:false,transparent:true}));rim.renderOrder=7;mark.add(rim);
  // 돌렸을 때 앞쪽을 알려 주는 짧은 화살표. 둥근 물건도 어디가 앞인지 보여요.
  const arrowShape=new T.Shape();[[-.2,0],[-.2,.55],[-.5,.55],[0,1.15],[.5,.55],[.2,.55],[.2,0]].forEach(([x,y],i)=>arrowShape[i?'lineTo':'moveTo'](x,y));arrowShape.closePath();
  const arrowPaint=new T.MeshBasicMaterial({color:0xd9563f,transparent:true,depthTest:false,side:T.DoubleSide}),arrowEdge=new T.MeshBasicMaterial({color:0xfffaf0,transparent:true,depthTest:false,side:T.DoubleSide});ownedMaterials.push(arrowPaint,arrowEdge);
  const pointer=new T.Group(),arrowFace=new T.Mesh(new T.ShapeGeometry(arrowShape),arrowPaint),arrowBack=new T.Mesh(arrowFace.geometry,arrowEdge);
  for(const [m,order] of [[arrowBack,8],[arrowFace,9]] as const){m.rotation.x=Math.PI/2;m.renderOrder=order;pointer.add(m);}arrowBack.scale.set(1.5,1.28,1);arrowBack.position.z=-.15;pointer.visible=false;scene.add(pointer);let pointedAt=0;
  const point3=()=>{const o=edit.selection;if(!o)return;const f=footprint(o);pointer.position.set(f.x,.12,f.z);pointer.rotation.y=o.rotation*Math.PI/2;for(const m of pointer.children)m.position.z=HOME_ITEMS[o.kind].h+(m===arrowBack?-.05:.1);pointer.visible=true;pointedAt=performance.now();arrowPaint.opacity=1;};
  const swing=(a:number)=>Math.atan2(Math.sin(a),Math.cos(a));
  const disposeGroup=(g:T.Object3D)=>g.traverse(o=>{if(o instanceof T.Mesh)o.geometry.dispose();});
  const position=(g:T.Object3D,o:HomeObject)=>{const f=footprint(o);g.position.set(f.x,0,f.z);g.rotation.y=o.rotation*Math.PI/2;};
  /** 아직 내 것이 아닌 물건은 비쳐 보이게. 놓은 물건과 헷갈리지 않아요. */
  const sheerPaint=new Map<T.Material,T.Material>();
  const sheer=(g:T.Object3D)=>g.traverse(o=>{if(!(o instanceof T.Mesh))return;o.castShadow=false;const thin=(m:T.Material)=>{let c=sheerPaint.get(m);if(!c){c=m.clone();c.userData={};c.transparent=true;c.opacity=.5;sheerPaint.set(m,c);ownedMaterials.push(c);}return c;};o.material=Array.isArray(o.material)?o.material.map(thin):thin(o.material);});
  let ready=false;const draw=()=>{if(!disposed&&ready)renderer.render(scene,camera);};
  /** 화면 절반이 몇 칸 길이인지. 세로 화면은 폭에, 가로 화면은 높이에 맞춰요. */
  const span=(z:number)=>{const w=host.clientWidth,hgt=host.clientHeight;return w<hgt?[17.5/z,17.5/z*hgt/w]:[14.2/z*w/hgt,14.2/z];};
  /** 위쪽 부탁 쪽지(세로)나 아래쪽 단추 줄(가로)에 정원이 가리지 않게 살짝 옮겨요. */
  const lifted=()=>host.clientWidth<host.clientHeight?5:-2.6;
  const aim=()=>{const w=host.clientWidth,hgt=host.clientHeight;if(!w||!hgt)return;const [wide,high]=span(eye.zoom);camera.left=-wide;camera.right=wide;camera.top=high;camera.bottom=-high;const lift=lifted()/eye.zoom;camera.position.set(eye.x+Math.sin(eye.angle)*32,27+lift,eye.z+Math.cos(eye.angle)*32);camera.lookAt(eye.x,lift,eye.z);camera.updateProjectionMatrix();};
  const resize=()=>{if(disposed)return;const w=host.clientWidth,hgt=host.clientHeight;if(!w||!hgt)return;renderer.setSize(w,hgt);aim();draw();};
  const settle=()=>{Object.assign(eye,{angle,zoom,x:focus.x,z:focus.z});aim();};
  const lookTo=(x:number,z:number)=>{focus.set(T.MathUtils.clamp(x,-11,11),0,T.MathUtils.clamp(z,-11,11));};
  /** 그 자리가 화면 가장자리로 밀려나 있으면 따라가서 보여 줘요. */
  const reveal=(o:HomeObject)=>{const f=footprint(o),dx=f.x-focus.x,dz=f.z-focus.z,c=Math.cos(angle),n=Math.sin(angle),[wide,high]=span(zoom),x=(dx*c-dz*n)/wide,y=-((dx*n+dz*c)*.645+lifted()/zoom*.76)/high;if(Math.abs(x)>.74||y>.42||y<-.72)lookTo(f.x,f.z);};
  const held=()=>edit.selection?.uid?root.children.find(g=>g.userData.uid===edit.selection!.uid)??null:ghost;
  const loop=(ms:number)=>{if(disposed)return;frame=requestAnimationFrame(loop);const still=!edit.selection&&!life.busy&&!fingers.size&&Math.abs(angle-eye.angle)+Math.abs(zoom-eye.zoom)<.004;
    // 가벼운 화면에서는 가만히 있을 때 쉬엄쉬엄 그려요(분수와 바람개비만 천천히).
    if(document.hidden||ms-last<(low?still?400:50:22))return;const dt=Math.min(still?.4:.1,(ms-last)/1000),time=ms/1000;last=ms;
    if(opening&&(ms>opening||fingers.size||edit.selection))opening=0;const pull=calm?1:opening?0:1-Math.exp(-dt*9);eye.angle+=(angle-eye.angle)*pull;eye.zoom+=(zoom-eye.zoom)*pull;eye.x+=(focus.x-eye.x)*pull;eye.z+=(focus.z-eye.z)*pull;aim();
    for(const g of root.children)if(g.userData.parts)for(const part of g.userData.parts as T.Object3D[])tickPart(part,time,dt);
    // 손에 든 물건은 살짝 떠서 둥실거리고, 새 칸으로 미끄러져요.
    const hand=held();if(hand&&edit.selection){hand.rotation.y+=swing(edit.selection.rotation*Math.PI/2-hand.rotation.y)*(calm?1:1-Math.exp(-dt*11));const f=footprint(edit.selection),k=calm?1:1-Math.exp(-dt*20);hand.position.x+=(f.x-hand.position.x)*k;hand.position.z+=(f.z-hand.position.z)*k;hand.position.y=.24+(calm?0:Math.sin(time*4)*.07);markMaterial.opacity=.42+(calm?0:Math.sin(time*5)*.1);}
    if(pointer.visible){const age=ms-pointedAt;pointer.visible=!!edit.selection&&age<2200;arrowPaint.opacity=Math.min(1,(2200-age)/500);}
    life.face=eye.angle;life.update(time);draw();};
  /** 바뀐 물건만 새로 만들어요. */
  const rebuild=()=>{const now=gardenObjects(s),keep=new Map(now.map(o=>[o.uid,o]));
    for(const g of [...root.children]){const o=keep.get(g.userData.uid);if(o&&o.kind===g.userData.kind){position(g,o);keep.delete(o.uid);}else{root.remove(g);disposeGroup(g);}}
    for(const o of keep.values()){const g=homeItemModel(o.kind);g.userData.uid=o.uid;g.userData.kind=o.kind;const parts:T.Object3D[]=[];g.traverse(p=>{if(p.userData.homeRotor)parts.push(p);});if(parts.length)g.userData.parts=parts;position(g,o);root.add(g);}life.flow(now);};
  const message=(text:string,error=false)=>{const m=$('editor-message');m.textContent=text;m.classList.toggle('invalid',error);m.classList.remove('pop');void m.offsetWidth;m.classList.add('pop');};
  /** 다음에 놓기 좋은 빈칸. 방금 놓은 자리의 오른쪽, 없으면 가장 가까운 칸이에요. */
  const freeSpot=(kind:number,rotation=0,from?:HomeObject)=>{const others=gardenObjects(s),at=from?{column:from.column,row:from.row}:homeCellAt(focus.x,focus.z),ok=(column:number,row:number)=>{const o={uid:1e9,kind,column,row,rotation};return layoutError([...others,o])?null:o;};
    const next=from&&ok(from.column+footprint(from).w/2,from.row);if(next)return next;
    return Array.from({length:144},(_,i)=>({c:i%12,r:Math.floor(i/12)})).sort((a,b)=>Math.hypot(a.c-at.column,a.r-at.row)-Math.hypot(b.c-at.column,b.r-at.row)).map(p=>ok(p.c,p.r)).find(Boolean)??null;};
  /** 마우스가 지나가며 옮긴 자리 말고, 아이가 정한 자리. */
  let anchor={column:5,row:7};
  const settleAt=(column:number,row:number)=>{edit.move(column,row);anchor={column,row};};
  const take=(kind:number,rotation=0,from?:HomeObject,follow=true)=>{edit.choose(kind);const spot=freeSpot(kind,rotation,from);if(edit.selection){edit.selection.rotation=rotation;if(spot)settleAt(spot.column,spot.row);if(follow)reveal(edit.selection);}return !!spot;};
  const lack=(kind:number)=>Math.max(0,homePrice(s,kind)-s.berries),cost=(n:number)=>n?`${n.toLocaleString()}베리`:'공짜';
  const poor=(n:number)=>`${n.toLocaleString()}베리가 더 필요해요. 수학숲에서 모아 볼까요?`;
  let questText='';
  const quest=()=>{const q=daily(s,burningNow()),done=plus(s).done===q.day,left=!done&&edit.selection?.kind!==q.kind?basketLeft(s,q.kind):0;
    const text=done?`<small>오늘의 부탁 완성!</small><b>${q.math}</b>`:`<small>오늘의 부탁 <em>${q.have} / ${q.need}</em></small><b>${q.scattered?'좋아요! 이제 줄을 나란히 맞춰 보세요.':q.task}</b>${left?`<button id="editor-basket">${photo('item:'+q.kind)}부탁 바구니 · 빌린 것 ${left}개</button>`:''}`;
    if(text===questText)return;questText=text;$('editor-quest').innerHTML=text;$('editor-quest').classList.toggle('done',done);
    if(left){fillPhotos($('editor-quest'));$('editor-basket').onclick=()=>{edit.cancel();rebuild();take(q.kind);updatePreview();message('빌린 물건이에요. 놓을 칸을 톡 누르세요.');};}};
  /** 놓인 물건을 고른 뒤 다른 칸으로 옮겨 보는 중인지. */
  const moved=()=>{const o=edit.selection,old=o?.uid?gardenObjects(s).find(x=>x.uid===o.uid):null;return !!old&&(old.column!==o!.column||old.row!==o!.row);};
  const updatePreview=()=>{
    const selected=edit.selection,item=selected&&HOME_ITEMS[selected.kind];
    for(const g of root.children)if(g.userData.uid!==selected?.uid){const o=gardenObjects(s).find(x=>x.uid===g.userData.uid);if(o)position(g,o);}
    if(!selected||selected.uid){if(ghost)ghost.visible=false;}
    else{const look=selected.kind+(availableHome(s,selected.kind)?0:.5);if(ghostKind!==look){const turned=ghost&&Math.floor(ghostKind)===selected.kind?ghost.rotation.y:null;if(ghost){scene.remove(ghost);disposeGroup(ghost);}ghost=homeItemModel(selected.kind);if(look%1)sheer(ghost);scene.add(ghost);ghostKind=look;position(ghost,selected);if(turned!==null)ghost.rotation.y=turned;}ghost!.visible=true;}
    const error=edit.error(),stock=selected?availableHome(s,selected.kind):0;mark.visible=!!selected;
    if(selected){const hand=held(),f=footprint(selected);if(hand&&calm)hand.rotation.y=selected.rotation*Math.PI/2;if(pointer.visible&&(pointer.position.x!==f.x||pointer.position.z!==f.z))pointer.visible=false;mark.position.set(f.x,.05,f.z);mark.scale.set(f.w-.12,1,f.d-.12);markMaterial.color.setHex(stock||selected.uid?error?0xd9604f:0x3f9a62:0xe0a93c);}
    quest();document.querySelector('.he')!.classList.toggle('holding',!!selected);$('editor-hand').hidden=!selected;$('editor-shelf').classList.toggle('holding',!!selected);document.querySelectorAll<HTMLElement>('[data-editor-kind]').forEach(b=>b.classList.toggle('held',selected?.kind===Number(b.dataset.editorKind)));
    if(selected&&item){const empty=!selected.uid&&!stock,price=homePrice(s,selected.kind),short=empty&&selected.kind<60?lack(selected.kind):0,spot=edit.spotError(),lent=selected.uid?0:basketLeft(s,selected.kind),again=empty&&(selected.kind<24||ownHome(s,selected.kind)>0);
      if($('editor-picture').dataset.kind!==String(item.id)){$('editor-picture').dataset.kind=String(item.id);$('editor-picture').innerHTML=photo('item:'+item.id);fillPhotos($('editor-picture'));}
      $('editor-selection').textContent=item.name;$('editor-note').textContent=short?poor(short):spot&&!(selected.uid&&!moved())?spot:selected.uid?'끌거나, 옮길 칸을 톡 누르세요':empty?`하나에 ${cost(price)}예요. 놓을 자리를 골라요.`:lent?`빌린 것 ${lent}개${stock>lent?` · 내 것 ${stock-lent}개`:''} · 놓을 칸을 톡!`:`${stock}개 있어요 · 놓을 칸을 톡!`;
      $('editor-note').classList.toggle('short',!!short||!!spot);$('editor-cancel').textContent=selected.uid?'그만 고르기':'다른 물건';
      $('editor-place').hidden=empty||!!selected.uid&&!moved();$('editor-row').hidden=!!selected.uid||stock<2;$('editor-store').hidden=!selected.uid;$('editor-sell').hidden=!!selected.uid||selected.kind<24||selected.kind>=60||!stock;$('editor-sell').textContent=`${Math.floor(item.price/2).toLocaleString()}베리에 팔기`;
      const craft=$<HTMLButtonElement>('editor-craft');craft.hidden=!!selected.uid||selected.kind>=60||!empty;craft.dataset.now=again?'1':'';craft.textContent=again?`하나 더 만들어 놓기 · ${cost(price)}`:`만들기 · ${cost(price)}`;craft.classList.toggle('he-go',!short);craft.disabled=lack(selected.kind)>0||again&&!!spot;$('editor-forest').hidden=!short;}
    $<HTMLButtonElement>('editor-place').disabled=!selected||!!error;$<HTMLButtonElement>('editor-undo').disabled=!edit.canUndo;$<HTMLButtonElement>('editor-align').disabled=!gardenObjects(s).length;
    $('editor-wallet').textContent=`${s.berries.toLocaleString()}베리`;$('editor-wallet').title=`${gardenObjects(s).length}/60개 놓았어요`;
    host.setAttribute('aria-label',`3D 정원. ${selected?`${item!.name}, ${selected.column+1}열 ${selected.row+1}행. ${error||'여기에 놓을 수 있어요.'}`:`물건 ${gardenObjects(s).length}개가 놓여 있어요. 물건을 고르고 바닥을 누르세요.`}`);
    if(calm){settle();draw();}
  };
  const catalog=()=>{
    const list=$('editor-items'),scroll=[list.scrollLeft,list.scrollTop],blueprints=blueprintIds(s.exploration.solved.length);
    const items=HOME_ITEMS.filter(i=>(blueprints.includes(i.id)||i.id>=24&&(i.id<60||plus(s).owned[i.id-24]))&&(h.full()||STARTER_BLUEPRINTS.includes(i.id))&&(category==='전체'||category===i.category||category==='내 물건'&&availableHome(s,i.id)>0));
    const wish=daily(s,burningNow()).kind;if(basketLeft(s,wish))items.sort((a,b)=>Number(b.id===wish)-Number(a.id===wish));
    list.innerHTML=items.map(i=>{const lent=basketLeft(s,i.id),stock=availableHome(s,i.id),rarity=itemRarity('garden',i.id,i.price),theme=i.id>=24&&i.id<60?Math.floor((i.id-24)/6):-1;return `<button data-editor-kind="${i.id}" class="he-item" aria-label="${i.name}, ${gradeNames[rarity.id]}, ${stock?stock+'개 있어요':i.price.toLocaleString()+'베리'}" ${theme<0?'':`style="--theme:#${colors[theme].toString(16).padStart(6,'0')}"`}>${photo('item:'+i.id)}<b>${i.name}</b><small>${lent?`빌린 것 ${lent}개`:stock?`${stock}개 있어요`:i.id>=60?'놓은 선물':homePrice(s,i.id)?cost(i.price):'첫 개는 공짜'}</small>${rarity.id==='common'?'':`<i class="he-grade ${rarity.id}" aria-hidden="true">${gradeNames[rarity.id]}</i>`}</button>`;}).join('')||'<p class="he-empty">아직 없어요. 다른 칸에서 만들어 보세요!</p>';
    [list.scrollLeft,list.scrollTop]=scroll;fillPhotos(list);
    list.querySelectorAll<HTMLButtonElement>('[data-editor-kind]').forEach(b=>b.onclick=()=>{const kind=Number(b.dataset.editorKind);let first=false;
      if(kind<24&&!s.homestead.owned[kind]){const error=edit.craft(kind);if(error){message(error,true);return;}first=true;}
      if(kind>=60&&!availableHome(s,kind)){edit.cancel();rebuild();updatePreview();message('이미 정원에 놓은 선물이에요.');return;}
      edit.cancel();rebuild();take(kind);if(first)changed();else updatePreview();message(first?'첫 물건은 공짜예요! 놓을 칸을 톡 누르세요.':basketLeft(s,kind)?'빌린 물건이에요. 놓을 칸을 톡 누르세요.':availableHome(s,kind)?'놓고 싶은 칸을 톡 누르세요.':lack(kind)?poor(lack(kind)):`하나에 ${cost(homePrice(s,kind))}예요.`);});
  };
  const cheer=(math:string)=>{const c=$('editor-cheer');c.hidden=false;c.innerHTML=`<div>${photo('item:'+daily(s,burningNow()).kind)}<div><h3>해냈어요!</h3><p>${math}</p>${plus(s).loan?'<small>빌린 물건은 오늘 하루 그대로 있어요.</small>':''}</div><button class="he-go" id="editor-cheer-close">좋아요</button></div>`;fillPhotos(c);const close=()=>{clearTimeout(cheerTimer);c.hidden=true;};$('editor-cheer-close').onclick=close;clearTimeout(cheerTimer);cheerTimer=window.setTimeout(close,6500);life.cheer();h.cheer?.();};
  const changed=()=>{const q=daily(s,burningNow()),fresh=q.ok&&plus(s).done!==q.day;if(q.ok)plus(s).done=q.day;syncBasket(s,burningNow());stale=true;h.save();rebuild();catalog();if(!$('editor-menu').hidden)presets();updatePreview();if(fresh)cheer(q.math);};
  // 한 번에 꾸미기: 열린 도안으로 예쁜 배치를 놓아요(겹치는 자리·잠긴 도안은 건너뛰어요).
  const presets=()=>{
    $('editor-presets').innerHTML=GARDEN_PRESETS.map(p=>{const r=presetReady(s,p.id,h.full()),c=presetCost(s,p.id,h.full());return `<button class="editor-preset" data-preset="${p.id}" data-cost="${c.cost}" ${r.usable&&c.placed?'':'disabled'} title="${r.usable?p.note:'숲에서 도안을 더 모아요'}">${p.name} · ${c.placed?cost(c.cost):'자리 없음'}</button>`;}).join('');
    document.querySelectorAll<HTMLButtonElement>('[data-preset]').forEach(b=>b.onclick=()=>{const short=Number(b.dataset.cost)-s.berries;if(short>0){menu(false);message(poor(short),true);return;}edit.cancel();menu(false);const before=new Set(gardenObjects(s).map(o=>o.uid));let r!:ReturnType<typeof applyGardenPreset>;edit.batch(()=>{r=applyGardenPreset(s,b.dataset.preset!,h.full())});changed();for(const o of gardenObjects(s))if(!before.has(o.uid))life.land(o,null,root.children.find(g=>g.userData.uid===o.uid)??null);message(r.placed?`${r.placed}개를 놓았어요${r.spent?` · ${r.spent}베리를 썼어요`:''}${r.short?' · 베리가 모자라 일부만 놓았어요':''}. 되돌리기도 할 수 있어요.`:r.short?'베리가 모자라요. 숲에서 베리를 모아 와요.':'놓을 자리가 없어요. 몇 개를 보관하고 다시 눌러 보세요.',!r.placed);});
  };
  const menu=(open=$('editor-menu').hidden)=>{if(open)presets();$('editor-menu').hidden=!open;$('editor-more').setAttribute('aria-expanded',String(open));};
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
  const place=(tapped=false)=>{const o=edit.selection;if(!o)return;const {kind,rotation}=o,moving=o.uid,before=new Set(gardenObjects(s).map(x=>x.uid)),error=edit.place();if(error){message(error,true);updatePreview();return;}
    const object=gardenObjects(s).find(x=>moving?x.uid===moving:!before.has(x.uid));if(ghost&&!moving)ghost.visible=false;const wasDone=plus(s).done;changed();h.pop?.();
    if(object){const node=root.children.find(g=>g.userData.uid===object.uid)??null;life.land(object,null,node);}
    if(plus(s).done!==wasDone){message('오늘의 부탁 완성!');return;}
    if(moving||!object)message(HOME_ITEMS[kind].name+', 톡! 눌러 보면 반응해요.');else again(kind,rotation,object,!tapped);};
  /** 손가락으로 칸을 눌러 놓을 때는 화면을 움직이지 않아요. 이어서 누를 칸이 도망가지 않게요.
   * 고른 물건을 그대로 들고 다음 칸으로 가요. 남은 것이 없으면 값을 보여 줘요. */
  const again=(kind:number,rotation:number,from:HomeObject,follow=true)=>{const left=availableHome(s,kind);if(kind>=60&&!left){updatePreview();message(HOME_ITEMS[kind].name+', 톡! 눌러 보면 반응해요.');return;}
    if(!take(kind,rotation,from,follow))edit.cancel();updatePreview();message(!edit.selection?'빈칸이 없어요. 몇 개를 보관하면 더 놓을 수 있어요.':left?`톡! ${left}개 남았어요.`:HOME_ITEMS[kind].name+', 톡! 눌러 보면 반응해요.');};
  const make=()=>{const o=edit.selection;if(!o)return;const {kind,rotation}=o,before=new Set(gardenObjects(s).map(x=>x.uid)),was=s.berries,done=plus(s).done,error=edit.make();if(error){message(error,true);updatePreview();return;}
    const object=gardenObjects(s).find(x=>!before.has(x.uid))!;if(ghost)ghost.visible=false;changed();h.pop?.();life.land(object,null,root.children.find(g=>g.userData.uid===object.uid)??null);
    if(plus(s).done!==done){message('오늘의 부탁 완성!');return;}again(kind,rotation,object);if(was>s.berries)message(`${(was-s.berries).toLocaleString()}베리로 하나 더 놓았어요!`);};
  const rotate=()=>{const o=edit.selection;if(!o)return;if(!o.uid){edit.rotate();updatePreview();point3();return;}
    const node=held(),from=node?.rotation.y;if(!edit.turn()){message('여기서는 돌릴 자리가 모자라요. 넓은 칸으로 옮겨 볼까요?',true);return;}
    changed();if(node&&from!==undefined&&!calm)node.rotation.y=from;point3();h.pop?.();message('빙그르르! 돌린 방향으로 저장했어요.');};
  const floorAt=(x:number,y:number)=>{const rect=canvas.getBoundingClientRect();point.set((x-rect.left)/rect.width*2-1,-(y-rect.top)/rect.height*2+1);ray.setFromCamera(point,camera);return ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),new T.Vector3());};
  const hit=(x:number,y:number)=>{const p=floorAt(x,y),c=p&&homeCellAt(p.x,p.z);return c&&c.column>=0&&c.column<12&&c.row>=0&&c.row<12?c:null;};
  /** 누른 물건. 의자 다리 사이처럼 틈을 눌러도 그 칸의 물건을 골라요. */
  const uidAt=(cell:{column:number;row:number}|null)=>{let o:T.Object3D|null=ray.intersectObjects(root.children,true)[0]?.object??null;while(o&&o.parent!==root)o=o.parent;return (o?.userData.uid as number|undefined)??gardenObjects(s).find(x=>cell&&objectCells(x).some(c=>c.column===cell.column&&c.row===cell.row))?.uid;};
  /** 손가락이 지금 든 물건 위에서 시작했는지. */
  const onHand=(cell:{column:number;row:number}|null)=>{const o=edit.selection,g=held();if(!o)return false;if(g&&ray.intersectObject(g,true).length)return true;const f=footprint(o);return !!cell&&cell.column>=o.column&&cell.column<o.column+f.w/2&&cell.row>=o.row&&cell.row<o.row+f.d/2;};
  const fingers=new Map<number,{x:number;y:number}>();let down:{x:number;y:number;uid?:number;mode:'pan'|'move'|'lift';grab:T.Vector3|null}|null=null,dragged=false,pinch=0;
  const canvas=renderer.domElement;
  const pick=(uid:number)=>{const o=gardenObjects(s).find(x=>x.uid===uid);if(!o)return;edit.cancel();rebuild();edit.select(uid);updatePreview();h.pop?.();message(life.play(o,null,root.children.find(x=>x.userData.uid===uid)??null));};
  canvas.onpointerdown=e=>{host.focus({preventScroll:true});menu(false);fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});canvas.setPointerCapture(e.pointerId);
    if(fingers.size===2){const [a,b]=[...fingers.values()];pinch=Math.hypot(a.x-b.x,a.y-b.y)/zoom;down=null;return;}
    const cell=hit(e.clientX,e.clientY),uid=uidAt(cell);
    // 든 물건을 끌면 옮기고, 빈 땅을 끌면 둘러봐요. 마우스는 놓인 물건도 바로 끌 수 있어요.
    down={x:e.clientX,y:e.clientY,uid,grab:floorAt(e.clientX,e.clientY),mode:onHand(cell)?'move':e.pointerType!=='touch'&&uid!==undefined?'lift':'pan'};dragged=false;};
  canvas.onpointermove=e=>{const f=fingers.get(e.pointerId);if(f){f.x=e.clientX;f.y=e.clientY;}
    if(fingers.size===2){const [a,b]=[...fingers.values()];zoom=T.MathUtils.clamp(Math.hypot(a.x-b.x,a.y-b.y)/pinch,.8,3.8);return;}
    if(down&&!dragged&&Math.hypot(e.clientX-down.x,e.clientY-down.y)>8){dragged=true;if(down.mode==='lift'){edit.cancel();rebuild();edit.select(down.uid!);updatePreview();down.mode='move';}}
    if(down&&dragged&&down.mode==='pan'){const now=floorAt(e.clientX,e.clientY);if(now&&down.grab){lookTo(eye.x+down.grab.x-now.x,eye.z+down.grab.z-now.z);eye.x=focus.x;eye.z=focus.z;aim();draw();}return;}
    // 새 물건은 마우스를 따라다녀요. 놓인 물건은 끌 때만 움직여요.
    if(!edit.selection||(down?!dragged:e.pointerType==='touch'||!!edit.selection.uid))return;
    const p=hit(e.clientX,e.clientY);if(p&&(p.column!==edit.selection.column||p.row!==edit.selection.row)){edit.move(p.column,p.row);updatePreview();}};
  // 단추로 가는 길에 자리가 바뀌지 않게, 마우스가 정원을 벗어나면 정한 자리로 돌아가요.
  canvas.onpointerleave=e=>{if(e.pointerType==='touch'||down||!edit.selection||edit.selection.uid)return;edit.move(anchor.column,anchor.row);updatePreview();};
  canvas.onpointerup=e=>{fingers.delete(e.pointerId);const start=down;down=null;if(!start)return;const p=hit(e.clientX,e.clientY),o=edit.selection;
    if(dragged){if(start.mode==='pan'){if(o&&!o.uid){const spot=freeSpot(o.kind,o.rotation);const f=footprint(o);if(spot&&Math.hypot(f.x-focus.x,f.z-focus.z)>span(zoom)[0]*.8){settleAt(spot.column,spot.row);updatePreview();}}return;}
      if(!o)return;if(o.uid||availableHome(s,o.kind)){if(o.uid&&!moved()){updatePreview();return;}place();}else{anchor={column:o.column,row:o.row};updatePreview();}return;}
    const other=start.uid!==undefined&&start.uid!==o?.uid?start.uid:undefined;
    if(!o){if(other!==undefined)pick(other);return;}
    if(o.uid){if(start.uid===o.uid){message(life.play(gardenObjects(s).find(x=>x.uid===o.uid)!,null,held()));h.pop?.();return;}if(other!==undefined){pick(other);return;}if(!p)return;settleAt(p.column,p.row);place();return;}
    // 새 물건: 누른 칸이 비어 있으면 거기에, 놓인 물건을 눌렀으면 그 물건을 골라요.
    if(p&&!edit.spotError({...o,column:p.column,row:p.row})){settleAt(p.column,p.row);if(availableHome(s,o.kind)){place(true);return;}updatePreview();message(lack(o.kind)?poor(lack(o.kind)):`여기 좋아요! 단추를 누르면 ${cost(homePrice(s,o.kind))}로 만들어요.`);return;}
    if(other!==undefined){pick(other);return;}if(p){settleAt(p.column,p.row);updatePreview();message(edit.spotError(),true);}};
  canvas.onpointercancel=e=>{fingers.delete(e.pointerId);down=null;};
  canvas.onwheel=e=>{e.preventDefault();zoom=T.MathUtils.clamp(zoom*(e.deltaY>0?.92:1.08),.8,3.8);};
  // 화면 시험에서만: 칸이 화면 어디에 보이는지 알려 줘요.
  if(import.meta.env.VITE_BROWSER_TEST==='1')Object.assign(host,{cellPoint:(c:number,r:number)=>{const v=new T.Vector3((c-5.5)*2,0,(r-5.5)*2).project(camera),b=canvas.getBoundingClientRect();return [b.left+(v.x+1)/2*b.width,b.top+(1-v.y)/2*b.height];}});
  $('editor-place').onclick=()=>place();$('editor-rotate').onclick=rotate;$('editor-forest').onclick=()=>{edit.cancel();dispose();h.notebook();};$('editor-cancel').onclick=()=>{edit.cancel();rebuild();updatePreview();message(gardenObjects(s).length?'놓인 물건을 누르거나 새 물건을 골라 보세요.':'마음에 드는 물건을 골라 보세요!');};
  $('editor-store').onclick=()=>{const lent=plus(s).loan?.uids.includes(edit.selection?.uid??0);if(edit.store()){changed();message(lent?'빌린 물건을 바구니에 돌려놓았어요.':'보관했어요. 언제든 다시 놓을 수 있어요.');}};
  $('editor-undo').onclick=()=>{if(edit.undo()){changed();message('방금 한 일을 되돌렸어요.');}};
  $('editor-sell').onclick=()=>{if(!edit.selection)return;const value=edit.sell(edit.selection.kind);if(value)changed();message(value?value.toLocaleString()+'베리를 받았어요.':'지금은 팔 수 없어요.')};
  $('editor-craft').onclick=()=>{if(!edit.selection)return;if($('editor-craft').dataset.now){make();return;}const {kind,rotation,column,row}=edit.selection,error=edit.craft(kind);if(!error){edit.selection!.rotation=rotation;settleAt(column,row);h.pop?.();changed();}message(error||'만들었어요! 놓을 칸을 톡 누르세요.',!!error);};
  const nudge=(dx:number,dz:number)=>{const o=edit.selection;if(o){settleAt(Math.max(0,Math.min(11,o.column+dx)),Math.max(0,Math.min(11,o.row+dz)));reveal(o);updatePreview();}};
  host.onkeydown=e=>{const directions:Record<string,number[]>={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};if(directions[e.key]){e.preventDefault();nudge(...directions[e.key] as [number,number]);}if(e.key==='Enter'){e.preventDefault();place();}if(e.key.toLowerCase()==='r')rotate();};
  document.querySelectorAll<HTMLButtonElement>('[data-filter]').forEach(b=>b.onclick=()=>{category=b.dataset.filter!;document.querySelectorAll('[data-filter]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));$('editor-items').scrollTo(0,0);catalog();});
  const look=()=>{if(calm){settle();draw();}};
  $('editor-camera-left').onclick=()=>{angle-=Math.PI/4;look();};$('editor-camera-right').onclick=()=>{angle+=Math.PI/4;look();};$('editor-zoom-in').onclick=()=>{zoom=Math.min(3.8,zoom+.4);look();};$('editor-zoom-out').onclick=()=>{zoom=Math.max(.8,zoom-.4);look();};$('editor-fit').onclick=()=>{zoom=1;focus.set(0,0,0);angle=home;look();};
  $('editor-back').onclick=()=>{edit.cancel();dispose();h.back();};$('editor-finish').onclick=()=>{edit.cancel();stale=false;dispose();h.enter();};
  const resizeObserver=new ResizeObserver(resize);resizeObserver.observe(host);
  const observer=new MutationObserver(()=>{if(!host.isConnected||!dialog.open)dispose();});observer.observe(dialog,{childList:true,subtree:true,attributes:true,attributeFilter:['open']});
  // 걷는 정원은 꾸미기를 닫을 때 한 번만 다시 지어요. 놓을 때마다 멈칫하지 않아요(저장은 그때그때).
  function dispose(){if(disposed)return;disposed=true;if(stale)h.changed();clearTimeout(cheerTimer);disposeSky(scene);cancelAnimationFrame(frame);resizeObserver.disconnect();fitRows.disconnect();observer.disconnect();life.dispose();hedge.traverse(o=>{if(o instanceof T.Mesh&&!o.geometry.userData.sharedStorybookAsset)o.geometry.dispose();});disposeGroup(root);if(ghost)disposeGroup(ghost);for(const o of [ground,lawn,grid,entry,mark,rim,arrowFace]){o.geometry.dispose();}ownedMaterials.forEach(m=>m.dispose());(Array.isArray(grid.material)?grid.material:[grid.material]).forEach(m=>m.dispose());renderer.dispose();}
  const basket=syncBasket(s,burningNow());if(basket.returned||basket.lent){stale=stale||!!basket.returned;h.save();}
  // 꾸며 둔 곳이 있으면 거기부터 보여 줘요.
  {const all=gardenObjects(s).map(footprint);if(near>1&&all.length)lookTo(all.reduce((n,f)=>n+f.x,0)/all.length,all.reduce((n,f)=>n+f.z,0)/all.length);else if(near>1)lookTo(0,3);}
  rebuild();catalog();updatePreview();
  // 물건 칸 높이를 목록에 딱 맞춰, 카드가 반쪽으로 잘려 보이지 않게 해요.
  const fitRows=new ResizeObserver(()=>{const list=$('editor-items'),room=list.clientHeight-14,rows=Math.max(1,Math.round((room+10)/162));list.style.setProperty('--row',`${Math.floor((room+10)/rows-10)}px`);});fitRows.observe($('editor-items'));
  // 부탁에서 넘어왔으면 그 물건을 목록 맨 앞에 보이고 반짝여요.
  const wanted=initialKind===undefined?null:document.querySelector<HTMLElement>(`[data-editor-kind="${initialKind}"]`);if(wanted){wanted.classList.add('wanted');const list=$('editor-items');list.scrollTo(wanted.offsetLeft-list.offsetLeft-8,wanted.offsetTop-list.offsetTop-8);}settle();if(tall&&!calm&&zoom>1.1){eye.zoom=.9;opening=performance.now()+1500;}resize();message(wanted?`반짝이는 ${HOME_ITEMS[initialKind!].name}, 눌러 볼까요?`:basket.returned?`어제 빌린 물건 ${basket.returned}개를 돌려주었어요. 고마워요!`:basket.lent?`부탁에 모자란 ${HOME_ITEMS[daily(s,burningNow()).kind].name} ${basket.lent}개를 빌려 왔어요!`:gardenObjects(s).length?(near>1?'물건은 톡! 빈 땅을 끌면 둘러봐요.':'놓인 물건을 눌러 보고, 끌어서 옮겨요.'):'마음에 드는 물건을 골라 보세요!');frame=requestAnimationFrame(loop);
  void warmUp(renderer,scene,camera).then(()=>{ready=true;host.classList.add('ready');draw();});
}
