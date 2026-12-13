import * as T from 'three';

export const PAL = {
  ink:0x30263e, gold:0xffd05b, cream:0xfff3cf,
  dawn:{gold:0xe6bf78,cream:0xffefd5,ink:0x202e48},
  skyward:{gold:0xd5b371,ivory:0xf6e8c9,ink:0x263542,rose:0xe7a5a5},
  paint:{cream:0xffefd5,gold:0xffcb50,ink:0x463249},
  pet:{fur:0xc4703f,earFur:0xb9653d,cream:0xe8c5a0,dark:0x261f1c,gold:0xf1c76e,pink:0xe98d91}
} as const;
export const ramp=new T.DataTexture(new Uint8Array([90,180,255]),3,1,T.RedFormat);
ramp.minFilter=ramp.magFilter=T.NearestFilter;
ramp.needsUpdate=true;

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
