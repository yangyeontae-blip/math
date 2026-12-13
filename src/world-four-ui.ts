import {curriculumVisualHtml} from './curriculum-visual';
import type {Save} from './rules';
import {CLOUD_ISLANDS,CLOUD_GOAL,BOSS_GOAL,LIGHT_STEP,WORLD_FOUR_NAME,cloudLock,cloudUnits} from './world-four';
import type {cloudRound} from './world-two-rules';

type Round=NonNullable<ReturnType<typeof cloudRound>>;
type Result=NonNullable<ReturnType<Round['answer']>>;
const names={addition:'덧셈',subtraction:'뺄셈',multiplication:'곱셈',division:'나눗셈'};
const back='<button class="secondary wide" data-career-action="open-world4">구름 나라 지도</button>';
export function worldFourBanner(s:Save){
  const lock=cloudLock(s,0);
  return `<div class="world-three-banner ${lock?'':'is-open'}"><div><strong>세계 4 · ${WORLD_FOUR_NAME}</strong><small>${lock||'세 섬의 등불을 켜고 무지개를 되찾아요!'}</small></div><button class="secondary" data-career-action="open-world4">${lock?'미리 보기':'세계 4 지도'}</button></div>`;
}
// Small paper cutouts share a pencil outline and hand-drawn face.
function cutout(id:number,boss:boolean){
  const bodies=boss?[
    '<path fill="#89d9f4" d="M85 58Q100 56 96 35Q110 35 112 46Q117 36 126 39Q126 61 106 66Q95 94 53 90Q10 90 10 58C10 12 79 8 85 58Z"/><path fill="#fff1d6" d="M12 68Q48 82 87 65Q69 109 27 84Z"/><path fill="none" stroke="#cfffff" stroke-width="5" d="M48 20Q38 4 29 12M48 20Q53 1 65 8"/>',
    '<path fill="#ffa655" d="M86 81Q118 95 119 44Q97 53 86 81Z"/><path fill="#ffae68" d="M24 44L18 8Q42 15 51 29Q62 26 73 29Q86 11 105 8L99 45L111 65Q93 87 61 94Q25 85 13 65Z"/><path fill="#fff1d6" d="M15 65Q40 53 61 74Q86 53 109 65Q91 86 61 94Q29 86 15 65Z"/>',
    '<path fill="#ffe28b" d="M34 44Q15 33 27 5L48 30M91 44Q111 33 97 5L75 30"/><path fill="#b6edc6" d="M25 47L6 39Q6 62 22 64C18 106 106 103 101 64Q119 63 119 39L99 47C98 10 27 10 25 47Z"/><path fill="#ffd181" d="M47 26L61 6L76 26L61 38Z"/><ellipse fill="#fff4cb" cx="62" cy="75" rx="27" ry="15"/>'
  ]:[
    '<path fill="#99e4fa" d="M62 6C49 31 20 36 22 65C23 103 101 104 102 65C104 39 76 30 62 6Z"/>',
    '<path fill="#ffe28b" d="M30 77C1 76 6 39 29 40C21 17 49 10 59 26C73 3 106 15 97 39C124 37 124 79 98 76C99 99 72 98 62 85C49 102 25 93 30 77Z"/>',
    '<path fill="#ffc6df" d="M62 6L80 35L116 41L91 64L98 95L62 81L28 95L34 64L8 41L45 35Z"/>'
  ];
  return `<svg viewBox="0 0 130 104" width="${boss?122:100}" aria-hidden="true">
    <g stroke="#5b4853" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${bodies[id]}</g>
    <g transform="translate(${boss&&id===0?48:62} 56)" fill="#493646">
      <ellipse cx="-14" rx="3" ry="5"/><ellipse cx="14" rx="3" ry="5"/>
      <path d="M-6 6Q0 14 6 6" fill="none" stroke="#493646" stroke-width="3" stroke-linecap="round"/>
      <g fill="#f58589" opacity=".8"><ellipse cx="-23" cy="7" rx="6" ry="3"/><ellipse cx="23" cy="7" rx="6" ry="3"/></g>
      <path d="M-18 -13l5 -5m2 4 4 -4" stroke="#fff9e4" stroke-width="4" stroke-linecap="round"/>
    </g></svg>`;
}
function scene(s:Save,id:number,boss:boolean,won=false){
  const island=CLOUD_ISLANDS[id],r=s.world2.clouds[id];
  const lights=won?BOSS_GOAL:boss?r.hits:Math.floor(r.kills/LIGHT_STEP);
  return `<div class="cloud-scene" style="background-image:url('${import.meta.env?.BASE_URL??'./'}art/crayon/bg_${island.scene}.webp')">
    <span aria-hidden="true">${cutout(id,boss)}</span>
    <b>${boss?island.boss:island.monster} · ${boss?'별':'등불'} ${lights}/3 ${'★'.repeat(lights)}${'☆'.repeat(3-lights)}</b></div>`;
}
function play(id:number,boss:boolean,label:string,disabled=false){
  return `<button class="career-primary" data-career-action="cloud-play" data-region="${id}" data-boss="${Number(boss)}" ${disabled?'disabled':''}>${label}</button>`;
}
export function renderWorldFour(s:Save){
  const summary=CLOUD_ISLANDS.map(({id,name})=>{
    const locked=!!cloudLock(s,id);
    return `<span class="cloud-route-status ${locked?'is-locked':'is-open'}" style="min-width:0;overflow-wrap:anywhere">${name} · ${locked?'아직 잠김':'들어갈 수 있어요'}</span>`;
  }).join('<span aria-hidden="true"> · </span>');
  return `<section class="career-sheet cloud-sheet"><header class="career-heading"><small>세계 4 · 내 레벨 ${s.level}</small><h2>${WORLD_FOUR_NAME}</h2><p class="cloud-route-summary" aria-label="세 지역 개방 상태" style="display:flex;flex-wrap:wrap;gap:8px;font-size:16px;line-height:1.5;color:var(--ink,#352D26);background:var(--paper,#FFF7E3)">${summary}</p>
    <p>정령 문제를 3개 맞힐 때마다 등불이 하나씩 켜져요. 등불 3개를 켜고 수호자의 심화 문제 3개를 맞혀요. 다음 섬의 레벨도 확인해요. 틀려도 모은 별은 그대로예요.</p></header>
    ${s.world2.clouds.every(r=>r.wins)?'<h3>🌈 세 섬에 무지개가 돌아왔어요!</h3>':''}
    <div class="cloud-route">${CLOUD_ISLANDS.map(({id,name,level,boss,berries,bonus})=>{
      const r=s.world2.clouds[id],lock=cloudLock(s,id),ready=r.kills===CLOUD_GOAL;
      return `<article>${scene(s,id,ready)}<h3>${name}</h3><strong>레벨 ${level} · ${cloudUnits(s.grade,id).map(u=>names[u]).join(' · ')}</strong>
        <p>정령 ${r.kills}/${CLOUD_GOAL} · ${boss} ${r.wins}승<br>정령마다 기본 ${berries.toLocaleString()}베리<br>첫 완수 +${bonus.toLocaleString()}베리<br>첫 승리 +${(bonus*2).toLocaleString()}베리</p>
        ${lock?'<p>🔒 '+lock+'</p>':''}
        ${play(id,ready,ready?'수호자 도전 · 별 '+r.hits+'/'+BOSS_GOAL:'정령 만나기',!!lock)}
        ${r.wins?play(id,false,'정령과 다시 풀기'):''}</article>`;
    }).join('')}</div>
    <p>하루에 섬마다 정령 100마리, 수호자 3승까지 기본 보상을 받아요. 그 뒤에는 25%를 받아요.</p>
    <button class="secondary wide" data-career-action="open-world3">세계 3 지도</button><button class="career-return" data-career-action="close">게임으로 돌아가기</button></section>`;
}
export function renderCloudRound(s:Save,round:Round,wrong:number[]=[],result?:Result){
  const {id,boss,question,choices}=round,r=s.world2.clouds[id];
  const ready=!boss&&r.kills===CLOUD_GOAL&&!r.wins;
  const feedback=result?`<h3>${result.won?'🌈 수호자 승리!':ready?'등불을 모두 켰어요!':boss?'별을 모았어요!':'정답이에요!'}</h3>
    <p>${question.explanation}</p>
    ${result.berries?`<p>🍓 +${result.berries.toLocaleString()} · 경험치 +${result.xp.toLocaleString()}${result.bonus?' (첫 보너스 포함)':''}</p>`:''}
    ${result.won?'':play(id,boss||ready,ready?'수호자 만나기':'다음 문제')}`:
    `<h3>${question.prompt}</h3>${boss&&question.visual.kind==='pictograph'?curriculumVisualHtml(question.visual):''}<div class="cloud-answers">${choices.map((c,i)=>`<button class="secondary" data-career-action="cloud-answer" data-choice="${i}" ${wrong.includes(i)?'disabled':''}>${c.label}</button>`).join('')}</div>
    <p role="status">${wrong.length?'다시 해 봐요. '+question.hints[Math.min(wrong.length-1,1)]:'알맞은 답을 골라요.'}</p>`;
  return `<section class="career-sheet cloud-sheet cloud-play">${scene(s,id,boss,result?.won)}
    <strong>${CLOUD_ISLANDS[id].name} · ${boss?'수호자 도전':'정령 '+r.kills+'/'+CLOUD_GOAL}</strong>
    ${feedback}${back}</section>`;
}
