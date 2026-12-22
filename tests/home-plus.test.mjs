import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {newSave,validateSave} from '../src/rules.ts';
import {HomeEditorSession} from '../src/home-editor-state.ts';
import {craftHome,placeHome} from '../src/homestead.ts';
import {daily,visit,completed,extras} from '../src/home-plus.ts';
import {accountSave} from '../worker/accounts.js';
import {keepLocalFarm} from '../src/account-client.ts';
import {openFile,sealFile} from '../worker/save-file.js';
const wire=x=>JSON.parse(JSON.stringify(x));
function sample(){
 const s=newSave('정원',0);s.berries=4000;s.homestead.memories=[0,3];
 for(const [k,x] of [[6,0],[6,1],[6,2],[24,3]]){
  assert.equal(craftHome(s,k,true),'');assert.equal(placeHome(s,k,x,0,0,true),'');
 }
 assert.equal(visit(s,86400000),1);return s;
}
test('2d0c805 실제 검사기로 이전 저장 만들기와 새 저장 다시 쓰기',()=>{
 const s=sample();
 // Separate module graph, no checkout or writes. A shallow checkout lacks this historical revision.
 const code=`
 import {registerHooks,stripTypeScriptTypes} from 'node:module';
 import {execFileSync} from 'node:child_process';
 import {readFileSync} from 'node:fs';
 import {posix} from 'node:path';
 registerHooks({
  resolve(id,ctx,next){
   if(id.startsWith('old:'))return {url:id,shortCircuit:true};
   if(ctx.parentURL?.startsWith('old:')&&id.startsWith('.')){
    const path=posix.join(posix.dirname(ctx.parentURL.slice(4)),id);
    return {url:'old:'+path+(path.endsWith('.ts')?'':'.ts'),shortCircuit:true};
   }
   return next(id,ctx);
  },
  load(url,ctx,next){
   if(!url.startsWith('old:'))return next(url,ctx);
   const source=execFileSync('git',['show','2d0c805:'+url.slice(4)],{encoding:'utf8'});
   return {shortCircuit:true,format:'module',source:stripTypeScriptTypes(source,{mode:'transform'})};
  }
 });
 const old=await import('old:src/rules.ts');
 console.log(JSON.stringify([old.newSave('정원',0),old.validateSave(JSON.parse(readFileSync(0,'utf8')))]));`;
 const [before,back]=JSON.parse(execFileSync(process.execPath,['--input-type=module','-e',code],{input:JSON.stringify(s),encoding:'utf8'}));
 assert.deepEqual(validateSave(before).homestead,before.homestead);
 const again=validateSave(back);assert.deepEqual(again.homestead,s.homestead);assert.deepEqual(again.homePlus,s.homePlus);
});
test('저장 파일과 계정 보관, 옛 서버 복원과 프로필 격리',async()=>{
 const s=sample(),key='home-test-only-example-key-for-roundtrip';
 const file=await sealFile(key,{save:s,profileId:s.profileId,serial:1,at:1});
 for(const saved of [(await openFile(key,wire(file))).save,accountSave(wire(s))]){
 const r=validateSave(wire(saved));assert.deepEqual(r.homePlus,s.homePlus);assert.deepEqual(r.homestead,s.homestead)}
 const old=wire(s);delete old.homePlus;assert.deepEqual(keepLocalFarm(wire(old),s).homePlus,s.homePlus);
 assert.equal(keepLocalFarm(old,newSave('새집',1)).homePlus,undefined);
});
test('겹친 새 물건만 보관하고 잘못된 수량은 버림',()=>{
 const s=sample();s.homePlus.objects[0].column=0;assert.deepEqual(validateSave(wire(s)).homePlus.objects,[]);
 s.homePlus.owned[0]=-1;const r=validateSave(wire(s));assert.equal(r.homePlus,undefined);assert.deepEqual(r.homestead,s.homestead);
});
test('테마 가격과 선물, 방문 횟수와 연속 배치 되돌리기',()=>{
 const s=sample();assert.equal(s.berries,3680);assert.ok(craftHome(s,61,true));assert.equal(visit(s,86400000),undefined);
 assert.equal(extras.length,48);assert.ok(extras.slice(0,36).every(x=>x.price>=300&&x.price<=30000));
 s.homePlus.owned.fill(1,0,6);assert.ok(completed(s)[0]);
 const e=new HomeEditorSession(s,()=>true);s.homestead.owned[0]=4;e.choose(0);assert.equal(e.row(),4);assert.equal(visit(s,172800000),4);
});
test('3학년 가로 울타리 4개씩 세 줄, 한 개 부족하면 미완성',()=>{
 const s=newSave('정원',0);s.homestead.owned[3]=12;const e=new HomeEditorSession(s,()=>true);
 for(let i=0;i<3;i++){e.choose(3);e.move(0,i);assert.equal(e.row(),4)}
 assert.ok(daily(s,0).ok);e.undo();assert.ok(!daily(s,0).ok);
});
test('새 물건만 반값으로 한 번 판매, 선물과 무료 물건 판매 차단',()=>{
 const s=sample(),e=new HomeEditorSession(s,()=>true);
 for(const k of [6,24,61,-1,24.5])assert.equal(e.sell(k),0);
 e.select(-1);assert.ok(e.store());const before=s.berries;
 assert.equal(e.sell(24),150);assert.equal(e.sell(24),0);assert.equal(s.berries,before+150);
 e.undo();assert.equal(s.berries,before);assert.equal(s.homePlus.owned[0],1);
});
test('새 물건과 선물의 병합 뒤에도 누른 물건 식별',async()=>{
 const {homeScenery,guestModel}=await import('../src/homestead-models.ts');
 const {root}=homeScenery(extras.map((item,i)=>({uid:-1-i,kind:item.id,row:Math.floor(i/8),column:i%8,rotation:i%4})));
 const ids=new Set();root.traverse(m=>{if(m.isMesh)for(const id of m.geometry.attributes.homeUid?.array??[m.userData.homeUid])ids.add(id)});
 assert.equal(ids.size,48);for(let i=0;i<12;i++)assert.ok(guestModel(i).children.length>5);
});
test('자동 정렬은 기존 물건과 새 물건을 분리하고 되돌릴 수 있다',()=>{
 const s=sample(),before=wire(s),e=new HomeEditorSession(s,()=>true);
 assert.ok(e.align());assert.deepEqual(validateSave(wire(s)).homePlus,s.homePlus);assert.ok(e.undo());assert.deepEqual(wire(s),before);
});
test('하루 한 손님, 다시 찾아온 날에도 선물 복제 없음',()=>{
 const s=sample();s.homePlus.objects=[];assert.equal(visit(s,86400000*2),1);
 assert.equal(s.homePlus.owned[37],1);assert.deepEqual(s.homePlus.seen,[1]);
});
test('1~6학년 나흘의 부탁은 빈 정원에서 실제 배치로 완성 가능',()=>{
 for(let grade=1;grade<=6;grade++)for(let mode=0;mode<4;mode++){
 const s=newSave('놀이',0,grade),now=mode*86400000;
 assert.ok(!daily(s,now).ok);
 const n=grade===1?2+mode:grade===2?3:grade===3?4:grade+1;
 const fence=mode===0&&[3,4].includes(grade),k=fence?3:6;
 const w=mode===3?Math.min(5,n):n,h=grade===1||mode===2?1:mode===3?n:grade===2?2:3;
 s.homestead.owned[k]=w*h;
 for(let r=0;r<h;r++)for(let c=0;c<w;c++)assert.equal(placeHome(s,k,c*(fence?2:1),r,0,true),'');
 assert.ok(daily(s,now).ok);
 }
});
test('자동 저장 칸을 새 저장소로 다시 열어도 물건과 추억 유지',async()=>{
 const {SafeSaveStore}=await import('../src/save-storage.ts');
 const data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
 const create=()=>new SafeSaveStore(()=>storage,'berry-forest-save-v1',validateSave);
 const s=sample(),store=create();store.load();assert.ok(store.write(s));
 const read=create().load();assert.equal(read.version,28);assert.deepEqual(read.homestead,s.homestead);assert.deepEqual(read.homePlus,s.homePlus);
});
