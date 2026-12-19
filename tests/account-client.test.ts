import {test} from 'node:test';import assert from 'node:assert/strict';
import {AdventureAccount,archiveAccountLocal,LOCAL_ACCOUNT_BACKUPS} from '../src/account-client';import {newSave} from '../src/rules';
test('an optional account sends nothing until requested and keeps auth only in instance memory',async()=>{let calls=0;const requests:RequestInit[]=[];const account=new AdventureAccount(async(_url,options)=>{requests.push(options!);calls++;return Response.json({ok:true,username:'berryone',token:'private-test-token',revision:0,snapshot:null});});assert.equal(calls,0);await account.enter('login','berryone','private-password');await account.load();assert.equal(account.token,'private-test-token');assert.equal((requests[1].headers as Record<string,string>).authorization,'Bearer private-test-token');await account.logout();assert.equal(account.token,'');assert.equal(account.username,'');assert.equal(requests.every(x=>x.credentials==='omit'),true);});
test('replacement archives exact local records and fails without changing the current game if storage is unavailable',()=>{const data=new Map<string,string>();const storage={getItem:(k:string)=>data.get(k)??null,setItem:(k:string,v:string)=>{data.set(k,v);}};const s=newSave('기존모험',0);s.berries=1234;data.set('berry-forest-save-v1',JSON.stringify(s));archiveAccountLocal(storage,s);assert.deepEqual(JSON.parse(data.get(LOCAL_ACCOUNT_BACKUPS)!)[0].snapshot,s);assert.equal(JSON.parse(data.get('berry-forest-save-v1')!).berries,1234);assert.throws(()=>archiveAccountLocal({...storage,setItem:()=>{throw Error('full');}},s));assert.equal(JSON.parse(data.get('berry-forest-save-v1')!).berries,1234);});
test('conflicts leave cloud revision unchanged rather than blindly retrying an overwrite',async()=>{const account=new AdventureAccount(async()=>Response.json({error:'conflict'},{status:409}));account.token='secret';account.revision=7;await assert.rejects(()=>account.save(newSave('모험',0)),/conflict/);assert.equal(account.revision,7);});
import {ACCOUNT_SESSION_KEY} from '../src/account-client';
const memoryStorage=()=>{const d=new Map<string,string>();return {d,getItem:(k:string)=>d.get(k)??null,setItem:(k:string,v:string)=>void d.set(k,v),removeItem:(k:string)=>void d.delete(k)};};
test('로그인 기억: 토큰만 기기에 두고 비밀번호는 두지 않으며, 새로고침 뒤 되살아나고 로그아웃·만료 때 지워진다',async()=>{
 const storage=memoryStorage(),token='b'.repeat(64),exp=Date.now()+30*864e5;let sent:any;
 const make=()=>new AdventureAccount(async(_u,o)=>{sent=JSON.parse(String(o!.body));return Response.json({ok:true,username:'berryone',token,expiresAt:exp,revision:0,snapshot:null});},storage);
 const a=make();await a.enter('login','berryone','Private!Password1',false,true);
 assert.equal(sent.remember,true);const raw=storage.d.get(ACCOUNT_SESSION_KEY)!;assert.ok(raw.includes(token));assert.equal(raw.includes('Private!Password1'),false);
 const b=make();assert.equal(b.restore(),true);assert.equal(b.token,token);assert.equal(b.username,'berryone');
 await b.logout();assert.equal(storage.d.has(ACCOUNT_SESSION_KEY),false);assert.equal(make().restore(),false);
 storage.setItem(ACCOUNT_SESSION_KEY,JSON.stringify({token,username:'berryone',expiresAt:Date.now()-1}));assert.equal(make().restore(),false);assert.equal(storage.d.has(ACCOUNT_SESSION_KEY),false);
 storage.setItem(ACCOUNT_SESSION_KEY,'{깨진');assert.equal(make().restore(),false);
});
test('기억하기를 끄면 기기에 아무것도 남기지 않는다',async()=>{
 const storage=memoryStorage(),token='d'.repeat(64);let sent:any;
 const a=new AdventureAccount(async(_u,o)=>{sent=JSON.parse(String(o!.body));return Response.json({ok:true,username:'berryone',token,expiresAt:Date.now()+1e6});},storage);
 await a.enter('login','berryone','Private!Password1',false,false);assert.equal(sent.remember,false);assert.equal(storage.d.size,0);assert.equal(a.token,token);
});
