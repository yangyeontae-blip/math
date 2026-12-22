// 2026-12-20 저장 파일 암호화·옛 파일 막기: 서버만 아는 비밀로 잠가서, 열어 봐도 안 보이고 한 글자만 바꿔도·다른 비밀이어도·옛 순번이어도 거절해요.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {handleSaveFile,sealFile,openFile,looksSealed,profileTag,bumpToken,FILE_RATE_CAP} from '../worker/save-file.js';
import {operatorVerified} from '../worker/operator-check.js';
import {newSave} from '../src/rules.ts';
const SECRET='test-only-save-file-secret-with-32-plus-chars',OTHER='another-test-secret-also-32-characters-long';
const OP='a'.repeat(64);
function database(){
 const db=new DatabaseSync(':memory:');
 for(const f of ['0003_aspiring_karen_page','0004_abandoned_silver_fox','0009_save_file_serials'])db.exec(readFileSync(`drizzle/${f}.sql`,'utf8').replaceAll('--> statement-breakpoint',''));
 return {db,prepare(sql){const st=db.prepare(sql);return {bind(...args){return {first:async()=>st.get(...args)??null,run:async()=>({meta:{changes:Number(st.run(...args).changes)}})};}};}};
}
// 광장 서버 대신: 운영자 토큰 OP만 운영자로 대답해요.
const plaza={fetch:async(_u,init)=>new Response(JSON.stringify(init.headers.authorization==='Bearer '+OP?{ok:true,role:'operator'}:{ok:false}),{status:init.headers.authorization==='Bearer '+OP?200:401})};
const env=()=>({SAVE_SEAL_SECRET:SECRET,DB:database(),PLAZA_SERVICE:plaza});
const origin='https://yangyeontae-blip.github.io';
const req=(action,body,{from=origin,ip='192.0.2.20'}={})=>new Request('https://game.test/api/save-file/'+action,{method:'POST',headers:{origin:from,'content-type':'application/json','cf-connecting-ip':ip},body:JSON.stringify(body)});
const call=async(e,action,body,opts)=>{const r=await handleSaveFile(req(action,body,opts),e);return {status:r.status,...await r.json()};};
const sample=()=>{const s=newSave('비밀친구',0);s.level=37;s.berries=12345;return JSON.parse(JSON.stringify(s));};
/** base64 안의 한 글자를 다른 글자로 바꿔요(파일을 메모장으로 고친 것과 같아요). */
const flip=(file,at)=>{const c=file.data[at],to=c==='A'?'B':'A';return {...file,data:file.data.slice(0,at)+to+file.data.slice(at+1)};};

test('a sealed file hides level, berries and nickname, and opens back to the same save',async()=>{
 const s=sample(),file=await sealFile(SECRET,{save:s,profileId:s.profileId,serial:3,at:1_766_000_000_000});
 assert.equal(looksSealed(file),true);
 const text=JSON.stringify(file);
 for(const plain of ['비밀친구','12345','"level"','berries',s.profileId])assert.equal(text.includes(plain),false,plain+' 가 보이면 안 돼요');
 const opened=await openFile(SECRET,file);
 assert.deepEqual(opened.save,s);assert.equal(opened.serial,3);assert.equal(opened.profileId,s.profileId);
 // 같은 저장도 잠글 때마다 다른 글자(무작위 IV)라서 두 파일을 견줘도 알 수 없어요.
 const again=await sealFile(SECRET,{save:s,profileId:s.profileId,serial:3,at:1_766_000_000_000});
 assert.notEqual(again.data,file.data);
});

test('one changed character anywhere, another secret, or a cut file are all refused',async()=>{
 const s=sample(),file=await sealFile(SECRET,{save:s,profileId:s.profileId,serial:1,at:1});
 // 모든 자리에서 한 글자씩 바꿔 봐요(끝자리의 남는 비트만 바뀌는 경우까지).
 for(let at=0;at<file.data.length;at++)if(file.data[at]!=='=')assert.equal(await openFile(SECRET,flip(file,at)),null,'자리 '+at);
 assert.equal(await openFile(OTHER,file),null);
 assert.equal(await openFile(SECRET,{...file,data:file.data.slice(0,-8)}),null);
 assert.equal(await openFile(SECRET,{...file,v:1}),null);
 assert.equal(await openFile(SECRET,{...file,level:9999}),null,'칸을 덧붙인 파일도 바뀐 파일이에요');
 assert.equal(await openFile(SECRET,s),null,'평문 저장은 잠근 파일이 아니에요');
});

test('pack → open round trip through the server; a tampered file is refused as edited',async()=>{
 const e=env(),s=sample();
 const packed=await call(e,'pack',{save:s});
 assert.equal(packed.status,200);assert.equal(packed.serial,1);assert.match(packed.bump,/^[a-f0-9]{64}$/);
 assert.equal(JSON.stringify(packed.file).includes('비밀친구'),false);
 const opened=await call(e,'open',{file:packed.file});
 assert.equal(opened.ok,true);assert.equal(opened.save.nickname,'비밀친구');assert.equal(opened.save.level,37);assert.equal(opened.serial,1);
 assert.deepEqual(await call(e,'open',{file:flip(packed.file,40)}),{status:200,ok:false,reason:'edited'});
 // 다른 비밀을 쓰는 서버(가짜 서버)에서 잠근 파일도 이 서버는 못 풀어요.
 const fake=await sealFile(OTHER,{save:s,profileId:s.profileId,serial:99,at:1});
 assert.equal((await call(e,'open',{file:fake})).reason,'edited');
});

