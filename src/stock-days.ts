import {shopNews,reasonText,type ReasonCode,type ReasonText,type ShopNews} from './market-news';
import type {MarketQuote,MarketSlot} from './stock-market';
import {validSlots} from './stock-market';

export const RANGES=[7,14,30] as const;
export type SlotStory={at:number;when:'아침'|'낮';change:number;price:number;news:ShopNews;reason:ReasonText|null};
export type DayBar={day:number;at:number;price:number;prev:number|null;change:number|null;slots:SlotStory[]};
const HOUR=3600000;
export const dayOf=(at:number)=>Math.floor((at+9*HOUR)/(24*HOUR));
/** '오늘 / 어제 / 그제 / 3일 전 …' for a bar that is `ago` days before today. */
export const dayLabel=(ago:number)=>ago===0?'오늘':ago===1?'어제':ago===2?'그제':`${ago}일 전`;
export const FALLBACK_REASON:ReasonText={cause:'그날 소식이 없었어요. 보통 움직임이에요.',basis:'이 날은 이유를 따로 적어 두지 않았어요.',lesson:'값은 매일 조금씩 오르내려요. 하루 값에 놀라지 않아도 괜찮아요.'};

/** Slots available to the chart: new server answers carry 62+ slots with reasons, old ones only the 14 history slots. */
export function quoteSlots(q:MarketQuote):MarketSlot[]{
 const source:MarketSlot[]=q.slots&&validSlots(q.slots)&&q.slots.length?q.slots:q.history.map(h=>({at:h.at,prices:h.prices}));
 const list=[...source].sort((a,b)=>a.at-b.at);
 const last=list.at(-1);
 if(q.serverTime!==undefined&&(!last||dayOf(last.at)<dayOf(q.serverTime)))list.push({at:q.serverTime,prices:q.prices});
 return list;
}

/** Daily closing bars for one shop, oldest first. Each bar remembers the price moves (and reasons) of its slots. */
export function dayBars(q:MarketQuote,id:number,range:number):DayBar[]{
 const slots=quoteSlots(q),byDay=new Map<number,{at:number;price:number;stories:SlotStory[]}>();
 slots.forEach((slot,i)=>{
  const day=dayOf(slot.at),entry=byDay.get(day)??{at:slot.at,price:slot.prices[id],stories:[]};
  entry.at=slot.at;entry.price=slot.prices[id];
  if(i>0){
   const change=slot.prices[id]-slots[i-1].prices[id],code=slot.why?.[id] as ReasonCode|undefined;
   const news=shopNews(id,change,slot.prices[id],slot.v?.[id]??0);
   entry.stories.push({at:slot.at,when:(slot.at+9*HOUR)%(24*HOUR)<12*HOUR?'아침':'낮',change,price:slot.prices[id],news,reason:code?reasonText(id,code,change):null});
  }
  byDay.set(day,entry);
 });
 const days=[...byDay.entries()].sort((a,b)=>a[0]-b[0]);
 const bars=days.map(([day,e],i)=>{const prev=i>0&&days[i-1][0]===day-1?days[i-1][1].price:null;return {day,at:e.at,price:e.price,prev,change:prev===null?null:e.price-prev,slots:e.stories};});
 return bars.slice(-Math.max(1,range));
}
/** Which way a bar moved, for color + shape. */
export const direction=(change:number|null)=>change===null||change===0?'flat':change>0?'rise':'fall';
