// 2026-12-14 '내 성장' 시트(선생님: "A안에 경험치 볼 수 있게 창 만들어").
// 왼쪽 위 레벨 메달을 누르면 위에서 내려와요. 레벨 · 경험치 막대 · 다음 레벨까지 · 가진 베리를 보여 줘요.
// 값은 새로 계산하거나 서버에 묻지 않고, main.ts가 저장 상태(state)로 이미 그려 둔 #level · #xp-text · #berries 글만 읽어요.
// 오늘·이번 주 얻은 경험치는 저장 상태에 없어서 칸을 만들지 않았어요(새 저장 필드도 넣지 않음).
// 버닝타임(경험치 2배) 칩 자리: .ph-growth-burn(지금은 hidden). 다른 모듈이
//   window.dispatchEvent(new CustomEvent('berry:burning', { detail: { on: true, label: '버닝타임 ×2' } }))
// 를 보내면 켜지고, on:false면 다시 숨어요.

import { parseCount, rollValue } from './phone-hud';

export interface Growth { level: number; xp: number; need: number; pct: number; remain: number; berries: number | null }

/** 화면에 그려진 글에서 성장 값 읽기. '경험치 900 / 1480' 같은 글이 없으면 레벨×40(게임 규칙)으로 채워요. */
export function readGrowth(levelText: string | null | undefined, xpText: string | null | undefined, berriesText: string | null | undefined): Growth {
  const level = Math.max(1, parseCount(levelText) ?? 1);
  const m = /(-?[\d,]+)\s*\/\s*([\d,]+)/.exec(xpText ?? '');
  const xp = Math.max(0, m ? parseCount(m[1]) ?? 0 : 0);
  const need = Math.max(1, m ? parseCount(m[2]) ?? level * 40 : level * 40);
  const clamped = Math.min(xp, need);
  const pct = Math.max(0, Math.min(100, Math.floor((clamped / need) * 1000) / 10));
  return { level, xp: clamped, need, pct, remain: Math.max(0, need - clamped), berries: parseCount(berriesText) };
}

const fmt = (n: number) => n.toLocaleString('ko-KR');
const fmtPct = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1));

