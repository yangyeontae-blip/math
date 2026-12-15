// 2026-12-14 폰 화면 HUD 정리(선생님: "안 예뻐. 가방 같은 UI").
// 폰에서만 위쪽은 얇은 한 줄(레벨 링 · 이름 · 베리), 단추는 아래 독(dock) 하나로 모아요.
// 위치 카드는 장소가 바뀔 때 2.6초 떴다가 작은 칩으로 접혀요.
// 배치는 설정 하나로 바꿔요: 'dock'(기본, 상단 한 줄 + 하단 아이콘 독) · 'fold'(정보 접힘 + 메뉴 한 단추) · 'classic'(예전 그대로).
// 바꾸는 법: 아래 PHONE_HUD_DEFAULT를 고치거나, 주소 끝에 ?hud=fold / ?hud=dock / ?hud=classic (이 기기에 기억돼요).
// 기존 단추(가방·지도·설정·접기·시야·모험·친구·대화)는 새로 만들지 않고 그 자리의 노드를 옮겨요. 그래서 원래 기능·이벤트는 그대로예요.
// 디자인 아이디어 참고: Lucian UX/UI Prompt(lucianlabs.dev, MIT) 041·011·459·435·099. 코드는 가져오지 않고 새로 짰어요.

import { applyPhoneIcons, clearPhoneIcons } from './phone-icons';
import { mountGrowthSheet } from './phone-growth';

export type PhoneHudLayout = 'dock' | 'fold' | 'classic';
export const PHONE_HUD_DEFAULT: PhoneHudLayout = 'dock';
const STORE_KEY = 'berry-phone-hud-v1';
const PHONE_QUERY = '(max-width:600px), (max-height:500px) and (orientation:landscape)';
const ANNOUNCE_MS = 2600;
const DOCK_ITEMS = '#inventory,#stage-map,#plaza-return,#party-open,#plaza-status,#plaza-chat-toggle,#settings,#date-chip,#view-toggle,#hud-toggle';

export function readPhoneHudLayout(search: string, stored: string | null): PhoneHudLayout {
  const ok = (v: string | null | undefined): v is PhoneHudLayout => v === 'dock' || v === 'fold' || v === 'classic';
  let fromUrl: string | null = null;
  try { fromUrl = new URLSearchParams(search).get('hud'); } catch { /* 주소를 못 읽으면 저장값 */ }
  if (ok(fromUrl)) return fromUrl;
  if (ok(stored)) return stored;
  return PHONE_HUD_DEFAULT;
}

/** 위치 카드의 큰 이름만(아래 설명 줄·아이콘 글자 제외) */
export function placeName(el: Element): string {
  let text = '';
  for (const node of Array.from(el.childNodes)) {
    if (node.nodeType === 3) text += node.textContent ?? '';
    else if (node instanceof HTMLElement && node.classList.contains('ui-icon')) text += node.getAttribute('aria-label') ?? '';
  }
  return text.replace(/\s+/g, ' ').trim();
}

/** 위치 이름만(아이콘·설명 줄 빼고). 왼쪽 위 패널의 작은 위치 알약에 써요. */
export function placeLabel(el: Element): string {
  let text = '';
  for (const node of Array.from(el.childNodes)) if (node.nodeType === 3) text += node.textContent ?? '';
  return text.replace(/[❋✦✿❀]/g, '').replace(/\s+/g, ' ').trim();
}

/** 베리 숫자 글('128,450')을 수로. 못 읽으면 null */
export function parseCount(text: string | null | undefined): number | null {
  const digits = (text ?? '').replace(/[^0-9-]/g, '');
  if (!digits || digits === '-') return null;
  const n = Number(digits);
  return Number.isFinite(n) ? n : null;
}
/** 숫자 굴리기 한 칸: 0~1 진행에서 보여 줄 값(끝은 천천히) */
export function rollValue(from: number, to: number, t: number): number {
  const k = Math.max(0, Math.min(1, t));
  const eased = 1 - Math.pow(1 - k, 3);
  return Math.round(from + (to - from) * eased);
}

