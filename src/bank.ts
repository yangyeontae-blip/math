import type {Save} from './rules';
import {DAY_MS,kstDay,isSchoolDay,depositEndsAt} from './school-days';
export {isSchoolDay,depositEndsAt};
export const BANK_DAY=DAY_MS,BANK_LIMIT=1000000;
export type Deposit={amount:number;startedAt:number;endsAt:number};
export type Savings={payment:number;paid:number;startedAt:number;lastPaidAt:number;endsAt:number;total?:number;days?:number[]};
export type BankSave={deposit:Deposit|null;savings:Savings|null};
export const emptyBank=():BankSave=>({deposit:null,savings:null});
const integer=(v:number,min=0,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
/** 적금은 학교 가는 날에 5번이에요. 공휴일이 끼어 평일이 4일인 주는 번수 5번은 그대로고 다음 학교 가는 날부터 이어서 넣어요. 다 넣으면 바로 찾을 수 있어요. */
export const SAVINGS_TOTAL=5;
export const bankDay=kstDay;
export const savingsTotal=(s:Pick<Savings,'total'>)=>s.total??SAVINGS_TOTAL;
export const bankPrincipal=(b:BankSave)=>(b.deposit?.amount??0)+(b.savings?(b.savings.payment*b.savings.paid):0);
const committed=(b:BankSave)=>(b.deposit?.amount??0)+(b.savings?b.savings.payment*savingsTotal(b.savings):0);
export function validBank(b:BankSave){if(!b)return false;const d=b.deposit,s=b.savings;
 return (d===null||!!d&&integer(d.amount,1,BANK_LIMIT)&&integer(d.startedAt)&&integer(d.endsAt)&&(d.endsAt===depositEndsAt(d.startedAt)||d.endsAt===d.startedAt+7*BANK_DAY))
 &&(s===null||!!s&&integer(s.payment,1,Math.floor(BANK_LIMIT/SAVINGS_TOTAL))&&integer(s.total??SAVINGS_TOTAL,1,SAVINGS_TOTAL)&&integer(s.paid,1,7)&&(s.days===undefined||Array.isArray(s.days)&&s.days.length<=SAVINGS_TOTAL+2&&s.days.every(x=>integer(x)))&&integer(s.startedAt)&&integer(s.lastPaidAt,s.startedAt)&&bankDay(s.lastPaidAt)-bankDay(s.startedAt)>=s.paid-1&&integer(s.endsAt)&&(s.paid>=savingsTotal(s)?integer(s.endsAt)&&s.endsAt>0:s.endsAt===0))&&bankPrincipal(b)<=BANK_LIMIT&&committed(b)<=BANK_LIMIT;}
function clock(now:number){if(!integer(now)||now>Number.MAX_SAFE_INTEGER-8*BANK_DAY)throw Error('은행 시간을 다시 확인해 주세요.');}
export function startBank(s:Save,kind:'deposit'|'savings',amount:number,now:number){clock(now);if(s.bank[kind])throw Error('이미 쓰고 있는 통장이 있어요. 먼저 확인해 주세요.');if(!integer(amount,1,kind==='deposit'?BANK_LIMIT:Math.floor(BANK_LIMIT/SAVINGS_TOTAL)))throw Error('맡길 베리를 확인해 주세요.');if(amount>s.berries)throw Error('베리가 모자라요.');if(committed(s.bank)+(kind==='deposit'?amount:amount*(kind==='savings'?SAVINGS_TOTAL:1))>BANK_LIMIT)throw Error('은행에는 앞으로 넣을 적금까지 합쳐 100만 베리까지 맡길 수 있어요.');
 if(kind==='savings'&&!isSchoolDay(now))throw Error('적금은 학교 가는 평일(월~금)에 시작해요.');if(kind==='deposit')s.bank.deposit={amount,startedAt:now,endsAt:depositEndsAt(now)};else s.bank.savings={payment:amount,paid:1,startedAt:now,lastPaidAt:now,endsAt:0,days:[bankDay(now)]};s.berries-=amount;
}
export function paySavings(s:Save,now:number){clock(now);const p=s.bank.savings;if(!p||p.paid>=savingsTotal(p))throw Error('더 넣을 적금이 없어요.');if(!isSchoolDay(now))throw Error('적금은 학교 가는 평일(월~금)에만 넣어요. 주말은 쉬어요.');if(bankDay(now)<=bankDay(p.lastPaidAt))throw Error('오늘은 이미 넣었어요. 내일 다시 와 주세요.');if(p.payment>s.berries)throw Error('베리가 모자라요. 못 낸 날에도 벌금은 없어요.');if(bankPrincipal(s.bank)+p.payment>BANK_LIMIT)throw Error('은행 보관 한도를 확인해 주세요.');s.berries-=p.payment;p.paid++;p.lastPaidAt=now;p.days=[...(p.days??[]),bankDay(now)].slice(-(SAVINGS_TOTAL+2));if(p.paid>=savingsTotal(p))p.endsAt=now;}
export function bankPayout(b:BankSave,kind:'deposit'|'savings',now:number){const p=b[kind];if(!p)return null;const principal=kind==='deposit'?(p as Deposit).amount:(p as Savings).payment*(p as Savings).paid,mature=p.endsAt>0&&now>=p.endsAt;return {principal,interest:mature?Math.floor(principal*(kind==='deposit'?3:5)/100):0,mature};}
export function withdrawBank(s:Save,kind:'deposit'|'savings',now:number,early=false){clock(now);const p=bankPayout(s.bank,kind,now);if(!p)throw Error('만든 통장이 없어요.');if(!p.mature&&!early)throw Error('아직 다 기다리지 않았어요.');const amount=p.principal+p.interest;if(s.berries+amount>1e9)throw Error('가진 베리를 조금 쓴 뒤 찾아 주세요.');s.berries+=amount;s.bank[kind]=null;return amount;}
