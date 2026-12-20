import {createServer} from 'node:http';import {DatabaseSync} from 'node:sqlite';import {readFileSync} from 'node:fs';
import {handleCommunity} from '../server/community.js';
// 잠근 저장 파일(2026-12-20)도 같은 시험 서버가 맡아요. 비밀은 시험용 가짜예요. 저장 파일 서버가 없는 저장소(앱판)에서는 이 길만 빠져요.
// 운영자 확인은 시험용 광장 서버(plaza-server.mjs)에 물어요.
const fileModule=await import('../worker/save-file.js').catch(()=>null);
const fileDb=new DatabaseSync(':memory:');if(fileModule)for(const f of ['0003_aspiring_karen_page','0004_abandoned_silver_fox','0009_save_file_serials'])fileDb.exec(readFileSync(`drizzle/${f}.sql`,'utf8').replaceAll('--> statement-breakpoint',''));
const wrap=d=>({prepare(sql){const statement=d.prepare(sql);return {bind(...args){return {first:async()=>statement.get(...args)??null,run:async()=>({meta:{changes:Number(statement.run(...args).changes)}})};}};}});
const FILE_ENV={SAVE_SEAL_SECRET:'e2e-only-fake-save-file-secret-32chars+',DB:wrap(fileDb),PLAZA_OPERATOR_URL:(process.env.BERRY_PLAZA_HTTP||'http://127.0.0.1:5189')+'/operator/session'};
const db=new DatabaseSync(':memory:');db.exec(readFileSync('server/community-migration.sql','utf8'));
const DB={prepare(sql){const statement=db.prepare(sql);return {bind(...args){return {first:async()=>statement.get(...args)??null,run:async()=>({meta:{changes:Number(statement.run(...args).changes)}})};}};}};
const server=createServer(async(req,res)=>{try{if(req.url==='/health'){res.writeHead(200);res.end('ok');return;}const chunks=[];for await(const chunk of req)chunks.push(chunk);const request=new Request('http://127.0.0.1:5190'+req.url,{method:req.method,headers:req.headers,...(req.method!=='GET'&&req.method!=='HEAD'?{body:Buffer.concat(chunks)}:{})});const response=req.url.startsWith('/api/save-file/')&&fileModule?await fileModule.handleSaveFile(request,FILE_ENV):await handleCommunity(request,{DB});res.writeHead(response.status,Object.fromEntries(response.headers));res.end(Buffer.from(await response.arrayBuffer()));}catch{res.writeHead(500);res.end('test-server-error');}});
server.listen(Number(process.env.BERRY_COMMUNITY_PORT||5190),'127.0.0.1');for(const signal of ['SIGINT','SIGTERM'])process.once(signal,()=>server.close(()=>{db.close();fileDb.close();process.exit(0);}));
