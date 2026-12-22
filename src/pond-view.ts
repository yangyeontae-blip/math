// 연못 낚시터 '진짜 물고기' 화면: 던지기 → 기다리기 → 찌 입질 → 제때 당기기 → 낚은 물고기 카드 · 도감 · 가방.
import type { Save } from './rules';
import { todayKey } from './daily';
import './pond.css';
import { BAG_LIMIT, FISH, PART_NAME, POND_DAILY_CASTS, SEASON_NAME, SELL_DAILY_LIMIT, TIER_INFO, dayPartOf, dexCount, fishById, fishCount, fishOdds, fishPrice, landFish, missCast, pondOf, castsLeftPond, reelSucceeded, rollFish, rollSize, rollWait, seasonOf, featuredFish, sellLeft, type Fish, type PondCatch } from './pond';

export type PondHooks = { persist: () => void; stored: () => boolean; refresh: () => void; toast: (text: string) => void; openMerchant: () => void; rerender: (view: 'pond' | 'fishbook', message?: string) => void };
const esc = (text: string) => text.replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]!);
const n = (v: number) => v.toLocaleString('ko-KR');
const base = () => import.meta.env.BASE_URL;
export const fishImg = (id: string, cls = '', unknown = false) => `<img class="pond-fish ${cls}${unknown ? ' is-unknown' : ''}" src="${base()}art/fish/${id}.webp" alt="${unknown ? '아직 못 낚은 물고기' : esc(fishById(id)?.name ?? '')}" loading="lazy" decoding="async" width="160" height="110">`;
/** 시험용 손잡이: window.__pondTest = { random, now(ms), waitMs, windowMs }. 없으면 진짜 난수와 지금 시각을 써요. */
type PondTest = { random?: () => number; now?: number; waitMs?: number; windowMs?: number };
const testHook = () => ((window as unknown as { __pondTest?: PondTest }).__pondTest ?? {});
const windowOf = (f: Fish) => testHook().windowMs ?? TIER_INFO[f.tier].windowMs;
const clock = () => { const t = testHook(); return t.now !== undefined ? new Date(t.now) : new Date(); };
const rand = () => testHook().random ?? Math.random;

export function catchCardHtml(c: PondCatch) {
  const tier = TIER_INFO[c.fish.tier];
  const tags = [c.fresh ? '<span class="pond-tag is-new">새 물고기!</span>' : '', c.newRecord ? '<span class="pond-tag is-record">내 기록 갱신!</span>' : '', c.big ? '<span class="pond-tag is-big">대어!</span>' : ''].join('');
  return `<article class="pond-catch tier-${c.fish.tier}" style="--tier:${tier.color}" role="status" aria-live="polite"><span class="pond-catch-tier">${tier.name}</span>${fishImg(c.fish.id, 'big')}<h3>${esc(c.fish.name)}</h3><p class="pond-cm"><b>${c.cm}</b> cm</p><div class="pond-tags">${tags}</div>
    <p class="pond-catch-price">상인 시세 약 <b>${n(c.price)}</b> 베리</p><p class="pond-catch-story">${esc(c.fish.story)}</p>${c.kept ? '<p class="pond-kept">가방에 넣었어요.</p>' : '<p class="pond-kept is-full">가방이 가득해서 놓아줬어요. 도감에는 기록됐어요.</p>'}</article>`;
}