test('an older file is refused once a newer one was downloaded; the same file can be opened again',async()=>{
 const e=env(),s=sample();
 const first=await call(e,'pack',{save:s});
 s.berries=1;const second=await call(e,'pack',{save:s});
 assert.equal(second.serial,2);
 assert.deepEqual(await call(e,'open',{file:first.file}),{status:200,ok:false,reason:'stale'});
 for(let i=0;i<3;i++)assert.equal((await call(e,'open',{file:second.file})).ok,true,'같은 파일 다시 불러오기 '+i);
 // 다른 캐릭터의 순번은 서로 영향이 없어요.
 const other=sample(),o=await call(e,'pack',{save:other});
 assert.equal(o.serial,1);assert.equal((await call(e,'open',{file:o.file})).ok,true);
});

test('a trade bump makes the file from before the trade stale; a wrong bump token is refused',async()=>{
 const e=env(),s=sample(),packed=await call(e,'pack',{save:s});
 assert.equal((await call(e,'bump',{profileId:s.profileId,token:'0'.repeat(64)})).status,403);
 assert.equal((await call(e,'bump',{profileId:sample().profileId,token:packed.bump})).status,403,'다른 캐릭터 열쇠로는 못 올려요');
 assert.equal((await call(e,'open',{file:packed.file})).ok,true);
 const bumped=await call(e,'bump',{profileId:s.profileId,token:packed.bump});
 assert.equal(bumped.ok,true);assert.equal(bumped.serial,2);
 assert.equal((await call(e,'open',{file:packed.file})).reason,'stale');
 // 거래 뒤 새로 받은 파일은 다시 잘 열려요.
 const after=await call(e,'pack',{save:s});assert.equal(after.serial,3);assert.equal((await call(e,'open',{file:after.file})).ok,true);
});

test('the serial table keeps only a keyed tag, never the character number or the save',async()=>{
 const e=env(),s=sample();await call(e,'pack',{save:s});
 const rows=e.DB.db.prepare('SELECT * FROM save_file_serials').all();
 assert.equal(rows.length,1);assert.deepEqual(Object.keys(rows[0]).sort(),['profile_tag','serial','updated_at']);
 assert.equal(rows[0].profile_tag,await profileTag(SECRET,s.profileId));
 assert.equal(JSON.stringify(rows).includes(s.profileId),false);
 assert.notEqual(await profileTag(SECRET,s.profileId),await bumpToken(SECRET,s.profileId));
});

test('operator open reads an older file without touching the serial; a fake operator token is refused',async()=>{
 const e=env(),s=sample(),first=await call(e,'pack',{save:s});await call(e,'pack',{save:s});
 const op=await call(e,'open',{file:first.file,operatorToken:OP});
 assert.equal(op.ok,true);assert.equal(op.operator,true);assert.equal(op.save.nickname,'비밀친구');
 assert.equal((await call(e,'open',{file:first.file,operatorToken:'b'.repeat(64)})).status,403);
 assert.equal((await call(e,'open',{file:flip(first.file,30),operatorToken:OP})).reason,'edited','운영자도 고친 파일은 못 열어요');
 assert.equal(e.DB.db.prepare('SELECT serial FROM save_file_serials').get().serial,2);
});

test('pack refuses a non-save, needs the secret and database, and keeps the origin and rate rules',async()=>{
 const e=env();
 assert.equal((await call(e,'pack',{save:{level:9999}})).status,400);
 assert.equal((await handleSaveFile(req('pack',{save:sample()}),{DB:database()})).status,503);
 assert.equal((await handleSaveFile(req('pack',{save:sample()}),{SAVE_SEAL_SECRET:'short',DB:database()})).status,503);
 assert.equal((await handleSaveFile(req('pack',{save:sample()}),{SAVE_SEAL_SECRET:SECRET})).status,503);
 assert.equal((await call(e,'pack',{save:sample()},{from:'https://evil.example'})).status,403);
 assert.equal((await call(e,'sign',{save:sample()})).status,404);
 const r=env();let last;for(let i=0;i<=FILE_RATE_CAP;i++)last=await call(r,'open',{file:{}},{ip:'198.51.100.7'});
 assert.equal(last.status,429);
 assert.equal((await call(r,'open',{file:{}},{ip:'198.51.100.8'})).status,200,'다른 기기(IP)는 막히지 않아요');
});

test('operator check asks the plaza server and closes on any doubt',async()=>{
 assert.equal(await operatorVerified({PLAZA_SERVICE:plaza},OP),true);
 assert.equal(await operatorVerified({PLAZA_SERVICE:plaza},'b'.repeat(64)),false);
 assert.equal(await operatorVerified({PLAZA_SERVICE:plaza},'not-a-token'),false);
 assert.equal(await operatorVerified({PLAZA_SERVICE:{fetch:async()=>{throw Error('down');}}},OP),false);
 assert.equal(await operatorVerified({PLAZA_SERVICE:{fetch:async()=>new Response('{"ok":true,"role":"player"}')}},OP),false);
});

test('가입 없이 세 옛 주소에서 내려받은 파일을 새 주소에서 연다',async t=>{
 const e=env();t.after(()=>e.DB.db.close());
 for(const from of [origin,'https://berry-forest.yangyeontae.workers.dev','https://berry-forest-school.vercel.app']){
  const save=sample();
  const packed=await call(e,'pack',{save},{from});
  assert.equal(packed.status,200);
  const opened=await call(e,'open',{file:packed.file},{from:'https://yeontae.com'});
  assert.equal(opened.ok,true);
  assert.equal(opened.save.level,save.level);
  assert.equal(opened.save.profileId,save.profileId);
 }
});
