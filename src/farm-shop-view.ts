// 농수산물 가게의 '씨앗·열매' 칸: 씨앗을 사고, 거둔 열매를 원하는 만큼 팔아요. 값에는 어떤 배수도 곱하지 않아요.
import type { Save } from './rules';
import { FARM_CROPS, FARM_FEATURED, FARM_HARVESTS, buySeeds, cropOpen, farmStatus, featuredFruit, fruitPrice, fruitsValue, readFarm, sellAllFruit, sellFruit } from './farm';
import { forestClock } from './burning';
import { fruitIcon, seedIcon } from './farm-icons';
import type { MerchantHooks } from './fish-merchant-view';
import './farm-shop.css';

const n = (v: number) => v.toLocaleString('ko-KR');
export const shopTabs = (on: 'fish' | 'farm') => `<div class="agri-tabs" role="tablist" aria-label="농수산물 가게">${([['fish', '물고기'], ['farm', '씨앗·열매']] as const).map(([id, name]) => `<button role="tab" data-agri-tab="${id}" aria-selected="${id === on}">${name}</button>`).join('')}</div>`;
/** 탭과 이어지는 화면을 한곳에서 붙여요. */
export const bindShopTabs = (go: (tab: 'fish' | 'farm') => void) => document.querySelectorAll<HTMLButtonElement>('[data-agri-tab]').forEach(b => b.onclick = () => go(b.dataset.agriTab as 'fish' | 'farm'));

export function showFarmShop(s: Save, h: MerchantHooks, toFish: () => void, message = '') {
  const f = readFarm(s), clock = forestClock(), star = featuredFruit(clock), empty = farmStatus(s, clock ?? 0).empty, fruits = f.fruits.reduce((a, b) => a + b, 0), base = import.meta.env.BASE_URL;
  const waiting = f.seeds.reduce((a, b) => a + b, 0), room = Math.max(0, empty - waiting);
  const seeds = FARM_CROPS.map((c, k) => {
    const open = cropOpen(s, k), many = [1, 10, room].filter((v, i, all) => v > 0 && all.indexOf(v) === i).sort((a, b) => a - b);
    return `<li class="agri-seed${open ? '' : ' is-locked'}">${seedIcon(k)}<div class="agri-name"><b>${c.fruit} 씨앗</b><small>${open ? `날마다 한 바구니, ${FARM_HARVESTS}번${f.seeds[k] ? ` · 가진 씨앗 ${f.seeds[k]}개` : ''}` : `레벨 ${c.level}부터 심을 수 있어요`}</small></div>${open ? `<div class="agri-buy">${many.map(v => `<button data-seed-buy="${k}:${v}" ${s.berries < c.seed * v ? 'disabled' : ''} aria-label="${c.fruit} 씨앗 ${v}개 ${n(c.seed * v)}베리에 사기"><b>${v}개</b><span>${n(c.seed * v)}베리</span></button>`).join('')}</div>` : ''}</li>`;
  }).join('');
  const rows = FARM_CROPS.map((c, k) => f.fruits[k] ? `<li class="agri-fruit">${fruitIcon(k)}<div class="agri-name"><b>${c.fruit} ${n(f.fruits[k])}바구니</b><small>한 바구니 ${n(fruitPrice(k, clock))}베리${star === k ? ` <span class="pond-tag is-star">인기 ${FARM_FEATURED}배</span>` : ''}</small></div><button class="agri-sell" data-fruit-sell="${k}">${n(fruitPrice(k, clock) * f.fruits[k])}베리에 팔기</button></li>` : '').join('');
  h.open(`<section class="sb-paper fishing-paper merchant-paper agri-paper"><header class="sb-hero fishing-head merchant-head"><img src="${base}art/market/banner-fish.webp" alt="" decoding="async"><div class="sb-hero-text"><small>상점거리 · 쑥이네</small><h2>농수산물 가게</h2><p>“씨앗도 있고 열매도 사요. 하루만 기다리면 나무에 열매가 열려요!”</p></div></header>
    ${shopTabs('farm')}<div class="fish-body agri-body">${message}
    <p class="agri-wallet">내 베리 <b>${n(s.berries)}</b>${star === null ? '' : ` · 오늘의 인기 열매 <b>${FARM_CROPS[star].fruit}</b> ${FARM_FEATURED}배`}</p>
    <h3>열매 팔기</h3>${fruits ? `<ul class="agri-list">${rows}</ul><button class="primary wide" id="fruit-sell-all">${n(fruits)}바구니 한꺼번에 팔기 · ${n(fruitsValue(s, clock))}베리</button>` : '<p class="agri-none">아직 팔 열매가 없어요. 내 농장에서 거두어 와요.</p>'}
    <h3>씨앗 사기 <small>${room ? `더 심을 수 있는 자리 ${room}칸` : waiting ? '씨앗이 넉넉해요. 농장에 심어 봐요' : '지금은 빈 자리가 없어요'}</small></h3><ul class="agri-list">${seeds}</ul></div>
    <div class="merchant-links"><button class="secondary" id="agri-to-farm">내 농장으로</button><button class="sb-back" data-close>가게 나가기</button></div></section>`, 'fishing-modal merchant-modal');
  const again = (text: string, bad = false) => { const y = document.querySelector('.agri-paper')?.closest('dialog')?.scrollTop ?? 0; showFarmShop(s, h, toFish, `<p class="${bad ? 'error' : 'merchant-deal'}" role="${bad ? 'alert' : 'status'}">${text}</p>`); const d = document.querySelector('.agri-paper')?.closest('dialog'); if (d) d.scrollTop = bad ? 0 : y; };
  const run = (fn: () => string) => { let text: string; try { text = fn(); } catch (error) { again((error as Error).message, true); return; } h.persist(); if (!h.stored()) h.toast('저장하지 못했어요. 저장 파일을 내려받아 주세요.'); h.refresh(); h.toast(text); again(text); };
  bindShopTabs(tab => tab === 'fish' ? toFish() : undefined);
  document.querySelectorAll<HTMLButtonElement>('[data-seed-buy]').forEach(b => b.onclick = () => run(() => { const [k, v] = b.dataset.seedBuy!.split(':').map(Number); const cost = buySeeds(s, k, v); return `${FARM_CROPS[k].fruit} 씨앗 ${v}개를 ${n(cost)}베리에 샀어요.`; }));
  document.querySelectorAll<HTMLButtonElement>('[data-fruit-sell]').forEach(b => b.onclick = () => run(() => { const k = Number(b.dataset.fruitSell), v = readFarm(s).fruits[k]; return `${FARM_CROPS[k].fruit} ${n(v)}바구니를 팔아 ${n(sellFruit(s, k, v, forestClock()))}베리를 받았어요!`; }));
  document.querySelector<HTMLButtonElement>('#fruit-sell-all')?.addEventListener('click', () => run(() => { const r = sellAllFruit(s, forestClock()); return `열매 ${n(r.count)}바구니를 팔아 ${n(r.total)}베리를 받았어요!`; }));
  document.querySelector<HTMLButtonElement>('#agri-to-farm')!.onclick = () => h.toFarm();
}
