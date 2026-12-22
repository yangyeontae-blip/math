import test from 'node:test';
import assert from 'node:assert/strict';
import {newSave,validateSave} from '../src/rules.ts';
import {HomeEditorSession} from '../src/home-editor-state.ts';
import {applyGardenPreset,availableHome,craftHome,homePrice,placeHome,presetCost,storeHome} from '../src/homestead.ts';
import {basketLeft,daily,ownHome,plus,returnBasket,syncBasket} from '../src/home-plus.ts';
import {accountSave} from '../worker/accounts.js';
import {openFile,sealFile} from '../worker/save-file.js';
const DAY=86400000,wire=x=>JSON.parse(JSON.stringify(x));
/** 부탁의 모양대로 놓을 칸. */
function shape(grade,mode){const n=grade===1?2+mode:grade===2?3:grade===3?4:grade+1,fence=mode===0&&[3,4].includes(grade);
 const w=mode===3?Math.min(5,n):n,h=grade===1||mode===2?1:mode===3?n:grade===2?2:3;return Array.from({length:w*h},(_,i)=>[i%w*(fence?2:1),Math.floor(i/w)]);}

test('1~6학년 나흘의 부탁을 베리 0으로 바구니만 써서 끝내기',()=>{
 for(let grade=1;grade<=6;grade++)for(let mode=0;mode<4;mode++){
  const s=newSave('바구니',0,grade),now=mode*DAY,cells=shape(grade,mode);s.berries=0;
  const lent=syncBasket(s,now).lent,{kind,need}=daily(s,now);assert.equal(lent,need);assert.equal(cells.length,need);
  assert.equal(syncBasket(s,now).lent,0,'다시 열어도 더 빌려주지 않아요');
  for(const [c,r] of cells){assert.equal(placeHome(s,kind,c,r,0,true),'');syncBasket(s,now);}
  assert.ok(daily(s,now).ok);assert.equal(s.berries,0);plus(s).done=mode;syncBasket(s,now);assert.equal(availableHome(s,kind),0);
  assert.deepEqual(wire(validateSave(wire(s))),wire(s));
  assert.equal(returnBasket(s,now),0);assert.equal(returnBasket(s,now+DAY),need);
  assert.equal(s.homestead.objects.length,0);assert.equal(s.homestead.owned[kind],0);assert.equal(s.homePlus.loan,undefined);
 }
});
test('내 것이 있으면 모자란 만큼만 빌리고, 돌려줄 때 내 것은 남아요',()=>{
 const s=newSave('바구니',0,3),now=DAY;s.homestead.owned[6]=5;
 assert.equal(placeHome(s,6,9,9,0,true),'');assert.equal(syncBasket(s,now).lent,8);assert.equal(ownHome(s,6),5);
 for(let i=0;i<12;i++)assert.equal(placeHome(s,6,i%4,Math.floor(i/4),0,true),'');
 assert.equal(basketLeft(s,6),0);assert.ok(daily(s,now).ok);
 returnBasket(s,now+DAY);assert.equal(s.homestead.owned[6],5);assert.equal(s.homestead.objects.length,5);assert.ok(s.homestead.objects.some(o=>o.column===9));
});
test('놓고 다시 열기를 되풀이해도 부탁 개수보다 많이 빌릴 수 없어요',()=>{
 const s=newSave('바구니',0,3),now=DAY;
 for(let i=0;i<30;i++){syncBasket(s,now);if(availableHome(s,6))placeHome(s,6,i%6*2,Math.floor(i/6)*2,0,true);}
 assert.equal(s.homestead.owned[6],12);
 const uid=s.homestead.objects[0].uid;assert.ok(storeHome(s,uid));assert.equal(basketLeft(s,6),1);assert.ok(!s.homePlus.loan.uids.includes(uid));
});
test('빌린 물건은 팔 수 없고, 빌려도 첫 개 공짜와 값은 그대로예요',()=>{
 const s=newSave('바구니',0,3),e=new HomeEditorSession(s,()=>true);s.berries=10;syncBasket(s,DAY);
 for(let i=0;i<50;i++){assert.equal(e.sell(6),0);assert.equal(e.sell(3),0);}
 assert.equal(s.berries,10);assert.equal(homePrice(s,6),0);assert.equal(craftHome(s,6,true),'');assert.equal(s.berries,10);assert.equal(homePrice(s,6),10);
});
test('사고 되팔기 50번: 베리는 늘지 않아요',()=>{
 const s=newSave('바구니',0,3),e=new HomeEditorSession(s,()=>true);s.berries=1e6;syncBasket(s,DAY);let last=s.berries;
 for(let i=0;i<50;i++){const kind=24+i%36;e.choose(kind);e.move(0,0);
  assert.equal(i%2?e.make():e.craft(kind),'');if(i%2){e.select(s.homePlus.objects[0].uid);assert.ok(e.store());}assert.ok(e.sell(kind)>0);assert.ok(s.berries<last);last=s.berries;}
});
test('바구니 기록은 저장 파일과 계정 보관을 오가도 남고, 맞지 않으면 기록만 버려요',async()=>{
 const s=newSave('바구니',0,3);syncBasket(s,DAY);placeHome(s,6,0,0,0,true);assert.equal(s.version,28);
 const key='home-test-only-example-key-for-roundtrip',file=await sealFile(key,{save:s,profileId:s.profileId,serial:1,at:1});
 for(const saved of [(await openFile(key,wire(file))).save,accountSave(wire(s))]){const r=validateSave(wire(saved));assert.deepEqual(r.homePlus,s.homePlus);assert.deepEqual(r.homestead,s.homestead);}
 for(const bad of [{day:1,kind:12,left:1,uids:[]},{day:1,kind:6,left:99,uids:[]},{day:1,kind:6,left:0,uids:[77]},{day:1,kind:6,left:12,uids:[]},'x',null,[]]){
  const t=wire(s);t.homePlus.loan=bad;const r=validateSave(t);assert.equal(r.homePlus.loan,undefined);assert.deepEqual(r.homestead,s.homestead);assert.deepEqual(r.homePlus.owned,s.homePlus.owned);}
});
test('한 번에 만들어 놓기는 자리와 베리가 맞을 때만, 되돌리면 모두 돌아와요',()=>{
 const s=newSave('바구니',0,3),e=new HomeEditorSession(s,()=>true);s.berries=310;const before=wire(s);
 e.choose(24);e.move(5,11);assert.match(e.make(),/입구/);assert.deepEqual(wire(s),before);
 e.move(0,0);assert.equal(e.make(),'');assert.equal(s.berries,10);assert.equal(s.homePlus.objects.length,1);
 e.choose(24);e.move(1,0);assert.match(e.make(),/베리/);assert.equal(s.berries,10);assert.equal(s.homePlus.objects.length,1);
 assert.ok(e.undo());assert.deepEqual(wire(s),before);
});
test('돌리면 바로 저장되고, 걸리면 다른 방향이나 옆 칸을 찾고, 되돌릴 수 있어요',()=>{
 const s=newSave('바구니',0,3),e=new HomeEditorSession(s,()=>true);s.homestead.owned[18]=1;s.homestead.owned[1]=9;
 placeHome(s,18,10,11,0,true);const uid=s.homestead.objects[0].uid,before=wire(s);
 e.select(uid);assert.ok(e.turn());const o=()=>s.homestead.objects.find(o=>o.uid===uid);assert.equal(o().rotation,1);assert.equal(o().row,10);
 assert.equal(validateSave(wire(s)).homestead.objects[0].rotation,1);assert.equal(e.selection.uid,uid);
 assert.ok(e.undo());assert.deepEqual(wire(s),before);
 e.choose(24);e.rotate();s.berries=300;assert.equal(e.make(),'');assert.equal(s.homePlus.objects[0].rotation,1);assert.equal(validateSave(wire(s)).homePlus.objects[0].rotation,1);
});
test('한 번에 꾸미기는 값을 먼저 알려 주고 바구니를 건드리지 않아요',()=>{
 const s=newSave('바구니',0,3);s.berries=1000;syncBasket(s,DAY);const before=wire(s),{cost,placed}=presetCost(s,'flower',true);assert.deepEqual(wire(s),before);
 const r=applyGardenPreset(s,'flower',true);assert.equal(r.spent,cost);assert.equal(r.placed,placed);assert.equal(s.berries,1000-cost);assert.equal(basketLeft(s,6),12);assert.deepEqual(s.homePlus.loan.uids,[]);
});
