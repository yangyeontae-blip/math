import * as T from 'three';
import type { AttackStyle } from './combat-art';

const rad = Math.PI / 180;
const smooth = (x: number) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };

export type CharacterEmoteKind = 'wave' | 'dance' | 'cheer' | 'sad' | 'heart';
export type CharacterEmote = { kind: CharacterEmoteKind; elapsed: number; duration?: number };
export type CharacterExpression = 'idle' | 'blink' | 'cheer' | 'sad';

export const EMOTE_DURATION: Record<CharacterEmoteKind, number> = {
  wave: 2.2,
  dance: 2.8,
  cheer: 1.85,
  sad: 1.55,
  heart: 2.2,
};

/** Seconds, independent of render frame rate: 6 preparation, 3 strike, 9 recovery frames. */
export function characterAttack(elapsed: number) {
  const t = Math.max(0, elapsed);
  const swing = t < .1 ? -.55 * smooth(t / .1) : t < .15 ? -.55 + 1.55 * smooth((t - .1) / .05) : 1 - smooth((t - .15) / .15);
  return { swing: swing || 0, blend: t < .1 ? smooth(t / .1) : 1 - smooth((t - .15) / .15), done: t >= .3 };
}

export function characterGait(time: number, speed: number, reduced = false) {
  const moving = Math.max(0, Math.min(1, speed));
  const run = Math.max(0, Math.min(1, (speed - 1) / .6));
  const phase = time * (8 + 5 * run), wave = reduced ? 0 : Math.sin(phase);
  return {
    lean: (4 + 6 * run) * rad * moving,
    arm: wave * (18 + 14 * run) * rad * moving,
    lift: reduced ? 0 : .14 * moving,
    phase,
    breath: reduced ? 0 : Math.sin(time * Math.PI * 2 / 3) * .028 * (1 - moving),
  };
}

export function characterFlinch(elapsed: number) {
  if (elapsed < 0 || elapsed >= 13 / 60) return 0;
  return elapsed < 5 / 60 ? smooth(elapsed / (5 / 60)) : 1 - smooth((elapsed - 5 / 60) / (8 / 60));
}

/** 자연스러운 눈 깜빡임(가끔 두 번 깜빡임 포함). 0=뜬 눈, 1=감은 눈. */
export function characterBlink(time: number, reduced = false, offset = 0) {
  if (reduced) return 0;
  const cycle = 4.4;
  const t = ((time + offset) % cycle + cycle) % cycle;
  const pulse = (u: number, dur: number) => (u >= 0 && u < dur ? Math.sin((u / dur) * Math.PI) : 0);
  const b1 = pulse(t - 4.12, .15);
  // 3주기마다 한 번씩 두 번 깜빡여 생동감을 줘요.
  const idx = Math.floor((time + offset) / cycle);
  const b2 = idx % 3 === 1 ? pulse(t - 3.86, .13) : 0;
  return Math.max(b1, b2);
}

/** 대기 중 가끔 두리번거리기와 고개 갸웃, 이모트 고개 움직임을 계산해요. */
export function characterHeadLook(time: number, moving: number, reduced: boolean, emote?: CharacterEmote | null) {
  if (reduced) return { rx: 0, ry: 0, rz: 0 };
  if (emote) {
    const dur = emote.duration ?? EMOTE_DURATION[emote.kind];
    const u = Math.max(0, Math.min(1, emote.elapsed / dur));
    const env = Math.sin(Math.min(1, u * 5) * Math.PI / 2) * Math.sin(Math.min(1, (1 - u) * 5) * Math.PI / 2);
    if (emote.kind === 'wave') return { rx: -.05 * env, ry: Math.sin(emote.elapsed * 3.5) * .08 * env, rz: .15 * env };
    if (emote.kind === 'cheer') return { rx: -.15 * env, ry: Math.sin(emote.elapsed * 7) * .09 * env, rz: Math.sin(emote.elapsed * 9) * .11 * env };
    if (emote.kind === 'dance') return { rx: Math.abs(Math.sin(emote.elapsed * 7.5)) * .08 * env, ry: Math.sin(emote.elapsed * 3.75) * .16 * env, rz: Math.sin(emote.elapsed * 7.5) * .17 * env };
    if (emote.kind === 'sad') return { rx: .24 * env, ry: Math.sin(emote.elapsed * 2.5) * .06 * env, rz: .09 * env };
    if (emote.kind === 'heart') return { rx: -.06 * env, ry: Math.sin(emote.elapsed * 3.2) * .07 * env, rz: -.15 * env };
  }
  const idle = 1 - Math.max(0, Math.min(1, moving));
  // 6.4초마다 한 번씩 살짝 두리번거리며 고개를 갸웃해요.
  const period = 6.4;
  const p = ((time % period) + period) % period;
  const dir = Math.floor(time / period) % 2 === 0 ? 1 : -1;
  let glance = 0;
  if (p > 3.6 && p < 5.6) {
    const u = (p - 3.6) / 2.0;
    glance = u < .25 ? smooth(u / .25) : u < .75 ? 1 : 1 - smooth((u - .75) / .25);
  }
  return {
    rx: idle * (Math.sin(time * Math.PI * 2 / 3 - .5) * .025 - glance * .03) + moving * Math.abs(Math.sin(time * 8)) * .035,
    ry: idle * dir * glance * .22,
    rz: idle * (Math.sin(time * 1.1) * .035 + dir * glance * .095) + moving * Math.sin(time * 8) * .035,
  };
}

