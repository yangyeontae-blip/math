import {syncBurningClock} from './burning';
import {DONATION_URL} from './donation';
import {validQuote,type MarketQuote} from './stock-market';
export async function fetchMarketQuote():Promise<MarketQuote>{const r=await fetch(DONATION_URL.replace('/donation','/market'),{cache:'no-store'});if(!r.ok)throw Error('주식 값을 불러오지 못했어요. 잠시 뒤 다시 해 봐요.');const q=await r.json();if(!validQuote(q))throw Error('숲 소식을 읽지 못했어요.');return q;}
export async function forestTime(){const q=await fetchMarketQuote();if(!Number.isSafeInteger(q.serverTime)||q.serverTime!<0)throw Error('은행 시간을 확인하지 못했어요. 맡긴 베리는 그대로예요.');return q.serverTime!;}
