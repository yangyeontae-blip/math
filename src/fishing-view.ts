// 연못 낚시터 화면: 낚싯대 던지기 → 카드 뒤집기 → 수학자 소개(초상 사진·업적) → 도감 24칸 · 조각 교환 · 완성 보상.
import type { Save } from './rules';
import { CARD_LIFE, CAST_COST, COMPLETE_BERRIES, COMPLETE_TITLE, DAILY_CASTS, FIRST_COMPLETER, DAILY_HERO_CAP, HERO_PITY, LEGEND_PITY, MATH_CARDS, TIERS, TIER_SETS, castLine, castsLeft, claimCompletion, claimTierSet, exchangeCard, fishingOf, ownedCount, tierClaimed, tierComplete, treasureLabel, type CardTier, type MathCard } from './fishing';
import { CARD_EFFECTS, MILESTONES, PERK_CAPS, PERK_NAMES, effectText, equippedIds, nextMilestone, scholarBonus, slotCount, toggleEquip, type PerkKind } from './scholar-perks';
import { todayKey } from './daily';
import { bindPond, fishBookHtml, pondBodyHtml } from './pond-view';
import { dexCount, fishCount } from './pond';
import { ingredientDropText } from './potion-workshop';
import './storybook-paper.css';
import './fishing-paper.css';
import './scholar-cards.css';

type Hooks = { open: (html: string, cls?: string) => void; close: () => void; persist: () => void; stored: () => boolean; refresh: () => void; toast: (text: string) => void; trophy: (on: boolean) => void; openMerchant: () => void; perks?: () => void };
const esc = (text: string) => text.replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]!);
const n = (v: number) => v.toLocaleString('ko-KR');
const TIER_STARS: Record<CardTier, string> = { common: '★', rare: '★★', hero: '★★★', legend: '★★★★' };
const TIER_ORDER: CardTier[] = ['common', 'rare', 'hero', 'legend'];
/** public/art/scholar-cards/<id>.webp(손그림 초상화)가 있는 카드. */
export const HAND_PAINTED = new Set<string>(MATH_CARDS.map(c => c.id));
const TIER_BADGE: Record<keyof typeof TIERS, number> = { common: 1, rare: 3, hero: 4, legend: 5 };

// 초상화가 없는 수학자를 위한 상징 그림(선화). 업적과 연결된 모양이에요.
const EMBLEMS: Record<string, string> = {
  zero: '<circle cx="50" cy="50" r="26" fill="none" stroke="currentColor" stroke-width="7"/><path d="M30 78h40" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>',
  sticks: '<g stroke="currentColor" stroke-width="5" stroke-linecap="round"><path d="M28 24v52M40 24v52M52 24v52"/><path d="M64 34h20M64 50h20M64 66h20"/></g>',
  cone: '<path d="M50 16L24 80h52z" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round"/><ellipse cx="50" cy="80" rx="26" ry="8" fill="none" stroke="currentColor" stroke-width="4"/><ellipse cx="50" cy="52" rx="14" ry="5" fill="none" stroke="currentColor" stroke-width="3" stroke-dasharray="4 3"/>',
  magic: '<g fill="none" stroke="currentColor" stroke-width="3"><rect x="22" y="22" width="56" height="56" rx="4"/><path d="M40.7 22v56M59.3 22v56M22 40.7h56M22 59.3h56"/></g><g font-size="13" font-weight="700" fill="currentColor" text-anchor="middle"><text x="31" y="36">2</text><text x="50" y="36">7</text><text x="69" y="36">6</text><text x="31" y="55">9</text><text x="50" y="55">5</text><text x="69" y="55">1</text><text x="31" y="74">4</text><text x="50" y="74">3</text><text x="69" y="74">8</text></g>',
};

