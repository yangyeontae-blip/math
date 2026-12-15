// 우체통 선물 보관함 Durable Object(2026-12-16). 규칙은 mailbox.mjs에 있고 여기는 HTTP 껍데기만 있어요.
import {DurableObject} from 'cloudflare:workers';
import {Mailbox} from './mailbox.mjs';
import {PLAZA_ROOM} from '../src/plaza-protocol.ts';
const json=(value,status=200)=>new Response(JSON.stringify(value),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff'}});
const hex=bytes=>Array.from(new Uint8Array(bytes),x=>x.toString(16).padStart(2,'0')).join('');
export class MailboxHub extends DurableObject {
 constructor(ctx,env){super(ctx,env);this.box=new Mailbox(ctx.storage);}
 async fetch(request){
  const url=new URL(request.url);
  if(request.method!=='POST')return json({ok:false,error:'method'},405);
  if(Number(request.headers.get('content-length'))>2048)return json({ok:false,error:'input'},413);
  let body;try{const raw=await request.text();if(raw.length>2048)return json({ok:false,error:'input'},413);body=JSON.parse(raw);}catch{return json({ok:false,error:'input'},400);}
  const token=request.headers.get('authorization')?.replace(/^Bearer /,'');
  // 신고 목록은 선생님(운영자) 로그인으로만 볼 수 있어요.
  if(url.pathname==='/mail/reports'){
   if(typeof token!=='string'||!/^[a-f0-9]{64}$/.test(token))return json({ok:false,error:'authentication'},401);
   const key='auth:session:'+hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token)));
   const r=await this.env.PLAZA.get(this.env.PLAZA.idFromName(PLAZA_ROOM)).fetch('https://plaza.internal/operator/verify-key',{headers:{'x-auth-session':key}});
   return r.ok?json(await this.box.reports()):json({ok:false,error:'authentication'},401);
  }
  return json(await this.box.handle(token,body));
 }
}
