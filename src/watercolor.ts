import * as T from 'three';
import { registerEnvSurface } from './storybook-art';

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
const art = './art/crayon/';
const mobile = () => globalThis.matchMedia?.('(pointer: coarse), (max-width: 768px)').matches ?? false;
// 2026-12-14 폰 세로 화면: 가로 그림(16:9)을 세로로 꽉 채우면 1024px 그림이 4~5배로 늘어나 붓자국이 줄무늬처럼 번졌어요.
// 세로 화면은 큰 그림(2560×1440)을 써서 늘어남을 2배 안쪽으로 줄이고, 화면을 돌리면 알맞은 그림으로 다시 골라요.
const portrait = () => globalThis.matchMedia?.('(orientation: portrait) and (max-aspect-ratio: 4/5)').matches ?? false;
export function skyPicture(theme:string, low:boolean, phone:boolean, tall:boolean) {
  return art+'bg_'+theme+((low || phone) && !tall ? '_1024.jpg' : '.webp');
}
const skyScenes = new Set<T.Scene>();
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
  skyScenes.add(scene);
  if (skyScenes.size === 1) globalThis.matchMedia?.('(orientation: portrait) and (max-aspect-ratio: 4/5)').addEventListener?.('change',()=>{for(const sc of skyScenes)syncSky(sc);});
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
  const sunset = state.sky === 0xe4e6ee && look !== 'classic';
  if (scene.fog) scene.fog.color.setHex(sunset ? 0xf3cfba : look==='classic'?state.fog:horizon[theme]);
  if (layer) {
    layer.style.backgroundColor='#'+state.sky.toString(16).padStart(6,'0');
    layer.dataset.look=look;
    layer.style.backgroundImage = sunset ? 'linear-gradient(#94b9db, #ffcfac 58%, #f6efe4)' : '';
    const picture = layer.firstElementChild as HTMLImageElement | null;
    if (picture) picture.style.opacity = sunset && look !== 'weak' ? '.66' : '';
    scene.background=null;
  }
  const url=look==='classic' ? '' : skyPicture(theme,state.low,mobile(),portrait());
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
    if (sunset && look !== 'weak' && texture.image?.style) texture.image.style.opacity = '.66';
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
  // Camera distance is ~39. Keep the plaza clear and soften the far tree line.
  applyWatercolorScene(scene, 0xe4e6ee, fog ? Math.min(48,fog.near) : undefined, fog ? Math.min(86,fog.far) : undefined);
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
            data[i]=252-13*shade; data[i+1]=254-8*shade; data[i+2]=255-3*shade;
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

