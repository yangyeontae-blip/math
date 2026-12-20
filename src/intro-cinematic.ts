// 시네마틱 오프닝(약 19.6초). 유니티판 IntroSequence.cs의 타임라인을 그대로 따른다.
// B(노을 숲길, 천천히 줌인+좌우 팬, 반딧불) → 디졸브 → C(나무 아래, 팬 업 줌, 빛가루) → 디졸브 →
// A(천천히 줌아웃, 로고 '베리의 숲'과 부제가 떠오름) → 시작 화면.
// 모든 장면은 시간 T의 함수라서(evaluate) 시험·스크린샷에서 seek 으로 원하는 순간을 그대로 볼 수 있다.
// 움직임은 CSS 변환·불투명도·requestAnimationFrame과 가벼운 2D 캔버스 입자만 쓴다(WebGL 없음).
// 오디오는 넣지 않는다(자동재생이 막힘). 나중에 연결할 자리는 INTRO_AUDIO_HOOK 하나다.
import './intro-cinematic.css';

export const INTRO_SEEN_KEY = 'berry-forest-intro-seen-v1';
export const INTRO_TEXT = {
  captionB: '여기는 베리의 숲…',
  captionC: '친구들과 함께, 베리의 숲 수학 모험을 떠나요!',
  title: '베리의 숲',
  subtitle: '수학 모험학교',
  skip: '건너뛰기',
  skipLabel: '오프닝 건너뛰기',
  replay: '오프닝 다시 보기',
} as const;

/** 나중에 BGM을 붙일 자리(지금은 비어 있음). */
export const INTRO_AUDIO_HOOK: { play?: () => void; stop?: () => void } = {};

// 유니티 IntroSequence.cs 상수(초)
const U = { BEnd: 6.8, CStart: 5.8, CFadeOutStart: 12.2, CFadeOutEnd: 13.2, AZoomEnd: 19.6, Total: 19.6, LogoStart: 14.3, LogoEnd: 16.3, SubStart: 15.6, SubEnd: 17.2, SkipFade: 0.22 };
// 시각 줄이기: 움직임 없이 짧은 디졸브 + 자막만(총 8초)
const R = { Total: 8, BEnd: 3.0, CStart: 2.4, CFadeOutStart: 4.8, CFadeOutEnd: 5.6, LogoStart: 5.6, LogoEnd: 6.4, SubStart: 6.0, SubEnd: 6.6 };

/** 낮은 그래픽 설정이 생기면 이 값을 0.4처럼 낮춰 입자 수를 줄인다(훅만 열어 둠). */
let particleScale = 1;
export function setIntroParticleScale(scale: number) { particleScale = Math.max(0, Math.min(1, scale)); }

const S = (a: number, b: number, x: number) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const frac = (v: number) => v - Math.floor(v);
const hash = (n: number) => frac(Math.sin(n * 127.1 + 311.7) * 43758.5453);

type Cut = { el: HTMLDivElement; img: HTMLImageElement; ready: boolean };
export type IntroHandle = { skip: () => void; seek: (t: number) => void; hold: boolean; readonly t: number; readonly active: boolean; readonly reduced: boolean };

let current: (IntroHandle & { finishNow: () => void }) | null = null;

function reducedMotion() { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } }
function storage() { try { return localStorage; } catch { return null; } }
export function introSeen() { const s = storage(); try { return !!s?.getItem(INTRO_SEEN_KEY); } catch { return true; } }
function markSeen() { try { storage()?.setItem(INTRO_SEEN_KEY, '1'); } catch { /* 저장이 막히면 자동 재생을 하지 않는다(shouldAutoPlayIntro) */ } }
function canRemember() { try { const s = storage(); if (!s) return false; const k = INTRO_SEEN_KEY + '-probe'; s.setItem(k, '1'); s.removeItem(k); return true; } catch { return false; } }

/** 처음 접속인가: 시험 환경(webdriver)은 ?intro=1 일 때만, 본 기록 없음 + 기억할 수 있는 저장소(저장된 모험이 있어도 처음이면 한 번). */
export function shouldAutoPlayIntro(hasSave: boolean, storageError: boolean, search = location.search) {
  if (navigator.webdriver && !/[?&]intro=1(&|$)/.test(search)) return false;
  if (storageError) return false; // 저장된 모험이 있어도 한 번도 못 본 기기는 한 번 보여 줘요(2026-12-19)
  void hasSave;
  // 12/20 선생님: 인트로는 접속할 때마다 보여 줘요(건너뛰기 버튼으로 바로 넘길 수 있음).
  return true;
}

