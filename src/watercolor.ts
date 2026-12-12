import * as T from 'three';

// Mean sRGB of the lower fifth of each panorama.
const horizon = {
  aurora: 0x5d8d72,
  autumn: 0xc7673d,
  canyon: 0x675046,
  gold: 0x7e9c69,
  moon: 0x65658f,
  river: 0x719b72,
  snow: 0xd6cbcf,
  spring: 0xb3bc56,
  star: 0x928e8a,
};
type Sky = keyof typeof horizon;
// Scenes sharing a sky colour also share a panorama (including boss variants).
export const skies: Record<number, Sky> = {
  0xd0eade: 'spring',
  0xffe9bf: 'gold',
  0xfdf0c8: 'spring',
  0xf8dcc0: 'autumn',
  0xdff0ff: 'river',
  0xffedc9: 'gold',
  0xefe2ff: 'star',
  0xd6dbf4: 'moon',
  0xffe5ee: 'spring',
  0xdff4f5: 'river',
  0xffe8d6: 'gold',
  0xdedcf8: 'star',
  0xc9e7d4: 'spring',
  0xd5e4d0: 'spring',
  0xf3dfe6: 'spring',
  0xc6e8ef: 'river',
  0xeee2c2: 'autumn',
  0xdceefa: 'river',
  0xc9cbe8: 'moon',
  0xd9e9f4: 'snow',
  0xc8d9df: 'star',
  0xe0e8f3: 'spring',
  0x4f5f47: 'autumn',
  0x9a6a46: 'canyon',
  0x23284a: 'moon',
  0x2b1515: 'canyon',
  0xffe7b8: 'gold',
  0xd4e9df: 'spring',
  0xe9dfc5: 'gold',
  0xd2ebdc: 'spring',
  0xe4ddc2: 'river',
  0xd5eddb: 'spring',
  0xf1dfc5: 'gold',
  0xd9eddd: 'spring',
  0xe4e6ee: 'snow',
  0x241d49: 'star',
  0x122d49: 'aurora',
  0x221d45: 'star',
  0x183a45: 'aurora',
  0x391f38: 'canyon',
  0x231e53: 'star',
  0x153b42: 'aurora',
  0x493345: 'gold',
  0x2b315e: 'star',
  0x152c42: 'aurora',
  0x1d193d: 'star',
};

import {classic,readLook,type Look} from './look';
export {classic,classicLook} from './look';
let look=readLook();
const art = './art/wc2/';
const mobile = () => globalThis.matchMedia?.('(pointer: coarse), (max-width: 768px)').matches ?? false;
type Panorama = {sky:number; texture?:T.Texture; low:boolean; fog:number; url?:string; request?:symbol};
const scenes = new WeakMap<T.Scene, Panorama>();
const layers = new WeakMap<T.Scene, HTMLElement>();
export const painted = (scene: T.Scene) => scenes.has(scene);

export function mountSky(scene:T.Scene,host:HTMLElement) {
  if (classic) return;
  const layer=document.createElement('div');
  layer.className='wc-sky';
  layer.setAttribute('aria-hidden','true');
  host.style.isolation='isolate';
  host.prepend(layer);
  layers.set(scene,layer);
}
export function disposeSky(scene:T.Scene) {
  scenes.get(scene)?.texture?.dispose();
  scenes.delete(scene);
  layers.get(scene)?.replaceChildren();
}
export function setLook(scene:T.Scene,value:Look) {
  if (classic) return;
  look=value;
  try { localStorage.setItem('berry-look',value); } catch { /* Session only */ }
  syncSky(scene);
}
function syncSky(scene:T.Scene) {
  const state=scenes.get(scene);
  if (!state || typeof document==='undefined') return;
  const layer=layers.get(scene), theme=skies[state.sky];
  if (scene.fog) scene.fog.color.setHex(look==='classic'?state.fog:horizon[theme]);
  if (layer) {
    layer.style.backgroundColor='#'+state.sky.toString(16).padStart(6,'0');
    layer.dataset.look=look;
    scene.background=null;
  }
  const url=look==='classic' ? '' : art+'bg_'+theme+(state.low || mobile() ? '_1024.jpg' : '.webp');
  if (url===state.url) return;
  state.url=url;
  state.texture?.dispose();
  state.texture=undefined;
  if (!url) {
    layer?.replaceChildren();
    if (!layer) scene.background=new T.Color(state.sky);
    return;
  }
  const request=state.request=Symbol();
  const current=()=>scenes.get(scene)===state && state.url===url && state.request===request;
  new T.TextureLoader().load(url,texture=>{
    if (!current()) { texture.dispose(); return; }
    texture.colorSpace=T.SRGBColorSpace;
    texture.generateMipmaps=false;
    texture.minFilter=T.LinearFilter;
    state.texture=texture;
    if (!layer) { scene.background=texture; return; }
    // Keep the previous picture visible until the next one is ready.
    layer.replaceChildren(texture.image);
    layer.classList.add('wc-ready');
  },undefined,()=>{if(current()){layer?.replaceChildren(); state.url=undefined;}});
}

