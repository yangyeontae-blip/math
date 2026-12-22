import {farmBadge} from './farm';
import {colors,completed,daily,guests,plus,themes} from './home-plus';
import {photo} from './home-stage';
import type {Save} from './rules';

const ink=(i:number)=>i<0?'':'#'+colors[i].toString(16).padStart(6,'0');
/** 손님 그림. 정원에서 걷는 모습과 같은 모델을 찍어요. 아직 못 만난 손님은 몸 전체 그림자예요. */
export const portrait=(i:number,seen:boolean)=>photo('guest:'+i,seen?guests[i][0]:'',seen?'guest-photo':'guest-photo shadow');

export function album(s:Save){
 const seen=plus(s).seen;
 return `<p class="guest-count"><b>${seen.length}</b> / 12 친구를 만났어요</p><div class="guest-book">`+guests.map(([name,hint,line,gift],i)=>seen.includes(i)
  ?`<article class="met">${portrait(i,true)}<b>${name}</b><p>“${line}”</p><small>${photo('item:'+(60+i))}${gift} 장식을 받았어요</small></article>`
  :`<article>${portrait(i,false)}<b>누구일까요?</b><p>“${hint}”</p></article>`).join('')+'</div><button class="secondary wide" data-nav="home">집으로</button>';
}
const swatches=(s:Save,j:number,label:string,first:string)=>`<div class="paint-row" role="group" aria-label="${label} 색"><b>${label}</b><div>${[-1,0,1,2,3,4,5].map(k=>`<button type="button" data-paint="${j}" data-color="${k}" aria-pressed="${plus(s).paint[j]===k}" aria-label="${label} ${k<0?'처음 색':themes[k]+' 색'}"><i style="background:${k<0?first:ink(k)}"></i></button>`).join('')}</div></div>`;
export const paintBox=(s:Save,roof=true)=>`<div class="paint-box">${roof?swatches(s,2,'지붕','#c84f6b'):''}${swatches(s,0,'벽',roof?'#efcf9c':'#fbefd6')}${swatches(s,1,'바닥','#e2c79c')}</div>`;

export function questCard(s:Save,now:number,button=true){
 const q=daily(s,now),done=plus(s).done===q.day;
 return `<section class="home-quest ${done?'done':''}">${photo('item:'+q.kind)}<div><small>${done?'오늘의 부탁을 해냈어요!':'오늘의 부탁'}</small><b>${done?q.math:q.task}</b>${!done&&q.scattered?'<em>개수는 넉넉해요. 줄을 나란히 맞춰 보세요!</em>':!done&&button?'<em>모자란 물건은 부탁 바구니로 빌려줘요.</em>':''}${done?'':`<div class="quest-bar" role="img" aria-label="${q.need}개 중 ${q.have}개 놓았어요"><i style="width:${q.have/q.need*100}%"></i><span>${q.have} / ${q.need}</span></div>`}</div>${button?`<button data-nav="design" class="primary">${done?'더 꾸미기':'꾸미러 가기'}</button>`:''}</section>`;
}
export function book(s:Save,now:number){
 const p=plus(s),id=p.day===daily(s,now).day?p.seen.at(-1):undefined,badge=farmBadge(s,now),full=completed(s);
 const door=(nav:string,picture:string,label:string,small='')=>`<button data-nav="${nav}" class="home-door">${photo(picture)}<b>${label}</b>${small?`<small>${small}</small>`:''}</button>`;
 return `<section class="home-book"><div class="home-scene" id="home-scene" role="img" aria-label="내가 꾸민 집과 정원"></div><p class="home-say" id="home-say" role="status">${id===undefined?'물건을 톡 눌러 보세요!':guests[id][0]+' 손님이 놀러 왔어요!'}</p></section>
 <nav class="home-doors">${door('room','room:0','내 방')}${door('garden','item:6','정원')}${door('farm','item:11','농장',badge)}${door('guests','guest:'+(id??p.seen.at(-1)??0),'손님 도감',p.seen.length+' / 12')}</nav>
 ${questCard(s,now)}
 ${id===undefined?'':`<section class="home-guest">${portrait(id,true)}<div><b>${guests[id][0]}</b><p>“${guests[id][2]}”</p><small>${photo('item:'+(60+id))}${guests[id][3]} 장식을 선물로 주었어요</small></div></section>`}
 <section class="home-card"><h3>우리 집 색칠하기</h3>${paintBox(s)}</section>
 <section class="home-card"><h3>모으는 재미, 테마 여섯 벌</h3><p>한 벌을 다 모으면 내 방에 테마 빛이 내려요.</p><div class="theme-shelf">${themes.map((t,i)=>{const have=p.owned.slice(i*6,i*6+6);return `<article class="${full[i]?'full':''}"><header><b>${t}</b><small>${full[i]?'다 모았어요!':have.filter(Boolean).length+' / 6'}</small></header><div>${have.map((n,k)=>photo('item:'+(24+i*6+k),'',n?'':'shadow')).join('')}</div></article>`;}).join('')}</div></section>
 <button class="secondary wide" data-nav="residents">주민 부탁과 추억</button>`;
}
