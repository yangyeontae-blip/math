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
export type CharacterStrike = { style: AttackStyle; elapsed: number; from: number[] };
export function applyCharacterMotion(avatar: T.Group, time: number, speed: number, strike: CharacterStrike | null, hitElapsed: number, reduced: boolean, mounted: boolean) {
  const body = avatar.userData.body as T.Group, shoulders = avatar.userData.shoulders as T.Group[];
  if (!body || !shoulders) return;
  const gait = characterGait(time, mounted ? 0 : speed, reduced), attack = strike ? characterAttack(strike.elapsed) : null;
  const q = reduced ? (strike && !attack?.done ? .25 : 0) : (attack?.swing ?? 0);
  const flinch = reduced ? (hitElapsed >= 0 && hitElapsed < 13/60 ? .5 : 0) : characterFlinch(hitElapsed);
  body.rotation.set(gait.lean-q*.13-flinch*.12, -q*.32, reduced ? 0 : Math.sin(gait.phase)*.035*Math.min(1,speed));
  if (!mounted) body.position.y = gait.breath - flinch*.055 + (reduced ? 0 : Math.abs(Math.sin(gait.phase))*.035*Math.min(1,speed));
  shoulders.forEach((shoulder, i) => {
    const walk = (i ? -1 : 1)*gait.arm;
    let target = -q*(i ? 1.5 : .55);
    if (strike?.style === 'bow') target = (i ? -.9 : -1.3)*(attack?.blend ?? 0);
    if (strike?.style === 'cast' || strike?.style === 'music') target = -q*.95;
    if (strike?.style === 'throw') target = -q*(i ? 2 : .3);
    if (strike?.style === 'thrust') target = -q*(i ? 1.7 : .65);
    // Start at the last displayed shoulder pose, then return continuously to the live gait.
    const base = reduced ? 0 : strike ? (strike.from[i] ?? walk)*(1-smooth(strike.elapsed/.1)) + walk*smooth((strike.elapsed-.15)/.15) : walk;
    shoulder.rotation.set(base+target, 0, (i ? -1 : 1)*(flinch*.25+q*(strike?.style === 'heavy' ? .65 : .3)));
    shoulder.position.y = 1.1+flinch*.085;
  });
  (avatar.userData.feet as T.Object3D[]).forEach((foot,i) => {
    foot.position.y = .18 + (mounted ? 0 : Math.max(0,Math.sin(gait.phase+i*Math.PI))*gait.lift);
    foot.position.z = .05 + (mounted || reduced ? 0 : Math.sin(gait.phase+i*Math.PI)*.13*Math.min(1,speed)) + (i ? 1 : -1)*q*.14;
    foot.rotation.x = (i ? -1 : 1)*q*.16;
  });
}