export function maybePlayIntro(hasSave: boolean, storageError: boolean) {
  if (!shouldAutoPlayIntro(hasSave, storageError)) return null;
  return playIntro();
}

function picture(name: string, priority: 'high' | 'low') {
  const base = import.meta.env.BASE_URL;
  const pic = document.createElement('picture');
  const src = document.createElement('source');
  src.media = '(max-aspect-ratio: 1/1)'; src.srcset = `${base}art/intro/${name}-portrait.webp`;
  const img = document.createElement('img');
  img.src = `${base}art/intro/${name}.webp`; img.alt = ''; img.decoding = 'async'; img.draggable = false;
  img.setAttribute('fetchpriority', priority); img.setAttribute('aria-hidden', 'true');
  pic.append(src, img);
  return { pic, img };
}

function makeCut(name: 'A' | 'B' | 'C', priority: 'high' | 'low'): Cut {
  const el = document.createElement('div'); el.className = `ic-cut ic-${name.toLowerCase()}`;
  const { pic, img } = picture(name, priority);
  el.append(pic);
  const cut: Cut = { el, img, ready: false };
  const done = () => { cut.ready = true; };
  if (img.complete && img.naturalWidth > 0) done(); else { img.addEventListener('load', done, { once: true }); img.addEventListener('error', done, { once: true }); }
  return cut;
}

function sprite(color: string, size: number) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d')!; const r = size / 2;
  const grad = g.createRadialGradient(r, r, 0, r, r, r);
  grad.addColorStop(0, color.replace('A', '1')); grad.addColorStop(.25, color.replace('A', '.7')); grad.addColorStop(1, color.replace('A', '0'));
  g.fillStyle = grad; g.fillRect(0, 0, size, size);
  return c;
}

