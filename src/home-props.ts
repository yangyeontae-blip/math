import {Kit,arch,crescent,heart,maple,petal,rand,star} from './home-kit';

/** 테마 물건 36종과 손님 선물 12종. 한 칸은 2, 앞은 +z예요. */
const WOOD=0xa9784f,CREAM=0xfff1d2,LEAF=0x7fb069,DEEP=0x4f8a55,GOLD=0xf4c552,WARM=0xffe084;
const BOOKS=[0xd9727a,0x6fb3a9,0xf0c560,0x9d84c4,0x86b86b,0xe79a5f];
/** 책 한 줄. 높이와 기울기가 조금씩 달라요. */
function books(k:Kit,x:number,y:number,z:number,width:number,seed:number,tall=.42){
 let at=x-width/2;for(let i=0;at<x+width/2-.1;i++){const w=.1+rand(seed+i)*.07,h=tall*(.72+rand(seed+i+9)*.28);k.box(BOOKS[(i+seed)%6],at+w/2,y+h/2,z,w,h,.3,{line:false,r:[0,0,i%5===4?-.16:0]});at+=w+.015;}
}
const spots=(k:Kit,x:number,y:number,z:number,r:number,flat:number,n=7)=>{for(let i=0;i<n;i++){const a=i*2.4+.4,u=i?.35+(i%3)*.17:0,d=Math.sin(u*1.5)*r;k.ball(CREAM,x+Math.cos(a)*d,y+Math.cos(u*1.5)*r*flat,z+Math.sin(a)*d,r*(.15-.02*(i%3)),{s:[1,.45,1],line:false,seg:8});}};
const cap=(k:Kit,c:number,x:number,y:number,z:number,r:number,flat=.62,n=7)=>{k.dome(c,x,y,z,r,{s:[1,flat,1]});k.cyl(CREAM,x,y-.02,z,r*.97,r*.62,.13,{line:false,seg:18});spots(k,x,y,z,r,flat,n);};
const tuft=(k:Kit,x:number,z:number,c=LEAF)=>{for(const d of [-1,0,1])k.cone(c,x+d*.09,.13,z,.05,.28,{r:[0,0,-d*.35],line:false,seg:5});};
const rose=(k:Kit,c:number,x:number,y:number,z:number,r:number)=>{for(let i=0;i<5;i++){const a=i*1.257;k.ball(c,x+Math.cos(a)*r*.55,y+Math.sin(a)*r*.55,z,r*.55,{s:[1,1,.6],line:i%2===0,seg:8});}k.ball(0xfff0b8,x,y,z+r*.3,r*.33,{line:false,seg:7});};
/** 두 줄과 앉는 판. 줄이 매달린 높이가 곧 회전축이에요. */
const seat=(k:Kit,x:number,y:number,rope:number,half=.62)=>{const s=k.part('swing',x,y,0);for(const d of [-1,1])s.cyl(rope,d*half,-(y-.72)/2,0,.035,.035,y-.72);s.root.userData.drop=-(y-.72);return s;};