function portraitHtml(card: MathCard, size: 'big' | 'small') {
  if (HAND_PAINTED.has(card.id)) return `<img class="math-card-photo ${size}" src="${import.meta.env.BASE_URL}art/scholar-cards/${card.id}.webp" alt="${esc(card.name)} 초상" loading="lazy" width="${size === 'big' ? 240 : 96}" height="${size === 'big' ? 300 : 120}"${card.portrait ? ` onerror="this.onerror=null;this.src='${import.meta.env.BASE_URL}art/mathematicians/${card.id}.webp'"` : ''}>`;
  if (card.portrait) return `<img class="math-card-photo ${size}" src="${import.meta.env.BASE_URL}art/mathematicians/${card.id}.webp" alt="${esc(card.name)} 초상" loading="lazy" width="240" height="300">`;
  return `<svg class="math-card-photo ${size} is-emblem" viewBox="0 0 100 100" role="img" aria-label="${esc(card.name)} 상징 그림">${EMBLEMS[card.emblem] ?? EMBLEMS.zero}</svg>`;
}
function cardFace(card: MathCard, extra = '') {
  const tier = TIERS[card.tier];
  return `<article class="math-card tier-${card.tier}" style="--tier:${tier.color}"><span class="math-card-tier">${tier.name} <i aria-hidden="true">${TIER_STARS[card.tier]}</i></span><span class="mc-corner tl" aria-hidden="true"></span><span class="mc-corner tr" aria-hidden="true"></span><span class="mc-corner bl" aria-hidden="true"></span><span class="mc-corner br" aria-hidden="true"></span>${portraitHtml(card, 'big')}<h3>${esc(card.name)}</h3><small class="math-card-life">${esc(CARD_LIFE[card.id] ?? '')}</small><small>${esc(card.era)}</small><p class="math-card-deed">${esc(card.deed)}</p>${extra}</article>`;
}
function creditLine(card: MathCard) {
  return card.portrait ? '그림: 위키미디어 공용에 남아 있는 옛 초상화를 참고해 수채화로 다시 그렸어요.' : '믿을 만한 초상화가 남아 있지 않아서, 어떤 모습이었을지 상상해서 그린 그림이에요.';
}
function effectBox(s: Save, card: MathCard, equipButton: boolean) {
  const e = CARD_EFFECTS[card.id]; if (!e) return '';
  const on = equippedIds(s).includes(card.id), slots = slotCount(ownedCount(s)), used = equippedIds(s).length;
  return `<section class="mc-effect"><h4>카드 효과</h4><p><b>${esc(effectText(card))}</b></p><p class="mc-why">${esc(e.why)}</p>${equipButton ? `<button class="${on ? 'secondary' : 'primary'} wide" data-fish-equip="${card.id}">${on ? '장착 풀기' : '장착하기'} (${used}/${slots}칸)</button>` : ''}</section>`;
}
function progressHtml(s: Save) {
  const owned = ownedCount(s), next = nextMilestone(owned), total = MATH_CARDS.length;
  return `<div class="mc-progress"><div class="mc-bar" aria-hidden="true"><i style="width:${Math.round(owned / total * 100)}%"></i></div><small>도감 ${owned}/${total}장${next ? ` · 다음 이점까지 ${next.count - owned}장` : ' · 모든 이점을 열었어요!'}</small></div>`;
}
function detailHtml(s: Save, card: MathCard, equipButton = false) {
  const f = fishingOf(s), dup = f.cards[card.id] ?? 0;
  return `${cardFace(card)}${dup > 1 ? `<p class="mc-dup">같은 카드 ${dup}장 · 겹친 카드는 조각이 되었어요</p>` : ''}<p class="math-card-story">${esc(card.story)}</p>${effectBox(s, card, equipButton)}${progressHtml(s)}<p class="math-card-credit">${esc(creditLine(card))}</p>`;
}
/** 카드 획득 연출: 뒷면이 뒤집히며 등급 빛이 퍼져요(영웅 이상은 반짝이, 전설은 황금 햇살). */
function revealHtml(s: Save, card: MathCard, note: string) {
  const art = import.meta.env.BASE_URL + 'art/fishing-dock/';
  const sparks = card.tier === 'common' ? '' : Array.from({ length: card.tier === 'rare' ? 6 : 12 }, (_, i) => `<i class="mc-spark" style="--a:${i * (360 / (card.tier === 'rare' ? 6 : 12))}deg;--d:${(i % 3) * .08}s"></i>`).join('');
  return `<div class="card-reveal tier-${card.tier}" style="--tier:${TIERS[card.tier].color}"><div class="reveal-rays" aria-hidden="true"></div><div class="reveal-sparks" aria-hidden="true">${sparks}</div><div class="reveal-flip"><div class="reveal-back"><img src="${art}card-back.webp" alt=""></div><div class="reveal-front">${cardFace(card)}</div></div></div>${note}<p class="math-card-story">${esc(card.story)}</p>${effectBox(s, card, true)}${progressHtml(s)}<p class="math-card-credit">${esc(creditLine(card))}</p>`;
}
const pctText = (v: number) => (Math.round(v * 1000) / 10).toString().replace(/\.0$/, '');
function perksHtml(s: Save) {
  const owned = ownedCount(s), b = scholarBonus(s);
  const steps = MILESTONES.map(m => `<li class="${owned >= m.count ? 'is-open' : ''}"><b>${m.count}장</b><span>${esc(m.label)}</span></li>`).join('');
  const sum = (Object.keys(b) as PerkKind[]).filter(k => b[k] > 0).map(k => `${PERK_NAMES[k]} +${pctText(b[k])}%`).join(' · ') || '아직 이점이 없어요. 카드를 5장 모아 봐요!';
  const slots = slotCount(owned), eq = equippedIds(s);
  const slotHtml = Array.from({ length: 3 }, (_, i) => {
    const card = MATH_CARDS.find(c => c.id === eq[i]);
    if (i >= slots) return `<span class="mc-slot is-locked">🔒<small>${i === 1 ? '10장' : '20장'}</small></span>`;
    return card ? `<button class="mc-slot is-set" data-fish-card="${card.id}" style="--tier:${TIERS[card.tier].color}">${portraitHtml(card, 'small')}<small>${esc(card.name)}</small></button>` : '<span class="mc-slot is-empty">비어 있음</span>';
  }).join('');
  return `<section class="mc-perks">${progressHtml(s)}<ul class="mc-steps">${steps}</ul><p class="mc-sum"><b>지금 받는 이점</b> ${esc(sum)}</p><p class="mc-cap">종류마다 상한이 있어요 (경험치·베리 +${PERK_CAPS.xp * 100}%, 이동 속도 +${PERK_CAPS.speed * 100}%).</p><div class="mc-slots" aria-label="장착한 카드">${slotHtml}</div></section>`;
}
function newMilestones(before: number, after: number) { return MILESTONES.filter(m => before < m.count && after >= m.count); }
function milestoneNote(before: number, after: number) {
  const hit = newMilestones(before, after); if (!hit.length) return '';
  return hit.map(m => `<p class="mc-milestone">✦ 도감 ${m.count}장 달성! 새 이점: ${esc(m.label)}</p>`).join('');
}