export function playIntro(opts: { replay?: boolean; onFinish?: () => void } = {}): IntroHandle | null {
  if (current?.active) return current;
  const reduced = reducedMotion();
  const TL = reduced ? R : U;
  const root = document.createElement('div');
  root.className = 'ic-root'; root.setAttribute('role', 'region'); root.setAttribute('aria-label', '베리의 숲 오프닝');
  const cutA = makeCut('A', 'low'), cutB = makeCut('B', 'high'), cutC = makeCut('C', 'low');
  const canvas = document.createElement('canvas'); canvas.className = 'ic-fx'; canvas.setAttribute('aria-hidden', 'true');
  const capB = document.createElement('p'), capC = document.createElement('p');
  capB.className = capC.className = 'ic-caption'; capB.textContent = INTRO_TEXT.captionB;
  // 세로 화면에서도 '베리의 숲'이 줄 가운데서 끊기지 않게 두 덩어리로 나눈다(가로 화면에서는 한 줄로 이어짐)
  const [cLead, cRest] = INTRO_TEXT.captionC.split(', ');
  const l1 = document.createElement('span'); l1.className = 'ic-l1'; l1.textContent = `${cLead},`;
  const l2 = document.createElement('span'); l2.className = 'ic-l2';
  const post = cRest.split('베리의 숲')[1];
  const keep = document.createElement('span'); keep.className = 'ic-keep'; keep.textContent = '베리의 숲';
  l2.append(keep, post);
  capC.append(l1, ' ', l2);
  const logo = document.createElement('div'); logo.className = 'ic-logo';
  const title = document.createElement('b'); title.textContent = INTRO_TEXT.title;
  const sub = document.createElement('span'); sub.textContent = INTRO_TEXT.subtitle;
  logo.append(title, sub);
  const skipBtn = document.createElement('button'); skipBtn.type = 'button'; skipBtn.className = 'ic-skip'; skipBtn.textContent = INTRO_TEXT.skip; skipBtn.setAttribute('aria-label', INTRO_TEXT.skipLabel);
  // 아래부터 위로: A, B(위), C(더 위) — B와 C가 걷힌 뒤 A가 드러난다
  root.append(cutA.el, cutB.el, cutC.el, canvas, capB, capC, logo, skipBtn);
  document.body.append(root);

  const inertTargets = ['start-screen', 'hud'].map(id => document.getElementById(id)).filter((e): e is HTMLElement => !!e && !e.hasAttribute('inert'));
  inertTargets.forEach(e => e.setAttribute('inert', ''));
  markSeen();
  INTRO_AUDIO_HOOK.play?.();

  const g = canvas.getContext('2d');
  let cw = 0, ch = 0;
  const fit = () => { const dpr = Math.min(devicePixelRatio || 1, 1.5), w = root.clientWidth, h = root.clientHeight; cw = Math.max(1, Math.round(w * dpr)); ch = Math.max(1, Math.round(h * dpr)); if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; } };
  fit(); addEventListener('resize', fit);
  const fly = sprite('rgba(255,222,140,A)', 64), mote = sprite('rgba(255,248,222,A)', 48);
  const FIREFLIES = Math.round(26 * particleScale), MOTES = Math.round(26 * particleScale);

  let T = 0, hold = false, skipping = false, finished = false, raf = 0, last = 0, stalled = 0;
  let alphaB = 0, alphaC = 0;

  function portraitNow() { return root.clientHeight > root.clientWidth; }
  function place(cut: Cut, zoom: number, fx: number, fy: number, pFx: number) {
    const portrait = portraitNow();
    const x = portrait ? pFx : fx;
    cut.img.style.objectPosition = `${(x * 100).toFixed(2)}% 50%`;
    cut.img.style.transformOrigin = `${(x * 100).toFixed(2)}% ${(fy * 100).toFixed(2)}%`;
    cut.img.style.transform = `scale(${zoom.toFixed(4)})`;
  }

  function evaluate(t: number) {
    const vh = root.clientHeight || 1;
    const uB = Math.min(1, Math.max(0, t / TL.BEnd));
    alphaB = t < TL.BEnd ? S(0, reduced ? .5 : 1, t) : 0;
    cutB.el.style.opacity = String(alphaB);
    if (reduced) { place(cutB, 1.03, .5, .56, .5); place(cutC, 1.04, .5, .5, .5); }
    else {
      place(cutB, 1.03 + .10 * uB, lerp(.43, .57, S(0, 1, uB)), .56, lerp(.386, .614, S(0, 1, uB)));
      const uC = Math.min(1, Math.max(0, (t - TL.CStart) / (TL.CFadeOutEnd - TL.CStart)));
      place(cutC, 1.04 + .12 * uC, .5, lerp(.66, .42, S(0, 1, uC)), .5);   // 아래에서 위로 팬 업
    }
    alphaC = t < TL.CFadeOutStart ? S(TL.CStart, TL.CStart + (reduced ? .6 : 1), t) : 1 - S(TL.CFadeOutStart, TL.CFadeOutEnd, t);
    cutC.el.style.opacity = String(alphaC);
    // 마지막: A가 느리게 줌아웃
    const aZoom = reduced ? 1 : 1 + .14 * (1 - S(TL.CFadeOutStart, U.AZoomEnd, t));
    place(cutA, aZoom, .5, .5, .5);
    cutA.el.style.opacity = '1';

    const la = S(TL.LogoStart, TL.LogoEnd, t), sa = S(TL.SubStart, TL.SubEnd, t);
    const rise = reduced ? 0 : 40 / 1080 * vh * (1 - S(TL.LogoStart, TL.LogoEnd + .5, t));
    const portrait = portraitNow();
    logo.style.opacity = String(la * (1 - S(reduced ? 7.0 : 18.0, reduced ? 7.8 : 19.1, t)));
    logo.style.transform = `${portrait ? 'translateX(-50%) ' : ''}translateY(${rise.toFixed(1)}px)`;
    sub.style.opacity = String(sa);

    const cap = (el: HTMLElement, a: number) => { el.style.opacity = a.toFixed(3); el.style.transform = `translateX(-50%) translateY(${((1 - a) * 8).toFixed(1)}px)`; };
    if (reduced) { cap(capB, S(.4, .8, t) * (1 - S(2.2, 2.6, t))); cap(capC, S(2.9, 3.3, t) * (1 - S(4.6, 5.0, t))); }
    else { cap(capB, S(.9, 1.7, t) * (1 - S(5.2, 5.9, t))); cap(capC, S(7.0, 7.8, t) * (1 - S(11.7, 12.4, t))); }
    // 끝: 오프닝 막이 걷히며 시작 화면으로 이어진다
    root.style.opacity = String(1 - S(reduced ? 7.3 : 18.5, TL.Total, t));
    drawParticles(t);
  }

  function drawParticles(t: number) {
    if (!g) return;
    g.clearRect(0, 0, cw, ch);
    if (reduced || particleScale <= 0) return;
    const unit = ch / 1080;
    if (alphaB > .01) for (let i = 0; i < FIREFLIES; i++) {
      const sx = hash(i + 1), sy = hash(i + 40), ph = hash(i + 80) * 6.28, tw = .8 + hash(i + 120) * 1.6, size = (10 + hash(i + 160) * 18) * unit * 2;
      const x = frac(sx + .02 * Math.sin(t * .35 + ph) + t * .004 * (hash(i + 200) - .5)) * cw;
      const y = frac(sy - t * (.006 + hash(i + 240) * .01) + .03 * Math.sin(t * .5 + ph)) * ch;
      g.globalAlpha = alphaB * (.25 + .75 * (.5 + .5 * Math.sin(t * tw + ph)));
      g.drawImage(fly, x - size / 2, y - size / 2, size, size);
    }
    if (alphaC > .01) for (let i = 0; i < MOTES; i++) {
      const sx = hash(i + 301), sy = hash(i + 340), ph = hash(i + 380) * 6.28, size = (6 + hash(i + 420) * 14) * unit * 2;
      const x = frac(sx - t * (.004 + hash(i + 440) * .006) + .02 * Math.sin(t * .4 + ph)) * cw;
      const y = frac(sy + t * (.008 + hash(i + 480) * .008)) * ch;
      g.globalAlpha = alphaC * (.35 + .5 * (.5 + .5 * Math.sin(t * 1.1 + ph)));
      g.drawImage(mote, x - size / 2, y - size / 2, size, size);
    }
    g.globalAlpha = 1;
  }

  function cleanup() {
    cancelAnimationFrame(raf); removeEventListener('resize', fit);
    removeEventListener('keydown', onKey, true);
    root.remove();
    inertTargets.forEach(e => e.removeAttribute('inert'));
    INTRO_AUDIO_HOOK.stop?.();
  }
  function finish() {   // 끝까지 본 경우: 막이 이미 걷혀 있어서 바로 시작 화면
    if (finished) return;
    finished = true; cleanup(); current = null; opts.onFinish?.();
  }
  let flashEl: HTMLDivElement | null = null;
  function skip() {
    if (finished || skipping) return;
    skipping = true;
    flashEl = document.createElement('div'); flashEl.className = 'ic-flash'; document.body.append(flashEl);
    void flashEl.offsetWidth; flashEl.classList.add('ic-flash-in');
    setTimeout(() => {
      if (finished) return;
      finished = true; cleanup(); current = null;
      const f = flashEl!; f.classList.remove('ic-flash-in'); f.classList.add('ic-flash-out');
      setTimeout(() => f.remove(), 450);
      opts.onFinish?.();
    }, U.SkipFade * 1000);
  }

  function onKey(e: KeyboardEvent) {
    if (e.key === 'Escape' || e.key === ' ' || e.key === 'Spacebar' || e.key === 'Enter') { e.preventDefault(); e.stopImmediatePropagation(); skip(); }
  }
  addEventListener('keydown', onKey, true);
  root.addEventListener('click', () => skip());
  skipBtn.addEventListener('click', e => { e.stopPropagation(); skip(); });
  skipBtn.focus({ preventScroll: true });

  function tick(now: number) {
    raf = requestAnimationFrame(tick);
    const dt = Math.min(.1, Math.max(0, (now - last) / 1000)); last = now;
    if (finished || skipping) return;
    if (!hold) {
      // 그림이 아직 안 왔으면 그 앞에서 기다린다(최대 8초). B가 안 오면 처음에서 기다린다(최대 3초).
      const need = !cutB.ready && T < .05 ? 'B' : (!cutC.ready && T >= TL.CStart - .4 && T < TL.CStart + .3) ? 'C' : (!cutA.ready && T >= TL.CFadeOutStart - .5 && T < TL.CFadeOutStart + .3) ? 'A' : '';
      if (need && stalled < (need === 'B' ? 3 : 8)) stalled += dt;
      else { if (!need) stalled = 0; T += dt; }
      if (T >= TL.Total) { evaluate(TL.Total); finish(); return; }
    }
    evaluate(T);
  }
  evaluate(0);
  last = performance.now(); raf = requestAnimationFrame(tick);

  const handle = {
    skip, finishNow: finish,
    seek: (t: number) => { T = Math.min(TL.Total, Math.max(0, t)); evaluate(T); },
    get hold() { return hold; }, set hold(v: boolean) { hold = v; },
    get t() { return T; }, get active() { return !finished; }, get reduced() { return reduced; },
  } as IntroHandle & { finishNow: () => void };
  current = handle;
  if (import.meta.env.DEV || import.meta.env.VITE_BROWSER_TEST === '1') (window as unknown as { __berryIntro?: unknown }).__berryIntro = handle;
  return handle;
}

/** 설정(⚙) 창에 '오프닝 다시 보기' 버튼을 단다. */
export function mountIntroReplay(host: ParentNode, onReplay: () => void) {
  const group = host.querySelector('.settings-group');
  if (!group || host.querySelector('#intro-replay')) return;
  const btn = document.createElement('button');
  btn.type = 'button'; btn.id = 'intro-replay'; btn.className = 'secondary wide ic-replay'; btn.textContent = INTRO_TEXT.replay;
  group.append(btn);
  btn.onclick = onReplay;
}