export function mountPhoneHud(hud: HTMLElement) {
  let stored: string | null = null;
  try { stored = localStorage.getItem(STORE_KEY); } catch { /* 저장소가 막혀도 기본값 */ }
  const layout = readPhoneHudLayout(location.search, stored);
  try { if (new URLSearchParams(location.search).has('hud')) localStorage.setItem(STORE_KEY, layout); } catch { /* 무시 */ }
  if (layout === 'classic' || typeof matchMedia === 'undefined') return { layout };

  const root = document.documentElement;
  const topbar = hud.querySelector<HTMLElement>('.topbar');
  const wallet = hud.querySelector<HTMLElement>('.wallet');
  const place = hud.querySelector<HTMLElement>('.location-pill');
  const card = hud.querySelector<HTMLElement>('.player-card');
  const xpFill = hud.querySelector<HTMLElement>('#xp-fill');
  const groups = ['.top-actions', '.display-controls', '.plaza-tools']
    .map(s => hud.querySelector<HTMLElement>(s)).filter((n): n is HTMLElement => !!n);

  const dock = document.createElement('nav');
  dock.className = 'phone-dock';
  dock.setAttribute('aria-label', '메뉴');
  const more = document.createElement('button');
  more.id = 'phone-more';
  more.type = 'button';
  more.className = 'phone-more';
  more.setAttribute('aria-expanded', 'false');
  more.setAttribute('aria-label', layout === 'fold' ? '메뉴 열기' : '더 보기');
  dock.append(more);
  const scrim = document.createElement('div');
  scrim.className = 'phone-scrim';
  scrim.hidden = true;

  // 레벨 메달(56): 굵은 경험치 링(끝 둥글게) + 깊은 초록 원판 + 금빛 안쪽 선 + 큰 레벨 숫자.
  // 원래 #level 글자를 메달 안으로 옮겨 그대로 써요(main.ts가 계속 숫자를 바꿔 줘요). 누르면 '내 성장' 시트가 내려와요.
  const SVGNS = 'http://www.w3.org/2000/svg';
  const medal = document.createElement('button');
  medal.type = 'button';
  medal.className = 'ph-medal';
  const ring = document.createElementNS(SVGNS, 'svg');
  ring.setAttribute('class', 'ph-xp-ring');
  ring.setAttribute('viewBox', '0 0 56 56');
  ring.setAttribute('aria-hidden', 'true');
  ring.innerHTML = '<defs><linearGradient id="ph-ring-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f1d58a"/><stop offset="1" stop-color="#c39437"/></linearGradient></defs>';
  const ringTrack = document.createElementNS(SVGNS, 'circle');
  const ringFill = document.createElementNS(SVGNS, 'circle');
  for (const c of [ringTrack, ringFill]) { c.setAttribute('cx', '28'); c.setAttribute('cy', '28'); c.setAttribute('r', '25'); c.setAttribute('pathLength', '100'); }
  ringTrack.setAttribute('class', 'ph-xp-track');
  ringFill.setAttribute('class', 'ph-xp-fill');
  ring.append(ringTrack, ringFill);
  const lvTag = document.createElement('span');
  lvTag.className = 'ph-lv';
  lvTag.setAttribute('aria-hidden', 'true');
  lvTag.textContent = 'LV';
  medal.append(ring, lvTag);
  const levelEl = card?.querySelector<HTMLElement>('#level') ?? null;
  const textCol = card?.querySelector<HTMLElement>(':scope > div') ?? null;
  // 위치 알약(잎): 이름·칭호 아래 한 줄. 원래 위치 카드는 장소가 바뀔 때 펼치는 안내로만 써요.
  const placeChip = document.createElement('span');
  placeChip.className = 'ph-place';
  const baseUrl = import.meta.env?.BASE_URL ?? './';
  placeChip.innerHTML = `<i aria-hidden="true"><img src="${baseUrl}art/ui-icons/leaf.webp" alt="" width="16" height="16" decoding="async" draggable="false"></i><span></span>`;
  const placeText = placeChip.querySelector('span')!;
  function syncPlaceChip() { const t = place ? placeLabel(place) : ''; placeText.textContent = t; placeChip.hidden = !t; placeChip.setAttribute('aria-label', t ? `현재 위치 ${t}` : ''); }
  function syncMedal() {
    const lv = (levelEl?.textContent ?? '').trim();
    medal.setAttribute('aria-label', `내 성장 보기 · 레벨 ${lv}`);
    medal.dataset.digits = String(Math.min(6, Math.max(1, lv.length)));
  }
  let growth: ReturnType<typeof mountGrowthSheet> | null = null;

  // 베리 숫자: 바뀔 때 굴러가듯 올라가요. 원래 #berries는 화면 읽기·시험용으로 그대로 두고 보이는 숫자만 따로 그려요.
  const berries = hud.querySelector<HTMLElement>('#berries');
  const roll = document.createElement('b');
  roll.className = 'ph-roll';
  roll.setAttribute('aria-hidden', 'true');

  // 원래 자리로 되돌릴 표시(폰 크기를 벗어나면 예전 배치로)
  const homes = new Map<HTMLElement, Comment>();
  const remember = (node: HTMLElement) => {
    if (homes.has(node)) return;
    const mark = document.createComment('phone-hud');
    node.before(mark);
    homes.set(node, mark);
  };

  // 독 칸의 짧은 글자(가방·펴기 등)는 CSS로 그려서, 화면 읽기·시험이 원래 이름을 그대로 읽도록 aria-label로 옮겨 둬요.
  const labelled = new Set<HTMLElement>();
  const syncLabel = (button: HTMLElement) => {
    const text = (button.textContent ?? '').replace(/\s+/g, ' ').trim();
    if (text && button.getAttribute('aria-label') !== text) button.setAttribute('aria-label', text);
  };
  const labelWatch = typeof MutationObserver !== 'undefined' ? new MutationObserver(records => {
    for (const r of records) { const b = (r.target instanceof HTMLElement ? r.target : r.target.parentElement)?.closest('button'); if (b && labelled.has(b as HTMLElement)) syncLabel(b as HTMLElement); }
  }) : null;
  function labelDockButtons() {
    for (const button of Array.from(dock.querySelectorAll<HTMLElement>('button'))) {
      if (button === more || labelled.has(button) || button.hasAttribute('aria-label')) continue;
      labelled.add(button); syncLabel(button);
      labelWatch?.observe(button, { childList: true, characterData: true, subtree: true });
    }
  }
  function unlabelDockButtons() { labelWatch?.disconnect(); for (const b of labelled) b.removeAttribute('aria-label'); labelled.clear(); }

  let mounted = false;
  function setOpen(open: boolean) {
    dock.classList.toggle('is-open', open);
    more.setAttribute('aria-expanded', String(open));
    more.setAttribute('aria-label', open ? '메뉴 닫기' : (layout === 'fold' ? '메뉴 열기' : '더 보기'));
    scrim.hidden = !open;
  }
  function mount() {
    if (mounted) return;
    mounted = true;
    for (const g of groups) { remember(g); dock.insertBefore(g, more); }
    if (wallet && card) { remember(wallet); card.after(wallet); }
    hud.append(scrim, dock);
    labelDockButtons();
    applyPhoneIcons(root);
    if (card && !medal.isConnected) { card.prepend(medal); if (levelEl) { remember(levelEl); medal.append(levelEl); } }
    if (textCol && !placeChip.isConnected) textCol.append(placeChip);
    if (!growth) growth = mountGrowthSheet(hud, medal, { onToggle: on => { if (on) setOpen(false); dock.toggleAttribute('inert', on); } });
    syncPlaceChip();
    syncMedal();
    if (berries && !roll.isConnected) { berries.after(roll); roll.textContent = berries.textContent; }
    root.dataset.phoneHud = layout;
    syncMode();
    syncXp();
    syncActive();
  }
  function unmount() {
    if (!mounted) return;
    mounted = false;
    setOpen(false);
    unlabelDockButtons();
    for (const [node, mark] of homes) { mark.replaceWith(node); }
    homes.clear();
    growth?.destroy(); growth = null;
    dock.remove(); scrim.remove(); medal.remove(); placeChip.remove(); roll.remove(); dock.removeAttribute('inert');
    clearPhoneIcons(root);
    delete root.dataset.phoneHud;
    delete root.dataset.phoneDock;
    root.style.removeProperty('--ph-island-b');
  }
  // 사냥(전투) 중에는 아래 막대 대신 메뉴 한 단추로 접어 전투 단추 자리를 그대로 둬요.
  function syncMode() {
    if (!mounted) return;
    const fan = layout === 'fold' || hud.classList.contains('has-career-combat');
    if (root.dataset.phoneDock !== (fan ? 'fan' : 'bar')) { setOpen(false); root.dataset.phoneDock = fan ? 'fan' : 'bar'; }
    // 사냥이 시작되면(레벨 패널이 숨으면) 열린 '내 성장'도 닫아요.
    if (growth?.isOpen() && (hud.classList.contains('has-career-combat') || hud.classList.contains('is-clean-screen'))) growth.close(false);
  }
  if (typeof MutationObserver !== 'undefined') new MutationObserver(syncMode).observe(hud, { attributes: true, attributeFilter: ['class'] });

  // 더 보기(부채꼴): 바깥을 누르거나, 안의 단추를 누르면 접혀요.
  more.addEventListener('click', () => setOpen(!dock.classList.contains('is-open')));
  scrim.addEventListener('click', () => setOpen(false));
  dock.addEventListener('click', event => {
    const button = (event.target as HTMLElement).closest('button');
    if (!button || button === more || !dock.classList.contains('is-open')) return;
    // 시야 단추는 고르기 창을 여는 단추라 부채꼴은 접고 창은 남겨요.
    setOpen(false);
  });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') setOpen(false); });

  // 경험치 링(활동 링 아이디어): 기존 경험치 막대 폭을 그대로 읽어요.
  function syncXp() {
    if (!card || !xpFill) return;
    const pct = parseFloat(xpFill.style.width || '0');
    const xp = Math.max(0, Math.min(100, Number.isFinite(pct) ? pct : 0));
    card.style.setProperty('--xp', String(xp));
    // 0%면 둥근 끝 점 하나도 안 보이게 숨겨요.
    ringFill.style.strokeDasharray = `${xp} 100`;
    ringFill.style.opacity = xp > 0.5 ? '1' : '0';
  }

  let rollFrame = 0;
  let shown = parseCount(berries?.textContent);
  function syncBerries() {
    if (!berries) return;
    const target = parseCount(berries.textContent);
    cancelAnimationFrame(rollFrame);
    if (target === null || shown === null || !mounted || Math.abs(target - shown) > 1e9 || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      roll.textContent = berries.textContent; shown = target; return;
    }
    if (target === shown) { roll.textContent = berries.textContent; return; }
    const from = shown, start = performance.now(), ms = Math.min(900, 380 + Math.log10(Math.abs(target - from) + 1) * 120);
    roll.classList.toggle('is-up', target > from);
    roll.classList.add('is-rolling');
    const step = (now: number) => {
      const t = (now - start) / ms;
      const v = rollValue(from, target, t);
      roll.textContent = v.toLocaleString();
      shown = v;
      if (t < 1) rollFrame = requestAnimationFrame(step);
      else { roll.textContent = berries.textContent; shown = target; roll.classList.remove('is-rolling'); }
    };
    rollFrame = requestAnimationFrame(step);
  }
  if (berries && typeof MutationObserver !== 'undefined') new MutationObserver(syncBerries).observe(berries, { childList: true, characterData: true, subtree: true });

  // 독 활성 표시: 누른 칸의 창이 열려 있는 동안(또는 펼침 단추가 열린 동안) 그 칸을 표시해요.
  const modal = document.querySelector<HTMLDialogElement>('dialog#modal');
  let activeButton: HTMLElement | null = null;
  function syncActive() {
    const open = !!modal?.open;
    // 접기 단추는 '펼친 상태'가 평소라 표시하지 않아요. 독의 큰 칸(직계 단추)만 봐요.
    for (const b of Array.from(dock.querySelectorAll<HTMLElement>(DOCK_ITEMS))) {
      const on = (b === activeButton && open) || (b.id !== 'hud-toggle' && b.id !== 'phone-more' && (b.getAttribute('aria-expanded') === 'true' || b.getAttribute('aria-pressed') === 'true'));
      b.classList.toggle('is-active', on);
    }
    if (!open && activeButton && activeButton.getAttribute('aria-expanded') !== 'true') activeButton = null;
  }
  dock.addEventListener('click', event => {
    const b = (event.target as HTMLElement).closest<HTMLElement>('button');
    if (!b || b === more || !b.matches(DOCK_ITEMS)) return;
    activeButton = b;
    // 창은 누른 뒤에 열려요. 한 박자 뒤에 확인해요.
    setTimeout(syncActive, 60);
  });
  if (modal && typeof MutationObserver !== 'undefined') new MutationObserver(syncActive).observe(modal, { attributes: true, attributeFilter: ['open'] });
  if (typeof MutationObserver !== 'undefined') new MutationObserver(syncActive).observe(dock, { attributes: true, subtree: true, attributeFilter: ['aria-expanded', 'aria-pressed'] });
  if (xpFill && typeof MutationObserver !== 'undefined') new MutationObserver(syncXp).observe(xpFill, { attributes: true, attributeFilter: ['style'] });

  // 패널의 이름·칭호 쪽을 눌러도 메달과 같이 '내 성장'이 열려요(누를 곳을 넓게).
  card?.addEventListener('click', event => {
    if (!mounted || (event.target as HTMLElement).closest('.ph-medal')) return;
    medal.click();
  });
  if (levelEl && typeof MutationObserver !== 'undefined') new MutationObserver(syncMedal).observe(levelEl, { childList: true, characterData: true, subtree: true });

  // 위치 카드: 이름이 바뀌면 다이내믹 아일랜드처럼 잠깐 펼쳤다가 작은 칩으로 접어요.
  let lastPlace = '';
  let announceTimer = 0;
  function checkPlace() {
    if (!place || hud.hidden) return;
    const name = placeName(place);
    if (!name || name === lastPlace) return;
    lastPlace = name;
    place.classList.add('is-announcing');
    clearTimeout(announceTimer);
    announceTimer = window.setTimeout(() => place.classList.remove('is-announcing'), ANNOUNCE_MS);
    stackUnderIsland();
  }
  // 장소 안내 카드는 줄 수(2~3줄)에 따라 높이가 달라요. 알림이 그 밑으로 8px 띄워 쌓이게 실제 아래 끝을 알려 줘요(12/14 실내 겹침 5px).
  function stackUnderIsland() {
    if (!place || !mounted) return;
    requestAnimationFrame(() => {
      const top = parseFloat(getComputedStyle(place).top);
      if (place.classList.contains('is-announcing') && Number.isFinite(top) && place.offsetHeight > 0) root.style.setProperty('--ph-island-b', `${Math.ceil(top + place.offsetHeight + 8)}px`);
    });
  }
  if (place && typeof MutationObserver !== 'undefined') {
    new MutationObserver(() => { checkPlace(); syncPlaceChip(); stackUnderIsland(); }).observe(place, { childList: true, characterData: true, subtree: true });
    // 시작 화면에서 마을로 들어올 때(HUD가 보일 때)도 한 번 알려 줘요.
    new MutationObserver(() => { if (hud.hidden) lastPlace = ''; else checkPlace(); }).observe(hud, { attributes: true, attributeFilter: ['hidden'] });
  }
  checkPlace();

  // 광장 단추 묶음이 숨겨지면(광장 밖) 독도 그 칸을 비워요. :has()가 없는 옛 브라우저를 위해 표시를 따로 달아요.
  const plazaTools = hud.querySelector<HTMLElement>('.plaza-tools');
  const syncPlaza = () => dock.classList.toggle('has-plaza', !!plazaTools && !plazaTools.hidden);
  if (plazaTools && typeof MutationObserver !== 'undefined') new MutationObserver(syncPlaza).observe(plazaTools, { attributes: true, attributeFilter: ['hidden'] });
  syncPlaza();

  const media = matchMedia(PHONE_QUERY);
  const apply = () => (media.matches ? mount() : unmount());
  media.addEventListener?.('change', apply);
  apply();
  return { layout, dock, setOpen };
}