function oddsHtml(season: ReturnType<typeof seasonOf>, part: ReturnType<typeof dayPartOf>) {
  const odds = fishOdds(season, part);
  return `<ul class="pond-odds" aria-label="지금 낚이는 물고기와 확률">${odds.map(({ fish, percent }) => `<li class="tier-${fish.tier}" style="--tier:${TIER_INFO[fish.tier].color}">${fishImg(fish.id, 'mini')}<span>${esc(fish.name)}</span><b>${percent}%</b></li>`).join('')}</ul>`;
}
function bagHtml(s: Save) {
  const p = pondOf(s), today = todayKey();
  const chips = p.bag.length ? p.bag.map(c => `<li style="--tier:${TIER_INFO[fishById(c.id)!.tier].color}">${fishImg(c.id, 'mini')}<span>${esc(fishById(c.id)!.name)} ${c.cm}cm</span><small>${n(fishPrice(c, today))}베리</small></li>`).join('') : '<li class="is-empty">아직 비어 있어요. 낚시를 해 볼까요?</li>';
  return `<section class="pond-bag"><h4>🧺 물고기 가방 <small>${p.bag.length}/${BAG_LIMIT}</small></h4><ul>${chips}</ul><button class="secondary wide" id="pond-merchant">🐟 농수산물 가게에서 팔기 <small>(오늘 ${sellLeft(s, today)}/${SELL_DAILY_LIMIT}마리 더 팔 수 있어요)</small></button></section>`;
}

export function pondBodyHtml(s: Save, message = '') {
  const now = clock(), season = seasonOf(now), part = dayPartOf(now), today = todayKey(now), left = castsLeftPond(s, today), bagFull = pondOf(s).bag.length >= BAG_LIMIT;
  const disabled = left <= 0 || bagFull;
  const say = left <= 0 ? '오늘 낚시는 여기까지예요. 내일 또 만나요!' : bagFull ? '가방이 가득해요. 상점에서 팔거나 놓아 주세요.' : '낚싯대를 던져 볼까요?';
  const star = featuredFish(today);
  return `${message}<div class="pond-scene" id="pond-scene" data-phase="idle"><i class="pond-glow"></i><span class="pond-wave w1"></span><span class="pond-wave w2"></span><span class="pond-wave w3"></span>
    <img class="pond-shadow" id="pond-shadow" src="${base()}art/fish/crucian.webp" alt="" aria-hidden="true"><img class="pond-bobber" src="${base()}art/fishing-dock/icon-bobber.webp" alt="" aria-hidden="true"><span class="pond-ripple"></span><span class="pond-bang" aria-hidden="true">!</span><p class="pond-say" id="pond-say" role="status" aria-live="assertive">${say}</p></div>
    <button class="primary wide sb-cast pond-act" id="pond-act" ${disabled ? 'disabled' : ''}><span id="pond-act-text">낚싯대 던지기</span></button>
    <p class="sb-note pond-info"><b>오늘 남은 낚시 ${left}/${POND_DAILY_CASTS}</b> · 지금은 ${SEASON_NAME[season]} · ${PART_NAME[part]}<br>오늘의 인기 물고기: <b>${esc(star.name)}</b> (상인이 1.3배로 사요)</p>
    <details class="pond-odds-box" open><summary>지금 낚이는 물고기와 확률</summary>${oddsHtml(season, part)}<p class="pond-rule">낚시는 공짜예요. 던진 뒤 찌가 쑥 내려가면 <b>바로 당겨요</b>. 큰 물고기일수록 당길 시간이 짧아요.</p></details>${bagHtml(s)}`;
}

export function fishBookHtml(s: Save) {
  const p = pondOf(s);
  const slot = (f: Fish) => {
    const e = p.book[f.id], tier = TIER_INFO[f.tier];
    return e
      ? `<li class="pond-slot tier-${f.tier}" style="--tier:${tier.color}">${fishImg(f.id)}<b>${esc(f.name)}</b><small>${tier.name} · 최대 ${e.maxCm}cm · ${e.n}마리</small><p>${esc(f.story)}</p></li>`
      : `<li class="pond-slot is-missing" style="--tier:${tier.color}">${fishImg(f.id, '', true)}<b>???</b><small>${tier.name} · ${f.minCm}~${f.maxCm}cm</small><p>${esc(f.hint)}</p></li>`;
  };
  // 24종(12/18)이라 등급별로 묶어 보여 줘요. 묶음 제목에 그 등급을 몇 종 모았는지 적어요.
  const groups = (Object.keys(TIER_INFO) as Fish['tier'][]).map(t => {
    const list = FISH.filter(f => f.tier === t), got = list.filter(f => p.book[f.id]).length, tier = TIER_INFO[t];
    return `<section class="pond-book-group" style="--tier:${tier.color}"><h4>${'★'.repeat(Math.min(tier.star, 4))} ${tier.name} <small>${got}/${list.length}</small></h4><ul class="pond-book">${list.map(slot).join('')}</ul></section>`;
  }).join('');
  return `<p class="sb-note">물고기 도감 <b>${dexCount(s)}/${fishCount}</b> · 지금까지 ${n(p.total)}마리를 낚았어요.</p>${groups}`;
}

