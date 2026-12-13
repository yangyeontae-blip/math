import * as T from 'three';
import type { AttackStyle } from './combat-art';

const rad = Math.PI / 180;
const smooth = (x: number) => { x = Math.max(0, Math.min(1, x)); return x*x*(3-2*x); };
/** Seconds, independent of render frame rate: 6 preparation, 3 strike, 9 recovery frames. */
export function characterAttack(elapsed: number) {
  const t = Math.max(0, elapsed);
  const swing = t < .1 ? -.55*smooth(t/.1) : t < .15 ? -.55+1.55*smooth((t-.1)/.05) : 1-smooth((t-.15)/.15);
  return { swing: swing || 0, blend: t < .1 ? smooth(t/.1) : 1-smooth((t-.15)/.15), done: t >= .3 };
}
export function characterGait(time: number, speed: number, reduced = false) {
  const moving = Math.max(0, Math.min(1, speed));
  const run = Math.max(0, Math.min(1, (speed-1)/.6));
  const phase = time*(8+5*run), wave = reduced ? 0 : Math.sin(phase);
  return { lean: (4+6*run)*rad*moving, arm: wave*(18+14*run)*rad*moving,
    lift: reduced ? 0 : .14*moving, phase,
    breath: reduced ? 0 : Math.sin(time*Math.PI*2/3)*.028*(1-moving) };
}
export function characterFlinch(elapsed: number) {
  if (elapsed < 0 || elapsed >= 13/60) return 0;
  return elapsed < 5/60 ? smooth(elapsed/(5/60)) : 1-smooth((elapsed-5/60)/(8/60));
}
/** Preserve model coordinates while giving sleeve, hand and held item one shoulder pivot. */
export function bindCharacterShoulders(avatar: T.Group) {
  const body = avatar.userData.body as T.Group;
  const arms = avatar.userData.arms as T.Object3D[], hands = avatar.userData.hands as T.Object3D[];
  const shoulders = arms.map((arm, i) => {
    const pivot = new T.Group(); pivot.position.set(i ? .4 : -.4, 1.1, 0); body.add(pivot);
    for (const child of [arm, hands[i], ...(i ? [avatar.userData.weapon as T.Object3D] : [])]) {
      body.remove(child); child.position.sub(pivot.position); pivot.add(child);
    }
    return pivot;
  });
  avatar.userData.shoulders = shoulders;
}
/** 공격이 끝난 뒤 0.42초 동안 몸이 살짝 숙였다가 돌아오는 정도(0에서 시작해 0으로 끝나요). */
export function characterSettle(elapsed: number) {
  if (!(elapsed > 0) || elapsed >= .42) return 0;
  const u = elapsed/.42; return Math.sin(u*Math.PI*1.5)*(1-u)*(1-u);
}
/** 착지 순간 납작해졌다가 통통 튀어 돌아오는 정도. */
export function characterLanding(elapsed: number) {
  if (!(elapsed >= 0) || elapsed >= .36) return 0;
  const u = elapsed/.36; return Math.exp(-4*u)*Math.cos(u*Math.PI*2.2)*(1-u);
}
export type CharacterStrike = { style: AttackStyle; elapsed: number; from: number[] };
export function applyCharacterMotion(avatar: T.Group, time: number, speed: number, strike: CharacterStrike | null, hitElapsed: number, reduced: boolean, mounted: boolean) {
  const body = avatar.userData.body as T.Group, shoulders = avatar.userData.shoulders as T.Group[];
  if (!body || !shoulders) return;
  const gait = characterGait(time, mounted ? 0 : speed, reduced), attack = strike ? characterAttack(strike.elapsed) : null;
  const q = reduced ? (strike && !attack?.done ? .25 : 0) : (attack?.swing ?? 0);
  const flinch = reduced ? (hitElapsed >= 0 && hitElapsed < 13/60 ? .5 : 0) : characterFlinch(hitElapsed);
  const moving = Math.min(1, Math.max(0, speed)), idle = reduced || mounted ? 0 : 1-moving, data = avatar.userData;
  // 수직 속도로 점프·착지를 알아채요(월드 코드는 그대로 두고 위치만 봐요).
  const dt = time-(data.motionT ?? time), y = avatar.position.y;
  if (dt > 0 && dt < .25) { const vy = (y-data.motionY)/dt; if ((data.motionVy ?? 0) < -2.5 && vy > -.6) data.landAt = time; data.motionVy = vy; }
  else data.motionVy = 0; // 방 활동·순간이동 뒤 오래 멈췄다 돌아오면 속도를 0으로 다시 시작해요.
  data.motionY = y; data.motionT = time;
  if (strike) { data.strikeEnd = time-strike.elapsed+.3; }
  const live = !reduced && !mounted;
  const settle = live && !strike && data.strikeEnd !== undefined ? characterSettle(time-data.strikeEnd) : 0;
  const land = live ? characterLanding(time-(data.landAt ?? -9)) : 0;
  const air = live ? Math.max(-1, Math.min(1, (data.motionVy ?? 0)/7)) : 0;
  // 공격 준비 때 살짝 웅크리고(-), 내려칠 때 앞으로 실려요(+). 위치·회전만 써서 손과 무기 거리는 그대로예요.
  const crouch = live && attack ? Math.min(0, attack.swing)*.07 : 0;
  body.rotation.set(gait.lean-q*.13-flinch*.12+settle*.11+land*.06, -q*.32+(idle ? Math.sin(time*.45)*.07 : 0), reduced ? 0 : Math.sin(gait.phase)*.035*Math.min(1,speed)+idle*Math.sin(time*1.3)*.022);
  if (!mounted) body.position.y = gait.breath - flinch*.055 + (reduced ? 0 : Math.abs(Math.sin(gait.phase))*.06*moving) + crouch - settle*.035 - land*.07;
  // 몸의 말랑한 늘고 줄기: 공격 중에는 쓰지 않아 장비가 손에서 떨어지지 않아요.
  const squash = !live || strike ? 0 : (1-Math.abs(Math.sin(gait.phase)))*.045*moving - land*.16 + Math.abs(air)*.06 - settle*.03; // 가만히 서 있을 때는 정확히 (1,1,1): 숨쉬기는 위치로만 보여요.
  body.scale.set(1/Math.sqrt(1+squash), 1+squash, 1/Math.sqrt(1+squash));
  const hair = data.hair as T.Object3D | null | undefined;
  if (hair) hair.position.set(0, live ? -Math.cos(gait.phase*2)*.014*moving + land*.03 - air*.02 : 0, live ? -.016*moving : 0);
  shoulders.forEach((shoulder, i) => {
    const walk = (i ? -1 : 1)*gait.arm;
    let target = -q*(i ? 1.5 : .55);
    if (strike?.style === 'bow') target = (i ? -.9 : -1.3)*(attack?.blend ?? 0);
    if (strike?.style === 'cast' || strike?.style === 'music') target = -q*.95;
    if (strike?.style === 'throw') target = -q*(i ? 2 : .3);
    if (strike?.style === 'thrust') target = -q*(i ? 1.7 : .65);
    // Start at the last displayed shoulder pose, then return continuously to the live gait.
    const base = reduced ? 0 : strike ? (strike.from[i] ?? walk)*(1-smooth(strike.elapsed/.1)) + walk*smooth((strike.elapsed-.15)/.15) : walk;
    const lift = (idle ? Math.sin(time*Math.PI*2/3)*.03 : 0)+Math.max(0, air)*.35+land*.2;
    shoulder.rotation.set(base+target, 0, (i ? -1 : 1)*(flinch*.25+q*(strike?.style === 'heavy' ? .65 : .3)+lift));
    shoulder.position.y = 1.1+flinch*.085;
  });
  (avatar.userData.feet as T.Object3D[]).forEach((foot,i) => {
    foot.position.y = .18 + (mounted ? 0 : Math.max(0,Math.sin(gait.phase+i*Math.PI))*gait.lift);
    foot.position.z = .05 + (mounted || reduced ? 0 : Math.sin(gait.phase+i*Math.PI)*.13*Math.min(1,speed)) + (i ? 1 : -1)*q*.14;
    foot.rotation.x = (i ? -1 : 1)*q*.16;
  });
}
