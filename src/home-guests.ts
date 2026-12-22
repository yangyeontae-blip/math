import type * as T from 'three';
import {Kit,petal,star,heart,maple} from './home-kit';

/** 정원에 찾아오는 동물 손님 12종. 머리·팔·다리·꼬리가 따로 움직여요. 앞은 +z예요. */
const INK=0x43342f,LEAF=0x7fb069,DEEP=0x4f8a55,GOLD=0xf4c552;
interface Body {k:Kit;head:Kit;arms:Kit[];legs:Kit[]}
interface Look {fur:number;belly?:number;head?:number;tall?:number;wide?:number;foot?:number;sleeve?:number;hand?:number}
function body({fur,belly=0xffefd6,head=.52,tall=.5,wide=.42,foot=fur,sleeve=fur,hand=fur}:Look):Body{
 const k=new Kit(.03),neck=.2+tall*1.45;
 k.ball(fur,0,.2+tall*.75,0,wide,{s:[1,tall*.95/wide,.9]});k.ball(belly,0,.18+tall*.7,wide*.34,wide*.72,{s:[1,tall/wide,.85],line:false});
 const top=k.part('head',0,neck,0);top.ball(fur,0,head*.72,0,head,{s:[1.08,.96,.98]});
 const arms=[-1,1].map(d=>{const a=k.part(d<0?'armL':'armR',d*wide*.86,.24+tall*1.1,.02);a.ball(sleeve,d*.07,-.13,.04,.13,{s:[.9,1.6,.9],r:[0,0,d*.4]});a.ball(hand,d*.13,-.29,.07,.095);return a;});
 const legs=[-1,1].map(d=>{const l=k.part(d<0?'legL':'legR',d*wide*.48,.24,0);l.ball(foot,0,-.13,.07,.16,{s:[1,.7,1.35]});return l;});
 return {k,head:top,arms,legs};
}
/** 눈·볼·입. y는 목에서부터의 높이예요. */
function face(h:Kit,y:number,z:number,gap=.2,o:{muzzle?:number;nose?:number;size?:number;mouth?:boolean}={}){
 const size=o.size??.068;
 for(const d of [-1,1]){h.ball(INK,d*gap,y,z,size,{s:[.85,1.15,.6],line:false,seg:9});h.ball(0xffffff,d*gap-.018,y+.028,z+size*.52,size*.34,{line:false});h.ball(0xf59a9a,d*(gap+.12),y-.13,z-.055,.075,{s:[1.1,.65,.4],line:false,seg:8});}
 if(o.muzzle)h.ball(o.muzzle,0,y-.13,z-.02,.17,{s:[1.15,.75,.7],line:false});
 if(o.nose)h.ball(o.nose,0,y-.07,z+.1,.05,{s:[1.35,.9,.8],line:false,seg:8});
 if(o.mouth!==false)for(const d of [-1,1])h.ring(INK,d*.045,y-.145,z+.095,.045,.012,{arc:3.14,r:[0,0,3.14],line:false,seg:8});
}
const scarf=(k:Kit,c:number,y:number,r:number)=>{k.ring(c,0,y,0,r,.085,{r:[1.57,0,0]});k.box(c,.17,y-.18,r+.02,.15,.34,.06,{r:[-.12,0,.14]});};