/** 낚시 놀이 연결. 연못 장면은 이 함수 안의 작은 상태기계(idle → wait → bite)로 움직여요. */
export function bindPond(s: Save, h: PondHooks) {
  const scene = document.querySelector<HTMLElement>('#pond-scene'), btn = document.querySelector<HTMLButtonElement>('#pond-act'), say = document.querySelector<HTMLElement>('#pond-say'), label = document.querySelector<HTMLElement>('#pond-act-text');
  document.querySelector<HTMLButtonElement>('#pond-merchant')?.addEventListener('click', () => h.openMerchant());
  if (!scene || !btn || !say || !label) return;
  let phase: 'idle' | 'wait' | 'bite' = 'idle', timer = 0, biteAt = 0, fish: Fish | null = null, cm = 0;
  const set = (p: typeof phase, text: string, action: string) => { phase = p; scene.dataset.phase = p; say.textContent = text; label.textContent = action; };
  const alive = () => document.body.contains(scene);
  const finish = (message: string, say2: string) => { h.persist(); if (!h.stored()) h.toast('저장하지 못했어요. 저장 파일을 내려받아 주세요.'); h.refresh(); h.rerender('pond', message + `<p class="sr-only">${esc(say2)}</p>`); };
  const bite = () => {
    if (!alive()) return;
    const now = clock(); fish = rollFish(seasonOf(now), dayPartOf(now), rand()); cm = rollSize(fish, rand());
    const shadow = document.querySelector<HTMLImageElement>('#pond-shadow'); if (shadow) shadow.src = `${base()}art/fish/${fish.id}.webp`;
    biteAt = performance.now(); set('bite', '입질이에요! 지금 당겨요!', '당기기!'); btn.classList.add('is-bite'); navigator.vibrate?.(80);
    timer = window.setTimeout(() => {
      if (!alive() || phase !== 'bite') return;
      try { missCast(s, todayKey(clock())); } catch (error) { h.toast((error as Error).message); }
      finish('<p class="pond-miss" role="status">앗, 놓쳤어요! 찌가 올라왔어요. 다음엔 더 빨리 당겨 봐요.</p>', '놓쳤어요');
    }, windowOf(fish));
  };
  btn.addEventListener('click', () => {
    const today = todayKey(clock());
    if (phase === 'idle') {
      set('wait', '찌를 가만히 지켜봐요…', '기다리는 중… (너무 일찍 당기면 놀라요)');
      timer = window.setTimeout(bite, testHook().waitMs ?? rollWait(rand()));
    } else if (phase === 'wait') {
      window.clearTimeout(timer); btn.classList.remove('is-bite');
      set('idle', '앗, 너무 일찍 당겼어요! 물고기가 놀라 도망갔어요.', '낚싯대 던지기');
      scene.classList.remove('is-shake'); void scene.offsetWidth; scene.classList.add('is-shake');
    } else if (fish) {
      window.clearTimeout(timer);
      const react = performance.now() - biteAt;
      if (!reelSucceeded(react, fish, windowOf(fish))) { try { missCast(s, today); } catch { /* 이미 끝난 날 */ } finish('<p class="pond-miss" role="status">앗, 놓쳤어요!</p>', '놓쳤어요'); return; }
      let result: PondCatch;
      try { result = landFish(s, fish, cm, today); } catch (error) { h.toast((error as Error).message); h.rerender('pond'); return; }
      finish(catchCardHtml(result), `${result.fish.name} ${result.cm}센티미터를 낚았어요`);
    }
  });
}
