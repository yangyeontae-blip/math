import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { spawn } from 'node:child_process';
import { randomSource, compareRatchet } from './core.mjs';

const root=fileURLToPath(new URL('../../',import.meta.url)), work=join(root,'tools/autoplay/.work/selftest');
await mkdir(work,{recursive:true});
let count=0;
async function simulate(request,expectSuccess=true) {
  const id=++count,input=join(work,`${id}-input.json`),output=join(work,`${id}-output.json`);
  await writeFile(input,JSON.stringify(request));
  const {code,stderr}=await new Promise((resolve,reject)=>{
    const p=spawn(process.execPath,['--import',new URL('../../scripts/test-os-fallback.mjs',import.meta.url).href,join(root,'tools/autoplay/simulate.mjs'),input,output],{cwd:root,windowsHide:true,env:{...process.env,TZ:'Asia/Seoul'},stdio:['ignore','ignore','pipe']});let stderr='';
    p.stderr.on('data',b=>stderr+=b);p.on('error',reject);p.on('exit',code=>resolve({code,stderr}));
  });
  if(!expectSuccess){assert.notEqual(code,0);return stderr;}
  assert.equal(code,0,stderr);return JSON.parse(await readFile(output,'utf8'));
}
const seeds=JSON.parse(await readFile(new URL('./seeds.json',import.meta.url),'utf8'));
const config={bot:'breaker',seed:seeds.tuning[0],split:'tuning',days:2,grade:3,stallSeconds:180,epoch:seeds.epoch};

test('seed manifest separates fixed tuning and final seeds',()=>{
  assert.ok(seeds.tuning.length&&seeds.locked.length);
  assert.equal(new Set([...seeds.tuning,...seeds.locked]).size,seeds.tuning.length+seeds.locked.length);
  const a=randomSource(seeds.tuning[0]),b=randomSource(seeds.tuning[0]),c=randomSource(seeds.locked[0]);
  const aa=Array.from({length:32},a);assert.deepEqual(aa,Array.from({length:32},b));assert.notDeepEqual(aa,Array.from({length:32},c));
});
test('actual game rules: accounting, audits, replay and corruption rejection',async()=>{
  const run=await simulate({config});
  assert.equal(run.errors.length,0);
  assert.equal(run.summary.earned-run.summary.spent,run.summary.assets);
  assert.equal(run.summary.walletIn-run.summary.walletOut,run.summary.wallet);
  for(const d of run.days){assert.equal(d.walletStart+d.walletIn-d.walletOut,d.walletEnd);}
  const checks=Object.fromEntries(run.audits.map(a=>[a.name,a]));
  assert.equal(checks['juice-zero-second'].accepted,3);assert.equal(checks['juice-zero-second'].flag,false);
  assert.equal(checks['duplicate-rewards'].gain,0);assert.equal(checks['duplicate-rewards'].dailyRejected,20);
  assert.equal(checks['save-rollback'].gain,0);assert.equal(checks['dream-repeat'].secondBonus,0);
  // These are detector expectations, NOT game regression tests that bless the defects.
  for(const name of ['boss-quota','invalid-goal','paper-dates'])assert.equal(typeof checks[name].flag,'boolean');
  const replay=await simulate({config,replay:run});assert.equal(replay.deterministic,true);assert.equal(replay.finalHash,run.finalHash);
  const damaged=structuredClone(run);damaged.actions[3].after='tampered';
  const err=await simulate({config,replay:damaged},false);assert.match(err,/Replay mismatch/);
});
test('ratchet catches increased errors, gain growth, missing coverage and accepts improvements',()=>{
  const baseline={coverage:'same',errors:0,consoleErrors:0,replayFailures:0,exploitCount:3,unexpectedStalls:2,browserFailures:0,probeGains:{invalid:1000}};
  assert.equal(compareRatchet({...baseline},baseline).passed,true);
  assert.equal(compareRatchet({...baseline,errors:1},baseline).passed,false);
  assert.equal(compareRatchet({...baseline,coverage:'less'},baseline).passed,false);
  assert.equal(compareRatchet({...baseline,probeGains:{invalid:2000}},baseline).passed,false);
  assert.equal(compareRatchet({...baseline,probeGains:{}},baseline).passed,false);
  assert.equal(compareRatchet({...baseline,exploitCount:2,probeGains:{invalid:0}},baseline).passed,true);
});