export function showFishing(s: Save, h: Hooks, view: 'pond' | 'fishbook' | 'dock' | 'book' = 'pond', message = '') {
  const f = fishingOf(s), today = todayKey(), left = castsLeft(s, today), owned = ownedCount(s);
  const tierCounts = (Object.keys(TIERS) as (keyof typeof TIERS)[]).map(t => `${TIERS[t].name} ${MATH_CARDS.filter(c => c.tier === t && f.cards[c.id]).length}/${MATH_CARDS.filter(c => c.tier === t).length}`).join(' · ');
  // 2026-11-21 지브리풍 연못 테마(Codex 시안): 연못 배너 · 하늘색 리본 탭 · 낚싯대 버튼 · 등급 배지 카드.
  const art = import.meta.env.BASE_URL + 'art/fishing-dock/';
  const chip = (id: string, icon: string, text: string) => `<button class="sb-chip" data-fish-view="${id}" aria-pressed="${view === id}"><img src="${art}${icon}" alt="">${text}</button>`;
  const tabs = `<nav class="sb-ribbon fishing-tabs"><img src="${art}ribbon.webp" alt="" aria-hidden="true">${chip('pond', 'icon-bobber.webp', '물고기 낚시')}${chip('fishbook', 'icon-book.webp', `물고기 도감 ${dexCount(s)}/${fishCount}`)}${chip('dock', 'icon-rod.webp', '수학자 카드')}${chip('book', 'icon-book.webp', `카드 도감 ${owned}/${MATH_CARDS.length}`)}</nav>`;
  const head = `<header class="sb-hero fishing-head"><img src="${art}hero.webp" alt="" decoding="async"><div class="sb-hero-text"><small>광장 연못 낚시터</small>${view === 'pond' || view === 'fishbook' ? '<h2>연못 물고기 낚시</h2><p>진짜 물고기를 낚아 농수산물 가게에 팔면 베리를 벌어요. 계절과 시간에 따라 달라져요.</p>' : `<h2>수학자 카드 낚시</h2><p>${CAST_COST}베리로 낚싯대를 던지면 수학자 카드 한 장과 베리를 낚아요. 가끔 보물도 올라와요. 하루 ${DAILY_CASTS}번 · 높은 등급일수록 아주 드물어요. 영웅 이상은 하루 ${DAILY_HERO_CAP}장까지예요.</p>`}<p class="fishing-first">${esc(FIRST_COMPLETER)}님이 ${COMPLETE_TITLE}을 1등으로 달성하셨습니다.</p></div></header>`;
  const status = `<p class="sb-note fishing-status"><b>오늘 남은 낚시 ${left}/${DAILY_CASTS}</b> · 베리 ${n(s.berries)} · 조각 ${n(f.pieces)}개<br>${tierCounts}<br>천장: 영웅 이상 ${Math.max(1, HERO_PITY - (f.pityHero ?? 0))}번 안에 · 전설 ${Math.max(1, LEGEND_PITY - (f.pityLegend ?? 0))}번 안에 꼭 나와요</p>`;
  const done = owned >= MATH_CARDS.length;
  // 등급을 다 모으면 받는 보상(보통·희귀·영웅). 받을 수 있는 것만 버튼으로, 받은 것은 작은 표시로 보여 줘요.
  const sets = TIER_SETS.map(set => tierClaimed(s, set.tier) ? `<span class="fishing-set is-done">✦ ${TIERS[set.tier].name} 완성 · 「${esc(set.title)}」</span>` : tierComplete(s, set.tier) ? `<button class="primary wide fishing-set-claim" data-fish-set="${set.tier}">${TIERS[set.tier].name} 카드 모두 모음! 보상 받기 · 칭호 「${esc(set.title)}」 + ${n(set.berries)}베리</button>` : '').join('');
  const reward = (sets ? `<div class="fishing-sets">${sets}</div>` : '') + (done ? (f.completed ? `<p class="fishing-complete">✦ 칭호 「${COMPLETE_TITLE}」와 황금 낚싯대를 받았어요.</p>` : `<button class="primary wide" id="fish-claim">24장 완성 보상 받기 · 칭호 + 황금 낚싯대 + ${n(COMPLETE_BERRIES)}베리</button>`) : '');
  let body = '';
  const cardView = view === 'dock' || view === 'book';
  if (view === 'pond') body = pondBodyHtml(s, message);
  else if (view === 'fishbook') body = fishBookHtml(s);
  else if (view === 'dock') {
    body = `${message}<button class="primary wide fishing-cast sb-cast" id="fish-cast" ${left <= 0 || s.berries < CAST_COST ? 'disabled' : ''}><img src="${art}icon-rod.webp" alt="" aria-hidden="true"><span>낚싯대 던지기 · ${CAST_COST}베리</span><img src="${art}icon-bobber.webp" alt="" aria-hidden="true"></button>${left <= 0 ? '<p class="note">오늘 낚시는 끝났어요. 내일 다시 와요!</p>' : s.berries < CAST_COST ? `<p class="note">베리가 ${CAST_COST - s.berries}개 모자라요. 수학숲에서 문제를 풀면 베리를 모을 수 있어요.</p>` : ''}
      <ul class="fishing-odds sb-cards">${(Object.keys(TIERS) as (keyof typeof TIERS)[]).map(t => { const got = MATH_CARDS.filter(c => c.tier === t && f.cards[c.id]).length, all = MATH_CARDS.filter(c => c.tier === t).length; return `<li class="sb-card fish-tier" style="--tier:${TIERS[t].color}"><img class="sb-emblem" src="${art}tier-${TIER_BADGE[t]}.webp" alt="" aria-hidden="true"><span class="sb-card-body"><strong>${TIERS[t].name}</strong><span class="fish-bar" aria-hidden="true"><i style="width:${all ? Math.round(got / all * 100) : 0}%"></i></span><small>${pctText(TIERS[t].weight)}% · ${TIERS[t].berries}베리</small><small>겹치면 조각 ${TIERS[t].piece} · 교환 ${TIERS[t].exchange}</small></span><span class="fish-got"><img src="${art}card-back.webp" alt="" aria-hidden="true"><b>${got}/${all}</b></span></li>`; }).join('')}</ul>`;
  } else {
    body = `${perksHtml(s)}<div class="math-card-grid">${[...MATH_CARDS].sort((a, b) => TIER_ORDER.indexOf(a.tier) - TIER_ORDER.indexOf(b.tier)).map(card => f.cards[card.id]
      ? `<button class="math-card-slot tier-${card.tier}" style="--tier:${TIERS[card.tier].color}" data-fish-card="${card.id}">${portraitHtml(card, 'small')}<b>${esc(card.name)}</b><small>${TIERS[card.tier].name}${f.cards[card.id] > 1 ? ` · ${f.cards[card.id]}장` : ''}</small>${equippedIds(s).includes(card.id) ? '<em class="mc-on">장착</em>' : ''}</button>`
      : `<button class="math-card-slot is-missing" style="--tier:${TIERS[card.tier].color}" data-fish-exchange="${card.id}" ${f.pieces < TIERS[card.tier].exchange ? 'aria-disabled="true"' : ''}><span class="math-card-unknown" aria-hidden="true">?</span><b>아직 못 만났어요</b><small>${TIERS[card.tier].name} · 조각 ${TIERS[card.tier].exchange}개로 교환</small></button>`).join('')}</div>`;
  }
  h.open('<section class="sb-paper fishing-paper">' + head + tabs + (cardView ? status + reward : '') + '<div class="fish-body">' + body + '</div><button class="sb-back" data-close>낚시터 떠나기</button></section>', 'fishing-modal');
  document.querySelectorAll<HTMLButtonElement>('[data-fish-view]').forEach(b => b.onclick = () => showFishing(s, h, b.dataset.fishView as 'pond' | 'fishbook' | 'dock' | 'book'));
  if (view === 'pond') bindPond(s, { persist: h.persist, stored: h.stored, refresh: h.refresh, toast: h.toast, openMerchant: h.openMerchant, rerender: (v, m) => showFishing(s, h, v, m) });
  const save = () => { h.persist(); if (!h.stored()) { h.toast('저장하지 못했어요. 저장 파일을 내려받아 주세요.'); } h.refresh(); };
  /** 카드 효과 상자의 장착 버튼: 눌러도 화면을 새로 그리지 않고 그 자리에서 바꿔요. */
  const bindEquip = () => document.querySelectorAll<HTMLButtonElement>('[data-fish-equip]').forEach(btn => btn.onclick = () => {
    const card = MATH_CARDS.find(c => c.id === btn.dataset.fishEquip)!;
    try {
      const on = toggleEquip(s, card.id); save(); h.perks?.();
      btn.textContent = `${on ? '장착 풀기' : '장착하기'} (${equippedIds(s).length}/${slotCount(ownedCount(s))}칸)`; btn.className = `${on ? 'secondary' : 'primary'} wide`;
      h.toast(on ? `${card.name} 카드를 장착했어요! ${effectText(card)}` : `${card.name} 카드를 풀었어요.`);
    } catch (error) { h.toast((error as Error).message); }
  });
  bindEquip();
  document.querySelector<HTMLButtonElement>('#fish-cast')?.addEventListener('click', () => {
    let result;
    try { result = castLine(s, today); } catch (error) { showFishing(s, h, 'dock', `<p class="error" role="alert">${esc((error as Error).message)}</p>`); return; }
    save(); h.perks?.();
    const tag = milestoneNote(owned, ownedCount(s)) + (result.pity ? '<p class="mc-pity">✦ 천장! 오래 기다린 보람이 있어요</p>' : '') + (result.fresh ? '<p class="math-card-new">새 카드!</p>' : `<p class="math-card-dup">이미 있는 카드 · 조각 +${result.pieces}</p>`)
      + `<p class="fishing-gain">🍓 +${n(result.berries)}베리</p>` + (ingredientDropText(result.ingredients) ? `<p class="fishing-gain">🌿 ${ingredientDropText(result.ingredients)}</p>` : '') + (result.treasure ? `<p class="fishing-treasure">🎁 보물도 올라왔어요! ${esc(treasureLabel(result.treasure))}</p>` : '');
    showFishing(s, h, 'dock', `<div class="fishing-catch tier-${result.card.tier}">${revealHtml(s, result.card, tag)}</div>`);
  });
  document.querySelectorAll<HTMLButtonElement>('[data-fish-card]').forEach(b => b.onclick = () => {
    const card = MATH_CARDS.find(c => c.id === b.dataset.fishCard)!;
    h.open(`<section class="sb-paper fishing-paper mc-detail"><div class="fishing-catch">${detailHtml(s, card, true)}</div><button class="sb-back" id="fish-back">도감으로</button></section>`, 'fishing-modal');
    bindEquip();
    document.querySelector<HTMLButtonElement>('#fish-back')!.onclick = () => showFishing(s, h, 'book');
  });
  document.querySelectorAll<HTMLButtonElement>('[data-fish-exchange]').forEach(b => b.onclick = () => {
    try { const before = ownedCount(s), card = exchangeCard(s, b.dataset.fishExchange!); save(); h.perks?.(); const hit = newMilestones(before, ownedCount(s)); h.toast(`조각으로 ${card.name} 카드를 받았어요!${hit.length ? ` 도감 ${hit[hit.length - 1].count}장 달성 · ${hit.map(m => m.label).join(' / ')}` : ''}`); showFishing(s, h, 'book'); }
    catch (error) { h.toast((error as Error).message); }
  });
  document.querySelectorAll<HTMLButtonElement>('[data-fish-set]').forEach(b => b.onclick = () => {
    const set = claimTierSet(s, b.dataset.fishSet as CardTier);
    if (!set) return;
    save(); h.toast(`${TIERS[set.tier].name} 카드를 모두 모았어요! 칭호 「${set.title}」와 ${n(set.berries)}베리를 받았어요.`);
    showFishing(s, h, view);
  });
  document.querySelector<HTMLButtonElement>('#fish-claim')?.addEventListener('click', () => {
    if (!claimCompletion(s)) return;
    s.selectedTitleId ??= 'math-friend';
    save(); h.trophy(true);
    h.toast(`수학자 카드 24장 완성! 칭호 「${COMPLETE_TITLE}」, 황금 낚싯대, ${n(COMPLETE_BERRIES)}베리를 받았어요.`);
    showFishing(s, h, 'book');
  });
}
