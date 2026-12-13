import * as T from 'three';
import { VILLAGE_POND } from './stages';

const panes = new Set([0xffe08a, 0xffe9af, 0xb7d8cf, 0xc0dce0, 0xb6d5cb]);
export const winterLamp = (color:number) => panes.has(color);
export const fountainWater = new Set([0x8dcfc6,0xa0ded4,0xb8e6dd,0xd4f1e5]);

// World coordinates keep the wash continuous across merged meshes and tile seams.
export function frost(material:T.MeshStandardMaterial, surface:'snow'|'canopy') {
  material.customProgramCacheKey = () => 'winter/' + surface;
  material.onBeforeCompile = shader => {
    shader.vertexShader = 'varying vec3 driftAt;\n' + shader.vertexShader.replace('#include <project_vertex>',`
      #include <project_vertex>
      driftAt = mvPosition.xyz * mat3(viewMatrix) + cameraPosition;`);
    shader.fragmentShader = 'varying vec3 driftAt;\n' + shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 drift = driftAt.xz;
      ${surface === 'snow' ? `
        float rolls = sin(drift.x*.78+sin(drift.y*.63)) + .7*cos(dot(drift,vec2(.42,.87))) + .22*sin(drift.y*2.1);
        diffuseColor.rgb *= mix(vec3(.485,.571,.768), vec3(1.,.882,.747), smoothstep(-1.6,1.2,rolls));`
      : `
        float slope = (normalize(vNormal) * mat3(viewMatrix)).y;
        float scallop = .12*sin(drift.x*8.)+.09*cos(drift.y*11.);
        diffuseColor.rgb *= .73+.34*slope;
        diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.923,.863,.776),smoothstep(.27,.53,slope+scallop));`}
    `);
  };
}

export function snowBanks(market:boolean, add:(x:number,z:number,w:number,h:number,d:number)=>void) {
  const width=market?24:24.5, depth=market?18.5:19.5;
  for (const side of [-1,1]) {
    for(let i=-16;i<=16;i+=2) add(side*width,i,.85,.36+.19*Math.cos(i),1.96);
    for(let i=-22;i<=22;i+=2) {
      if(side>0 && Math.abs(i)<5) continue;
      add(i,side*depth,1.85,.32+.13*Math.sin(i),.83);
    }
    for(let i=0;i<10;i++) {
      const z=(market?4:10)+i*.93;
      if(market && z>11) break;
      add(side*(market?2.66:2.32),z,.26+.13*Math.cos(i),.18+.06*Math.sin(i),.79);
    }
    if (market) {
      for(const z of [-8,2]) for(let x=-20;x<=20;x+=2)
        if(Math.abs(x)>3) add(x,z+side*1.63,1.24,.19+.05*Math.sin(x),.28);
    } else {
      for(let i=0;i<15;i++){
        const a=.37+i*.17;
        const x=side*7.82*Math.sin(a), z=2+7.82*Math.cos(a);
        if((side<0 && Math.abs(z-2)<2.45)||(side>0 && Math.abs(z+2)<2.45)) continue;
        add(x,z,.73,.26+.08*Math.cos(i*4),.64);
      }
    }
  }
}

export function iceLines() {
  const points:T.Vector3[]=[];
  const line=(x:number,z:number,u:number,v:number)=>{
    for(const [a,b] of [[x,z],[u,v]]) points.push(new T.Vector3(VILLAGE_POND.x+a,.112,VILLAGE_POND.z+b));
  };
  for(const side of [-1,1]){
    const x=side*2.9,z=side*3.7;
    line(x,z,x*.75,z*.91); line(x*.75,z*.91,x*.82,z*.76);
    line(x*.82,z*.76,x*.48,z*.54); line(x*.82,z*.76,x*.96,z*.59);
    for(let i=0;i<5;i++) line(side*.85+i*.08,side*1.5+i*.08,side*.85+1.1-i*.09,side*1.25+i*.1);
  }
  return new T.BufferGeometry().setFromPoints(points);
}