// Wait for the saved location and winter overlay before requesting a picture.
function scheduleSky(scene:T.Scene,state:Panorama) {
  if (!layers.has(scene)) { syncSky(scene); return; }
  const update=()=>{if(scenes.get(scene)===state)syncSky(scene);};
  if (typeof requestAnimationFrame==='function') requestAnimationFrame(update);
  else queueMicrotask(update);
}

export function applyWatercolorScene(scene: T.Scene, sky: number, near?: number, far?: number, fog = sky) {
  const previous = scenes.get(scene), theme=skies[sky];
  scene.fog = near && far ? new T.Fog(fog, near, far) : null;
  if (classic || !theme) { disposeSky(scene); scene.background=new T.Color(sky); return; }
  if (previous?.sky===sky) { previous.fog=fog; scheduleSky(scene,previous); return; }
  previous?.texture?.dispose();
  const state={sky,low:previous?.low??false,fog};
  scenes.set(scene,state);
  scene.background=layers.has(scene)?null:new T.Color(sky);
  scheduleSky(scene,state);
}

export function winterSky(scene: T.Scene) {
  const previous = scenes.get(scene), background = scene.background, originalFog = scene.fog;
  const fog = originalFog instanceof T.Fog ? originalFog : null;
  applyWatercolorScene(scene, 0xe4e6ee, fog?.near, fog?.far);
  return () => {
    if (previous) applyWatercolorScene(scene, previous.sky, fog?.near, fog?.far, previous.fog);
    else {
      disposeSky(scene);
      scene.background = background;
      scene.fog = originalFog;
    }
  };
}

export const kinds = ['grass','path','dirt','sand','snow','water','wood'] as const;
export type Ground = typeof kinds[number];
const tiles = new Map<Ground, T.Texture>();
const variants = new Map<string, T.Texture>();
const materials = new Map<string, T.MeshStandardMaterial>();

// All repeat variants share one Three Source and GPU allocation per tile.
export function tile(kind: Ground, width = 1, depth = 1) {
  const key = [kind,width,depth].join('/');
  const cached = variants.get(key);
  if (cached) return cached;
  let base = tiles.get(kind);
  if (!base) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 512;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#fff';
    ctx.fillRect(0,0,512,512);
    base = new T.CanvasTexture(canvas);
    base.colorSpace = T.SRGBColorSpace;
    base.wrapS = base.wrapT = T.RepeatWrapping;
    base.anisotropy = 2;
    tiles.set(kind,base);
    new T.ImageLoader().load(art + 'tile_' + kind + '.webp', image => {
      ctx.drawImage(image,0,0,512,512);
      // Normalize once per source, including low quality. Keep water and interior wood intact.
      if (kind !== 'water' && kind !== 'wood') {
        const pixels = ctx.getImageData(0,0,512,512), data = pixels.data;
        let sum = 0;
        for (let i=0;i<data.length;i+=4) {
          data[i] = .213*data[i]+.715*data[i+1]+.072*data[i+2];
          sum += data[i];
        }
        const mean = sum/(512*512);
        for (let i=0;i<data.length;i+=4) {
          const delta = data[i]-mean;
          if (kind === 'snow') {
            const shade = T.MathUtils.clamp(.16-delta/42,0,1);
            data[i]=255-68*shade; data[i+1]=255-44*shade; data[i+2]=255-19*shade;
          } else data[i]=data[i+1]=data[i+2]=236+delta*1.25;
        }
        ctx.putImageData(pixels,0,0);
      }
      for (const map of variants.values()) if (map.source === base!.source) map.needsUpdate = true;
    });
  }
  const map = base.clone();
  const scale = kind === 'wood' ? 4 : kind === 'water' ? 6 : 8;
  map.repeat.set(width / scale,depth / scale);
  variants.set(key,map);
  return map;
}

