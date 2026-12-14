import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import * as T from 'three';
import { forestTint, nightPalette, applyWatercolorScene, kinds, skies, winterSky } from '../src/watercolor';
import { VILLAGE_THEMES } from '../src/villages';
import { STAGES } from '../src/stages';
import { HUNT_THEMES } from '../src/hunting-world';
import { PLANET_THEMES, planetThemeIndex } from '../src/world-two-planet';

const root = 'public/art/crayon/';
const read = (path:string) => readFileSync(path,'utf8');
const manifest: { file:string; bytes:number; scenes:string[] }[] = JSON.parse(read(root+'manifest.json'));
const rows = read(root+'SCENES.md').split('\n').filter(line=>line.includes('|#')).map(line=>line.split('|'));
const world = read('src/world.ts');

test('55 scene routes use their documented sky, including 40 arithmetic stages and planetary variants (금융의 숲은 2026-12-14에 닫음)', () => {
  const palettes = [...world.matchAll(/(multiplication|addition|subtraction): \{ sky: (0x\w+)/g)].map(m=>Number(m[2]));
  const planet = (region:number,boss=false) => PLANET_THEMES[planetThemeIndex(region,boss)].sky;
  const fixed = [...world.matchAll(/applyWatercolorScene\(this.scene, (0x\w+)/g)].map(m=>Number(m[1])).slice(1);
  const colors = [...Object.values(VILLAGE_THEMES),...STAGES,...HUNT_THEMES.slice(0,4)].map(t=>t.sky);
  colors.push(...palettes,...fixed,0xd9eddd,0xe4e6ee,...Array.from({length:13},(_,i)=>planet(i)),
    planet(2,true),planet(5,true),planet(12,true),planet(0),planet(1),planet(2));
  assert.equal(rows.length,55);
  assert.equal(colors.length,55);
  rows.forEach(([,name,,hex,theme],i)=>{
    assert.equal(colors[i],parseInt(hex.slice(1),16),name);
    assert.equal(skies[colors[i]],theme,name);
    assert.ok(manifest.find(m=>m.file==='bg_'+theme+'.webp')?.scenes.includes(name),name);
  });
  for (const stage of STAGES) for (const sky of [stage.sky,...palettes]) assert.ok(skies[sky]);
  for (const expr of ['theme.sky','spec.sky','world2 ? PLANET_THEMES[visualZone-4].sky : theme.sky','PLANET_THEMES[l.forest].sky'])
    assert.ok(world.includes('applyWatercolorScene(this.scene, '+expr),expr);
  assert.match(read('src/home-editor.ts'),/applyWatercolorScene\(scene,0xd9eddd/);
  assert.match(read('src/christmas-overlay.ts'),/winterSky\(scene\)/);
});

test('all crayon paths and byte counts match, including precached overlays, within 4 MB',()=>{
  const files = readdirSync(root);
  assert.ok(files.reduce((n,f)=>n+statSync(root+f).size,0)<=4_000_000);
  const expected = [...new Set(Object.values(skies))].map(s=>'bg_'+s+'.webp')
    .concat(kinds.map(k=>'tile_'+k+'.webp'),'leaf_shadow.webp','paper_grain.webp','vignette_wash.webp');
  assert.deepEqual(files.filter(f=>f.endsWith('.webp')).sort(),expected.sort());
  assert.deepEqual(manifest.map(m=>m.file).sort(),expected);
  for(const m of manifest) assert.equal(statSync(root+m.file).size,m.bytes,m.file);
  assert.ok(read('public/sw.js').includes('./art/crayon/manifest.json'));
});

test('late panorama loads cannot replace winter or the restored village',t=>{
  const pending: Array<()=>void> = [];
  t.mock.method(T.TextureLoader.prototype,'load',(url:string,done:(map:T.Texture)=>void)=>{
    assert.ok(manifest.some(m=>url==='./art/crayon/'+m.file));
    const map = new T.Texture(); map.name=url;
    pending.push(()=>done(map)); return map;
  });
  Object.defineProperty(globalThis,'document',{value:{},configurable:true});
  try {
    const scene=new T.Scene();
    applyWatercolorScene(scene,0xffe9bf,58,112);
    const restore=winterSky(scene);
    pending[0]();
    assert.equal((scene.background as T.Color).getHex(),0xe4e6ee);
    restore(); pending[2](); pending[1]();
    const map=scene.background as T.Texture;
    assert.equal(map.name,'./art/crayon/bg_gold.webp');
    assert.equal(map.colorSpace,T.SRGBColorSpace);
    assert.equal((scene.fog as T.Fog).far,112);
  } finally { Reflect.deleteProperty(globalThis,'document'); }
});

test('classic URL preserves the original sky, fog color and material',()=>{
  execFileSync(process.execPath,['--import','tsx','--input-type=module','-e',`
    import * as T from 'three';
    import assert from 'node:assert/strict';
    globalThis.location={search:'?look=classic'};
    globalThis.document={};
    const wc=await import('./src/watercolor.ts');
    const s=new T.Scene(), m=new T.MeshStandardMaterial(), floor=new T.Mesh(new T.BoxGeometry(),m);
    wc.applyWatercolorScene(s,0x4f5f47,48,95,0x45553f);
    assert.equal(s.background.getHex(),0x4f5f47);
    assert.equal(s.fog.color.getHex(),0x45553f);
    wc.paintFloor(floor,'grass');
    assert.equal(floor.material,m);
  `]);
});

test('quality switch removes pigment and paper while preserving shared tile variants', async t=>{
  const wc=await import('../src/watercolor');
  const scene=new T.Scene();
  applyWatercolorScene(scene,0xd0eade,58,112);
  const proto=T.MeshStandardMaterial.prototype;
  const previous=proto.onBeforeRender;
  const loaded:string[]=[];
  t.mock.method(T.ImageLoader.prototype,'load',(url:string)=>{loaded.push(url);});
  let paper:HTMLElement|undefined;
  const host={querySelector:(key:string)=>key.endsWith('canvas')?{after:(el:HTMLElement)=>{paper=el;}}:paper} as unknown as HTMLElement;
  const doc={createElement:()=>({style:{},setAttribute(){},remove(){paper=undefined;},getContext:()=>({fillRect(){}})})};
  Object.defineProperty(globalThis,'document',{value:doc,configurable:true});
  try {
    for(const kind of kinds) {
      const m=wc.groundMaterial(kind,16,8);
      assert.equal(m.map?.source,wc.groundMaterial(kind,32,8).map?.source);
      assert.equal(m.map?.wrapS,T.RepeatWrapping);
      assert.equal(m.map!.repeat.x/m.map!.repeat.y,2);
    }
    assert.deepEqual(loaded,kinds.map(kind=>'./art/crayon/tile_'+kind+'.webp'));
    const mat=wc.groundMaterial('grass',16,8), original=mat.onBeforeCompile;
    const renderer={} as T.WebGLRenderer;
    const draw=()=>mat.onBeforeRender(renderer,scene,new T.Camera(),new T.BoxGeometry(),new T.Mesh(),new T.Group());
    wc.paperLayer(scene,host,false);draw();
    assert.match(paper!.style.cssText,/pointer-events:none/);
    for(const file of ['paper_grain.webp','vignette_wash.webp']) assert.ok(paper!.style.cssText.includes('./art/crayon/'+file));
    const shader={...T.ShaderLib.standard} as Parameters<typeof original>[0];
    mat.onBeforeCompile(shader,renderer);
    assert.match(shader.vertexShader,/wcAt =/);
    assert.match(shader.fragmentShader,/float wash/);
    const variant=(m:T.MeshStandardMaterial)=>{
      m.onBeforeRender(renderer,scene,new T.Camera(),new T.BoxGeometry(),new T.Mesh(),new T.Group());
      const program={...T.ShaderLib.standard,uniforms:{}} as Parameters<typeof original>[0];
      m.onBeforeCompile(program,renderer);
      return program.fragmentShader;
    };
    assert.ok(variant(wc.groundMaterial('path',16,8)).includes('wcHatch(wcP.yx,28.'));
    assert.ok(variant(wc.groundMaterial('path',8,16)).includes('wcHatch(wcP,28.'));
    assert.ok(variant(wc.groundMaterial('snow')).includes('topFace*clamp'));
    const leaf=new T.MeshStandardMaterial();
    assert.match(variant(leaf),/float rim/);
    wc.paperLayer(scene,host,true);draw();
    assert.equal(paper,undefined);
    assert.equal(mat.onBeforeCompile,original);
    assert.doesNotMatch(variant(leaf),/wcHatch/);
    assert.ok(mat.map);
  } finally {
    proto.onBeforeRender=previous;
    Reflect.deleteProperty(globalThis,'document');
  }
});

const rgb = (hex:number) => new T.Color(hex).convertLinearToSRGB();
test('forest floor tints stay at least 40 sRGB units apart across all stages',()=>{
  const fixed = [...world.matchAll(/(multiplication|addition|subtraction): \{ sky: 0x\w+, ground: (0x\w+)/g)]
    .map(m=>forestTint(m[1] as Parameters<typeof forestTint>[0], Number(m[2])));
  assert.equal(fixed.length,3);
  for (const stage of STAGES) {
    const colors = [...fixed,forestTint('division',stage.ground)].map(rgb);
    colors.forEach((c,i)=>{
      for (const b of colors.slice(0,i))
        assert.ok(255*Math.hypot(c.r-b.r,c.g-b.g,c.b-b.b)>=40,stage.name);
    });
  }
});

test('night hunting and planet floors cap HSL lightness and keep trails visible',()=>{
  const lightness = (hex:number)=>rgb(hex).getHSL({h:0,s:0,l:0}).l;
  for (const theme of [...HUNT_THEMES.slice(2,5),...PLANET_THEMES]) {
    const {floor,path,camp}=nightPalette(theme.ground);
    assert.ok(lightness(floor)<=.375);
    assert.ok(lightness(path)>lightness(floor)+.1);
    assert.ok(lightness(camp)>lightness(path));
  }
});

test('crayon mobile panoramas match manifest and the full set stays within 130% of A',()=>{
  const entries: {file:string;kind:string;mobile:string;mobileBytes:number}[] = JSON.parse(read(root+'manifest.json'));
  const backgrounds = entries.filter(m=>m.kind==='bg');
  assert.equal(backgrounds.length,9);
  for(const m of backgrounds) {
    assert.equal(m.mobile,m.file.replace('.webp','_1024.jpg'));
    assert.equal(statSync(root+m.mobile).size,m.mobileBytes);
  }
  assert.deepEqual(readdirSync(root).filter(f=>f.endsWith('.jpg')).sort(),backgrounds.map(m=>m.mobile).sort());
  const bytes = (dir:string)=>readdirSync(dir).reduce((n,f)=>n+statSync(dir+f).size,0);
  assert.ok(bytes(root)<=1.3*bytes('public/art/wc2/'));
});

test('crayon weight follows look, device, problem panel and quality',async()=>{
  const {crayonStrength:w}=await import('../src/watercolor');
  assert.equal(w('normal',false,false,false),1);
  assert.equal(w('classic',false,false,false),0);
  assert.equal(w('normal',true,false,false),0);
  assert.ok(w('weak',false,false,false)<1);
  assert.ok(w('normal',false,true,false)<w('weak',false,false,false));
  assert.ok(w('normal',false,false,true)<1);
});
