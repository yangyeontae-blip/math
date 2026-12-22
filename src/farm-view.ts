// 내 농장 화면: 3D 밭을 보면서 심고, 수확 문제를 풀어 거두고, 땅을 넓혀요. 규칙과 숫자는 farm.ts에만 있어요.
import * as T from 'three';
import { FARM_CROPS, FARM_HARVESTS, buyLand, farmField, farmStatus, harvestFarm, nextLand, plantSeeds, readFarm, settleFarm, type FarmHarvest, type FarmTree } from './farm';
import { farmQuestion } from './farm-question';
import { fruitGeometry, farmyardGeometry, shadowGeometry, soilGeometry, treeGeometry, type TreeLook } from './farm-art';
import { fruitIcon, seedIcon } from './farm-icons';
import { burningNow, forestClock } from './burning';
import { answerCurriculumQuestion, curriculumWrongFeedback, type CurriculumQuestion } from './curriculum';
import { curriculumVisualHtml } from './curriculum-visual';
import { mathTextHtml } from './math-format';
import { applyWatercolorScene, disposeSky, mountSky, paintFloor, paperLayer } from './watercolor';
import type { Save } from './rules';
import './farm.css';

export interface FarmHooks {
  open(html: string, cls: string): void; back(): void; shop(): void; refresh(): void; toast(text: string): void;
  /** 저장하고, 잘 저장됐는지 돌려줘요. */
  save(): boolean;
  /** 숲 서버 시각을 다시 맞춰요(실패해도 괜찮아요). */
  sync(): Promise<unknown>;
  /** 수확 문제를 푼 기록을 학습 기록에 남겨요. */
  learned(question: CurriculumQuestion, correct: boolean, first: boolean, helped: boolean): void;
  sound(name: 'correct' | 'wrong' | 'berry' | 'buy' | 'level'): void;
  avatar(): T.Object3D;
}
const n = (v: number) => v.toLocaleString('ko-KR');
const esc = (t: string) => t.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const STEP = 2.3;
/** 언제 열리는지 짧은 말로. 자정에 열리면 '내일', 아니면 시각까지 알려 줘요. */
export function ripeWhen(at: number, now: number) {
  const k = (t: number) => new Date(t + 9 * 3_600_000), day = Math.floor((at + 9 * 3_600_000) / 86_400_000) - Math.floor((now + 9 * 3_600_000) / 86_400_000), h = k(at).getUTCHours();
  const word = day <= 0 ? '오늘' : day === 1 ? '내일' : `${day}일 뒤`;
  return h === 0 ? word : `${word} ${h < 12 ? '아침' : h < 18 ? '낮' : '저녁'} ${h % 12 || 12}시`;
}
const looks = (t: FarmTree, now: number): TreeLook => t.ready * 3_600_000 <= now ? 'ripe' : t.left === FARM_HARVESTS ? 'sprout' : 'leafy';
export const fruitList = (fruits: number[]) => fruits.flatMap((c, k) => c ? [`${FARM_CROPS[k].fruit} ${c}바구니`] : []).join(', ');

let remembered: { id: string; question: CurriculumQuestion; missed: boolean; hints: number } | null = null; // 창을 닫았다 열어도 같은 문제를 이어 풀어요.
let chosen = 0;

