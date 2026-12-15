import {shopNews} from '../src/market-news.ts';
const ranges=[[90,110],[70,130],[40,160]],HOUR=3600000;
export function marketSlot(now){const kst=now+9*HOUR,day=Math.floor(kst/(24*HOUR)),hour=new Date(kst).getUTCHours();return hour<9?(day-1)*2+1:day*2+(hour>=13?1:0);}
export function slotTime(slot){return Math.floor(slot/2)*24*HOUR+(slot%2?13:9)*HOUR-9*HOUR;}
const START=marketSlot(Date.parse('2026-12-01T13:00:00+09:00')),KEEP=62;
export async function marketQuote(now,secret){
 const slot=marketSlot(now),key=await crypto.subtle.importKey('raw',new TextEncoder().encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);
 const bytes=new Uint8Array(await crypto.subtle.sign('HMAC',key,new TextEncoder().encode('forest-market-stories-v2')));
 let seed=new DataView(bytes.buffer).getUint32(0,false)||1;const random=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)/4294967296;};
 let prices=[100,100,100],direction=random()<.5?-1:1,run=0;
 const records=new Map();const initial=n=>({at:slotTime(n),prices:[100,100,100],news:[0,1,2].map(i=>shopNews(i,0,100,0)),why:['start','start','start'],v:[0,0,0]});
 for(let n=START+1;n<=slot;n++){
  const previous=prices,bakery=Math.floor(random()*5)-2;
  const flowers=prices[1]>=128?-(1+Math.floor(random()*3)):random()<.78?1+Math.floor(random()*3):-(1+Math.floor(random()*2));
  if(run<=0){direction=random()<.5?-1:1;run=3+Math.floor(random()*4);}let turned=false;if(prices[2]>=148){direction=-1;turned=true;}if(prices[2]<=52){direction=1;turned=true;}run--;
  const expedition=direction*(6+Math.floor(random()*10));
  prices=[bakery,flowers,expedition].map((d,i)=>Math.max(ranges[i][0],Math.min(ranges[i][1],previous[i]+d)));
  const variants=prices.map(()=>Math.floor(random()*100)),news=prices.map((p,i)=>shopNews(i,p-previous[i],p,variants[i]));
  // The reason code names the model rule that really moved the price this slot (no extra random calls).
  const rules=['steady',previous[1]>=128?'rest':flowers>0?'grow':'dip',turned?'turn':'trend'],why=rules.map((rule,i)=>{const wanted=[bakery,flowers,expedition][i];return prices[i]!==previous[i]+wanted?'limit':rule;});
  if(n>=slot-KEEP)records.set(n,{at:slotTime(n),prices:[...prices],news,why,v:variants});
 }
 const record=n=>records.get(n)??initial(n),current=record(slot),morning=slot%2===0?slot:slot-1;
 return {slot,serverTime:now,nextAt:slotTime(slot+1),prices:current.prices,news:current.news,history:Array.from({length:14},(_,i)=>record(slot-13+i)),slots:Array.from({length:Math.min(KEEP,slot-START)+1},(_,i)=>{const r=record(slot-Math.min(KEEP,slot-START)+i);return {at:r.at,prices:r.prices,why:r.why,v:r.v};}),paper:{issuedAt:slotTime(morning),news:record(morning).news,previous:record(morning-1)}};
}
export async function handleMarket(request,env,{json},now=Date.now()){
 if(request.method!=='GET')return json(request,{error:'시세는 읽기만 할 수 있어요.'},405);
 if(!env.ACCOUNT_PEPPER)return json(request,{error:'거래소를 준비하는 중이에요.'},503);
 return json(request,await marketQuote(now,env.ACCOUNT_PEPPER));
}