/** Preserve model coordinates while giving sleeve, hand and held item one shoulder pivot, plus a neck pivot for head tilts. */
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

  // 목(y=1.12) 축으로 머리·머리카락·얼굴·모자를 한 번에 기울이고 두리번거릴 수 있게 묶어요.
  // 안쪽 headContent를 -1.12로 두어 자식들(hair 등)의 로컬 좌표는 [0,0,0] 그대로 유지돼요.
  if (!avatar.userData.headPivot && body.children.length > 0) {
    const skip = new Set<T.Object3D>([
      ...shoulders,
      ...(avatar.userData.feet ?? []),
      avatar.userData.sparkles,
      avatar.userData.skirtPivot,
    ].filter(Boolean));
    const box = new T.Box3();
    body.updateMatrixWorld(true);
    const toBody = new T.Matrix4().copy(body.matrixWorld).invert();
    const headChildren: T.Object3D[] = [];
    for (const child of [...body.children]) {
      if (skip.has(child)) continue;
      if (child.name === 'avatar-tailoring' || child.name.startsWith('inventory-outfit')) continue;
      // 머리 구슬 자체(맨 아래가 y≈0.98이라 아래 상자 검사에서 빠져요)도 목 축에 묶어야 얼굴 그림이 머리와 같이 돌아요.
      if (child === avatar.userData.headMesh) { headChildren.push(child); continue; }
      if (child.name.startsWith('salon-hair') || child.name.startsWith('salon-face') || child.name.startsWith('avatar-face') || child.name === 'avatar-blush' || child.name === 'avatar-fringe-shade') {
        headChildren.push(child);
        continue;
      }
      box.setFromObject(child);
      if (!box.isEmpty()) {
        box.applyMatrix4(toBody);
        if (box.min.y >= 1.05 && box.max.y > 1.25) headChildren.push(child);
      }
    }
    if (headChildren.length > 0) {
      const headPivot = new T.Group();
      headPivot.name = 'avatar-head-pivot';
      headPivot.position.set(0, 1.12, 0);
      const headContent = new T.Group();
      headContent.name = 'avatar-head-content';
      headContent.position.set(0, -1.12, 0);
      headPivot.add(headContent);
      for (const child of headChildren) {
        body.remove(child);
        headContent.add(child);
      }
      body.add(headPivot);
      avatar.userData.headPivot = headPivot;
    }
  }
}

/** 공격이 끝난 뒤 0.42초 동안 몸이 살짝 숙였다가 돌아오는 정도(0에서 시작해 0으로 끝나요). */
export function characterSettle(elapsed: number) {
  if (!(elapsed > 0) || elapsed >= .42) return 0;
  const u = elapsed / .42; return Math.sin(u * Math.PI * 1.5) * (1 - u) * (1 - u);
}

/** 착지 순간 납작해졌다가 통통 튀어 돌아오는 정도. */
export function characterLanding(elapsed: number) {
  if (!(elapsed >= 0) || elapsed >= .36) return 0;
  const u = elapsed / .36; return Math.exp(-4 * u) * Math.cos(u * Math.PI * 2.2) * (1 - u);
}

/** 점프 이륙 순간 위로 쭉 늘어나는 정도. */
export function characterTakeoff(elapsed: number) {
  if (!(elapsed >= 0) || elapsed >= .24) return 0;
  const u = elapsed / .24; return Math.sin(u * Math.PI) * (1 - u * .45);
}

export type CharacterStrike = { style: AttackStyle; elapsed: number; from: number[] };

