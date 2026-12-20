// 저장 파일 암호화(2026-12-20, 선생님 "아이디는 복잡하고 부모님 동의가 필요해서 파일을 저장하라고", "뜯는 아이들이 있으니 json 파일을 꼭 암호화해").
// 내려받는 파일은 서버가 AES-GCM으로 잠가 줘요. 열쇠는 서버 비밀(env.SAVE_SEAL_SECRET)에서 HKDF로 뽑아서 아이 기기에는 없어요.
// 그래서 파일을 열어 봐도 레벨·베리가 안 보이고, 한 글자라도 바꾸면 서버가 풀지 못해 거절해요.
// 옛 파일로 되돌리기(거래 뒤 옛 파일을 불러와 아이템 두 배) 막기: 파일마다 캐릭터 번호와 순번을 넣고,
// D1 save_file_serials 표에 '캐릭터 번호의 열쇠 지문 → 가장 큰 순번'만 적어요(별명·레벨·IP 같은 개인정보는 적지 않아요).
import {validateSave} from '../src/rules.ts';
import {ORIGINS} from './accounts.js';
import {operatorVerified} from './operator-check.js';
export const FILE_MARK='berryforest',FILE_VERSION=2;
export const FILE_RATE_CAP=600; // 한 학교 와이파이(같은 IP)에서 반 전체가 받아도 막히지 않게
const enc=new TextEncoder(),dec=new TextDecoder(),MAX_BODY=600000,MAX_PLAIN=2_000_000,WINDOW_MS=600000,IV_BYTES=12;
const AAD=enc.encode(FILE_MARK+':'+FILE_VERSION);
const PROFILE=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/;
const hex=b=>Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join('');
const digest=async s=>hex(await crypto.subtle.digest('SHA-256',enc.encode(s)));
function toBase64(bytes){let s='';for(let i=0;i<bytes.length;i+=0x8000)s+=String.fromCharCode(...bytes.subarray(i,i+0x8000));return btoa(s);}
function fromBase64(text){if(typeof text!=='string'||!/^[A-Za-z0-9+/]+={0,2}$/.test(text)||text.length%4)return null;try{const s=atob(text),out=new Uint8Array(s.length);for(let i=0;i<s.length;i++)out[i]=s.charCodeAt(i);return toBase64(out)===text?out:null;/* 끝자리 남는 비트만 바꾼 글자도 '바뀐 파일'로 봐요. */}catch{return null;}}
async function pipe(bytes,stream,limit=Infinity){
 const reader=new Blob([bytes]).stream().pipeThrough(stream).getReader(),chunks=[];let size=0;
 while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>limit){await reader.cancel();throw Error('too-big');}chunks.push(value);}
 const out=new Uint8Array(size);let n=0;for(const c of chunks){out.set(c,n);n+=c.byteLength;}return out;
}
async function baseKey(secret){return crypto.subtle.importKey('raw',enc.encode(secret),'HKDF',false,['deriveKey','deriveBits']);}
const HKDF=info=>({name:'HKDF',hash:'SHA-256',salt:enc.encode('berry-forest-save-file-2026-12'),info:enc.encode(info)});
async function fileKey(secret){return crypto.subtle.deriveKey(HKDF('aes-256-gcm v2'),await baseKey(secret),{name:'AES-GCM',length:256},false,['encrypt','decrypt']);}
async function tagKey(secret){return crypto.subtle.deriveKey(HKDF('profile-tag v2'),await baseKey(secret),{name:'HMAC',hash:'SHA-256',length:256},false,['sign']);}
const mac=async(secret,text)=>hex(await crypto.subtle.sign('HMAC',await tagKey(secret),enc.encode(text)));
/** D1에 적는 캐릭터 지문. 비밀 없이는 캐릭터 번호를 거꾸로 알아낼 수 없어요. */
export const profileTag=(secret,profileId)=>mac(secret,'profile:'+profileId);
/** '거래했어요' 순번 올리기 열쇠. 파일을 내려받거나 불러온 기기만 받아요. */
export const bumpToken=(secret,profileId)=>mac(secret,'bump:'+profileId);
function same(a,b){if(typeof a!=='string'||typeof b!=='string'||a.length!==b.length)return false;let d=0;for(let i=0;i<a.length;i++)d|=a.charCodeAt(i)^b.charCodeAt(i);return d===0;}