export function mountGrowthSheet(hud: HTMLElement, opener: HTMLElement, hooks: { onToggle?: (open: boolean) => void } = {}) {
  const sheet = document.createElement('section');
  sheet.className = 'ph-growth';
  sheet.id = 'ph-growth';
  sheet.hidden = true;
  sheet.setAttribute('role', 'dialog');
  sheet.setAttribute('aria-modal', 'true');
  sheet.setAttribute('aria-labelledby', 'ph-growth-title');
  const baseUrl = import.meta.env?.BASE_URL ?? './';
  sheet.innerHTML = `
    <div class="ph-growth-head">
      <div class="ph-growth-lv">
        <h2 id="ph-growth-title" class="ph-growth-title">내 성장</h2>
        <p class="ph-growth-level"><span class="ph-growth-lv-label">Lv.</span><b data-k="level" aria-hidden="true">1</b><span class="ph-sr" data-sr="level"></span></p>
      </div>
      <span class="ph-growth-burn" hidden>버닝타임 ×2</span>
      <button type="button" class="ph-growth-close" aria-label="내 성장 닫기"><img src="${baseUrl}art/ui-skin/kit2/close.webp" alt="" width="44" height="44" decoding="async" draggable="false"></button>
    </div>
    <div class="ph-growth-bar" role="progressbar" aria-valuemin="0">
      <i class="ph-growth-fill"></i>
      <b class="ph-growth-pct" aria-hidden="true"><span data-k="pct">0</span>%</b>
    </div>
    <div class="ph-growth-nums">
      <span class="ph-growth-xp" aria-hidden="true"><b data-k="xp">0</b> / <span data-k="need">0</span></span>
      <span class="ph-growth-remain" aria-hidden="true">다음 레벨까지 <b data-k="remain">0</b></span>
      <span class="ph-sr" data-sr="remain"></span>
    </div>
    <div class="ph-growth-row ph-growth-berries">
      <span class="ph-growth-row-label"><i class="ph-growth-berry-icon" aria-hidden="true"><img src="${baseUrl}art/hud2/berry.webp" alt="" width="26" height="26" decoding="async" draggable="false"></i>가진 베리</span>
      <b data-k="berries" aria-hidden="true">0</b><span class="ph-sr" data-sr="berries"></span>
    </div>`;
  const scrim = document.createElement('div');
  scrim.className = 'ph-growth-scrim';
  scrim.hidden = true;
  hud.append(scrim, sheet);

  const q = <T extends HTMLElement>(s: string) => sheet.querySelector<T>(s)!;
  const close = q<HTMLButtonElement>('.ph-growth-close');
  const bar = q<HTMLElement>('.ph-growth-bar');
  const fill = q<HTMLElement>('.ph-growth-fill');
  const burn = q<HTMLElement>('.ph-growth-burn');
  const berriesRow = q<HTMLElement>('.ph-growth-berries');
  const slot = (k: string) => q<HTMLElement>(`[data-k="${k}"]`);
  const sr = (k: string) => q<HTMLElement>(`[data-sr="${k}"]`);

  opener.setAttribute('aria-haspopup', 'dialog');
  opener.setAttribute('aria-controls', sheet.id);
  opener.setAttribute('aria-expanded', 'false');

  const reduce = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  let frame = 0;
  let isOpen = false;
  let closeTimer = 0;

  function read(): Growth {
    return readGrowth(document.getElementById('level')?.textContent, document.getElementById('xp-text')?.textContent, document.getElementById('berries')?.textContent);
  }
  function paint(g: Growth, t: number) {
    slot('level').textContent = fmt(g.level);
    slot('xp').textContent = fmt(rollValue(0, g.xp, t));
    slot('need').textContent = fmt(g.need);
    slot('remain').textContent = fmt(rollValue(0, g.remain, t));
    slot('pct').textContent = t >= 1 ? fmtPct(g.pct) : String(rollValue(0, Math.floor(g.pct), t));
    if (g.berries !== null) slot('berries').textContent = fmt(rollValue(0, g.berries, t));
  }
  function render(animate: boolean) {
    const g = read();
    cancelAnimationFrame(frame);
    sr('level').textContent = `레벨 ${g.level}`;
    sr('remain').textContent = `경험치 ${fmt(g.xp)} / ${fmt(g.need)}, 다음 레벨까지 ${fmt(g.remain)}`;
    berriesRow.hidden = g.berries === null;
    if (g.berries !== null) sr('berries').textContent = `${fmt(g.berries)} 베리`;
    bar.setAttribute('aria-valuemax', String(g.need));
    bar.setAttribute('aria-valuenow', String(g.xp));
    bar.setAttribute('aria-valuetext', `경험치 ${fmt(g.xp)} / ${fmt(g.need)} (${fmtPct(g.pct)}%)`);
    bar.setAttribute('aria-label', '경험치');
    sheet.style.setProperty('--pct', String(g.pct));
    if (!animate || reduce()) { fill.style.width = `${g.pct}%`; paint(g, 1); return; }
    // 막대는 0에서 채워지고(0.9초), 숫자는 같은 박자로 굴러 올라가요.
    fill.style.transition = 'none';
    fill.style.width = '0%';
    paint(g, 0);
    void fill.offsetWidth;
    fill.style.transition = '';
    const start = performance.now() + 120;
    requestAnimationFrame(() => { fill.style.width = `${g.pct}%`; });
    const ms = 900;
    const step = (now: number) => {
      const t = Math.max(0, (now - start) / ms);
      paint(g, t);
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  }

  function open() {
    if (isOpen) return;
    isOpen = true;
    clearTimeout(closeTimer);
    sheet.hidden = false; scrim.hidden = false;
    sheet.classList.remove('is-closing');
    sheet.style.translate = '';
    hud.classList.add('has-growth-open');
    document.documentElement.toggleAttribute('data-growth-open', true);
    opener.setAttribute('aria-expanded', 'true');
    render(true);
    hooks.onToggle?.(true);
    close.focus({ preventScroll: true });
  }
  function shut(returnFocus = true) {
    if (!isOpen) return;
    isOpen = false;
    cancelAnimationFrame(frame);
    opener.setAttribute('aria-expanded', 'false');
    hud.classList.remove('has-growth-open');
    document.documentElement.toggleAttribute('data-growth-open', false);
    sheet.classList.add('is-closing');
    scrim.hidden = true;
    const done = () => { if (!isOpen) { sheet.hidden = true; sheet.classList.remove('is-closing'); sheet.style.translate = ''; } };
    if (reduce()) done(); else closeTimer = window.setTimeout(done, 200);
    hooks.onToggle?.(false);
    if (returnFocus) opener.focus({ preventScroll: true });
  }

  opener.addEventListener('click', () => (isOpen ? shut() : open()));
  close.addEventListener('click', () => shut());
  scrim.addEventListener('click', () => shut());
  // 열려 있는 동안 화면이 바뀌면(경험치를 얻으면) 숫자만 조용히 다시 그려요.
  const watch = typeof MutationObserver !== 'undefined' ? new MutationObserver(() => { if (isOpen) render(false); }) : null;
  for (const id of ['level', 'xp-text', 'berries']) { const el = document.getElementById(id); if (el) watch?.observe(el, { childList: true, characterData: true, subtree: true }); }

  sheet.addEventListener('keydown', event => {
    if (event.key === 'Escape') { event.stopPropagation(); shut(); return; }
    if (event.key === 'Tab') { event.preventDefault(); close.focus(); } // 안에서 누를 수 있는 건 닫기 하나예요.
  });
  document.addEventListener('keydown', event => { if (isOpen && event.key === 'Escape') shut(); });

  // 쓸어서 닫기: 위로 쓸면 손가락을 따라 올라가고, 위·아래 어느 쪽이든 40px 넘게 쓸면 닫혀요.
  let y0 = 0, dragging = false, pid = -1;
  sheet.addEventListener('pointerdown', event => {
    if ((event.target as HTMLElement).closest('button')) return;
    dragging = true; y0 = event.clientY; pid = event.pointerId;
    try { sheet.setPointerCapture(pid); } catch { /* 무시 */ }
    sheet.classList.add('is-dragging');
  });
  sheet.addEventListener('pointermove', event => {
    if (!dragging || event.pointerId !== pid) return;
    const dy = event.clientY - y0;
    sheet.style.translate = `0 ${dy < 0 ? dy : Math.min(16, dy * 0.25)}px`;
  });
  const end = (event: PointerEvent) => {
    if (!dragging || event.pointerId !== pid) return;
    dragging = false;
    sheet.classList.remove('is-dragging');
    const dy = event.clientY - y0;
    if (Math.abs(dy) > 40) shut(); else sheet.style.translate = '';
  };
  sheet.addEventListener('pointerup', end);
  sheet.addEventListener('pointercancel', end);
  // 바깥(장면)을 아래로 쓸어도 닫혀요.
  let sy = 0;
  scrim.addEventListener('pointerdown', event => { sy = event.clientY; });
  scrim.addEventListener('pointerup', event => { if (Math.abs(event.clientY - sy) > 40) shut(); });

  const onBurning = (event: Event) => {
    const d = (event as CustomEvent<{ on?: boolean; label?: string }>).detail ?? {};
    burn.hidden = !d.on;
    if (d.label) burn.textContent = d.label;
  };
  window.addEventListener('berry:burning', onBurning);

  function destroy() {
    shut(false);
    watch?.disconnect();
    window.removeEventListener('berry:burning', onBurning);
    sheet.remove(); scrim.remove();
    for (const a of ['aria-haspopup', 'aria-controls', 'aria-expanded']) opener.removeAttribute(a);
  }
  return { sheet, open, close: shut, destroy, isOpen: () => isOpen };
}