const make:(()=>Kit)[]=[
()=>{ // 물콩 오리 가족: 물방울 두건 엄마와 도토리 모자·꽃 단 아기 둘
 const b=body({fur:0xf6cf58,belly:0xfff0b4,foot:0xef8b3c,sleeve:0xf6cf58}),h=b.head;
 h.ball(0xef8b3c,0,.3,.56,.17,{s:[1.35,.42,1.15]});h.ball(0xd9722c,0,.24,.54,.13,{s:[1.2,.35,1],line:false});face(h,.45,.48,.2,{mouth:false});
 h.dome(0x5a9fc0,0,.4,-.04,.6,{s:[1,.92,1]});for(let i=0;i<9;i++){const a=i*2.4,u=.35+(i%3)*.32;h.ball(0xfffaf0,Math.cos(a)*Math.cos(u)*.59,.4+Math.sin(u)*.55,-.04+Math.sin(a)*Math.cos(u)*.59,.06,{line:false});}
 for(const d of [-1,1])h.ball(0x5a9fc0,d*.15,.08,.4,.13,{s:[1.2,.75,.6],r:[0,0,d*.5]});h.ball(0x3f7f9f,0,.09,.46,.06,{line:false});
 b.k.part('tail',0,.45,-.36).cone(0xf6cf58,0,.06,-.1,.16,.36,{r:[-1,0,0]});
 for(const d of [-1,1]){const c=b.k.part('chick'+(d<0?'L':'R'),d*.78,0,.28);c.ball(0xffe07a,0,.2,0,.2);c.ball(0xffe07a,0,.46,.02,.19);c.ball(0xef8b3c,0,.43,.21,.06,{s:[1.4,.55,1],line:false});for(const e of [-1,1]){c.ball(INK,e*.075,.5,.185,.026);c.ball(0xef8b3c,e*.09,.03,.08,.07,{s:[1,.5,1.4],line:false});c.ball(0xf6cf58,e*.2,.22,0,.08,{s:[.6,1,1.3]});}
  if(d<0){c.dome(0x9b6a45,0,.54,.01,.19,{s:[1,.7,1]});c.cyl(0x7a5640,0,.71,.01,.022,.022,.09,{line:false});}else for(let i=0;i<5;i++)c.ball(0xf79ab4,Math.cos(i*1.257)*.065,.66+Math.sin(i*1.257)*.065,.06,.05,{line:false});}
 return b.k;},
()=>{ // 살랑 나비 요정: 겹꽃잎 망토와 무늬 날개
 const b=body({fur:0xe5d3f5,belly:0xfff6ff,wide:.34,foot:0xb88ad0,sleeve:0xf4a7c4}),h=b.head;face(h,.38,.48,.19);
 h.dome(0x9d72bd,0,.46,-.03,.55,{s:[1.04,.72,1.02]});for(let i=0;i<6;i++)h.ball(i%2?0xf79ab4:0xffc4d6,Math.cos(i*1.047)*.2,.84+Math.sin(i*1.047)*.03,Math.sin(i*1.047)*.2,.15,{s:[1,.55,1]});h.ball(GOLD,0,.92,0,.1);
 for(const d of [-1,1]){h.rope(0x9d72bd,[[d*.14,.88,.08],[d*.28,1.16,.12],[d*.46,1.27,.12],[d*.5,1.15,.12]],.025);h.ball(GOLD,d*.49,1.13,.12,.06);}
 for(let j=0;j<2;j++)for(let i=0;i<9;i++){const a=i*.698+j*.35;b.k.ball((i+j)%2?0xf79ab4:0xffc4d6,Math.sin(a)*(.4-j*.12),.68+j*.16,Math.cos(a)*(.38-j*.12),.2-j*.03,{s:[.8,1.35,.45],r:[-.5*Math.cos(a),a,.35*Math.sin(a)]});}b.k.ring(0xfff0b8,0,.95,.02,.25,.06,{r:[1.57,0,0]});b.k.cut(GOLD,heart(.09),.04,0,.86,.36);
 for(const d of [-1,1]){const w=b.k.part(d<0?'wingL':'wingR',d*.12,.72,-.3);w.cut(0xb79ae6,petal(.42,1.12),.05,0,0,0,{r:[0,0,-d*.95]});w.cut(0xf8c3dc,petal(.26,.76),.07,d*.1,.08,.0,{r:[0,0,-d*.95],line:false});w.cut(0x9d72bd,petal(.3,.7),.05,0,0,0,{r:[0,0,-d*2.05]});for(const [x,y,r] of [[.66,.58,.1],[.42,-.24,.075]])w.ball(0xfff0b8,d*x,y,.03,r,{s:[1,1,.5],line:false});}
 return b.k;},
()=>{ // 또록 안경 고슴도치: 둥근 안경, 빨간 책가방, 펼친 책
 const b=body({fur:0xf3d9b4,belly:0xfff3de,foot:0xc98f63,sleeve:0x5f9fa8,hand:0xf3d9b4}),h=b.head;
 h.ball(0x7b5238,0,.42,-.14,.56,{s:[1.06,1,.92]});for(let j=0;j<4;j++)for(let i=0;i<9-j;i++){const n=9-j,a=(i-(n-1)/2)*(2.7/n),u=.18+j*.4;const x=Math.sin(a)*Math.cos(u)*.62,y=.42+Math.sin(u)*.6,z=-.2-Math.cos(a)*Math.cos(u)*.26+j*.02;h.cone(j%2?0x8d6143:0x6b4632,x,y,z,.12,.36,{r:[-.75+.2*j,0,-Math.sin(a)*1.15],seg:6});}
 for(let i=-2;i<=2;i++)h.cone(0x7b5238,i*.19,.86-Math.abs(i)*.07,.2,.1,.27,{r:[.55,0,-i*.28],seg:6});
 face(h,.38,.49,.2,{muzzle:0xfff3de,nose:INK});h.ball(INK,0,.31,.64,.06);for(const d of [-1,1]){h.ring(0x3f5f8a,d*.2,.385,.55,.155,.027,{line:false});h.ball(0xf3d9b4,d*.46,.62,.06,.13,{s:[1,1,.55]});}h.cyl(0x3f5f8a,0,.4,.57,.02,.02,.1,{r:[0,0,1.57],line:false});
 b.k.ball(0x5f9fa8,0,.6,.01,.44,{s:[1,.72,.92]});b.k.box(0xd9584f,0,.62,-.46,.62,.66,.34);b.k.box(0xb8433e,0,.48,-.66,.42,.3,.1);b.k.box(GOLD,0,.72,-.65,.12,.09,.04,{line:false});for(const d of [-1,1])b.k.rope(0xb8433e,[[d*.24,.92,-.3],[d*.29,.93,.12],[d*.3,.66,.38],[d*.27,.42,.3]],.04,{line:false});
 b.k.box(0xe0a24a,0,.44,.5,.56,.05,.36,{r:[.75,0,0]});for(const d of [-1,1])b.k.box(0xfffaf0,d*.13,.475,.515,.25,.05,.31,{r:[.75,0,d*.14],line:false});
 b.arms.forEach((a,i)=>{a.root.rotation.x=-.7;a.root.userData.base=-.7;a.root.rotation.z=(i?-1:1)*.35;});return b.k;},
()=>{ // 솔비 다람쥐: 솔잎 목도리, 도토리, 돌돌 말린 줄무늬 꼬리
 const b=body({fur:0xcb7a45,belly:0xffe9c8,foot:0x9f5a33}),h=b.head;h.ball(0xffe9c8,0,.24,.24,.36,{s:[1.15,.75,.85],line:false});face(h,.42,.49,.21,{nose:INK});
 for(const d of [-1,1]){h.ball(0xcb7a45,d*.34,.86,-.02,.17,{s:[.8,1.35,.6],r:[0,0,-d*.2]});h.cone(0x9f5a33,d*.39,1.12,-.02,.07,.2,{r:[0,0,-d*.2],seg:6});h.ball(0xffc9a8,d*.34,.86,.07,.09,{s:[.8,1.4,.5],line:false});}for(const x of [-.12,0,.12])h.box(0x8f4e2c,x,.86,.18,.05,.05,.3,{r:[.75,0,0],line:false});
 scarf(b.k,DEEP,.93,.31);for(let i=0;i<7;i++)b.k.cone(LEAF,.17+(i%3-1)*.06,.55-.05*(i%2),.38,.025,.2,{r:[.3,0,(i-3)*.2+3.14],line:false,seg:4});
 const t=b.k.part('tail',0,.32,-.34);t.ball(0xcb7a45,0,.12,-.16,.27);t.ball(0xcb7a45,0,.48,-.36,.36);t.ball(0xe39a5f,0,.92,-.4,.42);t.ball(0xcb7a45,0,1.32,-.28,.37);t.ball(0xe39a5f,0,1.5,.0,.25);for(const [y,z,r] of [[.5,-.62,.2],[.95,-.7,.24],[1.38,-.52,.2]])t.ball(0xffe9c8,0,y,z,r,{s:[.5,1.2,.6],line:false});
 b.k.ball(0xc98d4f,0,.5,.52,.17,{s:[1,1.15,1]});b.k.dome(0x7a5236,0,.58,.52,.2,{s:[1,.75,1]});b.k.cyl(0x7a5236,0,.75,.52,.025,.025,.09,{line:false});b.arms.forEach((a,i)=>{a.root.rotation.x=-.8;a.root.userData.base=-.8;a.root.rotation.z=(i?-1:1)*.5;});return b.k;},
()=>{ // 모루 토끼: 멜빵바지와 당근 바구니, 한쪽 귀가 접힘
 const b=body({fur:0xf5ead9,belly:0xffffff,foot:0xf5ead9}),h=b.head;face(h,.38,.49,.2,{muzzle:0xffffff,nose:0xe88b93});for(const d of [-1,1])h.box(0xffffff,d*.03,.19,.6,.055,.08,.03,{line:false});
 h.ball(0xf5ead9,-.22,1.14,-.05,.17,{s:[.85,2.5,.6],r:[0,0,.12]});h.ball(0xf7b9bd,-.225,1.14,.03,.1,{s:[.75,2.8,.45],r:[0,0,.12],line:false});h.ball(0xf5ead9,.24,.98,-.05,.17,{s:[.85,1.6,.6],r:[0,0,-.2]});h.ball(0xf5ead9,.43,1.16,.06,.16,{s:[1.75,.85,.6],r:[0,0,-.5]});h.ball(0xf7b9bd,.46,1.12,.15,.09,{s:[1.7,.75,.4],r:[0,0,-.5],line:false});
 b.k.ball(0x5b8fc4,0,.42,0,.45,{s:[1,.68,.95]});b.k.box(0x5b8fc4,0,.68,.34,.42,.32,.12,{r:[-.18,0,0]});for(const d of [-1,1]){b.k.rope(0x5b8fc4,[[d*.17,.8,.36],[d*.27,.95,.12],[d*.2,.8,-.32]],.045);b.k.ball(GOLD,d*.17,.8,.42,.045);}b.k.box(0x477aad,0,.62,.42,.22,.14,.04,{r:[-.18,0,0],line:false});b.k.ball(0xffffff,0,.42,-.45,.17);
 const a=b.arms[1];a.root.rotation.x=-.5;a.root.userData.base=-.5;a.turn(0xc99a5c,[[0,0],[.18,0],[.25,.22],[0,.22]],.2,-.62,.1);a.ring(0xa9784f,.2,-.4,.1,.2,.025,{arc:3.14});for(const [x,z,r] of [[.12,.12,.2],[.26,.06,-.25],[.2,.2,0]]){a.cone(0xf0913f,x,-.36,z,.075,.3,{r:[3.14,0,r]});a.cone(LEAF,x,-.17,z,.06,.18,{line:false,seg:5});}return b.k;},
()=>{ // 밤톨 부엉이: 별 잠모자와 작은 등불
 const b=body({fur:0x9a6d4d,belly:0xf4dcb6,foot:0xefa24a,head:.56,wide:.46,sleeve:0x7b5238,hand:0x7b5238}),h=b.head;for(const d of [-1,1]){h.ball(0xf9e8c8,d*.23,.42,.36,.28,{s:[1,1,.5]});h.ball(INK,d*.2,.43,.52,.12,{s:[1,1.1,.5],line:false,seg:12});h.ball(0xffffff,d*.2-.035,.48,.575,.04,{line:false});h.cone(0x7b5238,d*.42,.86,.05,.15,.42,{r:[0,0,-d*.5],seg:7});}h.cone(0xefa24a,0,.3,.6,.09,.2,{r:[2.4,0,0]});
 h.dome(0x5560a4,0,.66,-.06,.5,{s:[1,.75,1]});h.ring(0xf6f0ff,0,.68,-.06,.49,.085,{r:[1.57,0,0]});h.rope(0x5560a4,[[0,.95,-.08],[.25,1.18,-.1],[.55,1.05,-.05],[.68,.78,0]],.13);h.cut(0xffe08a,star(.17,.5),.07,.7,.64,.03);h.cut(0xffe08a,star(.1,.5),.03,-.12,.87,.34,{r:[-.6,0,0],line:false});
 for(let j=0;j<3;j++)for(let i=0;i<3-j%2;i++)b.k.ball(0xc99567,(i-(2-j%2)/2)*.19,.68-j*.16,.42-.02*j,.07,{s:[1,.7,.4],line:false});for(const d of [-1,1]){const w=b.arms[d<0?0:1];w.ball(0x7b5238,d*.06,-.2,-.05,.22,{s:[.6,1.5,1]});}
 const a=b.arms[1];a.root.rotation.x=-.9;a.root.userData.base=-.9;a.box(0x6a4a3a,.12,-.36,.28,.2,.04,.2,{r:[.9,0,0]});a.ball(0xffe28a,.12,-.27,.4,.13,{glow:true});a.ring(0x6a4a3a,.12,-.27,.4,.15,.022,{r:[.9,0,0],line:false});a.ring(0x6a4a3a,.12,-.27,.4,.15,.022,{r:[.9,1.57,0],line:false});b.k.part('tail',0,.32,-.4).ball(0x7b5238,0,0,-.08,.2,{s:[1,.5,1.3]});return b.k;},
()=>{ // 포니 여우: 단풍잎 모자와 풀빛 망토
 const b=body({fur:0xe8854a,belly:0xfff0dc,foot:0x6b3f30,hand:0x6b3f30,wide:.38}),h=b.head;h.ball(0xfff0dc,0,.24,.26,.38,{s:[1.25,.7,.85],line:false});h.ball(0xfff0dc,0,.25,.5,.18,{s:[1,.7,1.1]});h.ball(INK,0,.31,.69,.065);for(const d of [-1,1]){h.rope(INK,[[d*.13,.44,.52],[d*.21,.5,.51],[d*.29,.44,.47]],.022,{line:false});h.ball(0xf59a9a,d*.35,.3,.4,.075,{s:[1,.6,.4],line:false});h.cone(0xe8854a,d*.34,.98,-.02,.21,.5,{r:[0,0,-d*.22],seg:8});h.cone(0x6b3f30,d*.375,1.12,-.02,.115,.23,{r:[0,0,-d*.22],seg:8,line:false});h.cone(0xffd9b4,d*.33,.93,.11,.12,.32,{r:[-.1,0,-d*.22],seg:6,line:false});}
 h.cut(0xd9573f,maple(.34),.07,0,.98,.12,{r:[-.65,0,.25]});h.cyl(0x8b4a2f,.02,1.04,-.15,.022,.022,.2,{r:[-.65,0,0],line:false});
 b.k.turn(0x5f9a6a,[[.58,.26],[.55,.5],[.46,.78],[.3,.97],[.2,1.02]],0,0,-.05,{seg:18});b.k.ring(0x4b8056,0,.95,-.02,.27,.075,{r:[1.57,0,0]});b.k.ball(GOLD,0,.88,.28,.075);for(let i=0;i<8;i++){const a=i*.785;b.k.cut(i%2?0x7fb069:0x4b8056,petal(.11,.26),.03,Math.sin(a)*.54,.52,Math.cos(a)*.54-.05,{r:[2.85,a,0],line:false});}
 const t=b.k.part('tail',0,.3,-.36);t.ball(0xe8854a,0,.06,-.22,.23,{s:[1,.9,1.5]});t.ball(0xe8854a,0,.26,-.54,.32,{s:[1,1.1,1.1]});t.ball(0xe8854a,0,.62,-.68,.29);t.ball(0xfff6e8,0,.9,-.64,.21,{s:[1,1.3,1]});return b.k;},
()=>{ // 둥실 곰: 소풍 앞치마, 꿀단지, 머리에 앉은 벌
 const b=body({fur:0xa5744f,belly:0xe9c69a,wide:.52,tall:.54,foot:0x8d5f3f}),h=b.head;for(const d of [-1,1]){h.ball(0xa5744f,d*.38,.84,-.02,.19,{s:[1,1,.65]});h.ball(0xe9c69a,d*.38,.84,.07,.11,{s:[1,1,.5],line:false});}h.ball(0xf2d8b0,0,.25,.46,.21,{s:[1.15,.8,.75]});h.ball(INK,0,.34,.63,.075,{s:[1.35,.85,.7],line:false});face(h,.44,.49,.21,{mouth:false});h.ring(INK,0,.24,.62,.06,.014,{arc:3.14,r:[0,0,3.14],line:false});
 h.ball(GOLD,.1,1.05,.05,.11,{s:[1.25,1,1]});h.box(INK,.1,1.05,.05,.05,.21,.21,{line:false});for(const d of [-1,1])h.ball(0xeaf7fa,.1,1.18,.05+d*.09,.09,{s:[.8,.35,1.1],r:[d*.5,0,0]});
 b.k.box(0xfff6e8,0,.56,.45,.58,.55,.07,{r:[-.05,0,0]});for(let i=0;i<4;i++)for(let j=0;j<3;j++)if((i+j)%2===0)b.k.box(0xe5705f,-.21+i*.14,.4+j*.16,.5-j*.004,.14,.16,.03,{r:[-.05,0,0],line:false});b.k.ring(0xe5705f,0,.92,.05,.34,.05,{r:[1.3,0,0]});for(const d of [-1,1])b.k.ball(0xe5705f,d*.12,.52,-.5,.13,{s:[1,.7,.5],r:[0,0,d*.4]});
 const a=b.arms[0];a.root.rotation.x=-.95;a.root.userData.base=-.95;a.turn(0xd9973f,[[0,0],[.13,0],[.19,.12],[.15,.27],[0,.27]],-.04,-.36,.32,{r:[.95,0,0]});a.ball(0xffcf4d,-.04,-.21,.53,.14,{s:[1,.5,1],r:[.95,0,0],line:false});b.k.part('tail',0,.42,-.5).ball(0x8d5f3f,0,0,0,.13);return b.k;},
()=>{ // 솜결 양: 여행 가방과 말아 쥔 지도
 const b=body({fur:0xfffaf0,belly:0xfffaf0,wide:.44,foot:0x6b5650,hand:0x6b5650}),h=b.head;
 for(let i=0;i<16;i++){const a=i*2.4,y=1-2*(i+.5)/16,r=Math.sqrt(1-y*y);b.k.ball(i%3?0xfffaf0:0xf3ead9,Math.cos(a)*r*.42,.56+y*.4,Math.sin(a)*r*.4,.2,{line:i%2===0});}
 h.ball(0xe9cdb3,0,.32,.12,.44,{s:[1.02,.95,.95]});face(h,.36,.51,.18,{nose:0x9b6a5a});for(let i=0;i<9;i++){const a=i*.698;h.ball(0xfffaf0,Math.cos(a)*.38,.74+(i%2)*.06,-.06+Math.sin(a)*.32,.23,{line:i%2===0});}h.ball(0xfffaf0,0,.93,-.04,.3);h.ball(0xfffaf0,0,.62,-.34,.4);for(const d of [-1,1]){h.ball(0xe9cdb3,d*.52,.42,.02,.17,{s:[1.5,.65,.6],r:[0,0,-d*.35]});h.ring(0xc9a77b,d*.4,.72,.12,.12,.05,{r:[0,.6*d,0],arc:4.6});}
 b.k.rope(0x9a6644,[[-.3,.98,.1],[.0,.78,.56],[.42,.5,.34]],.04);b.k.box(0xb8794c,.5,.4,.16,.2,.34,.42);b.k.box(0x9a6644,.61,.48,.16,.05,.18,.44,{line:false});b.k.ball(GOLD,.65,.4,.16,.04);
 const a=b.arms[0];a.root.rotation.x=-.6;a.root.userData.base=-.6;a.cyl(0xffe9b8,-.13,-.3,.15,.075,.075,.55,{r:[.6,0,.5]});a.cyl(0xd9584f,-.13,-.3,.15,.085,.085,.09,{r:[.6,0,.5],line:false});return b.k;},
()=>{ // 누리 고양이: 줄무늬 스웨터와 실뭉치
 const b=body({fur:0x8fb3b5,belly:0xf4f1e4,foot:0xf4f1e4,sleeve:0xe88a5f,hand:0xf4f1e4}),h=b.head;h.ball(0xf4f1e4,0,.22,.3,.3,{s:[1.15,.65,.85],line:false});face(h,.4,.49,.21,{nose:0xe88b93});for(const d of [-1,1]){h.cone(0x8fb3b5,d*.35,.92,0,.2,.4,{r:[0,0,-d*.28],seg:7});h.cone(0xf7b9bd,d*.345,.88,.09,.11,.25,{r:[-.1,0,-d*.28],seg:6,line:false});for(const y of [.22,.3])h.box(INK,d*.5,y,.38,.26,.014,.014,{r:[0,d*.4,d*(y-.26)*2],line:false});}for(const x of [-.13,0,.13])h.box(0x5f8588,x,.88,.16,.055,.04,.26,{r:[.75,0,0],line:false});
 b.k.ball(0xe88a5f,0,.6,0,.455,{s:[1,.85,.93]});for(const [y,r] of [[.46,.44],[.64,.455],[.82,.37]])b.k.ring(0xfff0d8,0,y,0,r,.035,{r:[1.57,0,0],s:[1,.93,1],line:false});b.k.ring(0xe88a5f,0,.94,0,.26,.08,{r:[1.57,0,0]});
 const t=b.k.part('tail',.05,.34,-.36);t.rope(0x8fb3b5,[[0,0,0],[.12,.05,-.35],[.3,.45,-.5],[.2,.85,-.42],[.0,.92,-.38]],.095);t.ball(0x5f8588,0,.92,-.38,.11);
 b.k.ball(0xf4c552,-.56,.22,.42,.22);for(let i=0;i<4;i++)b.k.ring(0xd99f35,-.56,.22,.42,.222,.018,{r:[i*.8,i,0],line:false});b.k.rope(0xf4c552,[[-.4,.08,.55],[-.15,.03,.68],[.1,.03,.58],[.3,.03,.7]],.026,{line:false});const a=b.arms[1];a.root.rotation.z=2.3;a.root.userData.wave=true;return b.k;},
()=>{ // 방울 개구리: 연잎 모자와 목에 건 방울, 작은 기타
 const b=body({fur:0x8dc26f,belly:0xf6f3c4,foot:0x6fa556,head:.5}),h=b.head;for(const d of [-1,1]){h.ball(0x8dc26f,d*.29,.82,.14,.19);h.ball(0xffffff,d*.29,.85,.26,.13,{line:false});h.ball(INK,d*.28,.86,.345,.075,{s:[1,1.1,.6],line:false});h.ball(0xffffff,d*.28-.02,.895,.39,.025,{line:false});h.ball(0xf59a9a,d*.38,.33,.36,.085,{s:[1,.6,.4],line:false});}h.rope(0x4f7d40,[[-.26,.33,.44],[-.13,.24,.5],[0,.215,.515],[.13,.24,.5],[.26,.33,.44]],.02,{line:false});
 h.cone(0x5f9a5a,0,1.08,-.08,.66,.24,{seg:14,r:[-.12,0,0]});h.cyl(DEEP,.02,1.26,-.1,.025,.035,.2,{r:[0,0,-.4]});h.ball(0xf79ab4,-.32,1.1,.2,.1);h.ball(0xffd7e2,-.22,1.14,.26,.08);
 b.k.ring(0xd9584f,0,.93,0,.29,.05,{r:[1.57,0,0]});b.k.ball(GOLD,0,.83,.35,.12);b.k.ball(INK,0,.77,.45,.025);b.k.ball(0xc98a4c,-.13,.45,.46,.2,{s:[1,1.05,.42]});b.k.ball(0xd9a066,.05,.56,.47,.14,{s:[1,1,.5]});b.k.ball(INK,-.1,.47,.555,.055,{s:[1,1,.3],line:false});b.k.cyl(0x7a5236,.3,.7,.45,.035,.035,.45,{r:[0,0,-.95]});b.arms.forEach((a,i)=>{a.root.rotation.x=-.75;a.root.userData.base=-.75;a.root.userData.strum=!i;});return b.k;},
()=>{ // 단비 생쥐: 노란 비옷과 버섯 우산
 const b=body({fur:0xbcaac4,belly:0xfff0f2,foot:0xe5705f,sleeve:0xf6c94e,hand:0xf7c9c9,wide:.38,head:.48}),h=b.head;h.ball(0xf6c94e,0,.38,-.1,.56,{s:[1.02,1,.9]});h.ball(0xbcaac4,0,.32,.1,.45,{s:[1.02,.95,.95]});face(h,.36,.5,.18,{muzzle:0xfff0f2});h.ball(0xe88b93,0,.27,.62,.06);for(const d of [-1,1]){h.ball(0xbcaac4,d*.48,.82,-.06,.31,{s:[1,1,.35]});h.ball(0xf7c0c8,d*.48,.82,.03,.21,{s:[1,1,.3],line:false});for(const y of [.2,.27])h.box(INK,d*.42,y,.42,.22,.012,.012,{r:[0,d*.4,d*(y-.23)*2],line:false});}
 b.k.turn(0xf6c94e,[[.52,.26],[.45,.5],[.3,.95],[0,1]],0,0,0,{seg:18});b.k.ring(0xd9a72f,0,.28,0,.51,.035,{r:[1.57,0,0],line:false});for(const y of [.45,.64,.82])b.k.ball(0x6b5650,0,y,.5-(y-.3)*.32,.04);b.legs.forEach(l=>l.cyl(0xe5705f,0,-.02,.0,.14,.13,.24));
 b.k.part('tail',.0,.3,-.4).rope(0xf7c0c8,[[0,0,0],[.15,-.05,-.3],[.4,.1,-.42],[.42,.36,-.4]],.04);
 const a=b.arms[1];a.root.rotation.z=.5;a.cyl(0xfff6e8,.24,.28,.12,.035,.045,1.35,{r:[0,0,-.12]});a.dome(0xdf6b60,.32,.92,.12,.6,{s:[1,.62,1],r:[0,0,-.12]});a.cyl(0xfff1d2,.32,.9,.12,.57,.4,.08,{r:[0,0,-.12],line:false});for(let i=0;i<6;i++)a.ball(0xfff1d2,.34+Math.cos(i*1.05)*.36,1.13+(i%2)*.04,.12+Math.sin(i*1.05)*.36,.08,{s:[1,.45,1],line:false});return b.k;}
];
export function guestModel(i:number){const k=make[i]?.()??new Kit(),g=k.done();g.name='guest-'+i;return g;}
/** 걷기·숨쉬기·꼬리 흔들기. 저장된 자세(base)에서 조금씩만 움직여요. */
export function animateGuest(g:T.Object3D,time:number,walking:boolean,cheer=0){
 for(const o of g.children){const n=o.name,d=/R$/.test(n)?1:-1;if(!n)continue;
  if(n==='head'){o.rotation.z=Math.sin(time*1.7)*.05;o.rotation.y=walking?0:Math.sin(time*.8)*.18;o.position.y=(o.userData.y??=o.position.y)+Math.sin(time*(walking?9:2.2))*.02;}
  else if(n.startsWith('leg')){o.rotation.x=walking?Math.sin(time*9)*d*.6:0;}
  else if(n.startsWith('arm')){const base=o.userData.base??0;o.rotation.x=base+(walking&&!base?-Math.sin(time*9)*d*.5:0)-(o.userData.strum?Math.sin(time*8)*.12:0);if(o.userData.wave)o.rotation.z=2.3+Math.sin(time*6)*.25;if(cheer>0&&!base&&!o.userData.wave)o.rotation.x-=cheer*2.4;}
  else if(n==='tail'){o.rotation.y=Math.sin(time*(walking?7:2.6))*.22;}
  else if(n.startsWith('wing')){o.rotation.y=d*(.25+Math.sin(time*(walking?16:7))*.42);}
  else if(n.startsWith('chick')){o.position.y=Math.abs(Math.sin(time*(walking?9:3)+d))*.09;o.rotation.z=Math.sin(time*6+d)*.06;}
 }
}
