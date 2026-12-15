import type { Save } from './rules';
import {REASON_CODES,type ShopNews,type ReasonCode} from './market-news';
export const STOCKS = [
  {name:'숲속 빵집',icon:'🥐',art:'bakery-v1.webp',mascot:'bakery-mascot-v1.webp',vision:'숲의 친구들이 따뜻한 빵으로 든든한 하루를 시작하게 할래요.',character:'단골이 꾸준히 찾아와 변화가 작은 가게',min:90,max:110},
  {name:'무지개 꽃가게',icon:'🌷',art:'flowers-v1.webp',mascot:'flowers-mascot-v1.webp',vision:'빈터마다 꽃을 피워 친구들이 쉬어 가는 숲을 만들래요.',character:'작은 성장을 쌓고 때로는 쉬어 가는 가게',min:70,max:130},
  {name:'별빛 모험용품점',icon:'🎒',art:'adventure-v1.webp',mascot:'adventure-mascot-v1.webp',vision:'튼튼한 가방과 밝은 등불로 안전한 모험을 도울래요.',character:'탐험의 성공과 어려움에 따라 크게 움직이는 가게',min:40,max:160},
] as const;
export type MarketSave = {holdings:{quantity:number;cost:number}[];realized:number};
export type MarketHistory={at:number;prices:number[];news?:ShopNews[]};
/** One 9am/1pm price slot with the model rule (why) and news variant (v) behind each shop's move. Both are absent in old server answers. */
export type MarketSlot={at:number;prices:number[];why?:ReasonCode[];v?:number[]};
export type MarketQuote = {slot:number;serverTime?:number;nextAt:number;prices:number[];news?:ShopNews[];history:MarketHistory[];slots?:MarketSlot[];paper?:{issuedAt:number;news:ShopNews[];previous:MarketHistory}};
export const emptyMarket = ():MarketSave=>({holdings:STOCKS.map(()=>({quantity:0,cost:0})),realized:0});
export function validMarket(m:MarketSave){return !!m&&Array.isArray(m.holdings)&&m.holdings.length===3&&m.holdings.every(h=>h&&Number.isSafeInteger(h.quantity)&&h.quantity>=0&&h.quantity<=25000&&Number.isSafeInteger(h.cost)&&h.cost>=0&&(h.quantity===0?h.cost===0:h.cost>0))&&m.holdings.reduce((a,h)=>a+h.cost,0)<=1000000&&Number.isSafeInteger(m.realized)&&Math.abs(m.realized)<=1e12;}
export function validQuote(q:MarketQuote):boolean{return !!q&&Number.isSafeInteger(q.slot)&&Number.isSafeInteger(q.nextAt)&&Array.isArray(q.prices)&&q.prices.length===3&&q.prices.every((p,i)=>Number.isInteger(p)&&p>=STOCKS[i].min&&p<=STOCKS[i].max)&&Array.isArray(q.history)&&q.history.length<=14&&q.history.every(h=>Number.isSafeInteger(h.at)&&h.prices?.length===3&&h.prices.every((p,i)=>Number.isInteger(p)&&p>=STOCKS[i].min&&p<=STOCKS[i].max))&&(q.slots===undefined||validSlots(q.slots));}
export function validSlots(slots:unknown):slots is MarketSlot[]{return Array.isArray(slots)&&slots.length<=64&&slots.every(h=>!!h&&Number.isSafeInteger(h.at)&&Array.isArray(h.prices)&&h.prices.length===3&&h.prices.every((p:number,i:number)=>Number.isInteger(p)&&p>=STOCKS[i].min&&p<=STOCKS[i].max)&&(h.why===undefined||Array.isArray(h.why)&&h.why.length===3&&h.why.every((c:string)=>REASON_CODES.includes(c as ReasonCode)))&&(h.v===undefined||Array.isArray(h.v)&&h.v.length===3&&h.v.every((x:number)=>Number.isSafeInteger(x)&&x>=0&&x<1000)));}
export function tradeStock(s:Save,id:number,quantity:number,buy:boolean,q:MarketQuote){
 if(!validQuote(q)||!Number.isInteger(id)||!STOCKS[id]||!Number.isSafeInteger(quantity)||quantity<1)throw Error('거래 수량을 확인해 주세요.');
 const h=s.market.holdings[id],amount=q.prices[id]*quantity;
 if(buy){if(amount>s.berries)throw Error('베리가 모자라요.');if(amount+s.market.holdings.reduce((a,v)=>a+v.cost,0)>1000000)throw Error('주식을 살 때 쓴 베리는 모두 합쳐 100만까지예요.');h.quantity+=quantity;h.cost+=amount;s.berries-=amount;}
 else{if(quantity>h.quantity)throw Error('가진 주식보다 많이 팔 수 없어요.');if(s.berries+amount>1e9)throw Error('베리를 조금 쓴 뒤 팔아 주세요.');const cost=quantity===h.quantity?h.cost:Math.floor(h.cost*quantity/h.quantity);h.quantity-=quantity;h.cost-=cost;s.berries+=amount;s.market.realized=Math.max(-1e12,Math.min(1e12,s.market.realized+amount-cost));}
}
