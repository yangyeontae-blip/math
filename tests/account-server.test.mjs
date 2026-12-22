import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {handleAccounts,accountName,accountPassword} from '../worker/accounts.js';
import {newSave} from '../src/rules.ts';
function database(){
 const db=new DatabaseSync(':memory:');
 db.exec(readFileSync('drizzle/0003_aspiring_karen_page.sql','utf8'));
 db.exec(readFileSync('drizzle/0004_abandoned_silver_fox.sql','utf8'));
 return {db,prepare(sql){
  const statement=db.prepare(sql);
  return {bind(...args){
   return {first:async()=>statement.get(...args)??null,run:async()=>({meta:{changes:Number(statement.run(...args).changes)}})};
  }};
 }};
}
const origin='https://yangyeontae-blip.github.io';
const req=(action,body={},token='',from=origin)=>new Request('https://game.test/api/account/'+action,{method:'POST',headers:{origin:from,'content-type':'application/json','cf-connecting-ip':'192.0.2.10',...(token?{authorization:'Bearer '+token}:{})},body:JSON.stringify(body)});
const password='Berry!VerySafe123';
// 2026-12-20: 새 아이디는 운영자만 만들어요. 시험에서는 광장 서버 대신 OP 토큰만 운영자로 대답해요.
const OP='c'.repeat(64),plaza={fetch:async(_u,init)=>init.headers.authorization==='Bearer '+OP?Response.json({ok:true,role:'operator'}):Response.json({ok:false},{status:401})};
test('account credentials have explicit limits; origins and offline configuration fail closed',async()=>{assert.equal(accountName('Berry_01'),'berry_01');for(const s of ['ab','1234','a<script>','a b c'])assert.equal(accountName(s),null);assert.equal(accountPassword('short'),false);assert.equal(accountPassword(password),true);assert.equal((await handleAccounts(req('login',{},'','https://unrelated.example'),{})).status,403);assert.equal((await handleAccounts(req('login'),{})).status,503);});
test('real SQL account flow preserves revisions, isolates users, rotates recovery and never stores plaintext credentials',async t=>{const DB=database();t.after(()=>DB.db.close());const env={DB,ACCOUNT_PEPPER:'test-only-server-pepper-with-32-characters',PLAZA_SERVICE:plaza};const call=async(a,b={},token='')=>{const response=await handleAccounts(req(a,b,token),env);return {status:response.status,...await response.json()};};
 const noConsent=await call('register',{operatorToken:OP,username:'BerryOne',password});assert.equal(noConsent.status,400);
 const a=await call('register',{operatorToken:OP,username:'BerryOne',password,consent:true});assert.equal(a.status,200);assert.equal(a.recoveryCode.length,64);
 const row=DB.db.prepare('SELECT * FROM adventure_accounts').get();assert.notEqual(row.password_hash,password);assert.notEqual(row.recovery_hash,a.recoveryCode);assert.equal(JSON.stringify(row).includes(a.token),false);
 const s=newSave('보관친구',0);s.berries=87;
 assert.equal((await call('save',{snapshot:s,revision:0})).status,401);
 assert.equal((await call('save',{snapshot:{version:26},revision:0},a.token)).status,400);
 assert.equal((await call('save',{snapshot:s,revision:0},a.token)).revision,1);
 const stale=await call('save',{snapshot:{...s,berries:1},revision:0},a.token);assert.equal(stale.status,409);
 let cloud=await call('load',{},a.token);assert.equal(cloud.snapshot.berries,87);
 assert.equal((await call('login',{username:'BerryOne',password:'wrong-password-123'})).status,401);
 const b=await call('register',{operatorToken:OP,username:'BerryTwo',password,consent:true});assert.equal((await call('load',{},b.token)).snapshot,null);
 const login=await call('login',{username:'BERRYONE',password});assert.equal(login.status,200);
 s.berries=99;assert.equal((await call('save',{snapshot:s,revision:1},login.token)).revision,2);assert.equal(JSON.parse(DB.db.prepare('SELECT previous_snapshot FROM adventure_accounts WHERE username=?').get('berryone').previous_snapshot).berries,87);
 assert.equal((await call('logout',{},login.token)).status,200);assert.equal((await call('load',{},login.token)).status,401);
 const recovered=await call('recover',{username:'BerryOne',password:'New!BerryPass456',recoveryCode:a.recoveryCode});assert.equal(recovered.status,200);assert.notEqual(recovered.recoveryCode,a.recoveryCode);assert.equal((await call('load',{},a.token)).status,401);
 assert.equal((await call('recover',{username:'BerryOne',password,recoveryCode:a.recoveryCode})).status,401);
 const next=await call('login',{username:'BerryOne',password:'New!BerryPass456'});assert.equal(next.status,200);cloud=await call('load',{},next.token);assert.equal(cloud.snapshot.berries,99);
 DB.db.prepare('UPDATE adventure_sessions SET expires_at=0').run();assert.equal((await call('load',{},next.token)).status,401);
});
test('atomic account-target limits persist across requests',async t=>{const DB=database();t.after(()=>DB.db.close());const env={DB,ACCOUNT_PEPPER:'test-only-server-pepper-with-32-characters',PLAZA_SERVICE:plaza};let status;for(let i=0;i<9;i++)status=(await handleAccounts(req('login',{username:'MissingAccount',password}),env)).status;assert.equal(status,429);assert.equal(DB.db.prepare('SELECT COUNT(*) AS n FROM adventure_accounts').get().n,0);});

