// 2026-12-18 정답 영수증(서버 기준 순위 1단계): 게임이 실제로 보상을 준 정답·처치를 한 줄씩 적어 두었다가,
// 2분 30초마다 보내는 명예의 전당 보고에 함께 실어 보내요. 서버는 이 영수증으로 "이만큼 풀었으면 최대 몇 레벨·몇 베리"라는
// 천장을 계산해요(realtime/hall-ceiling.mjs). 게임 속 보상·저장(berry-forest-save-v1)은 하나도 바뀌지 않아요 — 영수증은 따로 된 키에 쌓여요.
import {Encounter,type Operation,type Question} from './rules';

export const RECEIPTS_KEY='berry-forest-receipts-v1';
/** 한 번 보고에 싣는 최대 영수증 수(150초에 이보다 많이 푸는 건 사람이 못 해요). 넘으면 다음 보고로 미뤄요. */
export const RECEIPT_BATCH_MAX=200;
/** 기기에 쌓아 두는 최대 수(서버가 옛 판이라 받아 주지 않을 때 저장 공간을 지키려고). 넘치면 오래된 것부터 버리고 서버와 번호를 다시 맞춰요. */
export const RECEIPT_STORE_MAX=3000;
const OPS:readonly Operation[]=['addition','subtraction','multiplication','division'];

/** 영수증 한 줄. t는 밀리초 시각(숲 서버 시각에 맞춘 기기 시계, burning.ts의 burningNow).
 * b: 사칙연산 대결 정답 — 문제 숫자 그대로(서버가 다시 채점) · u: 단원 문제 정답(지금은 속도·하루 상한으로만 확인)
 * h: 사냥터 처치(구역) · w: 제2세계 처치(지역, 보스 여부, 첫 승리 여부) · m: 몬스터·시합장 승리(몬스터 번호, 숲 단계, 시합장 여부) */
export type ReceiptItem=
 |{k:'b';q:[op:number,dividend:number,divisor:number,places:number];a:string;t:number}
 |{k:'u';u:string;t:number}
 |{k:'h';z:number;t:number}
 |{k:'w';r:number;b:0|1;f:0|1;t:number}
 |{k:'m';m:number;s:number;a:0|1;t:number};
export type ReceiptBatch={v:1;from:number;to:number;items:ReceiptItem[]};
/** 서버 답: ack=여기까지 받았어요(지워도 돼요), seq=번호가 안 맞아요(서버가 마지막으로 받은 번호). */
export type ReceiptReply={ack?:number;seq?:number};

const int=(v:unknown,min:number,max:number):v is number=>Number.isSafeInteger(v)&&(v as number)>=min&&(v as number)<=max;
const T_MAX=8.64e15;
export function validReceiptItem(v:unknown):v is ReceiptItem{
 const r=v as Record<string,unknown>;if(!r||typeof r!=='object'||!int(r.t,0,T_MAX))return false;
 switch(r.k){
  case 'b':{const q=r.q as unknown[];return Array.isArray(q)&&q.length===4&&int(q[0],0,3)&&int(q[1],0,1e6)&&int(q[2],0,1e6)&&int(q[3],0,4)&&typeof r.a==='string'&&r.a.length>=1&&r.a.length<=12;}
  case 'u':return typeof r.u==='string'&&/^[a-zA-Z]{1,24}$/.test(r.u);
  case 'h':return int(r.z,0,15);
  case 'w':return int(r.r,0,63)&&(r.b===0||r.b===1)&&(r.f===0||r.f===1);
  case 'm':return int(r.m,0,999)&&int(r.s,0,10)&&(r.a===0||r.a===1);
  default:return false;
 }
}
export function validReceiptBatch(v:unknown):v is ReceiptBatch{
 const b=v as ReceiptBatch;return !!b&&typeof b==='object'&&b.v===1&&int(b.from,1,1e12)&&int(b.to,b.from,1e12)&&Array.isArray(b.items)&&b.items.length>=1&&b.items.length<=RECEIPT_BATCH_MAX&&b.to-b.from+1===b.items.length&&b.items.every(validReceiptItem);
}

