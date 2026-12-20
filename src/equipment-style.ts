import * as T from 'three';

export const PAL = {
  ink:0x30263e, warmInk:0x422d26, gold:0xffd05b, cream:0xfff3cf,
  dawn:{gold:0xe6bf78,cream:0xffefd5,ink:0x202e48},
  skyward:{gold:0xd5b371,ivory:0xf6e8c9,ink:0x263542,rose:0xe7a5a5},
  paint:{cream:0xffefd5,gold:0xffcb50,ink:0x463249},
  pet:{fur:0xc4703f,earFur:0xb9653d,cream:0xe8c5a0,dark:0x261f1c,gold:0xf1c76e,pink:0xe98d91}
} as const;
export const ramp=new T.DataTexture(new Uint8Array([90,180,255]),3,1,T.RedFormat);
ramp.minFilter=ramp.magFilter=T.NearestFilter;
ramp.needsUpdate=true;
// 부드러운 동화 애니메이션 톤 램프: 그림자가 칙칙하게 끊기지 않고 따뜻하게 이어져요.
export const softRamp=(()=>{
  const data=new Uint8Array(64);
  for(let i=0;i<64;i++){
    const t=i/63;
    // 따뜻한 중간톤을 넓게 두고, 부드러운 3단 수채 경계로 전환해요.
    const band=t<.24?.62+.1*(t/.24):t<.6?.76+.12*((t-.24)/.36):.91+.09*((t-.6)/.4);
    data[i]=Math.round(Math.min(255,Math.max(0,band*255)));
  }
  const tex=new T.DataTexture(data,64,1,T.RedFormat);
  tex.minFilter=tex.magFilter=T.LinearFilter;
  tex.generateMipmaps=false;
  tex.needsUpdate=true;
  return tex;
})();

const toonRimStrength={value:1};
export function setToonRimStrength(value:number){toonRimStrength.value=value;}
/** 캐릭터·펫·무기 툰 재질에 저비용 프레넬 림라이트(따뜻한 햇살 테두리)와 은은한 광택을 더해요. */
export function applyToonRim<M extends T.MeshToonMaterial>(material:M, glint=false):M{
  const prev=material.onBeforeCompile, prevKey=material.customProgramCacheKey;
  material.customProgramCacheKey=()=>prevKey.call(material)+(glint?'/toon-rim-glint':'/toon-rim');
  material.onBeforeCompile=(shader,renderer)=>{
    prev.call(material,shader,renderer);
    shader.uniforms.toonRimStrength=toonRimStrength;
    shader.fragmentShader='uniform float toonRimStrength;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      if (toonRimStrength > .001) {
        float tRim = pow(1.0 - saturate(dot(geometryNormal, geometryViewDir)), 2.1);
        float tUp = saturate((geometryNormal * mat3(viewMatrix)).y * .6 + .48);
        outgoingLight += mix(vec3(1.0, .93, .74), diffuseColor.rgb + .32, .32) * tRim * tUp * toonRimStrength * ${glint?'.58':'.46'};
        ${glint?`float tSpec = pow(saturate(dot(geometryNormal, normalize(geometryViewDir + normalize(vec3(-.38, .76, .52))))), 16.0);
        outgoingLight += vec3(1.0, .96, .84) * tSpec * toonRimStrength * .32;`:''}
      }
      #include <opaque_fragment>`);
  };
  return material;
}

// Points encode size and silhouette. A disposed geometry must never be handed out again.
const plates=new Map<string,T.ExtrudeGeometry>();
export function equipmentPlate(points:number[][],depth:number){
  const key=JSON.stringify([depth,points]);
  const cached=plates.get(key);
  if(cached)return cached;
  const shape=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)));
  shape.closePath();
  const bevel=Math.min(.018,depth*.35);
  const geometry=new T.ExtrudeGeometry(shape,{depth,bevelSize:bevel,bevelThickness:bevel,bevelSegments:3,steps:1});
  plates.set(key,geometry);
  geometry.addEventListener('dispose',()=>{
    if(plates.get(key)===geometry)plates.delete(key);
  });
  return geometry;
}