test('account deletion needs the password again and erases the account, record and logins; idle accounts expire after a year',async t=>{const DB=database();t.after(()=>DB.db.close());const env={DB,ACCOUNT_PEPPER:'test-only-server-pepper-with-32-characters',PLAZA_SERVICE:plaza};const call=async(a,b={},token='')=>{const r=await handleAccounts(req(a,b,token),env);return {status:r.status,...await r.json()};};
 const a=await call('register',{operatorToken:OP,username:'GoneSoon',password,consent:true});const s=newSave('지울친구',0);assert.equal((await call('save',{snapshot:s,revision:0},a.token)).revision,1);
 const other=await call('login',{username:'GoneSoon',password});
 assert.equal((await call('delete',{password:'wrong-password-123'},a.token)).status,401);
 assert.equal((await call('delete',{password})).status,401);
 const gone=await call('delete',{password},a.token);assert.equal(gone.status,200);assert.equal(gone.deleted,true);
 assert.equal(DB.db.prepare('SELECT COUNT(*) n FROM adventure_accounts').get().n,0);assert.equal(DB.db.prepare('SELECT COUNT(*) n FROM adventure_sessions').get().n,0);
 assert.equal((await call('load',{},other.token)).status,401);assert.equal((await call('login',{username:'GoneSoon',password})).status,401);
 const old=await call('register',{operatorToken:OP,username:'SleepyOne',password,consent:true});assert.equal(old.status,200);
 DB.db.prepare('UPDATE adventure_accounts SET updated_at=?').run(Date.now()-366*24*60*60*1000);
 await call('login',{username:'SomeoneElse',password});
 assert.equal(DB.db.prepare('SELECT COUNT(*) n FROM adventure_accounts').get().n,0);
});
test('한 IP(학교 와이파이)에서 30개 아이디가 저장해도 막히지 않고, 한 아이디의 비밀번호 추측만 막힌다',async t=>{
 const DB=database();t.after(()=>DB.db.close());const env={DB,ACCOUNT_PEPPER:'test-only-server-pepper-with-32-characters',PLAZA_SERVICE:plaza};
 const school=(action,body={},token='')=>new Request('https://game.test/api/account/'+action,{method:'POST',headers:{origin,'content-type':'application/json','cf-connecting-ip':'203.0.113.7',...(token?{authorization:'Bearer '+token}:{})},body:JSON.stringify(body)});
 const call=async(a,b={},token='')=>{const r=await handleAccounts(school(a,b,token),env);return {status:r.status,...await r.json()};};
 const kids=[];
 for(let i=0;i<30;i++){const name='b32_'+String(i).padStart(2,'0'),r=await call('register',{operatorToken:OP,username:name,password,consent:true});assert.equal(r.status,200);kids.push(r.token);}
 const s=newSave('학교친구',0);
 for(let round=0;round<4;round++)for(let i=0;i<30;i++){const loaded=await call('load',{},kids[i]);assert.equal(loaded.status,200,'load '+i);const saved=await call('save',{snapshot:s,revision:round},kids[i]);assert.equal(saved.status,200,'save '+i+' round '+round);}
 // 아이디 하나가 비밀번호를 8번 틀리면 그 아이디만 막힌다(같은 IP의 다른 아이는 계속 로그인).
 let last;for(let i=0;i<9;i++)last=(await call('login',{username:'b32_05',password:'Wrong!Password123'})).status;assert.equal(last,429);
 assert.equal((await call('login',{username:'b32_06',password})).status,200);
});
test('한 아이디의 저장 횟수는 아이디 기준으로 제한되고 다른 아이디에는 영향이 없다',async t=>{
 const DB=database();t.after(()=>DB.db.close());const env={DB,ACCOUNT_PEPPER:'test-only-server-pepper-with-32-characters',PLAZA_SERVICE:plaza};
 const call=async(a,b={},token='')=>{const r=await handleAccounts(req(a,b,token),env);return {status:r.status,...await r.json()};};
 const a=await call('register',{operatorToken:OP,username:'spamone',password,consent:true}),b=await call('register',{operatorToken:OP,username:'quiettwo',password,consent:true});
 let status=200;for(let i=0;i<130&&status===200;i++)status=(await call('load',{},a.token)).status;assert.equal(status,429);
 assert.equal((await call('load',{},b.token)).status,200);
});
test('로그인 기억: 기본은 30일, 끄면 8시간',async t=>{
 const DB=database();t.after(()=>DB.db.close());const env={DB,ACCOUNT_PEPPER:'test-only-server-pepper-with-32-characters',PLAZA_SERVICE:plaza};
 const call=async(a,b={})=>{const r=await handleAccounts(req(a,b),env);return {status:r.status,...await r.json()};};
 await call('register',{operatorToken:OP,username:'rememberme',password,consent:true});
 const day=24*60*60*1000,keep=await call('login',{username:'rememberme',password}),short=await call('login',{username:'rememberme',password,remember:false});
 assert.ok(Math.abs(keep.expiresAt-Date.now()-30*day)<60000);assert.ok(Math.abs(short.expiresAt-Date.now()-8*60*60*1000)<60000);
});
test('2026-12-20: only a verified operator can make a new account; existing accounts still log in and save',async t=>{
 const DB=database();t.after(()=>DB.db.close());const env={DB,ACCOUNT_PEPPER:'test-only-server-pepper-with-32-characters',PLAZA_SERVICE:plaza};
 const call=async(action,body={},token='')=>{const r=await handleAccounts(req(action,body,token),env);return {status:r.status,...await r.json()};};
 const kid=await call('register',{username:'kidmakes',password,consent:true});
 assert.equal(kid.status,403);assert.match(kid.error,/선생님만/);
 assert.equal((await call('register',{username:'kidmakes',password,consent:true,operatorToken:'d'.repeat(64)})).status,403,'가짜 운영자 토큰');
 assert.equal(DB.db.prepare('SELECT COUNT(*) n FROM adventure_accounts').get().n,0);
 // 광장 서버가 안 되면 닫힌 쪽(만들지 않음)
 const down={...env,PLAZA_SERVICE:{fetch:async()=>{throw Error('down');}}};
 assert.equal((await handleAccounts(req('register',{username:'kidmakes',password,consent:true,operatorToken:OP}),down)).status,403);
 const made=await call('register',{username:'b32_01',password,consent:true,operatorToken:OP});assert.equal(made.status,200);
 const login=await call('login',{username:'b32_01',password});assert.equal(login.status,200);
 const s=newSave('이미친구',0);assert.equal((await call('save',{snapshot:s,revision:0},login.token)).status,200);
 assert.equal((await call('load',{},login.token)).snapshot.nickname,'이미친구');
});

test('옛 주소 보관 후 새 주소 로그인, 최신 순번으로도 같은 모험 레벨 하락 금지',async t=>{
 const DB=database();t.after(()=>DB.db.close());
 const env={DB,ACCOUNT_PEPPER:'test-only-server-pepper-with-32-characters',PLAZA_SERVICE:plaza};
 const home='https://yeontae.com', credentials={username:'MoveTest',password};
 const call=async(action,body,key='',from=origin)=>{
  const r=await handleAccounts(req(action,body,key,from),env);
  return {status:r.status,...await r.json()};
 };
 assert.notEqual((await call('register',{...credentials,consent:true})).status,200);
 const a=await call('register',{...credentials,operatorToken:OP,consent:true});
 const snapshot={...newSave('시험',0),level:74};
 assert.equal((await call('save',{snapshot,revision:0},a.token)).revision,1);
 const b=await call('login',credentials,'',home);
 const load=()=>call('load',{},b.token,home);
 const remote=await load();
 assert.equal(remote.snapshot.level,74);
 const result=await call('save',{snapshot:{...snapshot,level:52},revision:remote.revision},b.token,home);
 assert.equal(result.status,409);
 assert.equal((await load()).snapshot.level,74);
 assert.equal((await load()).revision,1);
});
