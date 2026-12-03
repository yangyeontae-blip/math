import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newSave,CHARACTERS,OUTFITS,WEAPONS,PETS,RIDES,HAIRSTYLES,FACES,PPOJJAK_PET_ID} from '../src/rules';
import {EXPEDITION_TITLES} from '../src/expedition';
import {AVATAR_LIMITS,ADVENTURE_TITLES,parsePlazaProfile,parsePlazaPose,profileTitles,forestLevelTitle,compatiblePlazaProfile} from '../src/plaza-protocol';
import {plazaProfile} from '../src/plaza-identity';
import {PlazaClient} from '../src/plaza-client';
import * as T from 'three';
import {PLAZA_CAPACITY} from '../src/plaza-protocol';
import {placePlazaLabel,mergePlazaAvatar} from '../src/plaza-world';
const make=()=>plazaProfile(newSave('구름친구',0,3))!;
test('public plaza profile exposes appearance and titles without save data or teacher flags',()=>{const s=newSave('구름친구',0,3);s.berries=1234;s.learning.correct=19;s.teacherMode=true;s.pet=PPOJJAK_PET_ID;s.pets[PPOJJAK_PET_ID]=true;s.selectedTitleId='ppojjaki';s.career.job='ranger';s.career.ranks.ranger=2;const p=plazaProfile(s)!;assert.equal(p.nickname,s.nickname);assert.equal(profileTitles(p).title,'뽀짝이의 수호자');for(const key of ['berries','xp','teacherMode','learning','wrongQuestions','classCode','playerId','email'])assert.equal(key in p,false);assert.equal(s.berries,1234);});
test('plaza catalog bounds and achievement names stay synchronized with the actual catalogs',()=>{assert.deepEqual(AVATAR_LIMITS,{character:CHARACTERS.length,outfit:OUTFITS.length,weapon:WEAPONS.length,hairstyle:HAIRSTYLES.length,face:FACES.length,pet:PETS.length,ride:RIDES.length});assert.equal(PPOJJAK_PET_ID,20);assert.deepEqual(ADVENTURE_TITLES,EXPEDITION_TITLES.map(x=>x.name));});
test('untrusted profiles reject invalid models, HTML, blocked names and arbitrary titles',()=>{const p=make();for(const value of [{...p,nickname:'<x>'},{...p,nickname:'fuck'},{...p,weapon:999},{...p,job:'admin'},{...p,rank:4},{...p,face:NaN},{...p,level:Infinity},{...p,gradeTitle:7},{...p,achievement:-1}])assert.equal(parsePlazaProfile(value),null);assert.equal((parsePlazaProfile({...p,admin:true}) as any).admin,undefined);assert.equal(profileTitles({...p,gradeTitle:3,selectedTitleId:'grade-3'}).title,'3학년 수학 탐험가');});
test('network positions reject non-finite coordinates and remain inside the real plaza bounds',()=>{assert.equal(parsePlazaPose({x:NaN,y:0,z:0,angle:0}),null);assert.deepEqual(parsePlazaPose({x:999,y:-4,z:-999,angle:0}),{x:23.4,y:0,z:-18.4,angle:0});});
class FakeSocket {readyState=0;onopen:any;onclose:any;onmessage:any;onerror:any;sent:string[]=[];send(s:string){this.sent.push(s);}close(){this.readyState=3;}open(){this.readyState=1;this.onopen?.({});}message(m:unknown){this.onmessage?.({data:JSON.stringify(m)});}}
test('client reconnects with fresh identity, clears departed peers and never sends a whole save',()=>{const sockets:FakeSocket[]=[],seen:any[]=[],removed:string[]=[],states:string[]=[];let clears=0;const c=new PlazaClient('wss://plaza.example',{status:s=>states.push(s),player:p=>seen.push(p),leave:id=>removed.push(id),clear:()=>clears++,emote:()=>{}},()=>{const s=new FakeSocket();sockets.push(s);return s as unknown as WebSocket;});const now=Date.now(),p=make(),pose={x:0,y:0,z:8,angle:0};c.sync(true,p,pose,now);const a=sockets[0];a.open();assert.equal(JSON.parse(a.sent[0]).profile.nickname,p.nickname);const id='00000000-0000-4000-8000-000000000001',other='00000000-0000-4000-8000-000000000002';a.message({type:'welcome',room:'central-plaza-v1',id,players:[{id:other,profile:{...p,nickname:'다른친구'},pose}]});assert.equal(c.players.length,1);assert.equal(states.at(-1),'online');a.message({type:'leave',id:other});assert.deepEqual(removed,[other]);a.onclose();assert.equal(c.players.length,0);assert.ok(clears>0);c.sync(true,p,pose,now+20000);assert.equal(sockets.length,2);c.stop();assert.equal(sockets[1].readyState,3);assert.equal(c.connected,false);});
test('client waits for welcome before sending poses and stays silent outside the plaza',()=>{let s:FakeSocket|undefined;const c=new PlazaClient('wss://plaza.example',{status:()=>{},player:()=>{},leave:()=>{},clear:()=>{},emote:()=>{}},()=>{s=new FakeSocket();return s as unknown as WebSocket;});const p=make(),pose={x:0,y:0,z:8,angle:0};c.sync(false,p,pose);assert.equal(s,undefined);c.sync(true,p,pose);s!.open();c.sync(true,p,{...pose,x:1});assert.equal(s!.sent.length,1);c.sync(false,p,pose);assert.equal(s!.readyState,3);});