// Mix in display space so a light wash cannot overpower night colours.
function tint(base:number, wash:number, limit=.82) {
  const c = new T.Color(base).convertLinearToSRGB().lerp(new T.Color(wash).convertLinearToSRGB(),.35);
  const {h,s,l} = c.getHSL({h:0,s:0,l:0});
  return c.setHSL(h,Math.min(.55,s),Math.min(limit,l)).convertSRGBToLinear().getHex();
}

const forestWash = {addition:0x449449,subtraction:0xde4224,multiplication:0xffc331,division:0x03c8ff};
export function forestTint(forest:keyof typeof forestWash, ground:number) {
  return tint(ground,forestWash[forest]);
}

export function nightPalette(ground:number) {
  const floor = tint(ground,0x363660,.37);
  const path = new T.Color(floor).convertLinearToSRGB().offsetHSL(0,-.04,.14).convertSRGBToLinear().getHex();
  return {floor,path,camp:tint(path,0xc6c8da)};
}

const mistMaterial = new T.ShaderMaterial({
  transparent:true, depthWrite:false,
  vertexShader:`varying vec2 atUV;
    void main(){atUV=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 atUV;
    void main(){
      vec2 edge=abs(atUV-.5)*2.;
      float d=max(edge.x,edge.y);
      float shadow=1.-smoothstep(.68,.86,d);
      float mist=1.-smoothstep(.73,1.,d);
      gl_FragColor=vec4(mix(vec3(.95,.95,1.),vec3(.21,.15,.18),shadow),.36*mist);

    }`,
});
export function edgeMist(parent:T.Object3D,w:number,d:number,z:number,y:number) {
  if (classic || typeof document==='undefined') return;
  const veil=new T.Mesh(new T.PlaneGeometry(w*1.38,d*1.38),mistMaterial);
  veil.rotation.x=-Math.PI/2;
  veil.position.set(0,y,z);
  veil.name='wc-edge-mist';
  veil.userData.wcMist=true;
  parent.add(veil);
}

export function groundMaterial(kind: Ground, width = 8, depth = 8, color = 0xffffff) {
  const key = [kind,width,depth,color].join('/');
  let m = materials.get(key);
  if (!m) {
    m = new T.MeshStandardMaterial({color, roughness: kind === 'water' ? .48 : .95});
    if (!classic && typeof document !== 'undefined') {
      m.map = tile(kind,width,depth);
      if (kind === 'water' || kind === 'wood') m.color.lerp(new T.Color(0xffffff),.62);
      else if (kind !== 'snow') m.color.setHex(tint(color,color,.91));
      m.userData.wcGround = kind;
    }
    materials.set(key,m);
  }
  return m;
}

export function paintFloor(mesh:T.Mesh, kind:Ground, width=1, depth=1) {
  if (!classic && typeof document !== 'undefined' && mesh.material instanceof T.MeshStandardMaterial)
    mesh.material = groundMaterial(kind,width,depth,mesh.material.color.getHex());
  return mesh;
}

