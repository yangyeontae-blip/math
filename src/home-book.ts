import {farmBadge} from './farm';
import {colors,completed,daily,gardenObjects,guests,plus,themes} from './home-plus';
import type {Save} from './rules';
const ink=(i:number)=>i<0?'#ce6375':'#'+colors[i%6].toString(16);
export function portrait(i:number,seen:boolean){
 const c=seen?['#f3c458','#bd92d9','#af805b','#cb7144','#eee0ca','#8875ac','#e48756','#986b52','#faf5eb','#90b9bb','#88bd75','#b4a0ba'][i]:'#736d69';
 const ears=[0,10].includes(i)?'':[-1,1].map(d=>'<ellipse cx="'+(40+d*(i===1?24:16))+'" cy="23" rx="'+(i===1?13:8)+'" ry="'+[0,20,9,12,21,10,14,8,7,13,0,10][i]+'" fill="'+c+'"/>').join('');
 return `<svg width="80" height="68" viewBox="0 0 80 68" aria-hidden="true">${ears}<ellipse cx="40" cy="39" rx="26" ry="23" fill="${c}"/>${seen?`<path d="M30 34v4m20-4v4" stroke="#47382e" stroke-width="4" stroke-linecap="round"/><ellipse cx="40" cy="45" rx="${i?4:13}" ry="3" fill="${i?'#754c49':'#dc8334'}"/>${i===2?'<g fill="none" stroke="#402e26" stroke-width="2"><circle cx="30" cy="36" r="10"/><circle cx="50" cy="36" r="10"/></g>':''}`:''}</svg>`;
}
export function album(s:Save){
 return '<div class="guest-book">'+guests.map(([name,hint,line,gift],i)=>{
 const seen=plus(s).seen.includes(i);
 return `<article>${portrait(i,seen)}<b>${seen?name:'누구일까요?'}</b><p>${hint}</p>${seen?line+'<br>선물 · '+gift+' 장식':''}</article>`
 }).join('')+'</div><button class="secondary wide" data-nav="home">집으로</button>';
}
export function book(s:Save,now:number){
 const p=plus(s),q=daily(s,now),id=p.day===q.day?p.seen.at(-1):undefined;
 const dots=gardenObjects(s).sort((a,b)=>a.row-b.row).map(o=>{
  const k=o.kind,c=ink(k>=24?Math.floor((k-24)/6):k);
  const garden=k<3?'<rect x="-10" y="-4" width="20" height="8" rx="3" fill="#ebd5ac"/>':
    k===3||k===4?'<path d="M-8 -10V1M8 -10V1M-9 -6H9" stroke="#9b6949" stroke-width="4"/>':
    k===10||k===11?'<path d="M0 0V-15" stroke="#875a43" stroke-width="5"/><circle cy="-20" r="12" fill="#649667"/>':
    k===12||k===17||k>=24&&k<60&&k%6===2?'<ellipse rx="11" ry="5" fill="#72cde2" stroke="#fff6d2"/>':
    k>=6&&k<=9?'<path d="M0 0V-8" stroke="#48794a" stroke-width="3"/><circle cy="-10" r="6" fill="'+c+'"/><circle cy="-10" r="2" fill="#fff4b8"/>':
    '<rect x="-8" y="-12" rx="4" width="16" height="12" fill="'+c+'"/><path d="M-6 -9H6" stroke="#fff4d7"/>';
  return `<g transform="translate(${101+o.column*25} ${138+o.row*8})"><ellipse rx="10" ry="4" fill="#58442155"/>${garden}</g>`;
 }).join('');
 return `<section class="home-book"><svg viewBox="0 0 480 250" aria-label="내 지붕과 정원 배치"><image href="${import.meta.env.BASE_URL}art/notices/home-2026-12-22.webp" width="480" height="250" preserveAspectRatio="xMidYMid slice"/><path d="M72 135Q244 94 405 135L435 239H46Z" fill="#bdd595" opacity=".91"/><path d="M190 126V72H290V126" fill="${p.paint[0]<0?'#ffe4bc':ink(p.paint[0])}"/><path d="M171 78L240 25L309 78Z" fill="${ink(p.paint[2])}"/><path d="M224 126V98Q240 75 256 98V126" fill="#80503c"/>${dots}</svg>
 <button data-nav="room">방</button><button data-nav="garden">정원</button><button data-nav="farm">농장</button><button data-nav="guests">손님 도감 ${p.seen.length}/12</button></section>
 ${id===undefined?'':portrait(id,true)+guests[id][0]+' · '+guests[id][2]+' 선물은 꾸미기 목록에 있어요.'}
 <small>${farmBadge(s,now)}</small><p>오늘의 부탁 · ${p.done===q.day?'완성했어요!':q.task}</p><button data-nav="design" class="primary wide">정원에 놓아 보기</button>
 <details><summary>집 색칠과 테마 수집</summary>${['벽지','바닥','지붕'].map((label,j)=>`<label>${label}<select data-paint="${j}">${['처음 색',...themes].map((t,k)=>`<option value="${k-1}" ${p.paint[j]===k-1?'selected':''}>${t}</option>`).join('')}</select></label>`).join('')}
 <p>여섯 종류를 모으면 방에 빛이 내려요.</p>${themes.map((t,i)=>t+' '+(completed(s)[i]?'완성':p.owned.slice(6*i,6*i+6).filter(Boolean).length+'/6')).join(' · ')}</details><button class="secondary wide" data-nav="residents">주민 부탁과 추억</button>`;
}