test('overhead labels prefer vertical stacking when there is room',()=>{const rect={x:422,top:344,bottom:400,width:84};assert.deepEqual(placePlazaLabel(422,400,176,70,844,844,[rect]),{x:422,y:339});});
test('a long title and greeting use a visible free column in a short landscape screen',()=>{const rect={x:422,top:108,bottom:164,width:84};const p=placePlazaLabel(422,164,176,116,844,390,[rect]);assert.ok(p);assert.ok(p.y-116>=25);assert.ok(p.x>rect.x);assert.ok(Math.abs(p.x-rect.x)>=(176+84)/2+4);assert.ok(p.x-88>=8&&p.x+88<=836);});
test('overhead labels stay within the viewport and crowded labels cannot overlap',()=>{assert.deepEqual(placePlazaLabel(0,150,176,60,390,844,[]),{x:96,y:150});assert.equal(placePlazaLabel(100,150,176,60,200,200,[{x:100,top:25,bottom:192,width:184}]),null);});

test('the plaza supports 128 profiles and applies a bounded batch without accepting unknown actors',()=>{assert.equal(PLAZA_CAPACITY,128);const sockets:FakeSocket[]=[],seen:any[]=[];const c=new PlazaClient('wss://plaza.example',{status:()=>{},player:p=>seen.push(p),leave:()=>{},clear:()=>{},emote:()=>{}},()=>{const s=new FakeSocket();sockets.push(s);return s as unknown as WebSocket;});const p=make(),pose={x:0,y:0,z:8,angle:0},id='00000000-0000-4000-8000-000000000001',other='00000000-0000-4000-8000-000000000002';c.sync(true,p,pose);const socket=sockets[0];socket.open();assert.equal(JSON.parse(socket.sent[0]).batchedPoses,true);socket.message({type:'welcome',room:'central-plaza-v1',id,players:[{id:other,profile:p,pose}]});socket.message({type:'poses',players:[{id:other,pose:{...pose,x:2}},{id:'unknown',pose}]});assert.equal(c.players.length,1);assert.equal(c.players[0].pose.x,2);c.stop();});
test('remote avatar compaction keeps the body under its animation transform and preserves two-sided faces',()=>{const root=new T.Group(),body=new T.Group();root.add(body);root.userData.body=body;const head=new T.Mesh(new T.SphereGeometry(.5,8,6),new T.MeshStandardMaterial({color:0xecc39e,side:T.DoubleSide}));head.position.y=1.5;body.add(head);const foot=new T.Mesh(new T.BoxGeometry(.3,.2,.4),new T.MeshStandardMaterial());foot.position.y=.18;body.add(foot);root.userData.feet=[foot];const dispose=mergePlazaAvatar(root),merged=body.getObjectByName('plaza-preserved-body') as T.Mesh;assert.ok(merged);assert.equal(foot.visible,true);assert.equal((merged.material as T.Material).side,T.DoubleSide);body.position.y=1.1;root.updateMatrixWorld(true);merged.geometry.computeBoundingBox();const bounds=merged.geometry.boundingBox!.clone().applyMatrix4(merged.matrixWorld);assert.ok(Math.abs(bounds.min.y-2.1)<.001);dispose();});

