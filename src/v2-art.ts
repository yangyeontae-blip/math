import {PAL} from './equipment-style';
import * as T from 'three';
import {registerSkywardMotion as motion, type SkywardKit} from './skyward-art';
import {V2_START,V2_WEAPONS,V2_OUTFITS,V2_PETS,V2_RIDES} from './v2-collection';

const {cream, gold, ink}=PAL.paint;
export function paintWeapon(id:number,k:SkywardKit) {
  const i=id-V2_START.weapon, c=V2_WEAPONS[i].color, g=new T.Group();
  // Short, broad wax crayon versus the long, narrow pencil.
  const width=i===0?.12:i===1?.065:.08;
  k.cylinder(g,i<3?c:gold,0,.48,0,width,width,1,10);
  for(const y of [.12,.76,.86]) k.cylinder(g,cream,0,y,0,width+.005,width+.005,.045);
  if(i<=1){
    k.cylinder(g,i?0xf6ce96:c,0,1.08,0,.03,width,.2,8);
    k.cylinder(g,i?ink:c,0,1.21,0,0,.03,.06,8);
    if(!i)g.scale.y=.78;
    if(i) k.ball(g,0xff9698,0,0,0,.085,.12,.085);
  } else if(i===2){
    k.cylinder(g,0xb7c7cf,0,.98,0,.13,.08,.2);
    k.ball(g,cream,0,1.19,0,.15,.21,.12);
    k.ball(g,c,.04,1.34,0,.12,.15,.11).rotation.z=-.4;
  } else if(i===5){
    k.mesh(new T.TorusGeometry(.22,.085,8,24,4.5),c,0,1.18,0,g).rotation.z=.9;
    k.mesh(new T.OctahedronGeometry(.1),gold,.12,1.15,0,g);
  } else {
    for(let n=0;n<5;n++){
      const a=n*Math.PI*.4,x=Math.sin(a)*.17,y=1.15+Math.cos(a)*.17;
      const petal=i===3?k.cylinder(g,c,x,y,0,0,.16,.32,5):k.ball(g,c,x,y,0,.13,.16,.09);
      petal.rotation.z=-a;
    }
    k.ball(g,i===3?c:gold,0,1.15,0,.15,.15,.12);
  }
  return g;
}

export function paintOutfit(id:number,k:SkywardKit) {
  const i=id-V2_START.outfit,c=V2_OUTFITS[i].color,g=new T.Group();
  k.ball(g,c,.04,2.07,0,.56,.2,.51).rotation.z=.14;
  k.ball(g,c,.14,2.27,0,.055,.08,.055);
  for(const side of [-1,1]){
    k.ball(g,c,side*.26,.85,-.34,.34,.59,.11).rotation.z=side*.24;
    k.ball(g,cream,side*.25,.4,-.37,.29,.09,.1);
    k.ball(g,c,side*.12,1.06,.35,.14,.08,.06).rotation.z=side*.35;
  }
  k.ball(g,gold,0,1.06,.42,.085);
  for(let n=0;n<=i;n++) k.ball(g,cream,(n-i/2)*.12,2.1,.48,.037);
  return g;
}

function wings(g:T.Group,k:SkywardKit,width:number,y:number,root=g){
  for(const side of [-1,1]){
    const wing=new T.Group();
    wing.position.set(side*width,y,0);
    g.add(wing);
    for(let n=0;n<3;n++) k.ball(wing,cream,side*(.18-n*.025),.14-n*.11,0,.26-n*.035,.09,.09).rotation.z=side*(.52-.22*n);
    motion(root,wing,'flap',0,side);
  }
}
export function paintPet(id:number,k:SkywardKit) {
  const i=id-V2_START.pet,pet=V2_PETS[i],c=pet.color,root=new T.Group(),g=new T.Group();
  // 몸통(petBody)이 있어야 목걸이와 앉기·자기 동작이 붙어요. 빠지면 숲을 불러오다 멈춰요(12/22 납작한 맵).
  root.add(g);root.userData.petBody=g;
  k.ball(g,c,0,.32,0,.29,.3,.25);
  k.ball(g,cream,0,.3,.16,.18,.21,.12);
  k.ball(g,c,0,.69,.05,.4,.34,.32);
  for(const side of [-1,1]){
    const ear=i%3===0?k.cylinder(g,c,side*.25,.99,.02,0,.16,.32,4):
      k.ball(g,c,side*.23,1,.02,.14,i%3===1?.36:.15,.11);
    ear.rotation.z=-side*.32;
    k.ball(g,0xffb6ad,side*.24,1,.105,.07,i%3===1?.24:.07,.04).rotation.z=-side*.32;
    motion(root,k.ball(g,ink,side*.14,.7,.35,.038,.053,.026),'blink');
    k.ball(g,0xff9999,side*.21,.63,.32,.055,.027,.022);
    motion(root,k.ball(g,c,side*.17,.1,.09,.13,.1,.16),'gait',side<0?Math.PI:0);
    k.ball(g,0xd74c52,side*.085,.43,.29,.1,.065,.04);
  }
  k.ball(g,gold,0,.43,.33,.05);
  k.ball(g,ink,0,.64,.37,.038,.023,.018);
  if(pet.flying) wings(g,k,.25,.4,root);
  return root;
}
export function paintRide(id:number,k:SkywardKit) {
  const i=id-V2_START.ride,ride=V2_RIDES[i],g=new T.Group(),c=ride.color;
  if(ride.flying){
    k.ball(g,c,0,.44,0,.85,.42,.76);
    for(const side of [-1,1]){
      k.ball(g,c,side*.62,.41,0,.43,.32,.57);
      k.ball(g,c,side*.32,.42,.42,.44,.3,.42);
      motion(g,k.ball(g,ink,side*.25,.5,.84,.055,.075,.035),'blink');
    }
    k.ball(g,ink,0,.39,.78,.06,.04,.035);
    if(i===3) wings(g,k,.94,.55);
  } else {
    const d=i?2:1.65;
    k.box(g,c,0,.49,0,1.2,.55,d);
    k.box(g,cream,0,.33,d/2,1.22,.11,.12);
    k.box(g,0x9cdbf6,0,.83,d/2-.23,1.05,.3,.1);
    for(const side of [-1,1]){
      k.ball(g,gold,side*.4,.57,d/2,.11);
      if(i) for(const z of [-.65,-.24,.17]) k.box(g,0xa4e1ff,side*.6,.67,z,.03,.19,.32);
      for(const z of [-d*.31,d*.31]){
        const wheel=new T.Group();
        wheel.position.set(side*.61,.24,z);wheel.rotation.y=Math.PI/2;g.add(wheel);
        k.cylinder(wheel,ink,0,0,0,.24,.24,.14,14).rotation.x=Math.PI/2;
        k.box(wheel,cream,0,0,0,.24,.08,.16);
        motion(g,wheel,'wheel');
      }
    }
  }
  return g;
}