export function showFarm(s: Save, h: FarmHooks) {
  h.open(`<section class="farm" data-farm>
    <header class="farm-top"><button id="farm-back" class="farm-round" aria-label="이전 메뉴">←</button><h2>내 농장 <small id="farm-size"></small></h2><p id="farm-wallet" class="farm-wallet"></p></header>
    <div class="farm-stage"><div id="farm-view" class="farm-view" role="img"></div>
      <p id="farm-status" class="farm-status" role="status" aria-live="polite"></p>
      <div class="farm-camera"><button id="farm-in" class="farm-round" aria-label="가까이 보기">＋</button><button id="farm-out" class="farm-round" aria-label="멀리 보기">−</button></div>
      <p id="farm-message" class="farm-message" role="status" aria-live="polite" hidden></p></div>
    <div id="farm-panel" class="farm-panel"></div>
    <div id="farm-sheet" class="farm-sheet" hidden></div></section>`, 'farm-modal');
  const $ = <E extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id)! as E;
  const host = $('farm-view'), root = host.closest<HTMLElement>('.farm')!, dialog = host.closest('dialog')!, sheet = $('farm-sheet');
  const low = s.settings.lowQuality, still = low || matchMedia('(prefers-reduced-motion: reduce)').matches;
  /** 그림과 안내에 쓰는 시각. 심고 거두는 일은 늘 forestClock()으로만 해요. */
  const now = () => forestClock() ?? burningNow();
  let field = farmField(readFarm(s)), disposed = false, frame = 0, dirty = true, syncing = forestClock() === null, lastRipe = -1;

  /* ── 3D 밭 ── */
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(30, 1, .5, 400), focus = new T.Vector3(), ray = new T.Raycaster(), at = new T.Object3D();
  let renderer: T.WebGLRenderer | null = null;
  try { renderer = new T.WebGLRenderer({ antialias: !low, alpha: true, powerPreference: 'low-power' }); } catch { host.classList.add('is-flat'); host.textContent = '이 기기에서는 농장 그림을 못 그려요. 아래 단추로 심고 거둘 수 있어요.'; }
  const paint = new T.MeshStandardMaterial({ vertexColors: true, roughness: .88 }), shade = new T.MeshBasicMaterial({ color: 0x4d5f31, transparent: true, opacity: .22, depthWrite: false });
  const geometry = new Map<string, T.BufferGeometry>(), geo = (key: string, make: () => T.BufferGeometry) => { let g = geometry.get(key); if (!g) geometry.set(key, g = make()); return g; };
  const beds = new T.Group(), trees = new T.Group(), yard = new T.Group(), flying = new T.Group(); scene.add(beds, trees, yard, flying);
  let cols = 4, rows = 3, zoom = 1, farmer: T.Object3D | null = null;
  const spot = (i: number) => ({ x: (i % cols - (cols - 1) / 2) * STEP, z: (Math.floor(i / cols) - (rows - 1) / 2) * STEP });
  const clear = (g: T.Group) => { for (const o of [...g.children]) { g.remove(o); if (o instanceof T.InstancedMesh) o.dispose(); } };
  const light = () => low || field.length > 96;
  const pops = new Map<number, number>(); // 방금 심거나 거둔 칸이 통통 튀어요.
  const layoutKey = () => { const tall = host.clientHeight > host.clientWidth * 1.05, size = field.length, wide = { 12: 4, 24: 6, 48: 8, 96: 12, 160: 16, 300: 20 }[size] ?? 10, narrow = { 12: 3, 24: 4, 48: 6, 96: 8, 160: 8, 300: 12 }[size] ?? 6; return tall ? narrow : wide; };
  function buildYard() {
    cols = layoutKey(); rows = Math.ceil(field.length / cols);
    const w = cols * STEP / 2, d = rows * STEP / 2;
    yard.traverse(o => { if (o instanceof T.Mesh && !o.userData.farmer) o.geometry.dispose(); }); if (farmer) yard.remove(farmer); yard.clear();
    const reach = Math.max(w, d) * 2 + 34, lawn = new T.Mesh(new T.CircleGeometry(reach, 40), new T.MeshStandardMaterial({ color: 0xc6d99c, roughness: .95 })); lawn.rotation.x = -Math.PI / 2; lawn.position.y = -.04; paintFloor(lawn, 'grass', reach * 3.6, reach * 3.6);
    const path = new T.Mesh(new T.PlaneGeometry(2.6, 8), new T.MeshStandardMaterial({ color: 0xe5d0a5, roughness: .95 })); path.rotation.x = -Math.PI / 2; path.position.set(0, -.01, d + 4.6); paintFloor(path, 'path', 2.6, 8);
    yard.add(lawn, path, new T.Mesh(farmyardGeometry(w, d, low), paint));
    farmer ??= h.avatar(); farmer.traverse(o => { o.userData.farmer = true; }); farmer.position.set(2.6, 0, d + 2.6); farmer.rotation.set(-.38, -.12, 0); farmer.scale.setScalar(1.15); yard.add(farmer);
    clear(beds); const soil = new T.InstancedMesh(geo('soil', soilGeometry), paint, field.length);
    for (let i = 0; i < field.length; i++) { const p = spot(i); at.position.set(p.x, 0, p.z); at.rotation.set(0, 0, 0); at.scale.setScalar(1); at.updateMatrix(); soil.setMatrixAt(i, at.matrix); }
    soil.computeBoundingSphere(); beds.add(soil); buildTrees();
  }
  /** 같은 나무·같은 모습끼리 한 번에 그려요. 300그루여도 그리는 횟수는 많아야 12번이에요. */
  function buildTrees() {
    clear(trees); const groups = new Map<string, number[]>(), t = now();
    field.forEach((tree, i) => { if (!tree) return; const key = `${tree.kind}:${looks(tree, t)}`; (groups.get(key) ?? groups.set(key, []).get(key)!).push(i); });
    const all = [...groups.values()].flat(); if (all.length) { const shadow = new T.InstancedMesh(geo('shadow', shadowGeometry), shade, all.length); shadow.userData.spots = all; shadow.userData.flat = true; trees.add(shadow); }
    for (const [key, spots] of groups) { const [kind, look] = key.split(':'), mesh = new T.InstancedMesh(geo(`${key}:${light()}`, () => treeGeometry(Number(kind), look as TreeLook, light())), paint, spots.length); mesh.userData.spots = spots; mesh.userData.small = look === 'sprout'; trees.add(mesh); }
    placeTrees(performance.now());
  }
  function placeTrees(time: number) {
    for (const mesh of trees.children as T.InstancedMesh[]) {
      (mesh.userData.spots as number[]).forEach((i, k) => {
        const p = spot(i), r = Math.sin(i * 78.233) * .5, start = pops.get(i), age = start === undefined ? 1 : Math.min(1, Math.max(0, (time - start) / 520)), bounce = age >= 1 ? 1 : 1 + Math.sin(age * Math.PI * 3) * .22 * (1 - age);
        const size = (mesh.userData.flat ? field[i] && looks(field[i]!, now()) === 'sprout' ? .5 : 1 : 1 + r * .14);
        at.position.set(p.x, mesh.userData.flat ? .19 : .08, p.z); at.rotation.set(0, mesh.userData.flat ? 0 : r * .8, 0); at.scale.set(size * (2 - bounce), size * bounce, size * (2 - bounce)); at.updateMatrix(); mesh.setMatrixAt(k, at.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true; mesh.computeBoundingSphere();
    }
  }
  /** 밭 전체가 화면에 꽉 차게 카메라 거리를 찾아요. */
  function frameCamera() {
    if (!renderer || !host.clientWidth || !host.clientHeight) return;
    renderer.setSize(host.clientWidth, host.clientHeight, false); camera.aspect = host.clientWidth / host.clientHeight;
    const w = cols * STEP / 2 + .5, d = rows * STEP / 2, back = new T.Vector3(camera.aspect > 1.05 ? .12 : 0, camera.aspect > 1.05 ? 1 : 1.15, 1).normalize(), v = new T.Vector3();
    const corners = [[-w, 0, d + 2.6], [w, 0, d + 2.6], [-w, 3, -d - .5], [w, 3, -d - .5], [-w, 0, 0], [w, 0, 0]];
    const place = (dist: number, center: T.Vector3) => { camera.position.copy(center).addScaledVector(back, dist); camera.lookAt(center); camera.near = Math.max(.5, dist * .15); camera.far = dist + 160; camera.updateProjectionMatrix(); camera.updateMatrixWorld(); };
    // 가운데를 조금씩 옮겨 가며 위(안내 글)와 아래 여백을 맞춰요.
    const home = new T.Vector3(0, 0, .6), top = .72, bottom = -.94; let hi = 260;
    for (let turn = 0; turn < 5; turn++) {
      let lo = 6; hi = 260;
      for (let i = 0; i < 16; i++) { const mid = (lo + hi) / 2; place(mid, home); if (corners.every(c => { v.set(c[0], c[1], c[2]).project(camera); return Math.abs(v.x) < .96 && v.y < top && v.y > bottom; })) hi = mid; else lo = mid; }
      place(hi, home); const ys = corners.map(c => v.set(c[0], c[1], c[2]).project(camera).y), off = (Math.max(...ys) + Math.min(...ys) - top - bottom) / 2; home.z -= off * hi * .3;
    }
    const room = 1 - 1 / zoom; focus.x = T.MathUtils.clamp(focus.x, -w * room, w * room); focus.z = T.MathUtils.clamp(focus.z, -d * room, d * room);
    place(hi / zoom, home.add(focus)); draw();
  }
  const draw = () => { if (renderer && !frame && !disposed) frame = requestAnimationFrame(tick); };
  function tick(time: number) {
    frame = 0; if (disposed || !renderer) return;
    if (dirty) { dirty = false; buildTrees(); }
    let busy = false;
    if (pops.size) { placeTrees(time); for (const [i, start] of pops) if (time - start > 520) pops.delete(i); busy = true; }
    for (const mesh of [...flying.children] as T.InstancedMesh[]) {
      const age = (time - mesh.userData.start) / 1000, spots = mesh.userData.spots as number[], goal = { x: 1.4, z: rows * STEP / 2 + 2.6 };
      spots.forEach((i, k) => { const p = spot(i), t = T.MathUtils.clamp((age - k * .025) / .75, 0, 1), e = t * t * (3 - 2 * t); at.position.set(T.MathUtils.lerp(p.x, goal.x, e), 1.6 + Math.sin(t * Math.PI) * 3 - e * 1.1, T.MathUtils.lerp(p.z, goal.z, e)); at.rotation.set(t * 5, t * 3, 0); at.scale.setScalar(t >= 1 ? .001 : 1.35 - t * .5); at.updateMatrix(); mesh.setMatrixAt(k, at.matrix); });
      mesh.instanceMatrix.needsUpdate = true; busy = true; if (age > .8 + spots.length * .025) { flying.remove(mesh); mesh.dispose(); }
    }
    if (farmer) { const hop = flying.children.length ? Math.abs(Math.sin(time / 130)) * .35 : 0; farmer.position.y = hop; }
    renderer.render(scene, camera); if (busy) draw();
  }

  /* ── 아래 판: 지금 할 일 하나를 크게 ── */
  const say = (text: string, bad = false) => { const m = $('farm-message'); m.textContent = text; m.hidden = !text; m.classList.toggle('is-bad', bad); m.classList.remove('is-new'); void m.offsetWidth; m.classList.add('is-new'); };
  const keep = () => { if (!h.save()) h.toast('저장하지 못했어요. 저장 파일을 내려받아 주세요.'); h.refresh(); };
  const guard = (fn: () => void) => { try { fn(); } catch (error) { say((error as Error).message, true); panel(); } };
  function panel() {
    const f = readFarm(s), st = farmStatus(s, now()), land = nextLand(s), seeds = f.seeds.reduce((a, b) => a + b, 0), fruits = f.fruits.reduce((a, b) => a + b, 0);
    if (!f.seeds[chosen] && seeds) chosen = f.seeds.findIndex(Boolean);
    const fit = Math.min(st.empty, f.seeds[chosen]);
    $('farm-size').textContent = `${st.plots}칸`; $('farm-wallet').textContent = `${n(s.berries)}베리`;
    $('farm-status').textContent = syncing ? '숲 시계를 맞추고 있어요…' : forestClock() === null ? '인터넷이 되면 심고 거둘 수 있어요' : st.ripe ? `열매 ${st.ripe}바구니가 익었어요` : st.nextAt !== null ? `열매는 ${ripeWhen(st.nextAt, now())}에 열려요`.replace('내일에', '내일') : '씨앗을 심어 볼까요?';
    $('farm-view').setAttribute('aria-label', `내 농장. ${st.plots}칸에 나무 ${st.trees}그루, 잘 익은 나무 ${st.ripe}그루, 빈 자리 ${st.empty}칸.`);
    const seedRow = seeds && st.empty ? `<div class="farm-seeds" role="group" aria-label="심을 씨앗">${FARM_CROPS.map((c, k) => f.seeds[k] ? `<button data-seed="${k}" aria-pressed="${k === chosen}" aria-label="${c.fruit} 씨앗 ${f.seeds[k]}개">${seedIcon(k)}<b>${c.fruit}</b><span>${f.seeds[k]}개</span></button>` : '').join('')}</div>` : '';
    const main = st.ripe ? `<button id="farm-pick" class="farm-main">열매 거두기<small>문제 하나 맞히면 ${Math.min(st.batch, st.ripe)}그루</small></button>` : '';
    const plant = fit ? `<button id="farm-plant" class="${main ? 'farm-second' : 'farm-main'}">빈 자리 모두 심기<small>${FARM_CROPS[chosen].fruit} ${fit}그루</small></button>` : '';
    const lone = !main && !plant; // 가게 단추가 큰 단추가 되면 땅 단추 혼자 한 줄을 써요.
    const shop = `<button id="farm-shop" class="${main || plant ? 'farm-link' : 'farm-main'}">${!main && !plant ? fruits ? '열매 팔러 가기' : st.empty ? '씨앗 사러 가기' : '농수산물 가게 가기' : '농수산물 가게'}<small>${fruits ? `열매 ${n(fruits)}바구니를 팔 수 있어요` : '씨앗을 사고 열매를 팔아요'}</small></button>`;
    $('farm-panel').innerHTML = `${seedRow}<div class="farm-actions${lone ? ' is-lone' : ''}">${main}${plant}${shop}${land ? `<button id="farm-land" class="farm-link">땅 넓히기<small>${land.plots}칸 · ${n(land.price)}베리</small></button>` : '<p class="farm-biggest">가장 넓은 농장이에요!</p>'}</div>
      <section class="farm-store" aria-label="내 창고"><h3>내 창고</h3><ul>${FARM_CROPS.map((c, k) => `<li>${fruitIcon(k)}<b>${c.fruit}</b><span>열매 ${n(f.fruits[k])}</span><span>씨앗 ${n(f.seeds[k])}</span></li>`).join('')}</ul></section>`;
    root.querySelectorAll<HTMLButtonElement>('[data-seed]').forEach(b => b.onclick = () => { chosen = Number(b.dataset.seed); panel(); });
    $('farm-pick')?.addEventListener('click', ask); $('farm-plant')?.addEventListener('click', () => plantNow(st.empty)); $('farm-shop').onclick = leave(h.shop); $('farm-land')?.addEventListener('click', confirmLand);
    if (st.ripe !== lastRipe) { lastRipe = st.ripe; dirty = true; draw(); }
  }
  function changed(spots: number[]) { field = farmField(readFarm(s)); if (!still) spots.forEach((i, k) => pops.set(i, performance.now() + Math.min(k * 14, 500))); dirty = true; panel(); draw(); }
  function plantNow(amount: number, spotAt?: number) {
    guard(() => {
      const before = field, count = plantSeeds(s, chosen, amount, forestClock(), spotAt), name = FARM_CROPS[chosen].fruit; keep(); h.sound('berry');
      changed(farmField(readFarm(s)).flatMap((t, i) => t && !before[i] ? [i] : [])); say(`${name} ${count}그루를 심었어요. ${ripeWhen(farmStatus(s, now()).nextAt ?? now(), now())}${/시$/.test(ripeWhen(farmStatus(s, now()).nextAt ?? now(), now())) ? '에' : ''} 열매가 열려요!`);
    });
  }

  /* ── 수확 문제 ── */
  const openSheet = (html: string, cls = '') => { sheet.className = `farm-sheet ${cls}`; sheet.innerHTML = html; sheet.hidden = false; root.classList.add('has-sheet'); sheet.scrollTop = 0; };
  const closeSheet = () => { sheet.hidden = true; sheet.innerHTML = ''; root.classList.remove('has-sheet'); panel(); draw(); };
  function ask() {
    if (forestClock() === null) { say('숲 시계를 맞추지 못했어요. 인터넷을 확인해 주세요. 열매는 그대로 기다려요.', true); void sync(); return; }
    if (remembered?.id !== s.profileId || !remembered) remembered = { id: s.profileId, question: farmQuestion(s.grade, s.settings.focusUnit, remembered?.question.prompt), missed: false, hints: 0 };
    question('');
  }
  function question(note: string) {
    const r = remembered!, q = r.question, st = farmStatus(s, now());
    const answers = q.kind === 'choice' ? `<div class="farm-choices">${q.choices!.map(c => `<button data-answer="${esc(c.value)}">${mathTextHtml(c.label)}</button>`).join('')}</div>`
      : `<form id="farm-form" class="farm-number"><input id="farm-answer" inputmode="decimal" autocomplete="off" aria-label="정답"><button type="submit" class="farm-main">확인</button></form>`;
    openSheet(`<div class="farm-question"><header><strong>수확 문제</strong><span>맞히면 ${Math.min(st.batch, st.ripe)}그루를 거둬요</span><button id="farm-later" class="farm-round" aria-label="나중에 풀기">×</button></header>
      <h3>${mathTextHtml(q.prompt)}</h3>${q.detail ? `<p>${mathTextHtml(q.detail)}</p>` : ''}<div class="farm-visual">${curriculumVisualHtml(q.visual)}</div>
      ${note ? `<p class="farm-note" role="alert">${note}</p>` : ''}${q.hints.slice(0, r.hints).some(t => !note.includes(mathTextHtml(t))) ? `<ol class="farm-hints">${q.hints.slice(0, r.hints).filter(t => !note.includes(mathTextHtml(t))).map(t => `<li>${mathTextHtml(t)}</li>`).join('')}</ol>` : ''}
      ${answers}${r.hints < 3 ? `<button id="farm-hint" class="farm-link">${r.hints ? '힌트 더 보기' : '힌트 보기'}</button>` : ''}</div>`, 'is-question');
    $('farm-later').onclick = closeSheet; $('farm-hint')?.addEventListener('click', () => { r.hints++; question(''); });
    sheet.querySelectorAll<HTMLButtonElement>('[data-answer]').forEach(b => b.onclick = () => submit(b.dataset.answer!));
    const form = document.getElementById('farm-form') as HTMLFormElement | null; if (form) { form.onsubmit = e => { e.preventDefault(); const v = $<HTMLInputElement>('farm-answer').value.trim(); if (v) submit(v); }; if (matchMedia('(pointer: fine)').matches) $('farm-answer').focus(); }
  }
  function submit(value: string) {
    const r = remembered!, q = r.question;
    if (!answerCurriculumQuestion(q, value)) { h.learned(q, false, !r.missed, r.hints > 0); r.missed = true; r.hints = Math.max(1, r.hints); h.sound('wrong'); h.save(); question(`괜찮아요, 다시 해 봐요! ${mathTextHtml(curriculumWrongFeedback(q, value))}`); return; }
    let got: FarmHarvest; try { got = harvestFarm(s, forestClock()); } catch (error) { closeSheet(); say((error as Error).message, true); return; }
    h.learned(q, true, !r.missed, r.hints > 0); remembered = null; keep(); h.sound('correct'); fly(got);
    changed(got.spots); const left = farmStatus(s, now()).ripe, last = q.prompt;
    openSheet(`<div class="farm-result"><div class="farm-basket">${got.fruits.map((c, k) => c ? `<span>${fruitIcon(k)}<b>${c}</b></span>` : '').join('')}</div><h3>정답! ${fruitList(got.fruits)}를 거뒀어요</h3>
      ${got.rested ? `<p>${got.rested}그루는 다섯 번 다 거둬서 쉬러 갔어요. 빈 자리에 새로 심어요.</p>` : left ? '' : '<p>내일 또 열려요!</p>'}
      <div class="farm-actions">${left ? `<button id="farm-more" class="farm-main">이어서 거두기<small>${left}그루 남았어요</small></button>` : '<button id="farm-sell" class="farm-main">열매 팔러 가기</button>'}<button id="farm-done" class="farm-link">농장 보기</button></div></div>`, 'is-result');
    $('farm-done').onclick = closeSheet; $('farm-sell')?.addEventListener('click', leave(h.shop));
    $('farm-more')?.addEventListener('click', () => { remembered = { id: s.profileId, question: farmQuestion(s.grade, s.settings.focusUnit, last), missed: false, hints: 0 }; question(''); });
  }
  function fly(got: FarmHarvest) {
    if (!renderer || still) return;
    const kinds = new Map<number, number[]>(); got.spots.forEach(i => { const k = field[i]?.kind; if (k !== undefined) (kinds.get(k) ?? kinds.set(k, []).get(k)!).push(i); });
    for (const [kind, spots] of kinds) { const mesh = new T.InstancedMesh(geo(`fruit:${kind}`, () => fruitGeometry(kind)), paint, spots.length); mesh.frustumCulled = false; mesh.userData = { spots, start: performance.now() }; flying.add(mesh); }
  }

  /* ── 땅 넓히기 ── */
  function confirmLand() {
    const land = nextLand(s); if (!land) return; const short = land.price - s.berries;
    openSheet(`<div class="farm-result"><h3>땅을 ${land.plots}칸으로 넓힐까요?</h3><dl class="farm-bill"><div><dt>지금 베리</dt><dd>${n(s.berries)}</dd></div><div><dt>땅값</dt><dd>− ${n(land.price)}</dd></div><div class="is-total"><dt>${short > 0 ? '모자란 베리' : '남는 베리'}</dt><dd>${n(Math.abs(short))}</dd></div></dl>
      <div class="farm-actions">${short > 0 ? '' : '<button id="farm-buy" class="farm-main">넓히기</button>'}<button id="farm-no" class="farm-link">${short > 0 ? '알겠어요' : '아니요'}</button></div></div>`, 'is-result');
    $('farm-no').onclick = closeSheet;
    $('farm-buy')?.addEventListener('click', () => { try { buyLand(s); } catch (error) { closeSheet(); say((error as Error).message, true); return; } keep(); h.sound('level'); field = farmField(readFarm(s)); zoom = 1; focus.set(0, 0, 0); closeSheet(); buildYard(); frameCamera(); say(`땅이 ${land.plots}칸으로 넓어졌어요!`); });
  }

  /* ── 만지기: 한 칸을 누르면 심거나 살펴보고, 끌면 둘러봐요 ── */
  function pickSpot(x: number, y: number) {
    const r = host.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((x - r.left) / r.width * 2 - 1, -(y - r.top) / r.height * 2 + 1), camera);
    const hit = ray.intersectObjects(trees.children, false).find(o => o.instanceId !== undefined && !o.object.userData.flat); if (hit) return (hit.object.userData.spots as number[])[hit.instanceId!];
    const p = ray.ray.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), 0), new T.Vector3()); if (!p) return -1;
    const c = Math.round(p.x / STEP + (cols - 1) / 2), row = Math.round(p.z / STEP + (rows - 1) / 2); return c < 0 || row < 0 || c >= cols || row >= rows || row * cols + c >= field.length ? -1 : row * cols + c;
  }
  function touch(i: number) {
    const tree = field[i], t = now();
    if (i < 0) return;
    if (!tree) { if (readFarm(s).seeds[chosen]) plantNow(1, i); else say('심을 씨앗이 없어요. 농수산물 가게에서 살 수 있어요.'); return; }
    if (looks(tree, t) === 'ripe') { ask(); return; }
    const when = ripeWhen(tree.ready * 3_600_000, t); say(`${FARM_CROPS[tree.kind].tree}예요. ${when}${/시$/.test(when) ? '에' : ''} 열매가 열려요. ${tree.left}번 거둘 수 있어요.`);
  }
  let down: { x: number; y: number; fx: number; fz: number } | null = null, dragged = false;
  if (renderer) {
    renderer.setPixelRatio(Math.min(devicePixelRatio, low ? 1.25 : 2)); renderer.outputColorSpace = T.SRGBColorSpace; host.append(renderer.domElement);
    mountSky(scene, host); applyWatercolorScene(scene, 0xd5eddb); paperLayer(scene, host, low);
    scene.add(new T.HemisphereLight(0xfff6dc, 0x8fba9a, 2.3)); const sun = new T.DirectionalLight(0xfff3d8, 2.6); sun.position.set(-12, 22, 14); scene.add(sun);
    const el = renderer.domElement;
    el.onpointerdown = e => { down = { x: e.clientX, y: e.clientY, fx: focus.x, fz: focus.z }; dragged = false; el.setPointerCapture(e.pointerId); };
    el.onpointermove = e => { if (!down) return; const dx = e.clientX - down.x, dy = e.clientY - down.y; if (Math.hypot(dx, dy) > 8) dragged = true; if (dragged && zoom > 1) { const unit = camera.position.distanceTo(focus) * .54 / host.clientHeight; focus.set(down.fx - dx * unit, 0, down.fz - dy * unit * 1.3); frameCamera(); } };
    el.onpointerup = e => { const was = down; down = null; if (was && !dragged && sheet.hidden) touch(pickSpot(e.clientX, e.clientY)); }; el.onpointercancel = () => { down = null; };
    el.onwheel = e => { e.preventDefault(); setZoom(zoom * (e.deltaY < 0 ? 1.12 : .89)); };
  }
  const setZoom = (z: number) => { zoom = T.MathUtils.clamp(z, 1, 5); if (zoom === 1) focus.set(0, 0, 0); $<HTMLButtonElement>('farm-out').disabled = zoom === 1; frameCamera(); };
  $('farm-in').onclick = () => setZoom(zoom * 1.5); $('farm-out').onclick = () => setZoom(zoom / 1.5); $<HTMLButtonElement>('farm-out').disabled = true;
  const leave = (go: () => void) => () => { dispose(); go(); };
  $('farm-back').onclick = leave(h.back);

  async function sync() {
    try { await h.sync(); } catch { /* 못 맞춰도 농장은 그대로예요. */ }
    syncing = false; if (disposed) return;
    if (settleFarm(s, forestClock())) keep();
    field = farmField(readFarm(s)); dirty = true; if (sheet.hidden) panel(); draw();
  }
  const resize = new ResizeObserver(() => { if (disposed || !host.clientWidth) return; if (renderer && layoutKey() !== cols) buildYard(); frameCamera(); }); resize.observe(host);
  const watch = new MutationObserver(() => { if (!host.isConnected || !dialog.open) dispose(); }); watch.observe(dialog, { childList: true, subtree: true, attributes: true, attributeFilter: ['open'] });
  const clockTimer = setInterval(() => { if (sheet.hidden) panel(); }, 20_000);
  const wake = () => { if (!document.hidden) void sync(); }; document.addEventListener('visibilitychange', wake); // 잠들었다 깨면 시계를 다시 맞춰요.
  function dispose() {
    if (disposed) return; disposed = true; cancelAnimationFrame(frame); clearInterval(clockTimer); document.removeEventListener('visibilitychange', wake); resize.disconnect(); watch.disconnect(); disposeSky(scene);
    clear(beds); clear(trees); clear(flying); if (farmer) yard.remove(farmer); yard.traverse(o => { if (o instanceof T.Mesh) o.geometry.dispose(); }); farmer?.traverse(o => { if (o instanceof T.Mesh) o.geometry.dispose(); }); geometry.forEach(g => g.dispose()); paint.dispose(); shade.dispose(); renderer?.dispose(); renderer?.forceContextLoss(); renderer = null;
  }
  if (renderer) buildYard(); panel(); frameCamera(); void sync();
  if (import.meta.env.DEV || import.meta.env.VITE_BROWSER_TEST) (window as unknown as { __farm?: unknown }).__farm = { answer: () => remembered?.question.answer, calls: () => renderer?.info.render.calls ?? 0, triangles: () => renderer?.info.render.triangles ?? 0, screen: (i: number) => { const p = spot(i), v = new T.Vector3(p.x, .1, p.z).project(camera), r = host.getBoundingClientRect(); return { x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height }; }, frame: () => { const t = performance.now(), gl = renderer!.getContext(); renderer!.render(scene, camera); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); return performance.now() - t; } };
}