/** 잠근 파일 내용. 파일 안에는 알아볼 수 없는 글자(data)만 있어요. */
export async function sealFile(secret,{save,profileId,serial,at}){
 const plain=await pipe(enc.encode(JSON.stringify({s:save,p:profileId,n:serial,t:at})),new CompressionStream('gzip'));
 const iv=crypto.getRandomValues(new Uint8Array(IV_BYTES));
 const cipher=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:AAD},await fileKey(secret),plain));
 const out=new Uint8Array(IV_BYTES+cipher.byteLength);out.set(iv);out.set(cipher,IV_BYTES);
 return {[FILE_MARK]:1,v:FILE_VERSION,data:toBase64(out)};
}
/** 잠근 파일인지 모양만 봐요(풀지는 않아요). */
export function looksSealed(file){return !!file&&typeof file==='object'&&!Array.isArray(file)&&Object.keys(file).length===3&&file[FILE_MARK]===1&&file.v===FILE_VERSION&&typeof file.data==='string';}
/** 파일을 풀어요. 한 글자라도 바뀌었거나 다른 비밀로 잠근 파일이면 null. */
export async function openFile(secret,file){
 if(!looksSealed(file)||file.data.length>MAX_BODY)return null;
 const bytes=fromBase64(file.data);if(!bytes||bytes.length<IV_BYTES+16+1)return null;
 try{
  const plain=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.subarray(0,IV_BYTES),additionalData:AAD},await fileKey(secret),bytes.subarray(IV_BYTES)));
  const v=JSON.parse(dec.decode(await pipe(plain,new DecompressionStream('gzip'),MAX_PLAIN)));
  if(!v||typeof v!=='object'||!v.s||typeof v.s!=='object'||typeof v.p!=='string'||!PROFILE.test(v.p)||!Number.isSafeInteger(v.n)||v.n<1||!Number.isSafeInteger(v.t))return null;
  if(v.s.profileId!==v.p)return null;
  return {save:v.s,profileId:v.p,serial:v.n,at:v.t};
 }catch{return null;}
}

async function readBody(request){const reader=request.body?.getReader();if(!reader)throw Error('body');const chunks=[];let size=0;while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>MAX_BODY){await reader.cancel();throw Error('size');}chunks.push(value);}const bytes=new Uint8Array(size);let n=0;for(const v of chunks){bytes.set(v,n);n+=v.length;}return JSON.parse(dec.decode(bytes));}
const UPSERT_NEXT='INSERT INTO save_file_serials (profile_tag,serial,updated_at) VALUES (?, 1, ?) ON CONFLICT(profile_tag) DO UPDATE SET serial=serial+1,updated_at=excluded.updated_at RETURNING serial';
const UPSERT_SEEN='INSERT INTO save_file_serials (profile_tag,serial,updated_at) VALUES (?, ?, ?) ON CONFLICT(profile_tag) DO UPDATE SET serial=MAX(serial,excluded.serial),updated_at=excluded.updated_at';

