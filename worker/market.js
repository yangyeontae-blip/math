const ranges=[[90,110],[70,130],[40,160]], HOUR=3600000;
export function marketSlot(now){const kst=now+9*HOUR,day=Math.floor(kst/(24*HOUR)),hour=new Date(kst).getUTCHours();return hour<9?(day-1)*2+1:day*2+(hour>=13?1:0);}
export function slotTime(slot){return Math.floor(slot/2)*24*HOUR+(slot%2?13:9)*HOUR-9*HOUR;}
export async function marketQuote(now,secret){
 const slot=marketSlot(now),key=await crypto.subtle.importKey('raw',new TextEncoder().encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);
 const prices=async n=>{if(n<=marketSlot(Date.parse('2026-12-01T13:00:00+09:00')))return [100,100,100];const bytes=new Uint32Array(await crypto.subtle.sign('HMAC',key,new TextEncoder().encode('forest-market-v1:'+n)));return ranges.map(([min,max],i)=>min+bytes[i]%(max-min+1));};
 const history=await Promise.all(Array.from({length:14},async(_,i)=>({at:slotTime(slot-13+i),prices:await prices(slot-13+i)})));
 return {slot,nextAt:slotTime(slot+1),prices:history.at(-1).prices,history};
}
export async function handleMarket(request,env,{json},now=Date.now()){
 if(request.method!=='GET')return json(request,{error:'시세는 읽기만 할 수 있어요.'},405);
 if(!env.ACCOUNT_PEPPER)return json(request,{error:'거래소를 준비하는 중이에요.'},503);
 return json(request,await marketQuote(now,env.ACCOUNT_PEPPER));
}