const forestWash = {addition:0x509545,subtraction:0xe94821,multiplication:0xffbf29,division:0x09cbdc};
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
    m = new T.MeshStandardMaterial({
      color,
      roughness: kind === 'water' ? .14 : .93,
      metalness: kind === 'water' ? .06 : 0,
      envMapIntensity: kind === 'water' ? 1.45 : 1,
    });
    if (kind === 'water') registerEnvSurface(m);
    if (!classic && typeof document !== 'undefined') {
      m.map = tile(kind,width,depth);
      if (kind === 'water' || kind === 'wood') m.color.lerp(new T.Color(0xffffff),.62);
      else if (kind !== 'snow') m.color.setHex(tint(color,color,.91));
      m.userData.wcGround = kind;
      m.userData.wcAcross = kind === 'path' && width > depth;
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

const strength = {value:1};
const wcTime = {value:0};
export function setWatercolorTime(t:number) { wcTime.value = t; }
export function crayonStrength(mode:Look, low:boolean, quiet:boolean, touch:boolean) {
  if (low || mode==='classic') return 0;
  return (mode==='weak' ? .42 : 1) * (quiet ? .22 : 1) * (touch ? .65 : 1);
}

export function bindCrayonLight(scene:T.Scene,host:HTMLElement,sun:T.DirectionalLight) {
  if (classic) return;
  const base=sun.color.clone(), day=new T.Color(0xfff0cc).lerp(new T.Color(0xf4b26c),.16);
  const ambient=scene.children.find((light):light is T.HemisphereLight=>light instanceof T.HemisphereLight);
  const sky=ambient?.color.clone(), blue=new T.Color(0xb6def5), nightSky=new T.Color(0x7c97c9);
  const previous=scene.onBeforeRender;
  let last=NaN;
  scene.onBeforeRender=function(...args) {
    previous.apply(this,args);
    const state=scenes.get(scene);
    strength.value=crayonStrength(look,state?.low??true,!!host.closest('.wc-quiet'),mobile());
    const night=state && (state.sky>>16)<0x4f;
    const amount=night ? -strength.value : strength.value;
    if (amount===last) return;
    last=amount;
    sun.color.copy(base).lerp(day,night ? .14*strength.value : .65*strength.value);
    if (ambient && sky) ambient.color.copy(sky).lerp(night ? nightSky : blue,night ? .38*strength.value : .18*strength.value);
    sun.userData.sunY = 28 - 10 * strength.value;
    sun.position.y = sun.userData.sunY;
    sun.updateMatrixWorld();
    host.style.setProperty('--wc-grade',night ? 'transparent' : '#f8e6b9');
  };
}

// Shared materials can be rendered at different scales after a live switch.
const outlinePixels = {value:1.5};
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
    const snow = !!m.userData.snowfield || m.userData.wcGround==='snow';
    const water = !!m.userData.winterWater || m.userData.wcGround==='water';
    const across = !!m.userData.wcAcross;
    m.customProgramCacheKey = () => key + (water ? '/crayon-water' : snow ? '/crayon-snow' : across ? '/crayon-x' : floor ? '/crayon-floor' : '/crayon');
    m.onBeforeCompile = (shader,renderer) => {
      compile.call(m,shader,renderer);
      shader.vertexShader = 'varying vec3 wcAt;\n' + shader.vertexShader.replace('#include <project_vertex>',`
        #include <project_vertex>
        wcAt = mvPosition.xyz * mat3(viewMatrix);
        wcAt += cameraPosition;`);
      shader.uniforms.wcStrength=strength;
      shader.uniforms.wcOutlinePixels=outlinePixels;
      shader.uniforms.wcTime=wcTime;
      shader.fragmentShader = `
        varying vec3 wcAt;
        uniform float wcStrength;
        uniform float wcOutlinePixels;
        uniform float wcTime;
        float wcHatch(vec2 p, float frequency) {
          float phase=p.x*frequency + .83*sin(p.y*5.1+p.x*3.2)+.36*sin(p.y*11.7);
          float grain=fract(52.982*fract(dot(floor(p*vec2(59.,18.)),vec2(.06711,.00584))));
          float fade=1.-smoothstep(.95,2.85,fwidth(phase));
          return fade*sin(phase)*(.62+.32*sin(p.y*7.3+p.x*12.)+.22*grain);
        }
      ` + shader.fragmentShader.replace('#include <opaque_fragment>',`
        vec2 wcP = wcAt.xz + wcAt.y * vec2(.57,.81);
        vec2 wcD = vec2(wcP.x-wcP.y,wcP.x+wcP.y)*.7071;
        float wash = .61*wcHatch(wcD,24.) + .39*wcHatch(wcD.yx,32.);
        ${water ? `
        // Animated sunlight sparkles & soft sky Fresnel reflection on water surfaces.
        float wWave1 = sin(wcAt.x*2.3 + wcTime*1.35 + sin(wcAt.z*1.7 - wcTime*.85));
        float wWave2 = sin(wcAt.z*2.7 - wcTime*1.1 + cos(wcAt.x*1.9 + wcTime*.7));
        float glint = smoothstep(.70, .97, (wWave1 * wWave2 + 1.) * .5);
        float wFresnel = pow(1. - abs(dot(normal, isOrthographic ? vec3(0.,0.,1.) : normalize(vViewPosition))), 2.1);
        float crest = smoothstep(.20,.60,wash) * max(0.,(normal * mat3(viewMatrix)).y);
        outgoingLight = mix(outgoingLight * vec3(.84,.98,1.04), vec3(.75,.93,1.0), wFresnel * .36 * wcStrength);
        outgoingLight += (vec3(.28,.40,.46)*crest + vec3(.55,.62,.58)*glint) * wcStrength;`
        : floor ? `wash += .55*wcHatch(${across?'wcP.yx':'wcP'},28.);
        float topFace=abs((normal * mat3(viewMatrix)).y);
        outgoingLight=mix(vec3(.25,.125,.065)*(.85+.25*diffuseColor.r),outgoingLight,topFace);
        // Reuse the shadowed direct light, without a second shadow-map lookup.
        float shade = 1.-smoothstep(.015,.22,dot(reflectedLight.directDiffuse,vec3(.3,.6,.1)));
        outgoingLight *= 1.-vec3(.25,.16,.06)*shade*topFace*wcStrength;
        float dapple = sin(wcAt.x*.18 + sin(wcAt.z*.13)) * cos(wcAt.z*.16 - wcAt.x*.11);
        outgoingLight *= mix(vec3(.955,.99,1.02), vec3(1.05,1.03,.955), (.5+.5*dapple) * topFace * wcStrength);
        ${snow ? `outgoingLight=mix(outgoingLight,vec3(.92,.94,1.),wcStrength*topFace*clamp(.055+.22*wash,0.,.3));
        outgoingLight += vec3(.3,.34,.42)*smoothstep(.73,.94,wash)*wcStrength*topFace*(1.-shade);`
          : `outgoingLight *= 1.+wcStrength*.16*wash;`}`
        : `float rim=1.-abs(dot(normal,isOrthographic ? vec3(0.,0.,1.) : normalize(vViewPosition)));
        // Derivative width is measured in framebuffer pixels. Scale by DPR so
        // phone and desktop contours both occupy 1.5 CSS pixels, without shells.
        float contourWidth=max(fwidth(rim)*wcOutlinePixels,.0001);
        float contour=smoothstep(1.-contourWidth,1.-contourWidth*.15,rim);
        // Linear RGB equivalents of leaf #ACBF58 and berry #C83A42.
        float green=max(0.,diffuseColor.g-max(diffuseColor.r,diffuseColor.b));
        float red=max(0.,diffuseColor.r-2.*max(diffuseColor.g,diffuseColor.b));
        outgoingLight=mix(outgoingLight,vec3(.413,.521,.098),wcStrength*min(.09,green*.45));
        outgoingLight=mix(outgoingLight,vec3(.578,.042,.054),wcStrength*min(.06,red*.18));
        outgoingLight *= 1.+wcStrength*.13*wash;
        float sunRim = smoothstep(.40,.86,rim) * max(0.,(normal * mat3(viewMatrix)).y * .65 + .38);
        outgoingLight += vec3(.24,.19,.10) * sunRim * wcStrength;
        outgoingLight=mix(outgoingLight,vec3(.16,.064,.025),min(1.,wcStrength*1.2)*.58*contour);`}
        outgoingLight = max(vec3(0.),mix(vec3(dot(outgoingLight,vec3(.213,.715,.072))),outgoingLight,1.+.12*wcStrength));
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
      outlinePixels.value = 1.5 * (renderer.getPixelRatio?.() ?? 1);
      pigment(this, look!=='classic' && scenes.get(scene)?.low === false);
    };
  }
  const old = host.querySelector(':scope > .wc-paper');
  if (low || (mobile() && Number(document.documentElement.dataset.graphics ?? 2)<3)) { old?.remove(); return; }
  if (old) return;
  const layer = document.createElement('div');
  layer.className = 'wc-paper';
  layer.setAttribute('aria-hidden','true');
  layer.style.cssText = `position:absolute;inset:0;pointer-events:none;mix-blend-mode:multiply;opacity:.14;
    background:url(${art}vignette_wash.webp) center/100% 100% no-repeat,url(${art}paper_grain.webp) repeat;
    background-color:var(--wc-grade,transparent);background-blend-mode:multiply`;
  host.querySelector(':scope > canvas')?.after(layer);
}