const make:((k:Kit)=>void)[]=[
// ── 버섯 마을 ──
k=>{ // 버섯 등불: 구부정한 줄기 아래로 빛나는 갓
 k.rope(0xf6e6c6,[[-.12,0,0],[-.2,.6,0],[-.02,1.2,0],[.1,1.7,0]],.17);k.ball(WARM,.1,1.72,0,.4,{glow:true,s:[1,.55,1]});cap(k,0xdf6b60,.1,1.78,0,.78,.7);
 k.cyl(0xf6e6c6,.5,.2,.3,.08,.11,.4);cap(k,0xf0a35e,.5,.42,.3,.27,.7,4);k.cyl(0xf6e6c6,-.55,.13,.25,.06,.08,.26);cap(k,0xdf6b60,-.55,.28,.25,.2,.7,3);tuft(k,.2,.6);tuft(k,-.5,-.35);},
k=>{ // 꼬마버섯 의자: 방석 버섯 뒤로 버섯 삼 형제가 등받이
 k.cyl(0xf6e6c6,0,.25,.1,.34,.44,.5);k.ball(0xdf6b60,0,.58,.1,.76,{s:[1,.3,1]});spots(k,0,.6,.1,.76,.26,6);
 for(const [x,h,r,c] of [[-.46,1.08,.31,0xf0a35e],[.02,1.46,.4,0xdf6b60],[.5,1,.29,0xf0a35e]] as const){k.cyl(0xf6e6c6,x,h/2,-.55,.1,.14,h);cap(k,c,x,h,-.55,r,.75,4);}tuft(k,.7,.45);},
k=>{ // 버섯 연못: 이끼 돌과 키 다른 버섯이 둘러선 물가
 k.cyl(0x8cab6c,0,.09,0,.94,.98,.18);k.cyl(0x7fd0d4,0,.19,0,.76,.76,.05,{line:false,seg:22});k.ring(0xd9f4ee,.12,.225,.1,.34,.018,{r:[1.57,0,0],line:false});
 for(let i=0;i<9;i++){const a=i*.698+.2;k.ball(i%2?0xb9b49c:0x9cbf7a,Math.cos(a)*.84,.2,Math.sin(a)*.84,.17,{s:[1.2,.7,1],seg:7});}
 for(const [x,z,h,r,c] of [[-.66,-.5,.85,.36,0xdf6b60],[-.2,-.8,.52,.24,0xf0a35e],[.68,-.42,.5,.25,0xdf6b60]] as const){k.cyl(0xf6e6c6,x,h/2,z,.09,.12,h);cap(k,c,x,h,z,r,.7,4);}
 k.ball(0x8dbb63,.3,.24,.32,.17,{s:[1,.18,1],seg:8});},
k=>{ // 버섯집 책장: 통통한 줄기 속이 책꽂이
 k.turn(0xf6e6c6,[[0,0],[.74,0],[.8,.25],[.66,.9],[.6,1.5],[0,1.5]],0,0,-.05,{seg:18});k.cut(0x8b6147,arch(.98,1.32),.12,0,.12,.56);
 for(const y of [.2,.76]){k.box(0xc79a6a,0,y,.6,.92,.06,.3,{line:false});books(k,-.05,y+.03,.62,.76,y*10|0,.42);}
 cap(k,0xdf6b60,0,1.48,-.05,.98,.72,9);k.cyl(0x8b6147,.5,2.05,-.2,.1,.12,.42);k.ball(0xffffff,.55,2.36,-.2,.13,{line:false});tuft(k,-.78,.3);},
k=>{ // 버섯 그네: 키 큰 버섯 둘 사이 덩굴 그네
 for(const [x,h,r] of [[-1.42,2.5,.72],[1.42,2.72,.86]] as const){k.turn(0xf6e6c6,[[0,0],[.3,0],[.19,.6],[.16,h],[0,h]],x,0,0,{seg:10});cap(k,x<0?0xf0a35e:0xdf6b60,x,h-.05,0,r,.7,7);}
 k.rope(0x7a9a56,[[-1.4,2.3,0],[-.6,2.36,0],[.6,2.36,0],[1.4,2.3,0]],.08);for(let i=0;i<7;i++)k.ball(LEAF,-1.1+i*.37,2.35-(i%2)*.12,.08,.13,{s:[1,.5,.6],line:false});
 const s=seat(k,0,2.34,0x7a9a56);s.dome(0xdf6b60,0,-1.7,0,.72,{s:[1.15,.32,.62]});s.box(CREAM,0,-1.7,0,1.55,.1,.8);tuft(k,-1,.4);tuft(k,1.05,.4);},
k=>{ // 버섯갓 침대: 커다란 갓이 머리맡 지붕
 k.box(WOOD,.1,.28,0,3.3,.34,1.55);for(const [x,z] of [[-1.4,.6],[-1.4,-.6],[1.65,.6],[1.65,-.6]])k.ball(0xf6e6c6,x,.13,z,.17);
 k.box(CREAM,.1,.52,0,3.15,.28,1.42);k.box(0xdf6b60,.62,.66,0,2.15,.24,1.56);for(let i=0;i<9;i++)k.ball(CREAM,-.2+(i%5)*.42,.79,-.5+(i%3)*.5,.1,{s:[1,.25,1],line:false,seg:8});
 k.box(0xffd9a8,-.98,.76,0,.55,.22,1.05);k.cyl(0xf6e6c6,-1.55,1.05,0,.24,.34,2.1);cap(k,0xdf6b60,-1.1,1.98,0,1.18,.62,10);k.ball(WARM,-.7,1.78,.3,.12,{glow:true});},
// ── 바닷가 ──
k=>{ // 꼬마 등대
 k.ball(0xcab48c,0,.08,0,.72,{s:[1,.32,1]});k.ball(0xa9b0ad,.5,.13,.3,.22,{s:[1,.7,1]});k.ball(0xbfc4bd,-.48,.12,.36,.18,{s:[1,.7,1]});
 for(let i=0;i<4;i++)k.cyl(i%2?0xe5705f:0xfff7e8,0,.42+i*.36,0,.4-i*.045,.445-i*.045,.37);k.cyl(0x4c83a0,0,1.66,0,.42,.42,.1);k.cyl(WARM,0,1.88,0,.2,.2,.36,{glow:true,seg:10});
 for(let i=0;i<6;i++)k.cyl(0x4c83a0,Math.cos(i*1.047)*.26,1.88,Math.sin(i*1.047)*.26,.02,.02,.36,{line:false});k.cone(0xe5705f,0,2.24,0,.4,.38,{seg:14});k.ball(GOLD,0,2.46,0,.08);k.cut(0x8b6147,arch(.24,.44),.04,0,.24,.44,{line:false});},
k=>{ // 조개 의자: 부채꼴 조개 등받이와 진주
 k.cyl(0xf4dcb4,0,.18,.1,.62,.7,.36);k.ball(0xfff3ec,0,.45,.14,.7,{s:[1,.27,.9]});
 for(let i=-3;i<=3;i++){const a=i*.3;k.ball(i%2?0xffc9b8:0xf79f94,Math.sin(a)*.56,.66+Math.cos(a)*.52,-.42,.2,{s:[.9,2.9,.7],r:[-.12,0,-a],seg:10});}
 k.ball(0xf79f94,0,.5,-.4,.28);k.ball(0xfffdf6,.44,.72,.32,.13);k.cut(0xf0a24e,star(.2,.5),.07,-.6,.16,.62,{r:[-.9,.2,0]});},
k=>{ // 파도 웅덩이: 모래톱에 불가사리와 산호
 k.cyl(0xf1d9a6,0,.08,0,.96,1,.16);k.cyl(0xfffbf0,0,.17,0,.8,.8,.05,{line:false,seg:22});k.cyl(0x55bcd4,0,.19,0,.71,.71,.05,{line:false,seg:22});k.cyl(0x8adbe2,.08,.21,.06,.42,.42,.03,{line:false,seg:18});
 for(const [x,h] of [[-.52,.62],[-.36,.86],[-.2,.55]] as const){k.rope(0xf08a86,[[-.4,.1,-.6],[x,h*.6,-.62],[x-.05,h,-.6]],.07);k.ball(0xf08a86,x-.05,h,-.6,.1);}
 k.cut(0xf0a24e,star(.27,.5),.09,.6,.24,.5,{r:[-1.25,0,.4]});k.ball(0xfff3ec,.58,.28,-.5,.26,{s:[1,.45,.9]});k.ball(0xf79f94,.6,.45,-.64,.26,{s:[1,.8,.35],r:[-.4,0,0]});k.ball(0xfffdf6,.57,.4,-.44,.1);k.ball(0xbfc4bd,-.8,.2,.3,.16);},
k=>{ // 돛단배 책장: 세워 둔 배 속에 책이 가득
 k.box(0xcab48c,0,.08,0,1.5,.16,.8);const hull=()=>{const s=arch(1.3,1.95);return s;};k.cut(0x4c93b4,hull(),.6,0,.14,-.05);k.cut(0xfff7e8,arch(1.06,1.78),.1,0,.2,.25);
 for(const y of [.26,.8,1.3]){k.box(0xd9b98a,0,y,.35,1.04,.06,.3,{line:false});books(k,0,y+.03,.37,y>1.2?.5:.86,(y*10|0)+3,.38);}
 k.cyl(WOOD,0,2.32,-.05,.04,.05,.6);const sail=petal(.4,.55);k.cut(0xe5705f,sail,.05,.05,2.12,-.05,{r:[0,0,-.55]});k.ring(0xfff7e8,.55,1.78,.32,.18,.06);k.ring(0xe5705f,.55,1.78,.32,.18,.063,{arc:1.2,line:false});},
k=>{ // 파도 그네: 돛을 친 바닷가 기둥
 for(const d of [-1,1]){k.rope(0xd1b184,[[d*1.6,0,0],[d*1.45,1.2,0],[d*1.2,2.5,0]],.12);k.ball(0xf1d9a6,d*1.6,.06,0,.36,{s:[1,.35,1]});k.ring(0xfffdf0,d*1.38,1.65,0,.15,.03,{r:[1.3,0,0],line:false});}
 k.cyl(0xd1b184,0,2.45,0,.1,.1,2.9,{r:[0,0,1.57]});for(let i=0;i<6;i++)k.box(i%2?0xfff7e8:0x5bb4cd,-1.12+i*.45,2.62,.02,.46,.07,1.15,{r:[.18,0,0]});
 for(let i=0;i<6;i++)k.ball(i%2?0xfff7e8:0x5bb4cd,-1.12+i*.45,2.47,.6,.22,{s:[1,.6,.25],line:false});
 const s=seat(k,0,2.4,0xf5e7c9);s.ring(0xfff7e8,0,-1.68,0,.52,.17,{r:[1.57,0,0],s:[1.35,.9,1]});for(let i=0;i<4;i++){const a=i*1.57+.78;s.ball(0xe5705f,Math.cos(a)*.7,-1.68,Math.sin(a)*.47,.2,{line:false,seg:9});}s.cyl(0x5bb4cd,0,-1.68,0,.56,.56,.08,{line:false});},
k=>{ // 진주 침대: 활짝 열린 조개 침대
 for(let i=-4;i<=4;i++)k.ball(i%2?0xffc9b8:0xf79f94,.1+i*.38,.3,0,.36,{s:[.75,.75,2.35],seg:12});k.box(0xfff3ec,.15,.55,0,3.1,.26,1.4);
 for(let i=-3;i<=3;i++){const a=i*.31;k.ball(i%2?0xffe0d4:0xf79f94,-1.52,.95+Math.cos(a)*.52,Math.sin(a)*.72,.23,{s:[.7,2.9,.95],r:[a,0,.18],seg:10});}
 k.box(0x59b7d0,.72,.7,0,1.95,.22,1.52);for(let i=0;i<4;i++)k.rope(0xe6fbf8,[[-.1+i*.5,.83,-.7],[.05+i*.5,.83,-.3],[-.1+i*.5,.83,.1],[.05+i*.5,.83,.68]],.035,{line:false});
 k.ball(0xfffdf6,-.92,.86,.28,.27);k.ball(0xfff0f4,-.95,.84,-.3,.25);k.cut(0xf0a24e,star(.22,.5),.07,1.5,.86,.35,{r:[-1.57,0,.3]});},
// ── 별밤 ──
k=>{ // 달님 등불: 초승달 끝에 별 하나
 k.cyl(0x5b5798,0,.07,0,.5,.58,.14);k.cyl(0x5b5798,0,.5,0,.07,.1,.8);k.cut(0xffdf83,crescent(.78,.55),.2,-.02,1.5,0);
 k.cyl(0xe8e2ff,.33,1.78,.02,.015,.015,.45,{line:false});k.cut(WARM,star(.27,.52),.1,.33,1.45,.03,{glow:true});for(const [x,y] of [[-.42,.3],[.45,.22]])k.ball(0xffffff,x,y,.32,.05);
 k.ball(0xeae6ff,-.35,.14,.3,.2,{s:[1.3,.7,1]});k.ball(0xeae6ff,.32,.12,.36,.17,{s:[1.3,.7,1]});},
k=>{ // 초승달 의자: 달 속에 폭 앉기
 k.cut(0xffdf83,crescent(.95,.42),.95,.02,.98,0,{r:[0,-1.57,.0],s:[1,1,1]});k.ball(0x7a74bd,0,.42,.12,.5,{s:[1,.42,1]});k.cut(0xfff3c4,star(.3,.55),.12,0,.95,-.32,{r:[-.2,0,0]});
 for(const x of [-.55,.55])k.ball(0xeae6ff,x,.13,.1,.24,{s:[1,.6,1.5]});},
k=>{ // 별 연못: 밤하늘이 담긴 별 모양 물
 k.cut(0xe6d9ff,star(1.04,.62),.18,0,.1,0,{r:[-1.57,0,0]});k.cut(0x3f4a94,star(.86,.62),.06,0,.21,0,{r:[-1.57,0,0],line:false});k.ball(0x6a78c8,.05,.235,.1,.36,{s:[1,.03,.8],line:false});
 for(const [x,z,r] of [[-.25,.12,.17],[.3,-.12,.13],[.08,.42,.1],[0,-.5,.1]] as const)k.cut(WARM,star(r,.5),.03,x,.27,z,{glow:true,r:[-1.57,0,x*3]});
 k.cut(0xffdf83,crescent(.4,.5),.12,-.62,.52,-.62,{r:[0,.4,0]});},
k=>{ // 천문대 책장: 돔 지붕에서 망원경이 쏙
 k.cyl(0x5b5798,0,.85,0,.78,.84,1.7,{seg:8,r:[0,.39,0]});k.cut(0x2f3468,arch(.98,1.42),.1,0,.14,.72);
 for(const y of [.2,.78]){k.box(0xc9b7f0,0,y,.78,.92,.06,.28,{line:false});books(k,0,y+.03,.8,.78,(y*10|0)+1,.44);}k.cyl(0xffdf83,0,1.74,0,.86,.86,.1);
 k.dome(0xb8b2e6,0,1.78,0,.8,{s:[1,.85,1]});k.box(0x2f3468,.18,2.12,.4,.24,.6,.5,{r:[-.6,0,0],line:false});k.cyl(0xf6e8c8,.18,2.35,.72,.13,.17,.95,{r:[1.0,0,0]});k.cyl(GOLD,.18,2.6,1.1,.19,.19,.1,{r:[1.0,0,0]});
 for(const [x,y] of [[-.4,2.12],[-.12,2.35],[-.5,1.95]])k.ball(0xfff3c4,x,y,.53,.05);},
k=>{ // 달 그네: 커다란 초승달 끝에 매달린 별 그네
 for(const [x,z,r] of [[-.95,0,.52],[-.35,.22,.42],[-1.5,.12,.36],[-.4,-.25,.4],[.15,0,.32]] as const)k.ball(0xeae6ff,x,.2,z,r,{s:[1.1,.62,1]});
 k.cut(0xffdf83,crescent(1.55,.56),.36,-.18,1.72,0,{seg:14,r:[0,0,-.12]});for(const [x,y] of [[-1.42,1.7],[-1.25,2.45],[-1.1,1]])k.ball(0xf3c65c,x,y,.2,.13,{s:[1,1,.3],line:false});
 const s=seat(k,.92,2.72,0xf4efff,.5);s.cut(0xfff0a8,star(.72,.55),.16,0,-2,0,{r:[-1.57,0,0]});s.ball(0x7a74bd,0,-1.9,0,.36,{s:[1.1,.3,.9]});s.cyl(0xf4efff,0,-.02,0,.04,.04,1.02,{r:[0,0,1.57]});
 k.ball(0xffffff,1.5,.5,-.3,.06);k.cut(WARM,star(.14,.5),.05,1.55,1.4,-.2,{glow:true});k.cut(WARM,star(.1,.5),.05,.2,.95,-.4,{glow:true});},
k=>{ // 별밤 침대: 구름 위의 이불과 달 머리판
 for(let i=0;i<8;i++)k.ball(i%2?0xeae6ff:0xf9f6ff,-1.5+(i%4)*1,.27,i<4?.42:-.42,.46,{s:[1.35,.62,1]});k.box(0xfff8ea,.1,.55,0,3.1,.26,1.4);k.box(0x4b4f9e,.68,.7,0,2.05,.24,1.54);
 for(let i=0;i<7;i++)k.cut(0xffdf83,star(.12+.03*(i%2),.5),.03,-.12+(i%4)*.5,.83,-.45+(i%3)*.45,{r:[-1.57,0,i],line:false});
 k.cut(0xffdf83,crescent(.85,.5),.18,-1.62,1.2,0,{r:[0,1.57,0]});k.ball(0xd9d2ff,-.98,.8,0,.36,{s:[.75,.45,1.5]});k.rope(0xe8e2ff,[[1.6,.5,.6],[1.75,1.2,.62],[1.55,1.75,.6]],.035,{line:false});k.cut(WARM,star(.22,.5),.08,1.5,1.85,.6,{glow:true});},
// ── 과자집 ──
k=>{ // 막대사탕 등: 소용돌이 사탕
 k.ball(0x8a5b43,0,.07,0,.62,{s:[1,.3,1]});for(let i=0;i<8;i++)k.cyl(i%2?0xffffff:0xe96f86,0,.24+i*.17,0,.085,.085,.18,{line:i%2===0});
 k.cyl(0xffb9c8,0,1.86,0,.62,.62,.2,{r:[1.57,0,0],seg:26});for(const z of [.12,-.12]){const p:[number,number,number][]=[];for(let i=0;i<=22;i++){const a=i*.62,r=.04+i*.0235;p.push([Math.cos(a)*r,1.86+Math.sin(a)*r,z]);}k.rope(0xfffbe6,p,.05,{glow:true});}
 for(const d of [-1,1])k.cone(0x9fd8cf,d*.2,1.12,.05,.17,.32,{r:[0,0,d*1.57]});k.ball(0x9fd8cf,0,1.12,.06,.1);for(const [x,z,c] of [[-.4,.3,0xf4c552],[.42,.22,0x9fd8cf],[.1,.48,0xe96f86]])k.ball(c,x,.2,z,.11);},
k=>{ // 마카롱 의자: 폭신한 마카롱과 하트 비스킷
 for(let i=0;i<9;i++){const a=i*.698;k.ball(0xfff6dc,Math.cos(a)*.6,.4,.08+Math.sin(a)*.6,.16,{line:false});}k.ball(0xf6a5b8,0,.2,.08,.76,{s:[1,.3,1]});k.ball(0xf6a5b8,0,.6,.08,.76,{s:[1,.3,1]});
 k.cut(0xe0a868,heart(.6),.16,0,1.28,-.55);k.cut(0xfff6dc,heart(.42),.08,0,1.3,-.44,{line:false});for(let i=0;i<6;i++)k.ball([0xe96f86,0x9fd8cf,0xf4c552][i%3],-.22+(i%3)*.22,1.2+(i>2?.22:0),-.38,.05);},
k=>{ // 도넛 연못: 분홍 설탕 도넛에 우유
 k.ring(0xd9a066,0,.2,0,.7,.27,{r:[1.57,0,0],seg:28});k.ring(0xf495ae,0,.27,0,.7,.245,{r:[1.57,0,0],seg:28,line:false});k.cyl(0xfffaf0,0,.24,0,.5,.5,.06,{line:false,seg:20});k.cyl(0xbfeae4,0,.27,0,.4,.4,.03,{line:false,seg:18});
 for(let i=0;i<20;i++){const a=i*.98,r=.6+rand(i)*.22;k.cyl([0xf4c552,0x7fcfc6,0xffffff,0xb596dc][i%4],Math.cos(a)*r,.52-Math.abs(r-.7)*.35,Math.sin(a)*r,.028,.028,.15,{r:[1.57,0,i*1.3],line:false});}
 k.ball(0xe0586e,.14,.34,.05,.14);k.cyl(LEAF,.16,.5,.05,.015,.015,.16,{r:[0,0,-.3],line:false});},
k=>{ // 과자집 책장: 생강빵 집에 웨하스 책
 const house=arch(.1,.1);void house;k.box(0xc98a55,0,.8,-.05,1.42,1.6,.7);k.box(0x8a5b43,0,.78,.27,1.14,1.36,.12);for(const y of [.16,.8]){k.box(0xffe2b4,0,y,.34,1.12,.07,.32,{line:false});books(k,0,y+.04,.36,.92,(y*10|0)+4,.46);}
 for(const d of [-1,1]){k.box(0xf6a5b8,d*.46,1.92,-.05,1.18,.16,.94,{r:[0,0,-d*.68]});for(let i=0;i<4;i++)k.ball(0xfffaf0,d*(.18+i*.24),2.1-i*.195,.44,.12,{line:i%2===0});}
 k.cut(0xc98a55,petal(.72,.75),.5,0,1.5,-.05,{line:false});k.ball(0xe0586e,0,2.42,.1,.17);k.ball(0xf4c552,0,1.86,.45,.12);for(const x of [-.62,.62])for(let i=0;i<4;i++)k.ball(i%2?0x9fd8cf:0xf4c552,x,.3+i*.36,.33,.075);},
k=>{ // 지팡이 그네: 줄무늬 지팡이 사탕 두 개
 for(const d of [-1,1]){for(let i=0;i<11;i++)k.cyl(i%2?0xffffff:0xe96f86,d*1.55,.12+i*.21,0,.14,.14,.215,{seg:10});for(let i=0;i<7;i++){const a=i*.45+.22,x=d*(1.12+Math.cos(a)*.43),y=2.38+Math.sin(a)*.43;k.cyl(i%2?0xe96f86:0xffffff,x,y,0,.14,.14,.215,{r:[0,0,d*a],seg:10});}k.ball(0x8a5b43,d*1.55,.05,0,.38,{s:[1,.35,1]});}
 k.cyl(0xe0a868,0,2.36,0,.09,.09,1.7,{r:[0,0,1.57]});for(const d of [-1,1])k.cone(0x9fd8cf,d*.2,2.44,.12,.18,.36,{r:[0,0,d*1.57]});k.ball(0x7fcfc6,0,2.44,.14,.12);
 const s=seat(k,0,2.34,0x8a5b43,.55);s.box(0xe9b56f,0,-1.68,0,1.5,.2,.82);for(let i=-2;i<=2;i++)s.box(0xc98a4c,i*.27,-1.57,0,.05,.04,.72,{line:false});for(const z of [-.2,.12])s.box(0xc98a4c,0,-1.57,z,1.36,.04,.05,{line:false});s.ball(0xfffaf0,.1,-1.52,.05,.22,{s:[1.3,.35,1],line:false});},
k=>{ // 케이크 침대: 층층 케이크에 크림과 딸기
 k.box(0xf3cf8c,.1,.2,0,3.35,.3,1.58);k.box(0xfffaf0,.1,.4,0,3.4,.14,1.62);k.box(0xf3cf8c,.1,.58,0,3.3,.24,1.54);k.box(0xf6a5b8,.7,.78,0,2.1,.2,1.64);
 for(let i=0;i<6;i++)k.ball(0xf6a5b8,-.2+i*.37,.62-(i%2)*.09,.8,.17,{s:[1,1.35,.45],line:false});for(let i=0;i<6;i++)k.ball(0xfffaf0,-.15+i*.36,.92,-.52,.15,{line:i%2===0});
 k.box(0xfffaf0,-.98,.82,0,.62,.24,1.2);for(const z of [-.5,0,.5]){k.ball(0xfffaf0,1.68,.98,z,.2);k.cone(0xe0586e,1.68,1.24,z,.16,.3);k.ball(LEAF,1.68,1.1,z,.12,{s:[1,.3,1],line:false});}
 for(let i=0;i<5;i++)k.box(i%2?0xe0a868:0xc98a55,-1.66,.82,-.64+i*.32,.2,1.35-.12*Math.abs(i-2),.3);},
// ── 겨울 오두막 ──
k=>{ // 눈사람 등불
 k.ball(0xfdfdff,0,.42,0,.52,{s:[1,.92,1]});k.ball(0xfdfdff,0,1.12,0,.38);k.ball(0x4a3a35,-.13,1.2,.34,.045);k.ball(0x4a3a35,.13,1.2,.34,.045);k.cone(0xf0913f,0,1.09,.46,.06,.26,{r:[1.57,0,0]});for(const d of [-1,1])k.ball(0xf7b6b6,d*.24,1.05,.3,.07,{s:[1,.7,.4],line:false});
 k.ring(0xd0605e,0,.84,0,.3,.09,{r:[1.57,0,0]});k.box(0xd0605e,.2,.62,.4,.15,.42,.07,{r:[-.15,0,.12]});k.dome(0x5d8fb5,0,1.32,0,.37,{s:[1,1,1]});k.ring(0xfdfdff,0,1.34,0,.35,.075,{r:[1.57,0,0]});k.ball(0xfdfdff,0,1.74,0,.12);
 k.rope(0x8b6147,[[.4,.62,.05],[.66,.8,.1],[.76,1.1,.1]],.04);k.cyl(0x8b6147,.76,1.1,.1,.17,.17,.05);k.ball(WARM,.76,.9,.1,.16,{glow:true});k.cyl(0x8b6147,.76,.72,.1,.15,.17,.05);k.rope(0x8b6147,[[-.42,.55,0],[-.72,.85,.05]],.04);},
k=>{ // 썰매 의자: 휜 날과 털 담요
 for(const d of [-1,1]){k.rope(0xb85b4e,[[d*.56,.55,.95],[d*.56,.16,.8],[d*.56,.08,.1],[d*.56,.1,-.75]],.07);for(const z of [-.45,.35])k.cyl(WOOD,d*.52,.27,z,.05,.05,.4);}
 k.box(WOOD,0,.5,-.02,1.28,.13,1.3);k.box(WOOD,0,1.0,-.62,1.28,.95,.13,{r:[-.14,0,0]});k.box(0xfdfdff,0,.62,.05,1.1,.18,1.12);k.box(0x5d8fb5,.0,.7,.12,.62,.1,1.2);for(const z of [-.2,.2,.55])k.box(0xfdfdff,0,.76,z,.62,.02,.08,{line:false});
 k.cut(0xfdfdff,star(.22,.35,6),.05,0,1.12,-.5,{r:[-.14,0,0],line:false});for(let i=0;i<4;i++)k.ball(0xfdfdff,-.5+i*.33,1.46,-.68,.16,{s:[1.1,.6,.9]});},
k=>{ // 얼음 연못: 스케이트 자국과 꼬마 전나무
 for(let i=0;i<10;i++){const a=i*.628;k.ball(0xfdfdff,Math.cos(a)*.86,.1,Math.sin(a)*.86,.17+.04*(i%3),{s:[1.1,.75,1],seg:9});}k.cyl(0x9fd8ee,0,.15,0,.8,.82,.14,{line:false,seg:22});k.cyl(0xcdeef8,.06,.225,-.05,.52,.52,.02,{line:false,seg:18});
 k.ring(0xffffff,-.1,.25,.1,.26,.014,{r:[1.57,0,0],arc:4.4,line:false});k.ring(0xffffff,.22,.25,-.1,.2,.014,{r:[1.57,0,2],arc:4,line:false});
 k.cone(0x5f947b,-.62,.58,-.55,.32,.62);k.cone(0x6fa589,-.62,.92,-.55,.24,.5);k.ball(0xfdfdff,-.62,1.18,-.55,.09);k.box(0xd0605e,.46,.36,.42,.16,.22,.3);k.box(0xfdfdff,.46,.5,.36,.2,.09,.2);k.box(0xc8d3da,.46,.245,.44,.04,.05,.42,{line:false});},
k=>{ // 통나무 책장: 눈 덮인 오두막
 for(let i=0;i<5;i++)for(const d of [-1,1])k.cyl(i%2?0xa9784f:0xb98a5e,d*.68,.18+i*.33,0,.16,.16,.85,{r:[1.57,0,0],seg:10});k.box(0x7a5640,0,.85,-.2,1.3,1.66,.3);
 for(const y of [.1,.64,1.16]){k.box(0xd9b68a,0,y,.12,1.24,.08,.56,{line:false});books(k,y>1?.12:-.05,y+.04,.2,y>1?.6:.86,(y*10|0)+2,.4);}k.ball(WARM,-.4,1.34,.24,.12,{glow:true});
 for(const d of [-1,1]){k.box(0x8b5f45,d*.48,1.98,0,1.22,.12,1.05,{r:[0,0,-d*.62]});k.box(0xfdfdff,d*.46,2.09,0,1.18,.17,1.1,{r:[0,0,-d*.62]});}for(let i=0;i<5;i++)k.cone(0xdff3fa,-.8+i*.4,1.6+.32*(1-Math.abs(i-2)/2),.56,.05,.26,{r:[3.14,0,0],line:false});k.cut(0xa9784f,petal(.66,.68),.6,0,1.66,-.05,{line:false});k.ball(0xfdfdff,0,2.46,0,.2,{s:[1.2,.7,2]});},
k=>{ // 눈나무 그네: 눈 쌓인 전나무 두 그루
 for(const d of [-1,1]){k.cyl(0x8b6147,d*1.42,.35,0,.14,.18,.7);for(let i=0;i<4;i++){k.cone(i%2?0x6fa589:0x5f947b,d*1.42,.95+i*.52,0,.72-i*.14,.8,{seg:9});k.cone(0xfdfdff,d*1.42,1.14+i*.52,0,.42-i*.085,.44,{seg:9,line:false});}k.cut(WARM,star(.17,.5),.08,d*1.42,3.05,0,{glow:true});}
 k.cyl(0xa9784f,0,2.32,0,.11,.11,2.5,{r:[0,0,1.57]});k.box(0xfdfdff,0,2.45,0,1.9,.1,.22);for(let i=0;i<7;i++)k.ball([0xd0605e,WARM,0x5d8fb5][i%3],-.9+i*.3,2.2-Math.sin(i/6*3.14)*.16,.14,.07,{glow:i%3===1});
 const s=seat(k,0,2.3,0xe8d8bd);s.box(0xa9784f,0,-1.66,0,1.6,.13,.8);s.box(0xd0605e,0,-1.55,0,1.4,.12,.76);for(let i=-2;i<=2;i++)s.box(0xfdfdff,i*.28,-1.48,0,.07,.02,.74,{line:false});},
k=>{ // 얼음집 침대: 이글루 속 조각 이불
 k.box(0xa9784f,.2,.26,0,3.2,.32,1.5);for(const x of [1.72])for(const z of [-.6,.6])k.cyl(0x8b6147,x,.5,z,.13,.13,1);k.cyl(0xb98a5e,1.72,.82,0,.1,.1,1.3,{r:[1.57,0,0]});k.box(0xfdfdff,.2,.5,0,3.05,.24,1.36);
 for(let i=0;i<5;i++)for(let j=0;j<3;j++)k.box([0x5d8fb5,0xfdfdff,0xd0605e][(i+j)%3],-.02+i*.38,.66,-.5+j*.5,.38,.16,.5,{line:false});k.box(0x5d8fb5,.74,.6,0,2,.16,1.56);
 k.dome(0xe2f4fb,-1.02,.18,0,.98,{s:[.86,1.55,.98]});for(const y of [.55,.98,1.36])k.ring(0xb7dcea,-1.02,y,0,.98*Math.sqrt(Math.max(.1,1-((y-.18)/1.52)**2)),.028,{r:[1.57,0,0],s:[.86,.98,1],line:false});
 k.cut(0x5c7f99,arch(1.1,1.02),.1,-.23,.36,0,{r:[0,1.57,0]});k.ring(0xfdfdff,-.17,.98,0,.57,.1,{r:[0,1.57,0],arc:3.14});k.ball(0xfdfdff,-.3,.74,0,.3,{s:[.8,.5,1.4]});},
// ── 꽃 정원 ──
k=>{ // 방울꽃 등: 휜 줄기에 종 모양 꽃 세 송이
 k.rope(DEEP,[[-.35,0,0],[-.45,.9,0],[-.2,1.8,0],[.35,2.05,0],[.7,1.75,0]],.07);for(const [x,y,r] of [[-.02,1.62,.26],[.38,1.72,.29],[.7,1.44,.25]] as const){k.turn(0xfdf6ff,[[r*1.12,0],[r*.8,r*.3],[r*.55,r],[.02,r*1.15]],x,y-r*.7,0,{seg:12});k.ball(WARM,x,y-r*.62,0,r*.62,{glow:true});k.cyl(DEEP,x,y+r*.65,0,.02,.02,.2,{line:false});}
 k.cut(LEAF,petal(.32,1.25),.05,-.3,.02,.12,{r:[.35,0,.55]});k.cut(0x93c178,petal(.28,1),.05,-.4,.02,-.1,{r:[-.2,.3,-.7]});k.ball(0x9b7653,-.35,.05,0,.42,{s:[1,.25,1]});},
k=>{ // 튤립 의자: 꽃잎에 포옥
 k.cyl(DEEP,0,.18,0,.13,.17,.36);for(const a of [.6,2.5,4.4])k.cut(LEAF,petal(.24,.72),.05,Math.sin(a)*.1,.06,Math.cos(a)*.1,{r:[1.15,a,0]});
 for(let i=0;i<5;i++){const a=Math.PI+(i-2)*.78,back=i===2;k.ball(i%2?0xf27d95:0xfa9fb0,Math.sin(a)*.52,back?1.02:.82,Math.cos(a)*.52,.42,{s:[1,back?1.75:1.3,.34],r:[-.12*Math.cos(a),a,0]});}
 k.ball(0xf27d95,0,.48,.05,.62,{s:[1,.42,1]});k.ball(0xffe08a,0,.7,.1,.42,{s:[1,.3,1]});},
k=>{ // 연꽃 연못: 넓은 잎과 분홍 연꽃
 k.cyl(0xb9a98a,0,.09,0,.95,.99,.18);k.cyl(0x6fc4bb,0,.2,0,.82,.82,.05,{line:false,seg:22});
 for(const [x,z,r] of [[-.36,.3,.32],[.44,.38,.24],[.42,-.36,.3],[-.44,-.42,.22]] as const){k.cyl(LEAF,x,.24,z,r,r,.05,{seg:14});k.cone(0x6fc4bb,x+r*.6,.27,z,r*.42,.02,{line:false,seg:3,r:[0,1.57,0]});}
 for(const [x,y,z,z1] of [[-.32,.3,.26,1],[.42,.28,-.36,.74]] as const)for(let j=0;j<2;j++)for(let i=0;i<6-j;i++){const a=i*Math.PI*2/(6-j)+j*.5;k.ball(j?0xffd7e2:0xf79ab4,x+Math.cos(a)*(.19-j*.08)*z1,y+(.1+j*.08)*z1,z+Math.sin(a)*(.19-j*.08)*z1,.14*z1,{s:[.65,1.35,.65],r:[Math.sin(a)*.5,0,-Math.cos(a)*.5],line:j===0,seg:8});}
 k.ball(GOLD,-.32,.46,.26,.08);k.rope(DEEP,[[.7,.1,.1],[.76,.7,.12]],.03,{line:false});k.ball(0x8b6147,.76,.76,.12,.08,{s:[1,2,1]});},
k=>{ // 꽃선반 책장: 사다리 선반에 책과 화분
 for(const d of [-1,1]){k.box(0xc99a6a,d*.7,.98,.2,.11,2.05,.11,{r:[-.2,0,0]});k.box(0xc99a6a,d*.7,.98,-.22,.11,2.05,.11,{r:[.2,0,0]});}
 for(const [y,w] of [[.3,.95],[.9,.74],[1.5,.54]] as const)k.box(0xe5bf8c,0,y,0,1.56,.09,w);books(k,-.3,.35,.15,.7,3,.42);books(k,.25,.95,.1,.74,7,.42);
 for(const [x,y,c] of [[.45,.35,0xf27d95],[-.45,.95,0xffd76b],[-.35,1.55,0xb99be0],[.35,1.55,0xf27d95]]){k.cyl(0xd08a62,x,y+.13,.1,.16,.12,.26);k.ball(LEAF,x,y+.32,.1,.18,{s:[1,.7,1]});rose(k,c,x,y+.5,.16,.16);}
 for(let i=0;i<11;i++){const a=i/10*Math.PI;k.ball(i%2?LEAF:DEEP,Math.cos(a)*.76,1.95+Math.sin(a)*.32,0,.15,{s:[1,.7,.7],line:i%2===0});if(i%3===1)rose(k,0xfa9fb0,Math.cos(a)*.76,2+Math.sin(a)*.32,.1,.13);}},
k=>{ // 장미 그네: 덩굴장미 둥근 틀
 k.ring(0x93694c,0,1.45,0,1.46,.1,{arc:Math.PI*1.36,r:[0,0,-.565],seg:30});for(const d of [-1,1])k.ball(0x9b7653,d*1.24,.07,0,.4,{s:[1,.3,1]});for(const d of [-1,1])k.cyl(0x93694c,d*1.25,.36,0,.1,.12,.72);
 for(let i=0;i<25;i++){const a=-.5+i/24*4.14,r=1.46+(i%2?.09:-.07);k.ball(i%2?LEAF:DEEP,Math.cos(a)*r,1.45+Math.sin(a)*r,(i%3-1)*.1,.2,{s:[1,.7,.8],line:i%2===0,seg:8});}
 for(let i=0;i<9;i++){const a=-.3+i/8*3.74;rose(k,[0xf27d95,0xfff0f2,0xfa9fb0][i%3],Math.cos(a)*1.5,1.45+Math.sin(a)*1.5,.2,.2);}
 const s=seat(k,0,2.76,0x7fa463,.56);s.box(0xe5bf8c,0,-2.1,0,1.5,.14,.76);s.ball(0xfa9fb0,0,-1.98,0,.6,{s:[1.05,.25,.55]});for(const d of [-1,1])rose(s,0xf27d95,d*.56,-1.35,.05,.13);},
k=>{ // 꽃잎 침대: 해님꽃 머리판과 잎사귀 배
 k.ball(DEEP,.1,.34,0,1.72,{s:[1,.23,.52],seg:18});k.ball(LEAF,.1,.45,0,1.6,{s:[1,.18,.49],seg:18});k.box(0xfffaf0,.12,.62,0,2.85,.22,1.2);
 for(let i=0;i<5;i++)k.ball([0xf27d95,0xfa9fb0,0xffd0d8][i%3],.18+i*.4,.76,0,.4,{s:[.85,.32,1.75-.1*i]});
 for(let i=0;i<12;i++){const a=i*Math.PI/6;k.ball(i%2?0xffd25e:0xffe08a,-1.62,1.15+Math.sin(a)*.6,Math.cos(a)*.6,.27,{s:[.4,.62,1.25],r:[-a,0,0],line:i%2===0,seg:8});}k.ball(0x9a6644,-1.55,1.15,0,.42,{s:[.4,1,1]});for(const z of [-.13,.13])k.ball(0x3f2c26,-1.36,1.2,z,.045);k.ring(0x3f2c26,-1.36,1.1,0,.11,.018,{r:[0,1.57,3.14],arc:3.14,line:false});
 k.ball(0xfff0f2,-.95,.82,0,.32,{s:[.8,.5,1.5]});for(const d of [-1,1])k.rope(LEAF,[[1.6,.5,d*.3],[1.95,.8,d*.4],[1.85,1.1,d*.5]],.04,{line:false});},
// ── 손님 선물 ──
k=>{ // 물결: 종이배가 뜬 물그릇
 k.turn(0x5aa9bd,[[0,0],[.42,0],[.36,.15],[.72,.52],[.62,.52],[0,.4]],0,0,0);k.cyl(0x9fe0e6,0,.46,0,.62,.6,.05,{line:false});const b=k.part('bob',0,.62,0);b.cone(0xfffdf0,0,.3,0,.3,.62,{seg:4,s:[1,1,.4]});b.box(0xf4c552,0,-.02,0,.78,.16,.32);b.ball(0xe5705f,0,.64,0,.07);},
k=>{ // 꽃잎: 빙글빙글 꽃 바람개비
 k.cyl(0xfffaf0,0,.6,0,.05,.06,1.2);k.ball(LEAF,0,.06,0,.4,{s:[1,.3,1]});const p=k.part('pinwheel',0,1.25,.1);for(let i=0;i<6;i++)p.cut([0xf7a4c4,0xc9a4e6][i%2],petal(.3,.62),.05,0,0,0,{r:[.25,0,i*1.047]});p.ball(0xffe08a,0,0,.1,.14);},
k=>{ // 책갈피: 리본 꽂힌 책 탑
 for(const [y,c,r] of [[.14,0x6fb3a9,.1],[.38,0xd9727a,-.18],[.62,0xf0c560,.22]]){k.box(c,0,y,0,1.1,.22,.82,{r:[0,r,0]});k.box(0xfff8e6,.05,y,.03,1.06,.14,.8,{r:[0,r,0],line:false});}k.box(0x9d84c4,.2,.52,.48,.16,.6,.04,{r:[-.1,.22,0]});k.ball(0xaf805b,-.12,.86,0,.2);k.ball(0xffedd2,-.12,.84,.12,.12);for(const d of [-1,1])k.ring(0x4a3a35,-.12+d*.07,.88,.21,.055,.012,{line:false});},
k=>{ // 솔방울
 k.ball(0x9b7653,0,.06,0,.5,{s:[1,.25,1]});for(let j=0;j<6;j++)for(let i=0;i<8-j;i++){const n=8-j,a=i*Math.PI*2/n+j*.4,r=.46-j*.075;k.ball(j%2?0xb07b50:0x966341,Math.cos(a)*r,.3+j*.2,Math.sin(a)*r,.17,{s:[1,.6,1],r:[Math.sin(a)*.5,0,-Math.cos(a)*.5],seg:7});}k.ball(0xb07b50,0,1.5,0,.12);for(const d of [-1,1])for(let i=0;i<4;i++)k.cone(DEEP,d*(.2+i*.1),1.5,-.02,.04,.5,{r:[0,0,-d*(.7+i*.25)],line:false,seg:5});},
k=>{ // 당근 텃밭 상자
 k.box(0xc99a6a,0,.2,0,1.4,.4,.95);k.box(0x7a5640,0,.38,0,1.24,.08,.8,{line:false});for(const [x,z,h] of [[-.4,.1,.42],[.05,-.12,.56],[.45,.14,.38]]){k.cone(0xf0913f,x,.4+h*.35,z,.19,h,{r:[3.14,0,0]});for(let i=0;i<4;i++)k.cut(LEAF,petal(.08,.5),.02,x,.42+h*.7,z,{r:[.3*Math.sin(i*1.57),i*1.57,.35*Math.cos(i*1.57)],line:false});}},
k=>{ // 달빛: 받침 위 둥근 달
 k.cyl(0x5b5798,0,.09,0,.4,.5,.18);k.cyl(0x5b5798,0,.32,0,.1,.18,.32);k.ball(0xfff2b8,0,.98,0,.56,{glow:true,seg:16});for(const [x,y,z,r] of [[-.2,1.15,.46,.12],[.22,.92,.5,.09],[-.02,.74,.5,.07]])k.ball(0xf1d280,x,y,z,r,{glow:true,s:[1,1,.4]});k.ring(0xb8b2e6,0,.98,0,.76,.035,{r:[1.2,.3,0]});},
k=>{ // 단풍: 낙엽 더미와 작은 갈퀴
 for(let i=0;i<24;i++){const a=i*2.4,r=.7*Math.sqrt(i/24);k.cut([0xe0693f,0xf0a24e,0xc94f3e,0xf4c552][i%4],maple(.27),.03,Math.cos(a)*r,.62-r*.65,Math.sin(a)*r,{r:[-1.3+Math.sin(a)*.5,0,i],line:i%2===0});}k.ball(0xd8743f,0,.05,0,.72,{s:[1,.6,1]});k.cyl(0xa9784f,.5,.85,-.1,.04,.04,1.5,{r:[0,0,-.35]});k.box(0x8b6147,.78,1.56,-.1,.42,.07,.07,{r:[0,0,-.35]});for(let i=0;i<4;i++)k.cyl(0x8b6147,.62+i*.12,1.7-i*.045,-.1,.018,.018,.24,{r:[0,0,-.35],line:false});},
k=>{ // 꿀방울: 꿀단지
 k.turn(0xe0a34d,[[0,0],[.42,0],[.6,.3],[.56,.7],[.4,.92],[.46,1.02],[0,1.02]],0,0,0);k.ball(0xffcf4d,0,1.02,0,.42,{s:[1,.3,1]});for(const [x,y] of [[-.22,.82],[.12,.7],[.32,.86]])k.ball(0xffcf4d,x,y,.42-Math.abs(x)*.2,.12,{s:[1,1.9,.6],line:false});k.cut(0xfff6dc,arch(.5,.36),.04,0,.24,.58,{r:[.05,0,0],line:false});k.cut(0xe0693f,heart(.1),.03,0,.4,.62,{line:false});k.cyl(0xa9784f,.2,1.35,0,.04,.04,.7,{r:[0,0,-.4]});const b=k.part('bob',-.62,1.35,.2);b.ball(0xffcf4d,0,0,0,.12,{s:[1.3,1,1]});b.box(0x4a3a35,.02,0,0,.05,.22,.2,{line:false});for(const d of [-1,1])b.ball(0xeaf7fa,0,.13,d*.08,.09,{s:[1,.4,1]});},
k=>{ // 구름: 폭신한 구름 방석
 for(const [x,y,z,r] of [[0,.42,0,.5],[-.5,.32,.05,.36],[.5,.32,.05,.38],[.1,.32,.42,.36],[-.12,.34,-.38,.38]])k.ball(0xfdfcff,x,y,z,r,{s:[1.05,.8,1]});for(const d of [-1,1]){k.ball(0x6d6a86,.05+d*.14,.44,.76,.035);k.ball(0xf7b6c4,.05+d*.27,.36,.74,.06,{s:[1,.6,.4],line:false});}k.ring(0x6d6a86,.05,.38,.775,.055,.014,{arc:3.14,r:[0,0,3.14],line:false});for(let i=0;i<3;i++)k.ball(0x9fd4ee,-.35+i*.35,.06,.5,.07,{s:[1,1.5,1]});},
k=>{ // 실뭉치
 k.ball(0x6fb3b8,0,.52,0,.52);for(let i=0;i<7;i++)k.ring(i%2?0x8fd0d2:0x549aa2,0,.52,0,.525,.032,{r:[i*.45,i*.9,0],line:false,seg:24});for(const d of [-1,1]){k.cyl(0xe5bf8c,d*.22,.98,-.05,.035,.035,1.2,{r:[0,0,-d*.6]});k.ball(0xe5705f,d*.56,1.47,-.05,.1);}k.rope(0x6fb3b8,[[.4,.12,.3],[.75,.05,.5],[.55,.05,.75],[.2,.05,.7]],.045);},
k=>{ // 연잎 우산
 k.rope(DEEP,[[0,0,0],[.06,.6,0],[0,1.25,0]],.055);k.cone(LEAF,0,1.36,0,.82,.34,{seg:16});for(let i=0;i<8;i++){const a=i*.785;k.rope(0xa9d48c,[[0,1.55,0],[Math.cos(a)*.75,1.22,Math.sin(a)*.75]],.018,{line:false});}for(const [x,z] of [[.3,.3],[-.35,.2]])k.ball(0xd4f3f5,x,1.44,z,.08);k.ball(0x7fd0d4,0,.05,0,.55,{s:[1,.14,1]});k.ball(0x88bd75,.38,.2,.25,.16,{s:[1.1,.85,1]});for(const d of [-1,1]){k.ball(0x88bd75,.38+d*.08,.35,.29,.06);k.ball(0x35302b,.38+d*.08,.36,.34,.03);}},
k=>{ // 이슬: 잎에 맺힌 구슬
 k.cut(LEAF,petal(.62,1.35),.07,-.2,.12,.55,{r:[-1.35,0,.2]});k.cut(0x93c178,petal(.4,.9),.06,.1,.08,.3,{r:[-1.2,0,-1.2]});const b=k.part('bob',0,.62,-.05);b.ball(0xbfe9f2,0,0,0,.36,{seg:16});b.ball(0xffffff,-.13,.15,.27,.08,{glow:true});b.ball(0xbfe9f2,0,.36,0,.12,{s:[1,1.8,1],line:false});k.ball(0xbfe9f2,.5,.22,.2,.13);k.ball(0xbfe9f2,-.5,.2,.35,.1);}
];
/** kind 24부터의 물건 모델. */
export function plusModel(kind:number){const k=new Kit();make[kind-24]?.(k);return k.done();}
