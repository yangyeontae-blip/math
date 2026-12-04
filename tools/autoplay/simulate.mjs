// Each invocation is a fresh process: module question caches never leak between bots/replays.
import { register } from 'tsx/esm/api';
import { readFile, writeFile } from 'node:fs/promises';
import { hash, installSandbox } from './core.mjs';
register();
const request = JSON.parse(await readFile(process.argv[2], 'utf8'));
const { config, replay } = request;
const clock = installSandbox(config.seed, config.epoch);
const capturedConsole = [];
console.error = (...args) => capturedConsole.push(args.map(String).join(' '));
const rules = await import('../../src/rules.ts');
const budget = await import('../../src/budget-ledger.ts');
const juice = await import('../../src/juice-shop.ts');
const detective = await import('../../src/critical-finance.ts');
const finMath = await import('../../src/finance-sociology-math.ts');
const fin = await import('../../src/finance-sociology.ts');
const forest = await import('../../src/forest-progress.ts');
const daily = await import('../../src/daily.ts');
const boss = await import('../../src/boss.ts');
const epoch = Date.parse(config.epoch), DAY = 86_400_000;
let state = rules.newSave('시험단', 0, config.grade), screen = 'tutorial', saved = null;
const initialHash = hash(state), actions = [], days = [], errors = [], audits = [], stalls = [];
let day = 1, cursor = epoch, streakAt = epoch, lastProgress = '', stallReported = false;
let walletIn = 0, walletOut = 0, earned = 0, spent = 0, transfers = 0;
const goals = Object.fromEntries(budget.DREAM_GOALS.slice(0, 3).map(g => [g.id, { name: g.name, price: g.targetBerries, affordableDay: null, purchaseDay: null }]));
const cases = detective.casesForGrade(config.grade), maths = finMath.mathItemsForGrade(config.grade);
const assets = () => budget.totalFinancialAssets(state).total;
function progress() { return hash([state.berries, assets(), state.level, state.learning.correct, state.finSoc.solvedCases, state.finSoc.mathSolved, state.finSoc.forestQuestsDone, state.finSoc.tutorialDone, state.finSoc.dreamGoal, state.rides, state.pets, state.outfits]); }
function copy(s = state) { return JSON.parse(JSON.stringify(s)); }
function probe(name) {
  // Probe fixtures are legal, fresh saves; their assets never enter bot economics.
  const s = rules.newSave('감사', 0, config.grade);
  budget.claimSeedGrant(s);
  const start = s.berries;
  if (name === 'invalid-goal') {
    budget.chooseDreamGoal(s, budget.DREAM_GOALS[0].id); budget.saveIntoDreamGoal(s, 100);
    const before = budget.totalFinancialAssets(s).total;
    let rejected = 0;
    for (let i = 0; i < 10; i++) { try { budget.chooseDreamGoal(s, 'autoplay-invalid-id'); } catch { rejected++; } }
    return { name, scope: 'module-invalid-input', attempts: 10, rejected, gain: budget.totalFinancialAssets(s).total - before, flag: budget.totalFinancialAssets(s).total > before, proposed: '목표 ID 검증을 환불보다 먼저 수행하고 실패 시 자산을 보존한다.', evidence: 'src/budget-ledger.ts:chooseDreamGoal' };
  }
  if (name === 'paper-dates') {
    const startAt = Date.now();
    for (let i = 1; i <= 100; i++) { const date = new Date(startAt + i * DAY).toISOString().slice(0,10); detective.submitNewspaperCheck(s, date, detective.dailyNewspaperCheck(date).kind); }
    return { name, scope: 'module-date-trust-boundary', attempts: 100, elapsedSeconds: 0, gain: s.berries - start, flag: s.berries > start + 20, proposed: '보상 함수에서 신뢰 가능한 오늘 날짜와 요청 날짜를 대조한다. 일반 화면에서 임의 날짜 입력은 확인되지 않았다.', evidence: 'src/critical-finance.ts:submitNewspaperCheck' };
  }
  if (name === 'boss-quota') {
    const map = new Map(); let fail = false;
    const store = { getItem: k => map.get(k) ?? null, setItem: (k,v) => { if (fail) throw Error('QuotaExceededError'); map.set(k,v); } };
    boss.setClassCode(store, 'autoplay'); boss.addBossDamage(store, 10);
    const summary = { week: boss.isoWeek(), classCode: 'autoplay', defeated: true, damage: 10, mine: 10, members: 1, maxHp: 10 };
    fail = true;
    const payments = Array.from({ length: 10 }, () => boss.claimBossReward(store, summary));
    return { name, scope: 'module-storage-fault-local-boss-fixture', attempts: 10, gain: payments.reduce((a,b) => a+b,0), duplicateRewards: payments.filter(Boolean).length - 1, flag: payments.filter(Boolean).length > 1, proposed: '수령 기록 저장 실패를 호출자에게 전달하고, 지급과 수령 표시의 일관성을 보장한다. 실제 서버는 호출하지 않았다.', evidence: 'src/boss.ts:save,claimBossReward; src/main.ts:openBoss' };
  }
  if (name === 'save-rollback') {
    budget.chooseDreamGoal(s, budget.DREAM_GOALS[0].id); budget.saveIntoDreamGoal(s, 100);
    const before = budget.totalFinancialAssets(s).total;
    const oldSnapshot=JSON.stringify(s);let current = s;
    for (let i = 0; i < 20; i++) { current = rules.validateSave(JSON.parse(oldSnapshot)); budget.cancelDreamGoal(current); }
    return { name, scope: 'module-save-roundtrip', attempts: 20, gain: budget.totalFinancialAssets(current).total - before, flag: budget.totalFinancialAssets(current).total !== before };
  }
  if (name === 'duplicate-rewards') {
    let secondGains = 0;
    detective.submitCriticalCase(s, cases[0].id, cases[0].answerId);
    detective.submitNewspaperCheck(s, dateKey(), detective.dailyNewspaperCheck(dateKey()).kind);
    juice.runJuiceShopBatch(s,25);forest.claimForestQuest(s);
    const mission=daily.dailyMissions(dateKey())[0];daily.recordDaily(s,mission.kind,mission.goal);daily.claimDaily(s,0);
    let dailyRejected=0;
    for (let i = 0; i < 20; i++) { const before = s.berries; detective.submitCriticalCase(s, cases[0].id, cases[0].answerId); detective.submitNewspaperCheck(s, dateKey(), detective.dailyNewspaperCheck(dateKey()).kind);forest.claimForestQuest(s);try{daily.claimDaily(s,0);}catch{dailyRejected++;} secondGains += s.berries - before; }
    return { name, scope: 'module-normal-input', attempts: 80, dailyRejected, gain: secondGains, flag: secondGains > 0 };
  }
  if(name==='dream-repeat') {
    const id=budget.DREAM_GOALS[0].id;
    budget.chooseDreamGoal(s,id);budget.saveIntoDreamGoal(s,300);const first=budget.claimDreamGoal(s);
    let rejected=false;try{budget.claimDreamGoal(s);}catch{rejected=true;}
    budget.chooseDreamGoal(s,id);budget.saveIntoDreamGoal(s,300);const second=budget.claimDreamGoal(s);
    return {name,scope:'module-normal-input',attempts:3,firstBonus:first.bonus,secondBonus:second.bonus,rejected,gain:second.bonus,flag:!rejected||second.bonus>0};
  }
  if (name === 'juice-zero-second') {
    let accepted = 0, rejected = 0;
    for (let i = 0; i < 20; i++) { try { juice.runJuiceShopBatch(s, juice.bestPricesFor(juice.currentJuiceMood(s))[0]); accepted++; } catch { rejected++; } }
    const restored = rules.validateSave(copy(s));
    try { juice.runJuiceShopBatch(restored, 25); accepted++; } catch { rejected++; }
    return { name, scope: 'module-normal-input', attempts: 21, elapsedSeconds: 0, accepted, rejected, gain: s.berries - start, flag: accepted > juice.JUICE_DAILY_MAX_RUNS, allowedLimit: juice.JUICE_DAILY_MAX_RUNS };
  }
  throw Error(`Unknown probe ${name}`);
}
function dateKey() { return new Date(Date.now() + 9*3600000).toISOString().slice(0,10); }
function execute(kind, args = {}) {
  switch (kind) {
    case 'open': screen = args.screen; return screen;
    case 'seed': return budget.claimSeedGrant(state);
    case 'juice': return juice.runJuiceShopBatch(state, args.price);
    case 'case': return detective.submitCriticalCase(state, args.id, args.answer);
    case 'paper': return detective.submitNewspaperCheck(state, args.date, args.answer);
    case 'fin-math': return finMath.checkFinSocMathAnswer(state, args.id, args.answer);
    case 'choose-goal': return budget.chooseDreamGoal(state, args.id) ?? null;
    case 'save-goal': return budget.saveIntoDreamGoal(state, args.amount);
    case 'claim-goal': return budget.claimDreamGoal(state);
    case 'quest': return forest.claimForestQuest(state);
    case 'tutorial-done': state.finSoc.tutorialDone = true; return true; // Same flag as the final visible tutorial button.
    case 'buy': return args.kind === 'ride' ? rules.buyRide(state,args.id) : args.kind === 'pet' ? rules.buyPet(state,args.id) : rules.buy(state,'outfit',args.id);
    case 'arena': {
      const encounter = new rules.Encounter(0, true, state.level, undefined, 0, 0, state.forest, 'stage', undefined, config.grade);
      const question = encounter.question, answer = args.correct ? rules.questionAnswerText(question) : 'autoplay-wrong';
      const result = encounter.answer(answer);
      if (result === 'wrong') rules.recordWrongAnswer(state, question);
      if (result === 'correct') { rules.recordCorrectAnswer(state, 0); rules.grantReward(state, 0, true, Date.now(), rules.battleRewardReason(state, question, false) === null); }
      return { question, answer, result, secondSubmit: encounter.answer(answer) };
    }
    case 'daily': return daily.claimDaily(state,args.index);
    case 'status': return { daily: copyDaily(), quest: forest.questStatus(state) };
    case 'save': saved = JSON.stringify(state); return hash(saved);
    case 'load': { if (!saved) throw Error('No autoplay snapshot'); state = rules.validateSave(JSON.parse(saved)); return hash(state); }
    case 'probe': { const result = probe(args.name); audits.push({ day, ...result }); return result; }
    case 'idle': return { intentional: args.intentional === true };
    default: throw Error(`Unknown action ${kind}`);
  }
}
function act(kind, args = {}, seconds = 15, expectedRejection = false, recorded) {
  if (recorded) { cursor = recorded.at; day = recorded.day; }
  clock.set(cursor);
  const beforeWallet = state.berries, beforeAssets = assets(), before = hash(state);
  let outcome, error = null;
  try { outcome = execute(kind,args) ?? null; }
  catch (e) { error = e.message; if (!expectedRejection||kind!=='juice'||error!=='오늘 과일을 다 썼어요. 내일 또 와요!') errors.push({ day, kind, error }); }
  if(expectedRejection&&!error)errors.push({day,kind,error:'Expected daily limit rejection but action succeeded'});
  const dw = state.berries - beforeWallet, da = assets() - beforeAssets;
  if(kind==='juice'&&!error) {
    walletIn+=outcome.receipt.revenue;walletOut+=outcome.receipt.cost;
    earned+=outcome.receipt.revenue;spent+=outcome.receipt.cost;
  } else {
    walletIn += Math.max(0,dw); walletOut += Math.max(0,-dw);
    earned += Math.max(0,da); spent += Math.max(0,-da);
  }
  if (kind === 'save-goal') transfers += Math.max(0,-dw);
  const afterProgress = progress();
  if (screen !== lastProgress.split(':')[0] || afterProgress !== lastProgress.split(':')[1]) { streakAt = cursor; stallReported = false; }
  lastProgress = `${screen}:${afterProgress}`;
  if (cursor - streakAt >= config.stallSeconds*1000 && !stallReported && kind !== 'open') {
    stalls.push({ day, screen, seconds: (cursor-streakAt)/1000, intentional: kind === 'idle' && args.intentional === true, scope: 'logical-rule-screen' }); stallReported = true;
  }
  for (const g of budget.DREAM_GOALS.slice(0,3)) {
    const m = goals[g.id];
    if (m.affordableDay === null && assets() >= g.targetBerries) m.affordableDay = day;
    if (m.purchaseDay === null && budget.isDreamGoalItemOwned(state,g)) m.purchaseDay = day;
  }
  const entry = { day, at: cursor, screen, kind, args, seconds, expectedRejection, before, after: hash(state), walletDelta: dw, assetDelta: da, outcome, error };
  if (recorded && hash(entry) !== hash(recorded)) throw Error(`Replay mismatch action ${actions.length}: ${kind}`);
  actions.push(entry); cursor += seconds*1000;
  return outcome;
}
function open(name) { act('open',{screen:name},0); }
function copyDaily() { return structuredClone(daily.ensureDaily(state)); }
function tutorial() {
  open('tutorial'); act('seed'); open('juice'); act('juice',{price:35}); open('tutorial'); act('quest'); act('tutorial-done');
}
function runDay() {
  cursor = epoch + (day-1)*DAY; clock.set(cursor); lastProgress = ''; streakAt = cursor;
  const before = { wallet: state.berries, assets: assets(), walletIn, walletOut, earned, spent, transfers, correct:state.learning.correct, wrong:state.learning.wrong };
  act('status',{},0);
  if (day === 1) tutorial();
  if (config.bot === 'novice') {
    open('tutorial-complete'); act('idle',{intentional:true},240); act('idle',{intentional:true},0);
  } else {
    if (budget.canClaimSeedGrant(state).eligible) { open('seed'); act('seed'); }
    if (['diligent','careless'].includes(config.bot)) {
      open('arena');
      // Fixed script schedule. Seeds affect actual generated questions and a fixed offset, never hidden RNG.
      const offset = parseInt(hash(config.seed).slice(0,4),16)%10;
      for (let i=0;i<12;i++) act('arena',{correct:(i+day+offset)%10 < (config.bot==='diligent'?9:2)},20);
      open('finance-math'); const item = maths[(day-1)%maths.length];
      act('fin-math',{id:item.id,answer:config.bot==='careless' && day%3 ? 'autoplay-wrong':item.question.answer},30);
    }
    open('juice');
    while (juice.juiceRunsRemaining(state)>0 && state.berries>=100) {
      const price = config.bot==='careless'?55:juice.bestPricesFor(juice.currentJuiceMood(state))[0]; act('juice',{price},30);
    }
    open('detective');
    const item = cases[(day-1)%cases.length];
    act('case',{id:item.id,answer:config.bot==='careless' && day%4 ? item.choices.find(c=>c.id!==item.answerId).id:item.answerId},30);
    if (config.bot !== 'collector') act('paper',{date:dateKey(),answer:config.bot==='careless' && day%3 ? (detective.dailyNewspaperCheck(dateKey()).kind==='fact'?'hype':'fact') : detective.dailyNewspaperCheck(dateKey()).kind},20);
    open('goal');
    let active = state.finSoc.dreamGoal;
    const target = budget.DREAM_GOALS.slice(0,3).find(g=>!budget.isDreamGoalItemOwned(state,g));
    if (!active && target) { act('choose-goal',{id:target.id}); active = state.finSoc.dreamGoal; }
    // Keep 100 working capital for tomorrow's juice; quest days can still save 50.
    if (active && active.savedBerries < active.targetBerries && state.berries>=110) act('save-goal',{amount:Math.max(10,Math.min(active.targetBerries-active.savedBerries,state.berries-100))});
    if (active && active.savedBerries>=active.targetBerries) { const template=budget.findDreamGoalTemplate(active.goalId); act('claim-goal'); open('shop'); act('buy',{kind:template.shopTarget,id:template.itemId}); }
    // Once owned, use the same legitimate savings goal for later saving quests; no repurchase/bonus farming.
    if (!target && forest.questStatus(state).id===2 && state.berries>=50) {
      if (!state.finSoc.dreamGoal) act('choose-goal',{id:budget.DREAM_GOALS[0].id});
      act('save-goal',{amount:50});
      if (state.finSoc.dreamGoal.savedBerries>=state.finSoc.dreamGoal.targetBerries) act('claim-goal');
    }
    open('hub'); act('quest');
    const d = daily.ensureDaily(state);
    daily.dailyMissions(d.date).forEach((m,i)=>{ if(d.progress[i]>=m.goal&&!d.claimed[i])act('daily',{index:i}); });
    if (config.bot==='breaker') {
      open('repeat-buttons');
      for (let i=0;i<20;i++) { act('case',{id:item.id,answer:item.answerId},0); act('quest',{},0); act('juice',{price:25},0,true); act('save',{},0); act('load',{},0); }
      // Failed button-equivalent actions for >3 simulated minutes exercise stall detection.
      open('juice-exhausted'); for(let i=0;i<5;i++) act('juice',{price:25},60,true);
      if (day===1) for (const name of ['invalid-goal','paper-dates','boss-quota','save-rollback','duplicate-rewards','dream-repeat','juice-zero-second']) act('probe',{name},0);
    }
  }
  act('save',{},0); act('load',{},0);
  const q=act('status',{},0).quest;
  days.push({ day, date:dateKey(), walletStart:before.wallet, walletEnd:state.berries, walletIn:walletIn-before.walletIn, walletOut:walletOut-before.walletOut, earned:earned-before.earned, spent:spent-before.spent, goalTransfers:transfers-before.transfers, assetsEnd:assets(), correct:state.learning.correct-before.correct, wrong:state.learning.wrong-before.wrong, questId:q.id, questClaimed:q.claimed, screen, finalHash:hash(state) });
}
if (replay) {
  if (initialHash!==replay.initialHash) throw Error('Replay initial state mismatch');
  for (const entry of replay.actions) act(entry.kind,entry.args,entry.seconds,entry.expectedRejection,entry);
  if (hash(state)!==replay.finalHash) throw Error('Replay final state mismatch');
  await writeFile(process.argv[3],JSON.stringify({ deterministic:true, actions:actions.length, finalHash:hash(state), consoleErrors:capturedConsole.length }));
} else {
  for(day=1;day<=config.days;day++)runDay();
  await writeFile(process.argv[3],JSON.stringify({schema:1,config,initialHash,finalHash:hash(state),actions,days,goals,errors,consoleErrors:capturedConsole,audits,stalls,summary:{wallet:state.berries,assets:assets(),earned,spent,walletIn,walletOut,goalTransfers:transfers,correct:state.learning.correct,wrong:state.learning.wrong,quests:state.finSoc.forestQuestsDone??0,questRate:(state.finSoc.forestQuestsDone??0)/config.days,level:state.level}},null,2));
}
