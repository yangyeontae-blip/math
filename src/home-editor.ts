import {colors,daily,gardenObjects,plus,themes} from './home-plus';
import {burningNow} from './burning';
import { disposeSky, mountSky, applyWatercolorScene, paperLayer, paintFloor } from './watercolor';
import {decorateItemCatalog} from './item-rarity';
import * as T from 'three';
import { CATALOG as HOME_ITEMS, STARTER_BLUEPRINTS, GARDEN_PRESETS, applyGardenPreset, availableHome, blueprintIds, presetReady, type HomeObject } from './homestead';
import { homeItemModel } from './homestead-models';
import { HomeEditorSession, homeCellAt } from './home-editor-state';
import type { Save } from './rules';
import type { HomeHooks } from './homestead-view';
import './home-editor.css';

/** An isolated editing scene uses the same models and placement rules as the walkable village. */
export function showHomeEditor(s:Save,h:HomeHooks,initialKind?:number){
  const edit=new HomeEditorSession(s,h.full);
  h.open(`<section data-home-editor><header class="editor-header"><button id="editor-back" class="secondary">← 이전 메뉴</button><div><span>내 손으로 꾸미는 정원</span><h2>정원 꾸미기</h2></div><button id="editor-finish" class="primary">완료 · 걸어 보기</button></header><div class="editor-body"><aside class="editor-catalog"><h3>한 번에 꾸미기</h3><div id="editor-presets" class="editor-presets"></div><h3>놓을 물건</h3><label class="editor-filter">종류 <select id="editor-category"><option>전체</option>${[...themes,'선물'].map(t=>'<option>'+t+'</option>').join('')}<option>길·울타리</option><option>식물</option><option>생활 시설</option><option>장식</option></select></label><div id="editor-items"></div><p id="editor-wallet"></p></aside><main class="editor-stage"><div class="editor-view" id="editor-view" tabindex="0" role="group" aria-label="3D 마을 배치 화면. 물건을 고르고 바닥을 누르세요. 방향키로 위치를 고르고 Enter로 배치할 수도 있어요."></div><div class="editor-camera"><button id="editor-camera-left" aria-label="마을 보기 왼쪽 회전">↶</button><button id="editor-camera-right" aria-label="마을 보기 오른쪽 회전">↷</button><button id="editor-zoom-in" aria-label="마을 확대">＋</button><button id="editor-zoom-out" aria-label="마을 축소">−</button><button id="editor-fit">전체 보기</button><button id="editor-photo">사진 저장</button><button id="editor-grid" aria-pressed="true">격자 숨기기</button></div><div class="editor-instruction" id="editor-message" role="status" aria-live="polite">${daily(s,burningNow()).task}</div><div class="editor-tools"><b id="editor-selection">놓인 물건을 누르면 옮기거나 보관할 수 있어요.</b><div class="editor-controls"><button id="editor-align">자동 정렬</button><button id="editor-row">한 줄 놓기</button><button id="editor-place" class="primary">여기에 놓기</button><button id="editor-rotate">↻ 물건 회전</button><button id="editor-store">보관</button><button id="editor-cancel">선택 해제</button><button id="editor-undo">↶ 되돌리기</button></div><div id="editor-nudge" class="editor-nudge" aria-label="키보드 대신 한 칸 이동"><button data-nudge="-1,0" aria-label="배치 왼쪽 한 칸">←</button><button data-nudge="0,-1" aria-label="배치 위로 한 칸">↑</button><button data-nudge="0,1" aria-label="배치 아래로 한 칸">↓</button><button data-nudge="1,0" aria-label="배치 오른쪽 한 칸">→</button><button id="editor-sell">팔기</button><button id="editor-craft">만들기</button></div></div></main></div></section>`);
  const $=<E extends HTMLElement=HTMLElement>(id:string)=>document.getElementById(id)! as E;
  const host=$('editor-view'),dialog=host.closest('dialog')!;
  const scene=new T.Scene();
  const camera=new T.OrthographicCamera(-22,22,22,-22,.1,140),ray=new T.Raycaster(),point=new T.Vector2();
  let renderer:T.WebGLRenderer;
  try{renderer=new T.WebGLRenderer({antialias:!s.settings.lowQuality,alpha:true});}catch{host.textContent='3D 꾸미기를 열지 못했어요. 그래픽 가속을 켠 브라우저에서 다시 열어 주세요.'; $('editor-back').onclick=h.back; $('editor-finish').onclick=h.enter;return;}
  renderer.setPixelRatio(Math.min(devicePixelRatio,s.settings.lowQuality?1:2));renderer.outputColorSpace=T.SRGBColorSpace;host.append(renderer.domElement);
  host.style.position='relative';mountSky(scene,host);applyWatercolorScene(scene,0xd9eddd);paperLayer(scene,host,s.settings.lowQuality);
  scene.add(new T.HemisphereLight(0xfff6dc,0x8fba9a,2.5));const sun=new T.DirectionalLight(0xffffff,2.4);sun.position.set(-10,25,18);scene.add(sun);
  const ownedMaterials:T.Material[]=[];
  const material=(color:number)=>{const m=new T.MeshStandardMaterial({color,roughness:.9});ownedMaterials.push(m);return m;};
  const ground=new T.Mesh(new T.BoxGeometry(25,.5,25),material(0xbcd49d));ground.position.y=-.29;scene.add(ground);
  const lawn=new T.Mesh(new T.PlaneGeometry(24,24),material(0xd7e4b8));lawn.rotation.x=-Math.PI/2;lawn.position.y=-.01;scene.add(lawn);
  paintFloor(ground,'grass',25,25);paintFloor(lawn,'grass',24,24);
  const grid=new T.GridHelper(24,12,0x8ea678,0xaabc91);grid.position.y=.015;scene.add(grid);
  const entry=new T.Mesh(new T.BoxGeometry(3.8,.08,1.8),material(0xe4c79a));entry.position.set(0,.03,11);scene.add(entry);paintFloor(entry,'path',3.8,1.8);
  const root=new T.Group();scene.add(root);let ghost:T.Group|null=null,ghostKind=-1,angle=Math.PI/4,zoom=1,frame=0,disposed=false,category='전체';
  const focus=new T.Vector3();
  const markMaterial=new T.MeshBasicMaterial({color:0x4c946c,transparent:true,opacity:.42,depthWrite:false});ownedMaterials.push(markMaterial);
  const mark=new T.Mesh(new T.BoxGeometry(1,.05,1),markMaterial);scene.add(mark);
  const disposeGroup=(g:T.Object3D,cloned=false)=>g.traverse(o=>{if(o instanceof T.Mesh){o.geometry.dispose();if(cloned)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.dispose());}});
  const position=(g:T.Object3D,o:HomeObject)=>{const item=HOME_ITEMS[o.kind],w=o.rotation%2?item.h:item.w,d=o.rotation%2?item.w:item.h;g.position.set((o.column+(w-1)/2-5.5)*2,0,(o.row+(d-1)/2-5.5)*2);g.rotation.y=o.rotation*Math.PI/2;};
  const draw=()=>{if(!disposed)renderer.render(scene,camera);};
  const requestDraw=()=>{if(!frame)frame=requestAnimationFrame(()=>{frame=0;draw();});};
  const resize=()=>{if(disposed)return;const w=host.clientWidth,hgt=host.clientHeight;if(!w||!hgt)return;renderer.setSize(w,hgt);const aspect=w/hgt,half=(aspect<1?18:16.5)/zoom;camera.left=-half*Math.max(1,aspect);camera.right=-camera.left;camera.top=half*Math.max(1,1/aspect);camera.bottom=-camera.top;camera.position.set(focus.x+Math.sin(angle)*32,35,focus.z+Math.cos(angle)*32);camera.lookAt(focus);camera.updateProjectionMatrix();requestDraw();};
  const focusSelection=()=>{if(!edit.selection)return;const o=edit.selection;focus.set((o.column-5.5)*2,0,(o.row-5.5)*2);zoom=Math.max(zoom,1.55);resize();};
  const rebuild=()=>{for(const child of [...root.children]){root.remove(child);disposeGroup(child);}for(const o of gardenObjects(s)){const g=homeItemModel(o.kind);g.userData.uid=o.uid;position(g,o);root.add(g);}};
  const message=(text:string,error=false)=>{$('editor-message').textContent=text;$('editor-message').classList.toggle('invalid',error);};
  const updatePreview=()=>{
    const selected=edit.selection;root.children.forEach(g=>g.visible=g.userData.uid!==selected?.uid);
    if(!selected){if(ghost)ghost.visible=false;mark.visible=false;}
    else{
      if(ghostKind!==selected.kind){if(ghost){scene.remove(ghost);disposeGroup(ghost,true);}ghost=homeItemModel(selected.kind);ghost.traverse(o=>{if(o instanceof T.Mesh){o.material=(o.material as T.Material).clone();o.material.transparent=true;o.material.opacity=.62;}});scene.add(ghost);ghostKind=selected.kind;}
      ghost!.visible=true;position(ghost!,selected);const item=HOME_ITEMS[selected.kind],w=selected.rotation%2?item.h:item.w,d=selected.rotation%2?item.w:item.h;
      mark.visible=true;mark.position.set(ghost!.position.x,.07,ghost!.position.z);mark.scale.set(w*2,1,d*2);markMaterial.color.setHex(edit.error()?0xc26d61:0x4c946c);
    }
    const item=selected&&HOME_ITEMS[selected.kind];
    $('editor-selection').textContent=selected?`${item!.name} · ${selected.uid?'옮기는 중':`보관 ${availableHome(s,selected.kind)}개`} · ${selected.column+1}열 ${selected.row+1}행`:'물건을 고르거나 놓인 물건을 눌러 보세요.';
    for(const id of ['editor-place','editor-rotate','editor-cancel'])$(id).hidden=!selected;
    $('editor-nudge').hidden=!selected;
    document.querySelectorAll<HTMLButtonElement>('[data-editor-kind]').forEach(b=>b.setAttribute('aria-pressed',String(!selected?.uid&&selected?.kind===Number(b.dataset.editorKind))));
    $('editor-store').hidden=!selected?.uid;$<HTMLButtonElement>('editor-place').disabled=!!edit.error();$<HTMLButtonElement>('editor-undo').disabled=!edit.canUndo;
    $('editor-align').hidden=!!selected||!gardenObjects(s).length;
    $('editor-row').hidden=!selected||!!selected.uid||availableHome(s,selected.kind)<2;
    $('editor-sell').hidden=!selected||!!selected.uid||selected.kind<24||selected.kind>=60||!availableHome(s,selected.kind);
    if(selected)$('editor-sell').textContent='팔기 · '+Math.floor(item!.price/2)+'베리';
    $('editor-craft').hidden=!selected||!!selected.uid||selected.kind>=60;
    if(selected){const price=selected.kind>=24||s.homestead.owned[selected.kind]?item!.price:0;$('editor-craft').textContent=price?`만들기 · ${price}베리`:'첫 제작 무료';}
    $('editor-wallet').textContent=`${gardenObjects(s).length}/60개 배치 · ${s.berries.toLocaleString()}베리`;
    $('editor-view').setAttribute('aria-label',`3D 마을 배치 화면. ${selected?`${item!.name}, ${selected.column+1}열 ${selected.row+1}행. ${edit.error()||'여기에 놓을 수 있어요.'}`:'물건 선택 후 바닥을 누르세요.'}`);
    requestDraw();
  };
  const catalog=()=>{
    const scroll=$('editor-items').scrollLeft;
    const blueprints=blueprintIds(s.exploration.solved.length),items=HOME_ITEMS.filter(i=>(blueprints.includes(i.id)||i.id>=24&&(i.id<60||plus(s).owned[i.id-24]))&&(h.full()||STARTER_BLUEPRINTS.includes(i.id))&&(category==='전체'||category===i.category));
    $('editor-items').innerHTML=items.map(i=>`<button data-editor-kind="${i.id}" class="editor-item" aria-label="${i.name} 고르기"><span style="background:${"#"+colors[i.id%6].toString(16)};width:24px;height:12px;border-radius:60%"></span><b>${i.name}</b><small>${availableHome(s,i.id)?`보관 ${availableHome(s,i.id)}개`:i.id>=60?'선물':i.id>=24||s.homestead.owned[i.id]?`${i.price}베리로 제작`:'첫 제작 무료'}</small></button>`).join('');
    decorateItemCatalog($('editor-items'),HOME_ITEMS.map(i=>({kind:'garden' as const,id:i.id,name:i.name,price:i.price})));
    $('editor-items').scrollLeft=scroll;
    document.querySelectorAll<HTMLButtonElement>('[data-editor-kind]').forEach(b=>b.onclick=()=>{const kind=Number(b.dataset.editorKind);edit.choose(kind);focusSelection();if(kind<24&&!s.homestead.owned[kind]){const error=edit.craft(kind);if(error){message(error,true);updatePreview();return;}changed();message('첫 물건을 무료로 준비했어요! 놓을 칸을 고른 뒤 ‘여기에 놓기’를 누르세요.');return;}updatePreview();message(kind>=24&&!availableHome(s,kind)?kind>=60?'이미 놓은 선물이에요.':'아래 가격을 보고 만들기를 눌러요.':availableHome(s,kind)?'놓을 칸을 고른 뒤 ‘여기에 놓기’를 누르세요.':'이 물건은 모두 놓았어요. 하나 더 만들려면 아래의 베리 가격을 확인해 주세요.');});
  };
  const changed=()=>{const q=daily(s,burningNow());if(q.ok)plus(s).done=q.day;h.changed();h.save();rebuild();catalog();presets();updatePreview();};
  // 한 번에 꾸미기: 테마를 고르면 열린 도안으로 예쁜 배치를 놓아요(겹치는 자리·잠긴 도안은 건너뛰어요).
  const presets=()=>{
    $('editor-presets').innerHTML=GARDEN_PRESETS.map(p=>{const r=presetReady(s,p.id,h.full());return `<button class="editor-preset" data-preset="${p.id}" ${r.usable?'':'disabled'}><b>${p.name}</b><small>${r.usable?p.note:'숲에서 도안을 더 모아요'}${r.usable&&r.usable<r.total?` · 도안 ${r.usable}/${r.total}`:''}</small></button>`;}).join('');
    document.querySelectorAll<HTMLButtonElement>('[data-preset]').forEach(b=>b.onclick=()=>{edit.cancel();let r!:ReturnType<typeof applyGardenPreset>;edit.batch(()=>{r=applyGardenPreset(s,b.dataset.preset!,h.full())});changed();message(r.placed?`${r.placed}개를 예쁘게 놓았어요${r.spent?` · ${r.spent}베리 사용`:''}${r.short?' · 베리가 모자라 일부만 놓았어요':''}. 마음에 안 들면 눌러서 옮기거나 보관하세요.`:r.short?'베리가 모자라요. 숲에서 베리를 모아 와요.':'이미 놓인 물건과 겹쳐서 놓을 자리가 없어요. 몇 개를 보관한 뒤 다시 눌러 보세요.',!r.placed);});
  };
  $('editor-grid').onclick=()=>{grid.visible=!grid.visible;$('editor-grid').textContent=grid.visible?'격자 숨기기':'격자 보기';$('editor-grid').setAttribute('aria-pressed',String(grid.visible));requestDraw();};
  $('editor-photo').onclick=()=>{
    const visible=grid.visible;grid.visible=false;mark.visible=false;if(ghost)ghost.visible=false;
    root.children.forEach(o=>o.visible=true);draw();
    const a=document.createElement('a');a.download='berry-garden.png';a.href=renderer.domElement.toDataURL('image/png');a.click();
    grid.visible=visible;updatePreview();
  };
  $('editor-align').onclick=()=>{
    if(!edit.align()){message('길을 남길 자리가 부족해요. 원래 자리를 지켰어요.');return}
    changed();h.pop?.();message('같은 물건끼리 줄을 맞췄어요. 되돌리기로 원래 자리로 돌릴 수 있어요.');
  };
  $('editor-row').onclick=()=>{const n=edit.row();if(n){changed();h.pop?.()}message(n?n+'개를 나란히 놓았어요.':'빈자리를 골라 주세요.')};
  const place=()=>{const o=edit.selection;const error=edit.place();if(error){message(error,true);updatePreview();return;}changed();h.pop?.();
    const g=root.children.find(m=>m.userData.uid===gardenObjects(s).find(x=>x.column===o?.column&&x.row===o.row)?.uid);
    if(g&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
      const start=performance.now();const hop=()=>{if(disposed||!g.parent)return;const t=Math.min(1,(performance.now()-start)/340);g.position.y=.68*Math.sin(t*Math.PI);draw();if(t<1)requestAnimationFrame(hop)};hop();
    }
    const q=daily(s,burningNow());message(plus(s).done===q.day?'오늘의 부탁 완성!':q.task);};
  const hit=(e:PointerEvent)=>{const rect=renderer.domElement.getBoundingClientRect();point.set((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1);ray.setFromCamera(point,camera);const p=ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),new T.Vector3());return p?homeCellAt(p.x,p.z):null;};
  let down:{x:number;y:number;uid:number|null}|null=null,dragged=false;
  renderer.domElement.onpointerdown=e=>{
    host.focus({preventScroll:true});hit(e);let uid:number|null=null;
    if(!edit.selection){const intersection=ray.intersectObjects(root.children,true)[0];let o:T.Object3D|undefined=intersection?.object;while(o&&o.parent!==root)o=o.parent??undefined;uid=o?.userData.uid??null;if(uid){edit.select(uid);updatePreview();}}
    down={x:e.clientX,y:e.clientY,uid};dragged=false;renderer.domElement.setPointerCapture(e.pointerId);
  };
  renderer.domElement.onpointermove=e=>{if(!edit.selection)return;if(down&&Math.hypot(e.clientX-down.x,e.clientY-down.y)>6)dragged=true;const p=hit(e);if(p&&(e.pointerType!=='touch'||down&&dragged)){edit.move(p.column,p.row);updatePreview();}};
  renderer.domElement.onpointerup=e=>{if(!down)return;const start=down;down=null;const p=hit(e);if(start.uid&&!dragged){focusSelection();const seat=ghost?.getObjectByName('swing');if(seat){const start=performance.now();const swing=()=>{if(disposed)return;const t=Math.min(2,(performance.now()-start)/1000);seat.rotation.x=Math.sin(t*Math.PI*3)*.5*(2-t);draw();if(t<2)requestAnimationFrame(swing)};swing()}
    message('바닥을 눌러 이동하거나 회전·보관을 선택하세요.');return;}if(edit.selection&&p){edit.move(p.column,p.row);if(e.pointerType==='touch'&&!dragged){updatePreview();message('초록색 칸을 확인하고 ‘여기에 놓기’를 누르세요.');}else place();}};
  renderer.domElement.onpointercancel=()=>{down=null;edit.cancel();updatePreview();message('이동을 취소했어요. 원래 물건은 그대로예요.');};
  $('editor-place').onclick=place;$('editor-rotate').onclick=()=>{edit.rotate();updatePreview();};$('editor-cancel').onclick=()=>{edit.cancel();updatePreview();message('선택을 해제했어요.');};
  $('editor-store').onclick=()=>{if(edit.store()){changed();message('보관했어요. 물건은 사라지지 않아요.');}};
  $('editor-undo').onclick=()=>{if(edit.undo()){changed();message('방금 변경을 되돌렸어요.');}};
  $('editor-sell').onclick=()=>{if(!edit.selection)return;const value=edit.sell(edit.selection.kind);if(value)changed();message(value?value+'베리를 받았어요.':'보관 수량과 베리 한도를 확인해요.')};
  $('editor-craft').onclick=()=>{if(!edit.selection)return;const error=edit.craft(edit.selection.kind);if(!error)changed();message(error||'준비됐어요. 마을 바닥을 눌러 놓으세요.',!!error);};
  const nudge=(dx:number,dz:number)=>{const o=edit.selection;if(o){edit.move(Math.max(0,Math.min(11,o.column+dx)),Math.max(0,Math.min(11,o.row+dz)));updatePreview();}};
  document.querySelectorAll<HTMLButtonElement>('[data-nudge]').forEach(b=>b.onclick=()=>{const [x,z]=b.dataset.nudge!.split(',').map(Number);nudge(x,z);});
  host.onkeydown=e=>{const directions:Record<string,number[]>={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};if(directions[e.key]){e.preventDefault();nudge(...directions[e.key] as [number,number]);}if(e.key==='Enter'){e.preventDefault();place();}if(e.key.toLowerCase()==='r'){edit.rotate();updatePreview();}};
  $<HTMLSelectElement>('editor-category').onchange=e=>{category=(e.target as HTMLSelectElement).value;catalog();};
  $('editor-camera-left').onclick=()=>{angle-=Math.PI/4;resize();};$('editor-camera-right').onclick=()=>{angle+=Math.PI/4;resize();};$('editor-zoom-in').onclick=()=>{zoom=Math.min(1.8,zoom+.2);resize();};$('editor-zoom-out').onclick=()=>{zoom=Math.max(.8,zoom-.2);resize();};$('editor-fit').onclick=()=>{zoom=1;focus.set(0,0,0);angle=Math.PI/4;resize();};
  $('editor-back').onclick=()=>{edit.cancel();dispose();h.back();};$('editor-finish').onclick=()=>{edit.cancel();dispose();h.enter();};
  const resizeObserver=new ResizeObserver(resize);resizeObserver.observe(host);
  const observer=new MutationObserver(()=>{if(!host.isConnected||!dialog.open)dispose();});observer.observe(dialog,{childList:true,subtree:true,attributes:true,attributeFilter:['open']});
  function dispose(){if(disposed)return;disposed=true;disposeSky(scene);cancelAnimationFrame(frame);resizeObserver.disconnect();observer.disconnect();disposeGroup(root);if(ghost)disposeGroup(ghost,true);for(const o of [ground,lawn,grid,entry,mark]){o.geometry.dispose();}ownedMaterials.forEach(m=>m.dispose());(Array.isArray(grid.material)?grid.material:[grid.material]).forEach(m=>m.dispose());renderer.dispose();}
  rebuild();catalog();presets();if(initialKind!==undefined){edit.choose(initialKind);focusSelection();}updatePreview();resize();
}
