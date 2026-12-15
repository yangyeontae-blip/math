// 우체통 선물 보관함(2026-12-16). 광장 서버(realtime)에 더한 느린 우편함이에요.
// 선물은 받는 사람이 열 때까지 여기 보관돼요. 규칙 숫자는 src/mail-gift.ts의 GIFT_RULES 한 곳에서 와요.
// 저장소는 { get, put, delete, list } 모양이면 무엇이든 돼요(진짜 서버는 Durable Object 저장소, 시험은 Map).
// 보내는 사람 확인: 기기 번호(클라이언트가 만든 비밀 번호)의 해시가 주소예요. 이름·반·전화번호 같은 개인 정보는 받지 않아요.
import {GIFT_RULES,GIFT_PHRASES,parseGiftPayload,giftFee,giftValue} from '../src/mail-gift.ts';
import {normalizeChat} from '../src/plaza-social.ts';

const hex=bytes=>Array.from(new Uint8Array(bytes),x=>x.toString(16).padStart(2,'0')).join('');
export const mailHash=async identity=>hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('berry-mail:'+identity)));
export const validIdentity=v=>typeof v==='string'&&/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/.test(v);
const CODE_CHARS='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const DAY=24*3600_000,KST=9*3600_000;
export const dayKey=now=>new Date(now+KST).toISOString().slice(0,10);
export const weekKey=now=>String(Math.floor((now+KST)/(7*DAY)));
const cleanNick=v=>{const t=typeof v==='string'?v.normalize('NFKC').trim():'';return t&&[...t].length<=10&&!/[<>\u0000-\u001f]/.test(t)&&normalizeChat(t)===t?t:null;};

