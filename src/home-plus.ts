import type {Save} from './rules';
import {layoutError,type HomeObject} from './homestead';
import {farmDay} from './farm';

import {extras,themes,guests} from './home-collection';
export * from './home-collection';
export interface Plus {owned:number[];objects:HomeObject[];seen:number[];day:number;done:number;paint:number[]}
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
 s.homePlus={objects,owned:p.owned,seen:p.seen,day:p.day,done:p.done,paint:p.paint};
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
 const task=g===1?'딸기꽃밭 '+(n-1)+'개 옆에 1개 더 놓아요':g>=5&&mode===0?'딸기꽃밭을 세로 3칸, 넓이 '+width*rows+'칸인 직사각형으로 놓아요':g===6&&mode===1?'딸기꽃밭을 가로와 세로의 비가 7 대 3이 되게 3줄로 놓아요':fence?'가로 울타리를 '+n+'개씩 3줄로 놓아요':mode===2?'한 칸은 1m예요. 딸기꽃밭 길을 가로 '+n+'m로 만들어요':mode===1&&g>=3?'딸기꽃밭 '+width*rows+'개를 '+rows+'줄에 똑같이 나눠요':'딸기꽃밭을 가로 '+width+'칸, 세로 '+rows+'칸의 직사각형으로 놓아요';
 return {day,ok,task:task+' · 빈틈없이 왼쪽 끝을 맞춰요.'};
}