test('legacy level titles unlock at exact thresholds without stacking job titles',()=>{
 for(const [level,title] of [[49,''],[50,'베리의 숲 지킴이'],[99,'베리의 숲 지킴이'],[100,'베리의 숲 전설'],[299,'베리의 숲 전설'],[300,'베리의 숲 신']] as const){
  assert.equal(forestLevelTitle(level),title);
  assert.equal(profileTitles({...make(),level,selectedTitleId:undefined}).title,title);
 }
});
test('new salon styles remain visible on the current plaza and safe on older clients',()=>{
 const p={...make(),hairstyle:12,face:16,weapon:38};
 assert.deepEqual(parsePlazaProfile(p),p);assert.deepEqual(compatiblePlazaProfile(p,3),p);
 const older=compatiblePlazaProfile(p,2);assert.deepEqual([older.hairstyle,older.face,older.weapon],[0,0,38]);
});

test('title IDs are sent after capability negotiation and omitted for old servers',()=>{for(const supported of [true,false]){let socket:FakeSocket;const c=new PlazaClient('wss://plaza.example',{status:()=>{},player:()=>{},leave:()=>{},clear:()=>{},emote:()=>{}},()=>{socket=new FakeSocket();return socket as unknown as WebSocket;});const p={...make(),level:100,selectedTitleId:'level-100' as const},pose={x:0,y:0,z:8,angle:0},now=Date.now();c.sync(true,p,pose,now);socket!.open();const join=JSON.parse(socket!.sent[0]);assert.equal(join.titleSelection,true);assert.equal(join.profile.selectedTitleId,undefined);socket!.message({type:'welcome',room:'central-plaza-v1',id:'00000000-0000-4000-8000-000000000001',players:[],features:{titleSelection:supported,avatarCatalog:3}});c.sync(true,p,pose,now+2000);const update=socket!.sent.map(s=>JSON.parse(s)).find(m=>m.type==='profile');assert.equal(update?.profile.selectedTitleId,supported?'level-100':undefined);c.stop();}});

test('a short screen keeps a greeting beside the avatar below a full-width toolbar',()=>{const hud={x:422,top:0,bottom:125,width:844};const p=placePlazaLabel(422,164,176,116,844,390,[hud]);assert.ok(p);assert.ok(p.y-116>hud.bottom+4);assert.ok(Math.abs(p.x-422)>=112);assert.ok(p.y<=382);});

test('narrow phones keep a second nearby name visible below the toolbar without overlap',()=>{const hud={x:195,top:0,bottom:145,width:390},own={x:195,top:150,bottom:225,width:180};const p=placePlazaLabel(195,210,180,85,390,844,[hud,own]);assert.ok(p);assert.ok(p.y-85>own.bottom+4);assert.ok(p.x-90>=8&&p.x+90<=382);});

test('crowded plazas never fling excess nameplates far from their characters into empty ground',()=>{
 const occupied:{x:number;top:number;bottom:number;width:number}[]=[];
 const placed:{x:number;y:number}[]=[];
 for(let i=0;i<27;i++){
  const p=placePlazaLabel(420,400,150,64,844,960,occupied);
  if(p){
   assert.ok(Math.abs(p.x-420)<=165,`horizontal drift too far: ${p.x}`);
   assert.ok(400-p.y<=64+48&&p.y-400<=64+55,`vertical drift too far: ${p.y}`);
   occupied.push({x:p.x,top:p.y-64,bottom:p.y,width:150});
   placed.push(p);
  }
 }
 assert.ok(placed.length>=3&&placed.length<27,'some nearby labels render cleanly while overcrowded ones hide instead of floating randomly');
});