/** 대결 문제를 영수증 모양으로(문제 숫자만, 이름·학생 정보 없음). */
export function battleReceipt(q:Question,answer:string,t:number):ReceiptItem{return {k:'b',q:[Math.max(0,OPS.indexOf(q.operation??'division')),q.dividend,q.divisor,q.places?.[2]??0],a:answer,t};}
/** 서버가 다시 채점해요: 영수증 숫자로 문제를 되살리고(게임의 정답 규칙 그대로) 아이가 낸 답이 맞는지 봐요. */
export function gradeBattleReceipt(item:Extract<ReceiptItem,{k:'b'}>):boolean{
 const [opIndex,dividend,divisor,places]=item.q,operation=OPS[opIndex];if(!operation)return false;
 let answer:number,remainder=0;
 if(operation==='addition')answer=dividend+divisor;
 else if(operation==='subtraction'){answer=dividend-divisor;if(answer<0)return false;}
 else if(operation==='multiplication')answer=dividend*divisor;
 else{if(divisor<1)return false;answer=Math.floor(dividend/divisor);remainder=dividend%divisor;}
 const question:Question={dividend,divisor,answer,operation,...(remainder?{remainder}:{}),...(places?{places:[places,places,places] as const}:{})};
 const encounter=Object.create(Encounter.prototype) as Encounter;encounter.question=question;encounter.solved=false;
 return encounter.answer(item.a)==='correct';
}

// ---- 기기 쪽 보관(따로 된 키, 저장 파일과 무관) ----
type Store={id:string;base:number;items:ReceiptItem[]};
type Storage={getItem(k:string):string|null;setItem(k:string,v:string):void};
function read(storage:Storage,id:string):Store{
 try{const v=JSON.parse(storage.getItem(RECEIPTS_KEY)??'null') as Store;if(v&&v.id===id&&int(v.base,1,1e12)&&Array.isArray(v.items))return {id,base:v.base,items:v.items.filter(validReceiptItem)};}catch{/* 망가진 영수증은 새로 시작해요(게임 저장은 그대로). */}
 return {id,base:1,items:[]};
}
function write(storage:Storage,s:Store){try{storage.setItem(RECEIPTS_KEY,JSON.stringify(s));}catch{/* 저장 공간이 꽉 차도 게임은 멈추지 않아요. 순위만 늦게 올라가요. */}}
/** 보상을 준 바로 그 자리에서 한 줄 적어요. profileId가 바뀌면(다른 캐릭터) 새로 시작해요. */
export function recordReceipt(storage:Storage,profileId:string,item:ReceiptItem){
 if(!validReceiptItem(item))return;const s=read(storage,profileId);s.items.push(item);
 if(s.items.length>RECEIPT_STORE_MAX){const drop=s.items.length-RECEIPT_STORE_MAX;s.items.splice(0,drop);s.base+=drop;}
 write(storage,s);
}
/** 이번 보고에 실을 묶음(없으면 null). */
export function receiptBatch(storage:Storage,profileId:string):ReceiptBatch|null{
 const s=read(storage,profileId);if(!s.items.length)return null;const items=s.items.slice(0,RECEIPT_BATCH_MAX);
 return {v:1,from:s.base,to:s.base+items.length-1,items};
}
/** 서버 답을 반영해요: 받은 것은 지우고, 번호가 어긋났으면 서버 번호 다음부터 다시 매겨요(내용은 서버가 시각·간격으로 다시 확인해요). */
export function settleReceipts(storage:Storage,profileId:string,reply:ReceiptReply|undefined){
 if(!reply)return;const s=read(storage,profileId);
 if(int(reply.ack,0,1e12)){const n=Math.min(s.items.length,Math.max(0,reply.ack-s.base+1));if(n>0){s.items.splice(0,n);s.base+=n;}else if(reply.ack>=s.base+s.items.length){s.base=reply.ack+1;s.items=[];}write(storage,s);return;}
 if(int(reply.seq,0,1e12)){s.base=reply.seq+1;write(storage,s);}
}