export function applyCharacterMotion(
  avatar: T.Group,
  time: number,
  speed: number,
  strike: CharacterStrike | null,
  hitElapsed: number,
  reduced: boolean,
  mounted: boolean,
  emote: CharacterEmote | null = null,
) {
  const body = avatar.userData.body as T.Group, shoulders = avatar.userData.shoulders as T.Group[];
  if (!body || !shoulders) return;
  const gait = characterGait(time, mounted ? 0 : speed, reduced), attack = strike ? characterAttack(strike.elapsed) : null;
  const q = reduced ? (strike && !attack?.done ? .25 : 0) : (attack?.swing ?? 0);
  const flinch = reduced ? (hitElapsed >= 0 && hitElapsed < 13 / 60 ? .5 : 0) : characterFlinch(hitElapsed);
  const moving = Math.min(1, Math.max(0, speed)), idle = reduced || mounted ? 0 : 1 - moving, data = avatar.userData;

  // 수직 속도로 점프 이륙·공중·착지를 알아채요(월드 코드는 그대로 두고 위치만 봐요).
  const dt = time - (data.motionT ?? time), y = avatar.position.y;
  if (dt > 0 && dt < .25) {
    const vy = (y - data.motionY) / dt;
    const prevVy = data.motionVy ?? 0;
    if (prevVy <= .8 && vy > 2.8) data.jumpAt = time;
    if (prevVy < -2.5 && vy > -.6) data.landAt = time;
    data.motionVy = vy;
  } else {
    data.motionVy = 0; // 방 활동·순간이동 뒤 오래 멈췄다 돌아오면 속도를 0으로 다시 시작해요.
  }
  data.motionY = y; data.motionT = time;
  if (strike) { data.strikeEnd = time - strike.elapsed + .3; }

  const live = !reduced && !mounted;
  const settle = live && !strike && data.strikeEnd !== undefined ? characterSettle(time - data.strikeEnd) : 0;
  const land = live ? characterLanding(time - (data.landAt ?? -9)) : 0;
  const takeoff = live ? characterTakeoff(time - (data.jumpAt ?? -9)) : 0;
  const air = live ? Math.max(-1, Math.min(1, (data.motionVy ?? 0) / 7)) : 0;

  // 활성 이모트 계산 (공격 중·탑승 중·움직임 줄이기에서는 생략)
  const activeEmote = live && !strike && emote && emote.elapsed >= 0 && emote.elapsed < (emote.duration ?? EMOTE_DURATION[emote.kind]) ? emote : null;
  let emoteEnv = 0;
  let emoteBodyY = 0, emoteBodyRx = 0, emoteBodyRy = 0, emoteBodyRz = 0, emoteSquash = 0;
  let emoteShoulderX: [number, number] = [0, 0];
  let emoteShoulderZ: [number, number] = [0, 0];
  let emoteFootY: [number, number] = [0, 0];
  let emoteFootZ: [number, number] = [0, 0];

  if (activeEmote) {
    const dur = activeEmote.duration ?? EMOTE_DURATION[activeEmote.kind];
    const t = activeEmote.elapsed;
    const u = Math.max(0, Math.min(1, t / dur));
    emoteEnv = Math.sin(Math.min(1, u * 6) * Math.PI / 2) * Math.sin(Math.min(1, (1 - u) * 5) * Math.PI / 2);

    if (activeEmote.kind === 'wave') {
      // 반갑게 오른손을 높이 들어 흔드는 인사!
      emoteBodyY = Math.abs(Math.sin(t * 5.2)) * .065 * emoteEnv;
      emoteBodyRz = -.07 * emoteEnv + Math.sin(t * 5.2) * .045 * emoteEnv;
      emoteBodyRy = -.12 * emoteEnv;
      emoteShoulderX = [-.12 * emoteEnv, -2.55 * emoteEnv];
      emoteShoulderZ = [-.24 * emoteEnv, (.42 + Math.sin(t * 13.5) * .36) * emoteEnv];
      emoteSquash = Math.sin(t * 10.4) * .035 * emoteEnv;
    } else if (activeEmote.kind === 'cheer') {
      // 정답·레벨업 축하! 양팔 번쩍 들고 통통 2회 점프!
      const hopPhase = t * 5.8;
      const hop = Math.max(0, Math.sin(hopPhase));
      emoteBodyY = hop * .32 * emoteEnv;
      emoteBodyRx = -.09 * emoteEnv;
      emoteBodyRz = Math.sin(hopPhase * .5) * .07 * emoteEnv;
      emoteShoulderX = [(-2.65 + Math.sin(t * 12) * .12) * emoteEnv, (-2.65 - Math.sin(t * 12) * .12) * emoteEnv];
      emoteShoulderZ = [-(.34 + Math.sin(t * 12) * .12) * emoteEnv, (.34 + Math.sin(t * 12) * .12) * emoteEnv];
      emoteSquash = (hop > .15 ? hop * .12 : -.12 * (1 - hop * 4)) * emoteEnv;
      emoteFootY = [hop * .12 * emoteEnv, hop * .12 * emoteEnv];
    } else if (activeEmote.kind === 'dance') {
      // 신나는 동화 리듬 댄스!
      const beat = t * 7.5;
      const bounce = Math.abs(Math.sin(beat));
      emoteBodyY = bounce * .12 * emoteEnv;
      emoteBodyRz = Math.sin(beat) * .14 * emoteEnv;
      emoteBodyRy = Math.sin(beat * .5) * .26 * emoteEnv;
      emoteShoulderX = [(-1.35 + Math.sin(beat) * .75) * emoteEnv, (-1.35 - Math.sin(beat) * .75) * emoteEnv];
      emoteShoulderZ = [-(.45 + Math.cos(beat) * .22) * emoteEnv, (.45 - Math.cos(beat) * .22) * emoteEnv];
      emoteFootY = [Math.max(0, Math.sin(beat)) * .16 * emoteEnv, Math.max(0, -Math.sin(beat)) * .16 * emoteEnv];
      emoteFootZ = [Math.sin(beat) * .11 * emoteEnv, -Math.sin(beat) * .11 * emoteEnv];
      emoteSquash = (bounce - .45) * .09 * emoteEnv;
    } else if (activeEmote.kind === 'sad') {
      // 오답·실패 시 귀엽게 고개 숙이고 한숨 쉬는 위로 모션
      const sigh = Math.sin(t * 3.8) * .5 + .5;
      emoteBodyY = (-.055 - sigh * .02) * emoteEnv;
      emoteBodyRx = (.13 + sigh * .03) * emoteEnv;
      emoteShoulderX = [.22 * emoteEnv, .22 * emoteEnv];
      emoteShoulderZ = [.08 * emoteEnv, -.08 * emoteEnv];
      emoteSquash = -.05 * emoteEnv;
    } else if (activeEmote.kind === 'heart') {
      // 반가움! 두 팔을 가슴 앞으로 모으고 살랑살랑
      const sway = Math.sin(t * 5.0);
      emoteBodyY = Math.abs(sway) * .055 * emoteEnv;
      emoteBodyRz = sway * .1 * emoteEnv;
      emoteShoulderX = [-1.18 * emoteEnv, -1.18 * emoteEnv];
      emoteShoulderZ = [.38 * emoteEnv, -.38 * emoteEnv];
      emoteSquash = Math.abs(sway) * .03 * emoteEnv;
    }
  }

  // 공격 준비 때 살짝 웅크리고(-), 내려칠 때 앞으로 실려요(+). 위치·회전만 써서 손과 무기 거리는 그대로예요.
  const crouch = live && attack ? Math.min(0, attack.swing) * .08 : 0;
  const walkTwist = reduced ? 0 : Math.sin(gait.phase) * .075 * moving;
  body.rotation.set(
    gait.lean - q * .15 - flinch * .12 + settle * .11 + land * .07 + emoteBodyRx,
    -q * .36 + walkTwist + (idle && !activeEmote ? Math.sin(time * .45) * .07 : 0) + emoteBodyRy,
    (reduced ? 0 : Math.sin(gait.phase) * .045 * moving + idle * Math.sin(time * 1.3) * .022) + emoteBodyRz,
  );
  if (!mounted) {
    body.position.y = gait.breath - flinch * .055
      + (reduced ? 0 : Math.abs(Math.sin(gait.phase)) * .08 * moving)
      + crouch - settle * .035 - land * .08 + emoteBodyY;
  }

  // 몸의 말랑한 늘고 줄기: 공격 중·평지 대기·걷기에는 정확히 (1,1,1)을 유지해 기존 테스트와 장비 거리를 지켜요.
  const squash = !live || strike ? 0 : -land * .17 + takeoff * .13 + Math.abs(air) * .07 - settle * .03 + emoteSquash;
  if (squash === 0) body.scale.set(1, 1, 1);
  else body.scale.set(1 / Math.sqrt(1 + squash), 1 + squash, 1 / Math.sqrt(1 + squash));

  // 목 피벗: 고개 갸웃·두리번·이모트·공격 시선 집중
  const headPivot = data.headPivot as T.Group | undefined;
  if (headPivot) {
    const look = characterHeadLook(time, mounted ? 0 : moving, reduced, activeEmote);
    const atkHead = live && attack ? -q * .12 : 0;
    const landNod = live ? land * .12 - takeoff * .08 : 0;
    headPivot.rotation.set(look.rx + landNod + flinch * .18, look.ry + atkHead, look.rz);
  }

  // 머리카락 후속 흔들림(follow-through)
  const hair = data.hair as T.Object3D | null | undefined;
  if (hair) {
    if (live) {
      const hy = -Math.cos(gait.phase * 2) * .018 * moving + land * .035 - air * .025 - takeoff * .02 + (activeEmote ? Math.abs(emoteBodyY) * .06 : 0);
      const hz = -.02 * moving - Math.max(0, air) * .015;
      hair.position.set(0, hy, hz);
      hair.rotation.set(-.05 * moving - Math.max(0, air) * .08, 0, Math.sin(gait.phase) * .035 * moving + emoteBodyRz * .4);
    } else {
      hair.position.set(0, 0, 0);
      hair.rotation.set(0, 0, 0);
    }
  }

  // 치마/옷자락 흔들림(존재할 때만)
  const skirtPivot = data.skirtPivot as T.Object3D | null | undefined;
  if (skirtPivot) {
    if (live) {
      skirtPivot.rotation.set(
        -.08 * moving - Math.max(0, air) * .12 + land * .08,
        Math.sin(gait.phase) * .06 * moving,
        Math.sin(gait.phase) * .055 * moving + emoteBodyRz * .6,
      );
    } else {
      skirtPivot.rotation.set(0, 0, 0);
    }
  }

  shoulders.forEach((shoulder, i) => {
    const walk = (i ? -1 : 1) * gait.arm;
    let target = -q * (i ? 1.5 : .55);
    if (strike?.style === 'bow') target = (i ? -.9 : -1.3) * (attack?.blend ?? 0);
    if (strike?.style === 'cast' || strike?.style === 'music') target = -q * 1.15;
    if (strike?.style === 'throw') target = -q * (i ? 2 : .3);
    if (strike?.style === 'thrust') target = -q * (i ? 1.7 : .65);
    // Start at the last displayed shoulder pose, then return continuously to the live gait.
    const base = reduced ? 0 : strike ? (strike.from[i] ?? walk) * (1 - smooth(strike.elapsed / .1)) + walk * smooth((strike.elapsed - .15) / .15) : walk;
    const lift = (idle && !activeEmote ? Math.sin(time * Math.PI * 2 / 3) * .035 : 0) + Math.max(0, air) * .45 + takeoff * .25 + land * .22;
    const xRot = activeEmote ? base * (1 - emoteEnv) + emoteShoulderX[i] : base + target;
    const zRot = (i ? -1 : 1) * (flinch * .25 + q * (strike?.style === 'heavy' ? .65 : strike?.style === 'cast' ? .55 : .3) + lift) + emoteShoulderZ[i];
    shoulder.rotation.set(xRot, 0, zRot);
    shoulder.position.y = 1.1 + flinch * .085;
  });

  (avatar.userData.feet as T.Object3D[]).forEach((foot, i) => {
    const step = Math.sin(gait.phase + i * Math.PI);
    const airTuck = live && Math.abs(air) > .2 ? .08 : 0;
    foot.position.y = .18 + (mounted ? 0 : Math.max(0, step) * gait.lift + airTuck) + emoteFootY[i];
    foot.position.z = .05 + (mounted || reduced ? 0 : step * .15 * moving) + (i ? 1 : -1) * q * .14 + emoteFootZ[i];
    foot.rotation.x = (i ? -1 : 1) * q * .16 + (mounted || reduced ? 0 : Math.max(0, -step) * .22 * moving);
  });

  // 눈 깜빡임 + 손그림 얼굴 표정 연동
  const blink = characterBlink(time, reduced, Number(data.blinkOffset ?? 0));
  const expr: CharacterExpression =
    flinch > .25 ? 'sad'
    : activeEmote?.kind === 'cheer' || activeEmote?.kind === 'heart' || activeEmote?.kind === 'dance' ? 'cheer'
    : activeEmote?.kind === 'sad' ? 'sad'
    : blink > .5 ? 'blink'
    : 'idle';
  const setExpr = data.setExpression as ((e: CharacterExpression) => void) | undefined;
  if (setExpr) setExpr(expr);
  for (const eye of (data.eyes ?? []) as T.Mesh[]) {
    if (typeof eye.userData.blinkHeight === 'number') {
      const squeeze = expr === 'blink' ? .12 : expr === 'cheer' ? .45 : 1 - blink * .88;
      eye.scale.y = eye.userData.blinkHeight * squeeze;
    }
  }
}
