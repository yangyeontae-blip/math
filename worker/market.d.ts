import type {MarketQuote} from '../src/stock-market';
export function marketSlot(now:number):number;
export function slotTime(slot:number):number;
export function marketQuote(now:number,secret:string):Promise<MarketQuote>;
