import type { Save } from './rules';
export const STOCKS = [
  {name:'숲속 빵집',icon:'🥐',min:90,max:110},
  {name:'무지개 꽃가게',icon:'🌷',min:70,max:130},
  {name:'별빛 모험용품점',icon:'🎒',min:40,max:160},
] as const;
export type MarketSave = {holdings:{quantity:number;cost:number}[];realized:number};
export type MarketQuote = {slot:number;nextAt:number;prices:number[];history:{at:number;prices:number[]}[]};
export const emptyMarket = ():MarketSave=>({holdings:STOCKS.map(()=>({quantity:0,cost:0})),realized:0});
export function validMarket(m:MarketSave){return !!m&&Array.isArray(m.holdings)&&m.holdings.length===3&&m.holdings.every(h=>h&&Number.isSafeInteger(h.quantity)&&h.quantity>=0&&h.quantity<=25000&&Number.isSafeInteger(h.cost)&&h.cost>=0&&(h.quantity===0?h.cost===0:h.cost>0))&&m.holdings.reduce((a,h)=>a+h.cost,0)<=1000000&&Number.isSafeInteger(m.realized)&&Math.abs(m.realized)<=1e12;}
export function validQuote(q:MarketQuote):boolean{return !!q&&Number.isSafeInteger(q.slot)&&Number.isSafeInteger(q.nextAt)&&Array.isArray(q.prices)&&q.prices.length===3&&q.prices.every((p,i)=>Number.isInteger(p)&&p>=STOCKS[i].min&&p<=STOCKS[i].max)&&Array.isArray(q.history)&&q.history.length<=14&&q.history.every(h=>Number.isSafeInteger(h.at)&&h.prices?.length===3&&h.prices.every((p,i)=>Number.isInteger(p)&&p>=STOCKS[i].min&&p<=STOCKS[i].max));}
export function tradeStock(s:Save,id:number,quantity:number,buy:boolean,q:MarketQuote){
 if(!validQuote(q)||!Number.isInteger(id)||!STOCKS[id]||!Number.isSafeInteger(quantity)||quantity<1)throw Error('거래 수량을 확인해 주세요.');
 const h=s.market.holdings[id],amount=q.prices[id]*quantity;
 if(buy){if(amount>s.berries)throw Error('베리가 모자라요.');if(amount+s.market.holdings.reduce((a,v)=>a+v.cost,0)>1000000)throw Error('주식을 살 때 쓴 베리는 모두 합쳐 100만까지예요.');h.quantity+=quantity;h.cost+=amount;s.berries-=amount;}
 else{if(quantity>h.quantity)throw Error('가진 주식보다 많이 팔 수 없어요.');if(s.berries+amount>1e9)throw Error('베리를 조금 쓴 뒤 팔아 주세요.');const cost=quantity===h.quantity?h.cost:Math.floor(h.cost*quantity/h.quantity);h.quantity-=quantity;h.cost-=cost;s.berries+=amount;s.market.realized=Math.max(-1e12,Math.min(1e12,s.market.realized+amount-cost));}
}
