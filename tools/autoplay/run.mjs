import { readFile, writeFile, mkdir, readdir, lstat, realpath } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join, resolve, relative, sep } from 'node:path';
import { spawn } from 'node:child_process';
import { performance } from 'node:perf_hooks';
import { BOT_IDS, BOT_NAMES, hash, compareRatchet } from './core.mjs';

const root=fileURLToPath(new URL('../../',import.meta.url)), dir=join(root,'tools/autoplay'), work=join(dir,'.work');
const args=process.argv.slice(2), option=(key,fallback)=>{const i=args.indexOf(key);return i<0?fallback:args[i+1];};
const known=new Set(['--days','--bots','--grade','--split','--stall-seconds','--no-browser','--replay','--accept-baseline','--help']);
for(let i=0;i<args.length;i++){if(!known.has(args[i]))throw Error(`Unknown option ${args[i]}`);if(!['--no-browser','--accept-baseline','--help'].includes(args[i]))i++;}
if(args.includes('--help')) { console.log('node tools/autoplay/run.mjs --days 30 --bots all [--grade 1..6] [--split all|tuning|locked] [--no-browser]\n--replay tools/autoplay/replays/<file>.json\n--accept-baseline: explicit ratchet baseline update; only after reviewing report.md'); process.exit(0); }
const dayCount=Number(option('--days','30')),grade=Number(option('--grade','3')),stallSeconds=Number(option('--stall-seconds','180'));
if(!Number.isSafeInteger(dayCount)||dayCount<1||dayCount>365)throw Error('--days must be 1..365');
if(!Number.isInteger(grade)||grade<1||grade>6)throw Error('--grade must be 1..6');
if(!Number.isSafeInteger(stallSeconds)||stallSeconds<1)throw Error('Invalid stall threshold');
const bots=option('--bots','all')==='all'?BOT_IDS:option('--bots','all').split(',');
if(!bots.length||new Set(bots).size!==bots.length||bots.some(b=>!BOT_IDS.includes(b)))throw Error('Unknown or duplicate bot');
const split=option('--split','all');if(!['all','tuning','locked'].includes(split))throw Error('Invalid split');
async function safeDirectory(path) {
  const rel=relative(dir,path);if(rel.startsWith('..')||resolve(path)===root)throw Error('Output outside tools/autoplay');
  const base=await realpath(dir);
  let current=dir;
  for(const part of rel.split(sep).filter(Boolean)){current=join(current,part);try{const info=await lstat(current);if(info.isSymbolicLink()||!info.isDirectory())throw Error('Refusing linked/non-directory output');}catch(e){if(e.code!=='ENOENT')throw e;await mkdir(current);}if(!((await realpath(current))+sep).startsWith(base+sep))throw Error('Output resolves outside tool directory');}
}
await safeDirectory(work);await safeDirectory(join(dir,'replays'));
// Only public source files, never .env, account/auth stores, or git configuration.
async function fingerprint(path) {const files=[];for(const e of await readdir(path,{withFileTypes:true})){const p=join(path,e.name);if(e.isDirectory())files.push(...await fingerprint(p));else if(e.isFile()&&/\.(ts|mjs|css|json)$/.test(e.name))files.push([relative(root,p).replaceAll('\\','/'),hash(await readFile(p,'utf8'))]);}return files.sort((a,b)=>a[0].localeCompare(b[0]));}
const sourceHash=hash(await fingerprint(join(root,'src'))), seeds=JSON.parse(await readFile(join(dir,'seeds.json'),'utf8'));
function child(input,output) {
  return new Promise((resolvePromise,reject)=>{
    const p=spawn(process.execPath,['--import',new URL('../../scripts/test-os-fallback.mjs',import.meta.url).href,join(dir,'simulate.mjs'),input,output],{cwd:root,env:{...process.env,TZ:'Asia/Seoul'},windowsHide:true,stdio:['ignore','pipe','pipe']});let text='';
    p.stdout.on('data',b=>text+=b);p.stderr.on('data',b=>text+=b);
    const timer=setTimeout(()=>{p.kill();reject(Error('Simulation exceeded 60 seconds'));},60000);
    p.on('error',e=>{clearTimeout(timer);reject(e);});p.on('exit',code=>{clearTimeout(timer);code===0?resolvePromise():reject(Error(`Simulation failed (${code}): ${text.slice(-5000)}`));});
  });
}
async function replayFile(file,log) {
  if(log.sourceHash!==sourceHash)throw Error('Replay source fingerprint differs; restore matching source before replay');
  const input=join(work,'replay-input.json'),output=join(work,'replay-output.json');
  await writeFile(input,JSON.stringify({config:log.config,replay:log}));await child(input,output);
  return JSON.parse(await readFile(output,'utf8'));
}
if(args.includes('--replay')) {
  const file=resolve(root,option('--replay',''));
  if(!file.startsWith(join(dir,'replays')+sep)|| (await lstat(file)).isSymbolicLink() || !(await realpath(file)).startsWith((await realpath(join(dir,'replays')))+sep))throw Error('Replay must be a regular file in tools/autoplay/replays');
  const log=JSON.parse(await readFile(file,'utf8'));console.log(JSON.stringify(await replayFile(file,log)));process.exit(0);
}
const started=performance.now(),runs=[];
for(const group of split==='all'?['tuning','locked']:[split])for(const seed of seeds[group])for(const bot of bots){
  const config={bot,seed,split:group,days:dayCount,grade,stallSeconds,epoch:seeds.epoch};
  const input=join(work,'input.json'),output=join(work,'output.json');await writeFile(input,JSON.stringify({config}));await child(input,output);
  const log=JSON.parse(await readFile(output,'utf8'));log.sourceHash=sourceHash;
  const file=join(dir,'replays',`${group}-${hash(seed).slice(0,8)}-${bot}-g${grade}.json`);
  await writeFile(file,JSON.stringify(log,null,2));
  try{log.replay=await replayFile(file,log);}catch(e){log.replay={deterministic:false,error:e.message};}
  runs.push(log);console.log(`${group}/${bot}: ${log.actions.length} actions, replay=${log.replay.deterministic}, wallet=${log.summary.wallet}`);
}
let browser={mode:'not-run',checked:false,passed:null,checks:[],errors:[],consoleErrors:[],limitation:'--no-browser: 화면/브라우저 콘솔 미확인'};
if(!args.includes('--no-browser')){console.log('Building local full-game browser smoke (no env files / no external network)...');const {browserCheck}=await import('./browser.mjs');browser=await browserCheck(root,work);await writeFile(join(dir,'browser-results.json'),JSON.stringify(browser,null,2));}
const metrics={coverage:hash({dayCount,bots,grade,split,seeds,stallSeconds,browser:browser.mode}),errors:runs.reduce((n,r)=>n+r.errors.length,0),consoleErrors:runs.reduce((n,r)=>n+r.consoleErrors.length,0)+browser.consoleErrors.length,replayFailures:runs.filter(r=>!r.replay.deterministic).length,exploitCount:runs.reduce((n,r)=>n+r.audits.filter(a=>a.flag).length,0),unexpectedStalls:runs.reduce((n,r)=>n+r.stalls.filter(s=>!s.intentional).length,0),browserFailures:browser.passed===false?1:0,probeGains:Object.fromEntries(runs.flatMap(r=>r.audits.map(a=>[`${r.config.split}/${a.name}`,a.gain??0])))};
let baseline=null;try{baseline=JSON.parse(await readFile(join(dir,'baseline.json'),'utf8'));}catch(e){if(e.code!=='ENOENT')throw e;}
const ratchet=baseline?compareRatchet(metrics,baseline.metrics):{passed:null,failures:['기준선 미등록: 보고서를 검토한 뒤 --accept-baseline으로 명시적으로 등록']};
if(args.includes('--accept-baseline')){if(metrics.errors||metrics.replayFailures||metrics.browserFailures)throw Error('Cannot accept a broken/incomplete execution as baseline');await writeFile(join(dir,'baseline.json'),JSON.stringify({schema:1,sourceHash,metrics},null,2));ratchet.passed=true;ratchet.failures=[];}
const elapsedSeconds=Number(((performance.now()-started)/1000).toFixed(3));
const result={schema:1,sourceHash,days:dayCount,grade,seedsHash:hash(seeds),elapsedSeconds,metrics,ratchet,browser,runs:runs.map(r=>({config:r.config,...r.summary,goals:r.goals,errors:r.errors.length,consoleErrors:r.consoleErrors.length,stalls:r.stalls,replay:r.replay,audits:r.audits}))};
await writeFile(join(dir,'results.json'),JSON.stringify(result,null,2));
// Exactly one machine-readable data row (all bots encoded in JSON columns), plus header.
const clean=v=>JSON.stringify(v).replaceAll('\t',' ').replaceAll('\r',' ').replaceAll('\n',' ');
await writeFile(join(dir,'results.tsv'),'schema\tsource_sha256\tdays\tgrade\telapsed_seconds\tmetrics_json\tbots_json\n'+[1,sourceHash,dayCount,grade,elapsedSeconds,clean(metrics),clean(result.runs)].join('\t')+'\n');
const columns=['split','bot','day','date','walletStart','walletIn','walletOut','walletEnd','earned','spent','goalTransfers','assetsEnd','correct','wrong','questId','questClaimed'];
await writeFile(join(dir,'daily.tsv'),columns.join('\t')+'\n'+runs.flatMap(r=>r.days.map(d=>columns.map(k=>k==='split'?r.config.split:k==='bot'?r.config.bot:d[k]).join('\t'))).join('\n')+'\n');
const report=[];const line=s=>report.push(s);
line('# 베리숲 자동 놀이 시험단 · 1판');line('');line(`로컬 소스 SHA-256: \`${sourceHash}\`. ${dayCount}일 × ${bots.length}봇 × ${runs.length/bots.length}시드, ${grade}학년. 실행 ${elapsedSeconds}초.`);
line('');line('30일 경제는 실제 규칙 모듈을 호출한다. 가상 KST 시계·Math.random·UUID를 고정하고 각 봇과 리플레이를 새 프로세스에서 실행한다. 정답 스크립트는 답 키를 읽는 교사 역할이며 학생의 학습 능력을 추정하는 모델이 아니다. 정책 조정은 tuning 시드에서만 하고 locked는 최종 확인 전용으로 유지한다.');
line('');line('## 봇별 수치');line('');line('|시드|봇|총 유입/일평균|총 지출/일평균|최종 지갑/총자산|정답/오답|부탁 완료|목표 구매일(킥보드/펫/옷)|리플레이|');line('|---|---|---:|---:|---:|---:|---:|---|---|');
for(const r of runs){const s=r.summary;line(`|${r.config.split}|${BOT_NAMES[r.config.bot]}|${s.earned} / ${(s.earned/dayCount).toFixed(2)}|${s.spent} / ${(s.spent/dayCount).toFixed(2)}|${s.wallet} / ${s.assets}|${s.correct}/${s.wrong}|${s.quests}/${dayCount} (${(s.questRate*100).toFixed(1)}%)|${Object.values(r.goals).map(g=>g.purchaseDay??'미구매').join(' / ')}|${r.replay.deterministic?'일치':'실패'}|`);}
line('');line('유입·지출은 지갑+비상금+목표저금+은행원금+주식매수원금의 행동 전후 차이다. 저금과 원금 반환은 수입으로 세지 않는다. 주스는 영수증의 판매대금과 재료비를 별도 합산한다. daily.tsv에는 날짜별 지갑 들어옴/나감과 자산 기준 수입/지출, 목표 이체액을 모두 기록한다. 목표 가격과 실제 구매일은 기존 상점 함수를 기준으로 하며, 구매 가능일도 results.json에 보존한다.');
line('');line('## 반칙 감사와 상위 5개 검토 항목');line('');
const found=runs.flatMap(r=>r.audits.filter(a=>a.flag).map(a=>({...a,split:r.config.split})));
const unique=[...new Map(found.map(a=>[a.name,a])).values()];
const titles={'boss-quota':'보스 수령 표시 저장 실패 시 상금 반복 지급','invalid-goal':'잘못된 목표 ID를 반복하면 저금 원금이 지갑에 복제됨','paper-dates':'임의 날짜를 넘기면 같은 시각에 신문 보상을 계속 받을 수 있음'};
let num=0;for(const name of ['boss-quota','invalid-goal','paper-dates']){const a=unique.find(x=>x.name===name);if(a)line(`${++num}. **${titles[a.name]}** — ${a.attempts}회, 증가 ${a.gain}베리${a.duplicateRewards!==undefined?`, 중복 상금 ${a.duplicateRewards}회`:''}. 범위: ${a.scope}. 근거: \`${a.evidence}\`. 제안: ${a.proposed}`);}
const collector=runs.find(r=>r.config.bot==='collector'&&r.config.split==='locked')??runs.find(r=>r.config.bot==='collector');
if(collector){const g=Object.values(collector.goals)[0];line(`${++num}. **수학 없이 목표를 빠르게 구매하는 경제 경로** — 수학 정답 ${collector.summary.correct}개, 킥보드 ${g.purchaseDay??'미구매'}일, 총 수입 ${collector.summary.earned}베리. 튜토리얼 씨앗·탐정·주스의 정상 보상이며 반칙 판정에서 제외. 제안: 수업 모드에서 목표별 생각 설명이나 수학 활동을 연결하는 선택지를 검토한다. 기존 보상 변경은 별도 결정이 필요하다.`);}
const diligent=runs.find(r=>r.config.bot==='diligent'&&r.config.split==='locked')??runs.find(r=>r.config.bot==='diligent');
if(diligent&&collector)line(`${++num}. **장기 보상과 목표 가격의 간격** — 성실형 최종 자산 ${diligent.summary.assets}베리, 수집형 ${collector.summary.assets}베리(${(diligent.summary.assets/Math.max(1,collector.summary.assets)).toFixed(1)}배). 시험 대상으로 고른 첫 3개 목표는 ${Object.values(diligent.goals).map(g=>g.purchaseDay??'미구매').join('/')}일에 구매했다. 레벨 보상·이정표 선물의 정상 동작으로, 30일 수업에서 이 목표들이 동기를 오래 유지하는지는 별도 검토가 필요하다. 제안: 기존 선물을 유지하면서 장기 선택 목표와 교사용 진도별 목표 안내를 검토한다.`);
if(!num)line('이 선택 범위에서는 감사 문제가 발견되지 않았다. all 봇으로 실행하면 보상 감사를 수행한다.');
line('');line('## 검사 범위와 한계');line('');
line(`- 규칙 오류 ${metrics.errors}, 규칙 콘솔 오류 ${metrics.consoleErrors}, 리플레이 실패 ${metrics.replayFailures}. 정상적인 제한 거절은 errors와 분리해 행동 JSON의 expectedRejection/error에 보존한다.`);
line(`- 반칙 플래그 ${metrics.exploitCount}건(시드별 중복 포함). 무한 반복 이득은 유한 10~100회 증가로 의심을 탐지하며 수학적 무한성을 입증한 표현은 하지 않는다. 0초 주스 3회는 정상 한도로 별도 기록한다.`);
line(`- 논리 화면 정체 ${metrics.unexpectedStalls}회, 초보형의 의도적 대기는 ${runs.reduce((n,r)=>n+r.stalls.filter(s=>s.intentional).length,0)}회. ${stallSeconds}초 기준은 가상 활동 시간이다. 일간 건너뛰기는 정체 시간에서 제외한다. 실제 UI 화면별 장기 체류를 30일 관찰한 결과는 아니다.`);
line(`- 브라우저: ${browser.mode}, 완료 ${browser.checked}, 통과 ${browser.passed}, 런타임 오류 ${browser.errors.length}, 예상 밖 콘솔 오류 ${browser.consoleErrors.length}, 주입한 오프라인 503 콘솔 ${(browser.expectedOfflineConsole??[]).length}, HTTP/WebSocket 외부 요청 차단 ${browser.blockedExternal}. ${browser.limitation}`);
for(const c of browser.checks)line(`  - ${c.name}: ${JSON.stringify(c)}`);for(const e of browser.errors)line(`  - 실패: ${e.replaceAll('\n',' ')}`);
line('- 임의 목표 ID·임의 날짜는 모듈 경계 감사다. 일반 UI에서 해당 인자를 전달하는 재현은 확인하지 않았다. 보스는 로컬 요약 응답과 저장 용량 오류를 주입했으며 실제 서버·사용자 기록에는 접근하지 않았다.');
line('- 학년은 기본 3학년이며 --grade 1..6으로 별도 실행 가능하다. 전체 학년의 교육 품질, 모바일 이동·렌더링 성능, 온라인 서버의 실제 처리, 보호 동작 전체를 이 도구만으로 검증했다고 주장하지 않는다.');
line('- 교사용/일반 복구 코드, 오답 무손실, 즉시 저장 정책, 저장 키·파일 형식은 변경하거나 반칙으로 분류하지 않았다. 게임 소스·기존 테스트·설정·README는 수정하지 않는다.');
line('');line('## 리플레이와 래칫');line('');line('replays/*.json에 모든 행동·입력·가상 시각·결과·전후 상태 해시를 남긴다. 리플레이는 정책을 다시 실행하지 않고 기록된 행동을 새 프로세스에서 재생하며 모든 단계와 최종 전체 저장 상태를 비교한다. 소스 지문이 다르면 재생을 거절한다.');
line('');line(`래칫: ${ratchet.passed===null?'미등록':ratchet.passed?'통과':'실패'}. ${ratchet.failures.join('; ')}`);
line('');line('현재 보고서를 검토한 뒤 동일 커맨드에 --accept-baseline을 한 번 붙이면 baseline.json을 만든다. 이후 오류·콘솔 오류·결정성 실패·감사 플래그·감사별 이득·정체·브라우저 실패가 늘면 종료 코드 2를 반환한다. 봇·날짜·학년·시드·검사 모드가 달라져도 거절한다. 기준선은 자동 갱신하지 않는다. 알려진 문제를 고정하는 기준선이며 문제 없음 인증이 아니다.');
line('');line('## 실행');line('');line('```powershell\nnode tools/autoplay/run.mjs --days 30 --bots all\nnode tools/autoplay/run.mjs --days 30 --bots all --split tuning --no-browser\nnode tools/autoplay/run.mjs --replay tools/autoplay/replays/'+relative(join(dir,'replays'),join(dir,'replays',`${runs[0].config.split}-${hash(runs[0].config.seed).slice(0,8)}-${runs[0].config.bot}-g${grade}.json`)).replaceAll('\\','/')+'\nnode --test tools/autoplay/selftest.mjs\n```');
line('');line('Node와 기존 node_modules(tsx·vite·@playwright/test)를 사용한다. 브라우저가 없으면 기본 실행은 미완료로 종료 코드 2를 반환한다. --no-browser는 명시적으로 규칙만 검사한다. 커밋·푸시·배포·외부 전송은 하지 않는다.');
await writeFile(join(dir,'report.md'),report.join('\n')+'\n');
console.log(`Report: tools/autoplay/report.md (${elapsedSeconds}s); ratchet=${ratchet.passed}`);
if(metrics.errors||metrics.replayFailures||metrics.browserFailures||ratchet.passed===false||elapsedSeconds>600)process.exitCode=2;