export class Mailbox {
 constructor(storage,clock=()=>Date.now(),random=()=>crypto.getRandomValues(new Uint8Array(6))){this.s=storage;this.now=clock;this.random=random;}
 async codeFor(hash){const bytes=this.random();for(let n=0;n<20;n++){const code=Array.from(bytes,(b,i)=>CODE_CHARS[(b+n*7+i)%CODE_CHARS.length]).join('');if(!await this.s.get('code:'+code)){await this.s.put('code:'+code,hash);return code;}}throw Error('code');}
 async account(hash){return this.s.get('acct:'+hash);}
 async register(hash,body){
  const nickname=cleanNick(body.nickname),level=Number.isSafeInteger(body.level)&&body.level>=1&&body.level<=100000?body.level:1;if(!nickname)return {ok:false,error:'input'};
  let a=await this.account(hash);
  if(!a){a={hash,code:await this.codeFor(hash),firstSeen:this.now(),blocked:[]};}
  a={...a,nickname,level,lastSeen:this.now()};await this.s.put('acct:'+a.hash,a);return a;
 }
 // 열지 않은 채 14일이 지난 선물은 보낸 사람에게 돌려보내요. 연 선물은 3일 뒤 목록에서 지워요.
 async sweep(hash){
  const now=this.now();let box=await this.s.get('box:'+hash)??[],changed=false;
  box=box.filter(g=>{if(g.state==='opened'&&now-g.openedAt>GIFT_RULES.openedKeepMs){changed=true;return false;}return true;});
  const out=await this.s.get('out:'+hash)??[];let outChanged=false;
  for(const o of out){
   if(o.state!=='sent'||now-o.sentAt<=GIFT_RULES.expireMs)continue;
   const rbox=await this.s.get('box:'+o.to)??[],i=rbox.findIndex(g=>g.id===o.id);
   if(i<0){o.state='gone';outChanged=true;continue;}
   if(rbox[i].state==='opened'){o.state='opened';outChanged=true;continue;}
   rbox.splice(i,1);await this.s.put('box:'+o.to,rbox);
   box.push({id:o.id+'-back',from:null,fromNick:'우체국',phrase:null,payload:o.payload,sentAt:now,state:'new',returned:true});changed=true;o.state='returned';outChanged=true;
  }
  if(changed)await this.s.put('box:'+hash,box);if(outChanged)await this.s.put('out:'+hash,out);return box;
 }
 async view(hash,a){
  const box=await this.sweep(hash),now=this.now(),day=dayKey(now),out=await this.s.get('out:'+hash)??[],sendDay=await this.s.get(`day:${hash}:${day}`)??{sends:0,value:0,perTo:{}};
  const blocked=[];for(const h of a.blocked??[]){const b=await this.account(h);if(b)blocked.push({code:b.code,nickname:b.nickname});}
  return {ok:true,code:a.code,nickname:a.nickname,
   gifts:box.filter(g=>g.state==='new'&&(g.returned||now-g.sentAt<=GIFT_RULES.expireMs)||g.state==='opened').map(g=>({id:g.id,fromNick:g.fromNick,phrase:g.phrase,payload:g.payload,sentAt:g.sentAt,state:g.state,returned:!!g.returned})),
   sent:out.slice(-GIFT_RULES.historyMax).reverse().map(o=>({id:o.id,toNick:o.toNick,phrase:o.phrase,payload:o.payload,sentAt:o.sentAt,state:o.state})),
   limits:{sendsLeft:Math.max(0,GIFT_RULES.dailySends-sendDay.sends),valueLeft:Math.max(0,GIFT_RULES.dailyValue-sendDay.value),minLevel:GIFT_RULES.minLevel,readyAt:a.firstSeen+GIFT_RULES.minAccountAgeMs},
   blocked};
 }
 async lookup(hash,body){
  const q=typeof body.q==='string'?body.q.normalize('NFKC').trim():'';if(!q||q.length>20)return {ok:true,matches:[]};
  const upper=q.toUpperCase(),matches=[];
  if(/^[A-Z0-9]{6}$/.test(upper)){const h=await this.s.get('code:'+upper);const a=h&&h!==hash?await this.account(h):null;if(a)matches.push({code:a.code,nickname:a.nickname,level:a.level});}
  if(!matches.length){const nick=await this.s.get('nick:'+q.toLowerCase())??[];for(const h of nick.slice(0,5)){if(h===hash)continue;const a=await this.account(h);if(a&&a.nickname.toLowerCase()===q.toLowerCase())matches.push({code:a.code,nickname:a.nickname,level:a.level});}}
  return {ok:true,matches};
 }
 async indexNick(a,previous){
  const key='nick:'+a.nickname.toLowerCase(),list=await this.s.get(key)??[];if(!list.includes(a.hash)){list.push(a.hash);await this.s.put(key,list.slice(-50));}
  if(previous&&previous.toLowerCase()!==a.nickname.toLowerCase()){const old='nick:'+previous.toLowerCase(),l=(await this.s.get(old)??[]).filter(h=>h!==a.hash);if(l.length)await this.s.put(old,l);else await this.s.delete(old);}
 }
 async send(hash,a,body){
  const now=this.now(),payload=parseGiftPayload(body.payload),phrase=GIFT_PHRASES.find(p=>p.id===body.phrase);
  if(!payload||!phrase||typeof body.requestId!=='string'||!/^[a-f0-9-]{36}$/.test(body.requestId)||typeof body.to!=='string')return {ok:false,error:'input'};
  const done=await this.s.get(`req:${hash}:${body.requestId}`);if(done)return done;
  const fail=error=>({ok:false,error});
  if(body.fee!==giftFee(payload))return fail('fee');
  if(a.level<GIFT_RULES.minLevel)return fail('level');
  if(now-a.firstSeen<GIFT_RULES.minAccountAgeMs)return fail('new_account');
  const toHash=await this.s.get('code:'+body.to.toUpperCase());if(!toHash)return fail('not_found');if(toHash===hash)return fail('self');
  const to=await this.account(toHash);if(!to)return fail('not_found');if((to.blocked??[]).includes(hash))return fail('cannot');
  const value=giftValue(payload),day=dayKey(now),week=weekKey(now);
  const sendDay=await this.s.get(`day:${hash}:${day}`)??{sends:0,value:0,perTo:{}};
  if(sendDay.sends>=GIFT_RULES.dailySends)return fail('daily_sends');
  if(sendDay.value+value>GIFT_RULES.dailyValue)return fail('daily_value');
  if((sendDay.perTo[toHash]??0)>=GIFT_RULES.perRecipientDaily)return fail('pair_daily');
  const pair=await this.s.get(`pair:${hash}:${toHash}:${week}`)??0;if(pair+value>GIFT_RULES.perPairWeekly)return fail('pair_weekly');
  const rcvDay=await this.s.get(`rcv:${toHash}:${day}`)??0,rcvWeek=await this.s.get(`rcvw:${toHash}:${week}`)??0;
  const box=await this.sweep(toHash);
  if(rcvDay>=GIFT_RULES.recipientDaily||rcvWeek+value>GIFT_RULES.recipientWeekly||box.filter(g=>g.state==='new'&&now-g.sentAt<=GIFT_RULES.expireMs).length>=GIFT_RULES.inboxMax)return fail('cannot');
  const id=crypto.randomUUID();
  box.push({id,from:hash,fromNick:a.nickname,phrase:phrase.id,payload,sentAt:now,state:'new'});await this.s.put('box:'+toHash,box);
  const out=await this.s.get('out:'+hash)??[];out.push({id,to:toHash,toNick:to.nickname,phrase:phrase.id,payload,sentAt:now,state:'sent'});await this.s.put('out:'+hash,out.slice(-GIFT_RULES.historyMax*2));
  sendDay.sends++;sendDay.value+=value;sendDay.perTo[toHash]=(sendDay.perTo[toHash]??0)+1;await this.s.put(`day:${hash}:${day}`,sendDay);
  await this.s.put(`pair:${hash}:${toHash}:${week}`,pair+value);await this.s.put(`rcv:${toHash}:${day}`,rcvDay+1);await this.s.put(`rcvw:${toHash}:${week}`,rcvWeek+value);
  const result={ok:true,giftId:id,toNick:to.nickname};await this.s.put(`req:${hash}:${body.requestId}`,result);return result;
 }
 async open(hash,body){
  const box=await this.sweep(hash),g=box.find(x=>x.id===body.giftId);if(!g)return {ok:false,error:'gone'};
  if(g.state==='new'&&!g.returned&&this.now()-g.sentAt>GIFT_RULES.expireMs)return {ok:false,error:'gone'};
  if(g.state==='new'){g.state='opened';g.openedAt=this.now();await this.s.put('box:'+hash,box);
   if(g.from){const out=await this.s.get('out:'+g.from)??[],o=out.find(x=>x.id===g.id);if(o){o.state='opened';await this.s.put('out:'+g.from,out);}}}
  return {ok:true,payload:g.payload,fromNick:g.fromNick,phrase:g.phrase,returned:!!g.returned};
 }
 async block(hash,a,body,report){
  const box=await this.s.get('box:'+hash)??[],g=box.find(x=>x.id===body.giftId);if(!g||!g.from)return {ok:false,error:'gone'};
  if(!(a.blocked??[]).includes(g.from)){a.blocked=[...(a.blocked??[]),g.from].slice(-50);await this.s.put('acct:'+hash,a);}
  if(report){const id=crypto.randomUUID();await this.s.put('report:'+String(this.now()).padStart(15,'0')+':'+id,{id,at:this.now(),giftId:g.id,from:g.from,fromNick:g.fromNick,phrase:g.phrase,payload:g.payload,reporter:hash});}
  return {ok:true};
 }
 async unblock(hash,a,body){const h=typeof body.code==='string'?await this.s.get('code:'+body.code.toUpperCase()):null;if(h&&(a.blocked??[]).includes(h)){a.blocked=a.blocked.filter(x=>x!==h);await this.s.put('acct:'+hash,a);}return {ok:true};}
 async reports(){const all=await this.s.list({prefix:'report:'});return {ok:true,reports:[...all.values()].slice(-100)};}
 /** 한 번의 요청 처리. identity는 Authorization 머리글의 기기 번호예요. */
 async handle(identity,body){
  if(!validIdentity(identity)||!body||typeof body!=='object')return {ok:false,error:'input'};
  const hash=await mailHash(identity),now=this.now();
  const rate=await this.s.get('rate:'+hash);if(rate&&rate.until>now&&rate.count>=30)return {ok:false,error:'rate'};
  await this.s.put('rate:'+hash,rate&&rate.until>now?{count:rate.count+1,until:rate.until}:{count:1,until:now+60_000});
  if(body.action==='register'||body.action==='inbox'){
   const prev=await this.account(hash),a=await this.register(hash,body);if(a.ok===false)return a;await this.indexNick(a,prev?.nickname);return this.view(hash,a);
  }
  const a=await this.account(hash);if(!a)return {ok:false,error:'register'};
  if(body.action==='lookup')return this.lookup(hash,body);
  if(body.action==='send')return this.send(hash,a,body);
  if(body.action==='open')return this.open(hash,body);
  if(body.action==='block')return this.block(hash,a,body,false);
  if(body.action==='report')return this.block(hash,a,body,true);
  if(body.action==='unblock')return this.unblock(hash,a,body);
  return {ok:false,error:'input'};
 }
}