type Compile = T.Material['onBeforeCompile'];
const originals = new WeakMap<T.Material, {compile:Compile; key:T.Material['customProgramCacheKey']}>();
// Chain existing leaf wind and planetary shaders, including materials created after scene entry.
function pigment(m:T.Material, enabled:boolean) {
  const original = originals.get(m);
  if (enabled === !!original) return;
  if (original) {
    m.onBeforeCompile = original.compile;
    m.customProgramCacheKey = original.key;
    originals.delete(m);
  } else {
    const compile = m.onBeforeCompile, key = m.customProgramCacheKey();
    originals.set(m,{compile,key:m.customProgramCacheKey});
    const floor = !!m.userData.wcGround;
    const snow = !!m.userData.snowfield;
    m.customProgramCacheKey = () => key + (snow ? '/wc2-snow' : floor ? '/wc2-floor' : '/wc2');
    m.onBeforeCompile = (shader,renderer) => {
      compile.call(m,shader,renderer);
      shader.vertexShader = 'varying vec3 wcAt;\n' + shader.vertexShader.replace('#include <project_vertex>',`
        #include <project_vertex>
        wcAt = mvPosition.xyz * mat3(viewMatrix);
        wcAt += cameraPosition;`);
      shader.fragmentShader = 'varying vec3 wcAt;\n' + shader.fragmentShader.replace('#include <opaque_fragment>',`
        vec2 wcP = wcAt.xz + wcAt.y * vec2(.57,.81);
        float wash = sin(wcP.x*1.21 + sin(wcP.y*.83)) * sin(wcP.y*1.64 + wcP.x*.35);
        float rim = 1. - abs(dot(normal, isOrthographic ? vec3(0.,0.,1.) : normalize(vViewPosition)));
        float shade = 1. - smoothstep(.05,.85,dot(outgoingLight,vec3(.3,.6,.1)));
        outgoingLight *= (1. - .075*rim*rim) * (vec3(1.) + wash*vec3(.065,.055,.048));
        ${floor ? "outgoingLight = mix(vec3(.25,.125,.065)*( .85+.18*wash+.25*diffuseColor.r),outgoingLight,abs((normal * mat3(viewMatrix)).y));" : ""}
        ${snow ? `float border = max(abs(wcAt.x)/25.5,abs(wcAt.z)/20.5);
        outgoingLight *= mix(vec3(.80,.92,.74),vec3(1.),smoothstep(-.7,.45,wash+.32));
        outgoingLight = mix(outgoingLight,vec3(.92,.95,1.),.65*smoothstep(.92,1.,border));` : ""}
        outgoingLight += shade * vec3(.004,.003,.012);
        #include <opaque_fragment>`);
    };
  }
  m.needsUpdate = true;
}

let installed = false;
export function paperLayer(scene:T.Scene, host:HTMLElement, low:boolean) {
  if (classic) return;
  const state = scenes.get(scene);
  if (state && state.low !== low) { state.low = low; scheduleSky(scene,state); }
  const mist = scene.getObjectByName('wc-edge-mist');
  if (mist) mist.visible = !low;
  if (!installed) {
    installed = true;
    const proto = T.MeshStandardMaterial.prototype, before = proto.onBeforeRender;
    proto.onBeforeRender = function(renderer,scene,camera,geometry,object,group) {
      before.call(this,renderer,scene,camera,geometry,object,group);
      pigment(this, scenes.get(scene)?.low === false);
    };
  }
  const old = host.querySelector(':scope > .wc-paper');
  if (low || mobile()) { old?.remove(); return; }
  if (old) return;
  const layer = document.createElement('div');
  layer.className = 'wc-paper';
  layer.setAttribute('aria-hidden','true');
  layer.style.cssText = `position:absolute;inset:0;pointer-events:none;mix-blend-mode:multiply;opacity:.14;
    background:url(${art}vignette_wash.webp) center/100% 100% no-repeat,url(${art}paper_grain.webp) repeat;
    background-blend-mode:multiply`;
  host.querySelector(':scope > canvas')?.after(layer);
}
