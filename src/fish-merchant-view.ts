// 농수산물 가게의 '물고기' 칸(기본 칸): 낚은 물고기를 팔아요. '씨앗·열매' 칸은 farm-shop-view.ts에 있어요. 크기·등급이 클수록 비싸고, 하루 12마리까지 사요.
import type { Save } from './rules';
import { todayKey } from './daily';
import { BAG_LIMIT, BIG_CATCH_BONUS, FEATURED_BONUS, QUIZ_BONUS, SELL_DAILY_LIMIT, TIER_INFO, answerChangeQuiz, changeQuiz, featuredFish, fishById, fishPrice, isBigCatch, releaseFish, rollPondDay, sellAll, sellFish, sellLeft } from './pond';
import { fishImg } from './pond-view';
import { bindShopTabs, shopTabs, showFarmShop } from './farm-shop-view';
import './storybook-paper.css';
import './fishing-paper.css';

export type MerchantHooks = { open: (html: string, cls?: string) => void; persist: () => void; stored: () => boolean; refresh: () => void; toast: (text: string) => void; toFishing: () => void; toFarm: () => void };
const esc = (text: string) => text.replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]!);
const n = (v: number) => v.toLocaleString('ko-KR');

export function showFishMerchant(s: Save, h: MerchantHooks, message = '') {
  const today = todayKey(), p = rollPondDay(s, today), left = sellLeft(s, today), star = featuredFish(today);
  const base = import.meta.env.BASE_URL;
  const order = p.bag.map((c, i) => ({ c, i })).sort((a, b) => fishPrice(b.c, today) - fishPrice(a.c, today));
  const rows = order.length ? order.map(({ c, i }) => {
    const f = fishById(c.id)!, price = fishPrice(c, today), tags = (isBigCatch(c) ? ' <span class="pond-tag is-big">대어</span>' : '') + (star.id === c.id ? ' <span class="pond-tag is-star">인기</span>' : '');
    return `<li class="merchant-row" style="--tier:${TIER_INFO[f.tier].color}">${fishImg(f.id, 'mini')}<div><b>${esc(f.name)}</b> ${c.cm}cm${tags}<small>${TIER_INFO[f.tier].name} 등급</small></div><button class="primary" data-fish-sell="${i}" ${left <= 0 ? 'disabled' : ''}>🍓 ${n(price)} 팔기</button><button class="secondary" data-fish-release="${i}" aria-label="${esc(f.name)} 놓아주기">놓아주기</button></li>`;
  }).join('') : '<li class="is-empty">가방이 비어 있어요. 연못에서 물고기를 낚아 오세요!</li>';
  const total = order.slice(0, Math.max(0, left)).reduce((a, { c }) => a + fishPrice(c, today), 0);
  let quiz = '';
  if (p.sold > 0) {
    if (p.quiz) quiz = '<p class="sb-note merchant-quiz-done">오늘 거스름돈 문제는 풀었어요. 내일 또 만나요!</p>';
    else { const q = changeQuiz(today); quiz = `<section class="merchant-quiz"><h4>🪙 거스름돈 맞히기 <small>맞히면 +${QUIZ_BONUS}베리</small></h4><p>손님이 ${n(q.pay)}베리를 냈어요. 물고기 값은 ${n(q.cost)}베리예요. 거스름돈은 얼마일까요?</p><div class="merchant-choices">${q.choices.map(v => `<button class="secondary" data-fish-answer="${v}">${n(v)}베리</button>`).join('')}</div></section>`; }
  }
  h.open(`<section class="sb-paper fishing-paper merchant-paper"><header class="sb-hero fishing-head merchant-head"><img src="${base}art/market/banner-fish.webp" alt="" decoding="async"><div class="sb-hero-text"><small>상점거리 · 쑥이네</small><h2>농수산물 가게</h2><p>“신선한 물고기는 언제나 환영이야! 크고 귀한 놈일수록 값을 후하게 쳐 주지.”</p></div></header>${shopTabs('fish')}
    <p class="sb-note fishing-status"><b>오늘 산 물고기 ${p.sold}/${SELL_DAILY_LIMIT}마리</b> · 오늘 번 돈 🍓 ${n(p.earned)} · 내 베리 ${n(s.berries)}<br>오늘의 인기: <b>${esc(star.name)}</b> ${FEATURED_BONUS}배 · 대어(최대 크기의 85% 이상)는 ${BIG_CATCH_BONUS}배</p>
    <div class="fish-body">${message}<ul class="merchant-list">${rows}</ul>
    <button class="primary wide" id="fish-sell-all" ${p.bag.length && left > 0 ? '' : 'disabled'}>비싼 것부터 한꺼번에 팔기 ${p.bag.length && left > 0 ? `(🍓 ${n(total)})` : ''}</button>${quiz}
    <p class="pond-rule">가방 ${p.bag.length}/${BAG_LIMIT} · 값은 크기에 따라 기본값의 0.5배~1.5배예요. 팔면 도감 기록은 그대로 남아요.</p></div>
    <div class="merchant-links"><button class="secondary" id="fish-to-pond">연못에서 더 낚기</button><button class="sb-back" data-close>가게 나가기</button></div></section>`, 'fishing-modal merchant-modal');
  bindShopTabs(tab => tab === 'farm' ? showFarmShop(s, h, () => showFishMerchant(s, h)) : undefined);
  const save = () => { h.persist(); if (!h.stored()) h.toast('저장하지 못했어요. 저장 파일을 내려받아 주세요.'); h.refresh(); };
  const guard = (fn: () => void) => { try { fn(); } catch (error) { showFishMerchant(s, h, `<p class="error" role="alert">${esc((error as Error).message)}</p>`); } };
  document.querySelectorAll<HTMLButtonElement>('[data-fish-sell]').forEach(b => b.onclick = () => guard(() => {
    const r = sellFish(s, Number(b.dataset.fishSell), today); save();
    showFishMerchant(s, h, `<p class="merchant-deal" role="status">${esc(r.fish.name)} ${r.cm}cm를 팔아서 🍓 +${n(r.price)}베리를 받았어요!</p>`);
  }));
  document.querySelectorAll<HTMLButtonElement>('[data-fish-release]').forEach(b => b.onclick = () => guard(() => { releaseFish(s, Number(b.dataset.fishRelease)); save(); showFishMerchant(s, h, '<p class="merchant-deal" role="status">물고기를 연못으로 돌려보냈어요.</p>'); }));
  document.querySelector<HTMLButtonElement>('#fish-sell-all')?.addEventListener('click', () => guard(() => {
    const r = sellAll(s, today); save();
    showFishMerchant(s, h, `<p class="merchant-deal" role="status">${r.count}마리를 팔아서 🍓 +${n(r.total)}베리를 받았어요!</p>`);
  }));
  document.querySelectorAll<HTMLButtonElement>('[data-fish-answer]').forEach(b => b.onclick = () => guard(() => {
    const ok = answerChangeQuiz(s, today, Number(b.dataset.fishAnswer)); save();
    showFishMerchant(s, h, ok ? `<p class="merchant-deal" role="status">정답! 거스름돈 ${n(changeQuiz(today).answer)}베리! 칭찬 보너스 🍓 +${QUIZ_BONUS}</p>` : `<p class="pond-miss" role="status">아깝다! 거스름돈은 ${n(changeQuiz(today).pay)} − ${n(changeQuiz(today).cost)} = ${n(changeQuiz(today).answer)}베리예요. 내일 또 도전해요.</p>`);
  }));
  document.querySelector<HTMLButtonElement>('#fish-to-pond')?.addEventListener('click', () => h.toFishing());
}