/** POST /api/save-file/pack·open·bump */
export async function handleSaveFile(request,env,now=Date.now()){
 const origin=request.headers.get('origin')||'',allowed=ORIGINS.has(origin)||/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin);
 const headers={'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff','vary':'Origin',...(allowed?{'access-control-allow-origin':origin,'access-control-allow-methods':'POST, OPTIONS','access-control-allow-headers':'Content-Type'}:{})};
 const reply=(v,status=200)=>new Response(JSON.stringify(v),{status,headers});
 if(!allowed)return reply({error:'허용되지 않은 요청이에요.'},403);
 if(request.method==='OPTIONS')return new Response(null,{status:204,headers});
 if(request.method!=='POST')return reply({error:'지원하지 않는 요청이에요.'},405);
 const secret=env?.SAVE_SEAL_SECRET;
 if(typeof secret!=='string'||secret.length<32||!env.DB)return reply({error:'저장 파일 서버를 준비하는 중이에요.'},503);
 if(!request.headers.get('content-type')?.startsWith('application/json'))return reply({error:'요청 형식을 확인해 주세요.'},415);
 const action=new URL(request.url).pathname.split('/').at(-1);
 if(!['pack','open','bump'].includes(action))return reply({error:'지원하지 않는 요청이에요.'},404);
 let body;try{body=await readBody(request);}catch{return reply({error:'내용을 읽지 못했어요.'},400);}
 if(!body||typeof body!=='object'||Array.isArray(body))return reply({error:'내용을 확인해 주세요.'},400);
 try{
  // 속도 제한: 계정 서버와 같은 account_limits 표(IP는 돌아가는 해시로만, 10분 창).
  const bucket=Math.floor(now/WINDOW_MS),ip=request.headers.get('cf-connecting-ip')||'unknown',key='file-'+action+':'+await digest(secret+':'+bucket+':'+ip);
  const hit=await env.DB.prepare('INSERT INTO account_limits (key,bucket,hits) VALUES (?, ?, 1) ON CONFLICT(key) DO UPDATE SET hits=hits+1 WHERE hits < ? RETURNING hits').bind(key,bucket,FILE_RATE_CAP).first();
  if(!hit)return reply({error:'잠시 쉬었다 다시 시도해 주세요.'},429);
  await env.DB.prepare('DELETE FROM account_limits WHERE bucket < ?').bind(bucket-1).run();
  if(action==='pack'){
   if(!body.save||typeof body.save!=='object'||Array.isArray(body.save))return reply({error:'저장 내용을 확인해 주세요.'},400);
   let save;try{save=validateSave(structuredClone(body.save));}catch{return reply({error:'베리숲 저장 형식이 아니에요.'},400);}
   const profileId=save.profileId,tag=await profileTag(secret,profileId);
   const row=await env.DB.prepare(UPSERT_NEXT).bind(tag,now).first(),serial=Number(row?.serial);
   if(!Number.isSafeInteger(serial)||serial<1)throw Error('serial');
   return reply({ok:true,file:await sealFile(secret,{save,profileId,serial,at:now}),serial,bump:await bumpToken(secret,profileId)});
  }
  if(action==='bump'){
   const profileId=body.profileId;
   if(typeof profileId!=='string'||!PROFILE.test(profileId)||!same(body.token,await bumpToken(secret,profileId)))return reply({error:'확인하지 못했어요.'},403);
   const row=await env.DB.prepare(UPSERT_NEXT).bind(await profileTag(secret,profileId),now).first();
   return reply({ok:true,serial:Number(row?.serial)});
  }
  // open
  const opened=await openFile(secret,body.file);
  if(!opened)return reply({ok:false,reason:'edited'});
  try{validateSave(structuredClone(opened.save));}catch{return reply({ok:false,reason:'edited'});}
  // 운영자(선생님)는 순번과 상관없이 열 수 있어요(아이 파일을 살펴보고 되살려 주는 용도). 순번 기록도 바꾸지 않아요.
  if(body.operatorToken!==undefined){
   if(!await operatorVerified(env,body.operatorToken))return reply({error:'운영자 인증을 다시 확인해 주세요.'},403);
   return reply({ok:true,save:opened.save,serial:opened.serial,operator:true});
  }
  const tag=await profileTag(secret,opened.profileId),row=await env.DB.prepare('SELECT serial FROM save_file_serials WHERE profile_tag=?').bind(tag).first();
  if(row&&opened.serial<Number(row.serial))return reply({ok:false,reason:'stale'});
  await env.DB.prepare(UPSERT_SEEN).bind(tag,opened.serial,now).run();
  return reply({ok:true,save:opened.save,serial:opened.serial,bump:await bumpToken(secret,opened.profileId)});
 }catch{return reply({error:'저장 파일 서버가 잠시 쉬고 있어요.'},503);}
}
