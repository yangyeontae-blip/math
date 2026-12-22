import type {Save} from './rules';
import {availableHome,layoutError,type HomeObject} from './homestead';
import {farmDay} from './farm';

import {extras,themes,guests} from './home-collection';
export * from './home-collection';
/** 부탁 바구니: 오늘의 부탁에 모자란 물건을 빌려준 기록. left는 아직 안 놓은 개수, uids는 정원에 놓은 빌린 물건이에요. */
export interface Loan {day:number;kind:number;left:number;uids:number[]}
export interface Plus {loan?:Loan;owned:number[];objects:HomeObject[];seen:number[];day:number;done:number;paint:number[]}
export const emptyPlus=():Plus=>({owned:extras.map(()=>0),objects:[],seen:[],day:-1,done:-1,paint:[-1,-1,-1]});
export const plus=(s:Save)=>s.homePlus??=emptyPlus();
export const gardenObjects=(s:Save)=>s.homestead.objects.concat(s.homePlus?.objects??[]);
export function cleanPlus(s:Save){
 const p=s.homePlus;if(p===undefined)return;
 const int=(v:number,min:number,max:number)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
 if(!p||Array.isArray(p)||!Array.isArray(p.owned)||p.owned.length!==48||!Array.from(p.owned).every(n=>int(n,0,240))||
 !Array.isArray(p.objects)||p.objects.length>60||!Array.isArray(p.paint)||p.paint.length!==3||!Array.from(p.paint).every(n=>int(n,-1,5))||
 !Array.isArray(p.seen)||p.seen.length>12||new Set(p.seen).size!==p.seen.length||!Array.from(p.seen).every(n=>int(n,0,11))||
 !int(p.day,-1,100000)||!int(p.done,-1,100000)){delete s.homePlus;return}
 p.owned.splice(36,12,...guests.map((_,i)=>Number(p.seen.includes(i))));
 // An older editor may have filled a square. Keep its original placement and return the extra to storage.
 const objects:HomeObject[]=[];
 for(const o of p.objects){
  if(!o||!int(o.uid,-60,-1)||!int(o.kind,24,71)||!int(o.rotation,0,3)||!int(o.column,0,11)||!int(o.row,0,11))continue;
  if(objects.some(x=>x.uid===o.uid)||objects.filter(x=>x.kind===o.kind).length>=p.owned[o.kind-24])continue;
  if(!layoutError([...s.homestead.objects,...objects,o])){
    const {uid,kind,column,row,rotation}=o;objects.push({uid,kind,column,row,rotation});
  }
 }
 const loan=cleanLoan(s,p.loan);
 s.homePlus={objects,owned:p.owned,seen:p.seen,day:p.day,done:p.done,paint:p.paint,...(loan?{loan}:{})};
}
/** 바구니 기록이 정원과 맞지 않으면 기록만 버려요. 놓인 물건은 그대로 둬요. */
function cleanLoan(s:Save,l:Loan|undefined):Loan|undefined{
 const int=(v:unknown,max:number)=>Number.isSafeInteger(v)&&Number(v)>=0&&Number(v)<=max;
 if(!l||typeof l!=='object'||!int(l.day,100000)||![3,6].includes(l.kind)||!int(l.left,60)||!Array.isArray(l.uids)||l.uids.length>60||new Set(l.uids).size!==l.uids.length)return;
 if(!Array.from(l.uids).every(uid=>s.homestead.objects.some(o=>o.uid===uid&&o.kind===l.kind))||s.homestead.owned[l.kind]-s.homestead.objects.filter(o=>o.kind===l.kind).length<l.left)return;
 return {day:l.day,kind:l.kind,left:l.left,uids:[...l.uids]};
}
/** 바구니에 남아 있는 빌린 물건 수. */
export const basketLeft=(s:Save,kind:number)=>s.homePlus?.loan?.kind===kind?s.homePlus.loan.left:0;
/** 빌린 것을 뺀 진짜 내 물건 수. */
export const ownHome=(s:Save,kind:number)=>kind>=24?s.homePlus?.owned[kind-24]??0:(s.homestead.owned[kind]??0)-(s.homePlus?.loan?.kind===kind?s.homePlus.loan.left+s.homePlus.loan.uids.length:0);
function giveBack(s:Save){
 const l=s.homePlus?.loan;if(!l)return 0;const n=l.left+l.uids.length;
 s.homestead.objects=s.homestead.objects.filter(o=>!l.uids.includes(o.uid));s.homestead.owned[l.kind]-=n;delete s.homePlus!.loan;return n;
}
/** 날이 바뀌었으면 어제 빌린 물건을 돌려줘요. 돌려준 개수를 알려 줘요. */
export const returnBasket=(s:Save,now:number)=>s.homePlus?.loan&&s.homePlus.loan.day!==farmDay(now)?giveBack(s):0;
/** 부탁이 열려 있으면 모자란 만큼 빌려주고, 해낸 뒤에는 바구니에 남은 것만 돌려받아요. 몇 번 불러도 부탁 개수보다 많이 빌려주지 않아요. */
export function syncBasket(s:Save,now:number){
 const p=plus(s);let returned=returnBasket(s,now);const q=daily(s,now);
 if(p.done===q.day||q.ok){const l=p.loan;if(l){s.homestead.owned[l.kind]-=l.left;l.left=0;if(!l.uids.length)delete p.loan;}return {returned,lent:0};}
 if(p.loan&&p.loan.kind!==q.kind)returned+=giveBack(s);
 const l=p.loan,left=l?.left??0,mine=availableHome(s,q.kind)-left;
 const lent=Math.max(0,Math.min(q.need-mine-(l?.uids.length??0)-left,240-s.homestead.owned[q.kind]));
 if(lent){s.homestead.owned[q.kind]+=lent;if(l)l.left+=lent;else p.loan={day:q.day,kind:q.kind,left:lent,uids:[]};}
 return {returned,lent};
}
export function visit(s:Save,now:number){
 const p=plus(s),day=farmDay(now);if(p.day>=day)return;
 const kinds=gardenObjects(s).map(o=>o.kind),count=(...ids:number[])=>kinds.filter(k=>ids.includes(k)).length;
 const form=(f:number)=>kinds.filter(k=>k>=24&&k<60&&k%6===f).length;
 const flowers=count(6,7,8,9);
 const likes=[count(12,17)+form(2)>=2,flowers>=3,(form(3)||s.room.furniture.includes(5))&&(form(1)||count(18)||s.room.furniture.includes(0)),
 count(10,11)>=2,count(0)>=3,count(19)+form(0)>=2,count(3,4)>=2&&count(5),count(14)&&flowers,count(18)&&count(21),form(4),count(1)&&count(12),count(9,24,25,26,27,28,29)];
 let id=likes.findIndex((yes,i)=>yes&&!p.seen.includes(i));
 if(id<0){const repeat=p.seen.find(i=>likes[i]);if(repeat===undefined)return;
  id=repeat;p.seen=p.seen.filter(n=>n!==id);
 }
 p.day=day;p.seen.push(id);p.owned[36+id]=1;return id;
}
export const completed=(s:Save)=>themes.map((_,i)=>!!s.homePlus&&s.homePlus.owned.slice(i*6,i*6+6).every(n=>n>0));
export function daily(s:Save,now:number){
 const day=farmDay(now),g=s.grade,mode=day%4;
 const n=g===1?2+mode:g===2?3:g===3?4:g+1;
 const fence=g>=3&&g<=4&&mode===0, rows=g===1||mode===2?1:mode===3? n: g===2?2:3;
 const width=mode===3?Math.min(n,5):n;
 const pieces=s.homestead.objects.filter(o=>fence?[3,4].includes(o.kind)&&o.rotation%2===0:o.kind===6);
 const cells=new Set(pieces.map(o=>o.row*12+o.column));
 const stride=fence?2:1;
 const ok=pieces.some(o=>o.column+width*stride<=12&&Array.from({length:width*rows},(_,i)=>cells.has((o.row+Math.floor(i/width))*12+o.column+i%width*stride)).every(Boolean));
 const need=width*rows;
 // 모양에 맞게 놓인 개수. 개수는 찼는데 흩어져 있으면 줄을 맞추라고 알려 줘요.
 const have=pieces.reduce((best,o)=>o.column+width*stride>12||o.row+rows>12?best:Math.max(best,Array.from({length:need},(_,i)=>cells.has((o.row+Math.floor(i/width))*12+o.column+i%width*stride)).filter(Boolean).length),Math.min(1,pieces.length));
 const scattered=!ok&&pieces.length>=need;
 // 부탁은 짧은 한 문장, 다 놓은 뒤에는 놓은 모양을 식으로 보여 줘요.
 const [task,math]=g===1?['딸기꽃밭 '+(n-1)+'개 옆에 1개를 더 놓아 볼까요?',(n-1)+' + 1 = '+n]:
  g>=5&&mode===0?['세로 3칸, 넓이 '+need+'칸인 딸기꽃밭을 만들어 볼까요?',width+' × 3 = '+need]:
  g===6&&mode===1?['딸기꽃밭을 가로와 세로가 7 대 3이 되게 놓아 볼까요?','7 : 3']:
  fence?['가로 울타리를 '+n+'개씩 3줄로 놓아 볼까요?',n+' × 3 = '+need]:
  mode===2?['딸기꽃밭으로 '+n+'m 길을 만들어 볼까요? 한 칸은 1m예요.','1m씩 '+n+'칸 = '+n+'m']:
  mode===1&&g>=3?['딸기꽃밭 '+need+'개를 '+rows+'줄로 똑같이 놓아 볼까요?',need+' ÷ '+rows+' = '+width]:
  ['딸기꽃밭을 가로 '+width+'칸, 세로 '+rows+'칸으로 놓아 볼까요?',width+' × '+rows+' = '+need];
 return {day,ok,task,math,have,need,scattered,kind:fence?3:6};
}
