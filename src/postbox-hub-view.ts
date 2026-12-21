// 광장 '베리숲 우체통' 첫 화면(2026-12-16): 편지 쓰기 · 선물 보내기 · 받은 선물 · 되팔기를 한곳에서.
// 편지 쓰기는 기존 postbox-view.ts 그대로 열어요. 선물은 mail-client.ts가 서버와, 되팔기는 resale.ts가 내 저장과 이야기해요.
import { GIFT_PHRASES, GIFT_RULES, giftErrorText, giftFee, giftLabel, giftableItems, giftItemName, GIFT_KIND_NAMES, checkGiftOut, type GiftItem, type GiftPayload } from './mail-gift';
import { mailCall, mailOpen, openGift, sendGift, settlePending, type MailGift, type MailSent, type MailView } from './mail-client';
import { RESALE_KIND_NAMES, resale, resaleList, type ResaleEntry } from './resale';
import { itemIcon, type ItemIconKind } from './item-icons';
import { uiIcon } from './ui-icons';
import type { Save } from './rules';
import './postbox.css';
import './postbox-hub.css';

export type HubHooks = {
  open: (html: string, cls?: string) => void; close: () => void; toast: (m: string) => void;
  state: () => Save | null; persist: () => void; refresh: () => void; openLetter: () => void;
};
type Screen = 'home' | 'send' | 'inbox' | 'history' | 'resale' | 'safety';
const esc = (v: unknown) => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
const phraseText = (id: string | null) => GIFT_PHRASES.find(p => p.id === id)?.text ?? '';
const SENT_STATE: Record<MailSent['state'], string> = { sent: '친구가 아직 안 열었어요', opened: '친구가 받았어요', returned: '14일이 지나 돌아왔어요', gone: '사라졌어요' };
const TITLES: Record<Screen, string> = { home: '우체통에서 무엇을 할까요?', send: '친구에게 선물 보내기', inbox: '받은 선물', history: '보낸 선물 기록', resale: '내 물건 되팔기', safety: '부모님·보호자께' };

function giftIcon(item: GiftItem | null, art: string) {
  if (!item) return `<img src="${art}berries.webp" alt="" aria-hidden="true">`;
  return itemIcon(item.kind as ItemIconKind, item.id) || '<span class="hub-emoji">🎁</span>';
}
const resaleIcon = (e: ResaleEntry) => e.kind === 'card' ? '<span class="hub-emoji">🎴</span>' : (itemIcon(e.kind as ItemIconKind, e.id) || `<span class="hub-emoji">${esc(e.icon)}</span>`);

export function showPostboxHub(h: HubHooks, start: Screen = 'home') {
  const art = import.meta.env.BASE_URL + 'art/postbox/';
  let screen: Screen = start, view: MailView | null = null, loading = false, offline = false, notice = '';
  const send = { query: '', matches: [] as { code: string; nickname: string; level: number }[], to: null as { code: string; nickname: string } | null, tab: 'berries' as 'berries' | 'item', berries: 0, item: null as GiftItem | null, phrase: '', confirm: false, busy: false, searched: false };
  let sell: { entry: ResaleEntry; qty: number } | null = null, reporting: MailGift | null = null;

  h.open(`<section class="postbox-letter postbox-hub" style="--paper:url('${art}paper.webp')">
    <button class="postbox-close" data-hub="close" aria-label="우체통 닫기">×</button>
    <header><img class="postbox-envelope" src="${art}envelope.webp" alt="" aria-hidden="true"><div><span class="postbox-kicker">베리숲 우체통</span><h2 id="hub-title"></h2></div><img class="postbox-stamp" src="${art}stamp.webp" alt="" aria-hidden="true"></header>
    <div class="hub-body" id="hub-body" role="region" aria-live="polite"></div>
  </section>`, 'postbox-modal');
  const root = document.querySelector<HTMLElement>('.postbox-hub')!, body = root.querySelector<HTMLElement>('#hub-body')!;
  const save = () => h.state();
  const go = (next: Screen) => { screen = next; notice = ''; sell = null; reporting = null; send.confirm = false; paint(); body.scrollTop = 0; if (next === 'inbox' || next === 'history' || next === 'send') void load(); };

  async function load() {
    const s = save(); if (!s || loading) return; loading = true; paint();
    const settled = await settlePending(s); if (settled) { h.persist(); h.refresh(); }
    const r = await mailOpen(s); loading = false;
    if (r.ok) { view = r; offline = false; } else { offline = true; if (r.error !== 'unavailable') notice = giftErrorText(r.error); }
    if (root.isConnected) paint();
  }

  const header = () => `<div class="hub-top"><button class="hub-back" data-hub="home" ${screen === 'home' ? 'hidden' : ''}>← 우체통 첫 화면</button><span class="hub-purse" aria-label="내 베리">${uiIcon('berry')} ${(save()?.berries ?? 0).toLocaleString()}</span></div>`;
  const noticeLine = () => `<p class="hub-notice" role="status">${esc(notice)}</p>`;
  const offlineBox = () => `<div class="hub-offline"><img src="${art}seal.webp" alt="" aria-hidden="true"><p><strong>우체통 서버가 아직 준비 중이에요.</strong><br>조금 뒤에 다시 와 주세요. 되팔기는 지금도 할 수 있어요.</p><button class="hub-btn" data-hub="retry">다시 연결해 볼게요</button></div>`;

  function home() {
    const unread = view?.gifts.filter(g => g.state === 'new').length ?? 0;
    return `<div class="hub-tiles">
      <button class="hub-tile hub-tile-letter" data-hub="letter"><img src="${art}envelope.webp" alt="" aria-hidden="true"><b>편지 쓰기</b><small>선생님께 의견·고장 알리기</small></button>
      <button class="hub-tile hub-tile-gift" data-hub="send"><img src="${art}gift.webp" alt="" aria-hidden="true"><b>선물 보내기</b><small>친구에게 베리나 물건 하나</small></button>
      <button class="hub-tile hub-tile-inbox" data-hub="inbox"><img src="${art}inbox.webp" alt="" aria-hidden="true">${unread ? `<i class="hub-badge" aria-label="새 선물 ${unread}개">${unread}</i>` : ''}<b>받은 선물</b><small>열어서 가방에 넣어요</small></button>
      <button class="hub-tile hub-tile-sale" data-hub="resale"><img src="${art}sale.webp" alt="" aria-hidden="true"><b>되팔기</b><small>쓰지 않는 물건을 베리로</small></button>
    </div>
    <div class="hub-my" ${view ? '' : 'hidden'}><span>내 우체통 번호</span><strong id="hub-code">${esc(view?.code ?? '······')}</strong><small>선물을 받고 싶은 친구에게만 알려 주세요.</small></div>
    <div class="hub-links"><button data-hub="history">보낸 기록</button><button data-hub="safety"><img src="${art}seal.webp" alt="" aria-hidden="true">안전 안내 · 부모님께</button></div>`;
  }

  function sendScreen() {
    const s = save()!, items = giftableItems(s), phrase = send.phrase;
    const payload: GiftPayload | null = send.tab === 'berries' ? (send.berries ? { berries: send.berries, item: null } : null) : send.item ? { berries: 0, item: send.item } : null;
    const readyAt = view?.limits.readyAt ?? 0, young = readyAt > Date.now();
    const lock = s.level < GIFT_RULES.minLevel ? `선물은 ${GIFT_RULES.minLevel}레벨부터 보낼 수 있어요. 지금은 받기만 할 수 있어요.` : young ? '우체통을 처음 연 지 하루가 지나면 선물을 보낼 수 있어요. 내일 다시 와요!' : '';
    const fee = payload ? giftFee(payload) : 0, problem = payload ? checkGiftOut(s, payload) : null;
    const ready = !!(send.to && payload && phrase && !problem && !lock);
    if (send.confirm && payload && send.to) return `<div class="hub-confirm"><img src="${art}${send.tab === 'berries' ? 'berries' : 'gift'}.webp" alt="" aria-hidden="true"><h3>${esc(send.to.nickname)} 님에게 보낼까요?</h3>
      <p class="hub-big">${esc(giftLabel(payload))}</p><p>수수료 ${fee.toLocaleString()}베리가 더 들어요. 보낸 선물은 되돌릴 수 없고, 친구가 14일 안에 열지 않으면 돌아와요.</p>
      <blockquote>“${esc(phraseText(phrase))}”</blockquote><p class="hub-soft">친구가 달라고 해서 보내는 게 아니라, 내가 주고 싶어서 보내는 거예요.</p>${noticeLine()}
      <div class="hub-actions"><button class="hub-btn hub-ghost" data-hub="unconfirm">다시 볼게요</button><button class="hub-btn" data-hub="sendgo" ${send.busy ? 'disabled' : ''}>${send.busy ? '보내는 중…' : '보낼게요'}</button></div></div>`;
    return `${lock ? `<p class="hub-lock">${esc(lock)}</p>` : ''}
    <section class="hub-step"><h3><i>1</i>받는 친구</h3>
      <form class="hub-search" data-hub-form="search"><label class="sr-only" for="hub-q">친구 닉네임이나 우체통 번호</label><input id="hub-q" maxlength="20" autocomplete="off" placeholder="친구 닉네임 또는 우체통 번호" value="${esc(send.query)}"><button class="hub-btn hub-small" type="submit">찾기</button></form>
      <div class="hub-matches" role="radiogroup" aria-label="찾은 친구">${send.to ? '' : send.matches.map(m => `<button role="radio" aria-checked="false" class="hub-match" data-pick="${esc(m.code)}"><b>${esc(m.nickname)}</b><span>Lv.${m.level} · 번호 ${esc(m.code)}</span></button>`).join('')}${send.searched && !send.matches.length && !send.to ? '<p class="hub-soft">찾지 못했어요. 닉네임이나 번호를 다시 확인해 주세요. (친구도 우체통을 한 번 열어야 해요)</p>' : ''}</div>
      ${send.to ? `<div class="hub-picked"><span>✓ <b>${esc(send.to.nickname)}</b> · 번호 ${esc(send.to.code)}</span><button data-hub="unpick">바꾸기</button></div>` : ''}</section>
    <section class="hub-step"><h3><i>2</i>선물 고르기</h3>
      <div class="hub-tabs" role="tablist"><button role="tab" aria-selected="${send.tab === 'berries'}" data-tab="berries">베리</button><button role="tab" aria-selected="${send.tab === 'item'}" data-tab="item">물건 한 개 (${items.length})</button></div>
      ${send.tab === 'berries' ? `<div class="hub-chips">${GIFT_RULES.berryChoices.map(b => `<button class="hub-chip" aria-pressed="${send.berries === b}" data-berries="${b}"><img src="${art}berries.webp" alt="" aria-hidden="true">${b}</button>`).join('')}</div>`
        : items.length ? `<div class="hub-items">${items.map(i => `<button class="hub-item" aria-pressed="${send.item?.kind === i.kind && send.item?.id === i.id}" data-item="${i.kind}:${i.id}:${i.level}">${giftIcon(i, art)}<span>${esc(giftItemName(i))}</span><small>${GIFT_KIND_NAMES[i.kind]}${i.level ? ` · ${i.level}단계` : ''}</small></button>`).join('')}</div>` : '<p class="hub-soft">보낼 수 있는 물건이 없어요. 쓰고 있는 것과 처음 받은 기본 장비는 보낼 수 없어요.</p>'}</section>
    <section class="hub-step"><h3><i>3</i>카드 문구</h3><div class="hub-phrases" role="radiogroup" aria-label="카드 문구">${GIFT_PHRASES.map(p => `<button role="radio" aria-checked="${phrase === p.id}" class="hub-phrase" data-phrase="${p.id}">${esc(p.text)}</button>`).join('')}</div>
      <p class="hub-soft">카드는 이 중에서만 고를 수 있어요. 직접 쓰는 글은 없어요.</p></section>
    <p class="hub-summary">${view ? `오늘 남은 선물 <b>${view.limits.sendsLeft}번</b> · 수수료 ${fee.toLocaleString()}베리` : ''}${problem && payload ? `<br><span class="hub-warn">${esc(problem)}</span>` : ''}</p>${noticeLine()}
    <button class="hub-btn hub-wide" data-hub="review" ${ready ? '' : 'disabled'}><img src="${art}plane.webp" alt="" aria-hidden="true">선물 보내기</button>`;
  }

  function inboxScreen() {
    if (!view) return loading ? '<p class="hub-soft hub-center">우체통을 열고 있어요…</p>' : offlineBox();
    if (reporting) return `<div class="hub-confirm"><img src="${art}seal.webp" alt="" aria-hidden="true"><h3>${esc(reporting.fromNick)} 님의 선물을 신고할까요?</h3><p>선생님께만 알려지고, 이 친구의 선물은 앞으로 오지 않아요. 달라고 조르거나 이상한 말을 해서 불편했을 때 눌러 주세요. 마음이 바뀌면 ‘받지 않기로 한 친구’에서 풀 수 있어요.</p>${noticeLine()}<div class="hub-actions"><button class="hub-btn hub-ghost" data-hub="unreport">그만둘래요</button><button class="hub-btn" data-hub="reportgo">신고할게요</button></div></div>`;
    const gifts = view.gifts.filter(g => g.state === 'new'), opened = view.gifts.filter(g => g.state === 'opened');
    const card = (g: MailGift) => `<article class="hub-gift"><div class="hub-gift-art">${giftIcon(g.payload.item, art)}</div><div class="hub-gift-text"><b>${esc(g.fromNick)}${g.returned ? '' : ' 님이 보냈어요'}</b>${g.returned ? '<small>14일 동안 열지 않아 돌아온 선물이에요.</small>' : ''}<span class="hub-big">${esc(giftLabel(g.payload))}</span>${g.phrase ? `<q>${esc(phraseText(g.phrase))}</q>` : ''}</div>
      <div class="hub-gift-actions">${g.state === 'new' ? `<button class="hub-btn hub-small" data-open="${esc(g.id)}">열어 보기</button>` : '<small>받았어요 ✓</small>'}${!g.returned ? `<button class="hub-link" data-report="${esc(g.id)}">신고·더 받지 않기</button>` : ''}</div></article>`;
    return `${gifts.length ? gifts.map(card).join('') : '<div class="hub-empty"><img src="' + art + 'inbox.webp" alt="" aria-hidden="true"><p>새로 온 선물이 없어요.</p><small>친구에게 내 우체통 번호 <b>' + esc(view.code) + '</b>를 알려 주면 선물을 받을 수 있어요.</small></div>'}
      ${opened.length ? `<h3 class="hub-sub">최근에 받은 선물</h3>${opened.map(card).join('')}` : ''}
      ${view.blocked.length ? `<h3 class="hub-sub">받지 않기로 한 친구</h3>${view.blocked.map(b => `<div class="hub-blocked"><span>${esc(b.nickname)} · ${esc(b.code)}</span><button class="hub-link" data-unblock="${esc(b.code)}">다시 받기</button></div>`).join('')}` : ''}${noticeLine()}`;
  }

  function historyScreen() {
    if (!view) return loading ? '<p class="hub-soft hub-center">기록을 가져오고 있어요…</p>' : offlineBox();
    return view.sent.length ? `<ul class="hub-history">${view.sent.map(o => `<li>${giftIcon(o.payload.item, art)}<div><b>${esc(o.toNick)} 님에게 ${esc(giftLabel(o.payload))}</b><small>${esc(SENT_STATE[o.state])} · ${new Date(o.sentAt).toLocaleDateString('ko-KR', { month: 'long', day: 'numeric' })}</small></div></li>`).join('')}</ul><p class="hub-soft">최근 ${GIFT_RULES.historyMax}번까지 보여요.</p>` : '<div class="hub-empty"><img src="' + art + 'gift.webp" alt="" aria-hidden="true"><p>아직 보낸 선물이 없어요.</p></div>';
  }

  function resaleScreen() {
    const s = save(); if (!s) return '';
    if (sell) {
      const e = sell.entry, total = e.unit * sell.qty;
      return `<div class="hub-confirm"><div class="hub-sell-art">${resaleIcon(e)}</div><h3>${esc(e.name)}${e.count > 1 ? ` ${sell.qty}개` : ''}, 팔까요?</h3>
        ${e.count > 1 ? `<div class="hub-stepper"><button data-qty="-1" aria-label="하나 줄이기" ${sell.qty <= 1 ? 'disabled' : ''}>−</button><b>${sell.qty}개</b><button data-qty="1" aria-label="하나 늘리기" ${sell.qty >= e.count ? 'disabled' : ''}>＋</button><button class="hub-link" data-qty="all">전부</button></div>` : ''}
        <p class="hub-big">${uiIcon('berry')} ${total.toLocaleString()}베리를 받아요</p><p>한 번 팔면 되돌릴 수 없어요. 다시 사려면 상점 값을 내야 해요.</p>${noticeLine()}
        <div class="hub-actions"><button class="hub-btn hub-ghost" data-hub="unsell">그만둘래요</button><button class="hub-btn" data-hub="sellgo">팔게요</button></div></div>`;
    }
    const list = resaleList(s), ok = list.filter(e => !e.locked), locked = list.filter(e => e.locked);
    const row = (e: ResaleEntry) => `<li class="${e.locked ? 'is-locked' : ''}"><div class="hub-row-art">${resaleIcon(e)}</div><div class="hub-row-text"><b>${esc(e.name)}${e.count > 1 ? ` <em>×${e.count}</em>` : ''}</b><small>${RESALE_KIND_NAMES[e.kind]}${e.detail ? ' · ' + esc(e.detail) : ''}</small>${e.locked ? `<small class="hub-why">${esc(e.locked)}</small>` : ''}</div>${e.locked ? '<span class="hub-price hub-price-off">팔 수 없어요</span>' : `<button class="hub-btn hub-small" data-sell="${e.key}"><span>${uiIcon('berry')} ${e.unit.toLocaleString()}</span>팔기</button>`}</li>`;
    return `<p class="hub-soft hub-lead">상점이 원가의 일부(옷·무기·펫·탈것 40%, 물약 30%, 겹친 카드 50%)를 베리로 사 줘요. 강화에 쓴 베리도 일부 돌려받아요.</p>
      ${ok.length ? `<ul class="hub-rows">${ok.map(row).join('')}</ul>` : '<div class="hub-empty"><img src="' + art + 'sale.webp" alt="" aria-hidden="true"><p>지금 팔 수 있는 물건이 없어요.</p></div>'}
      ${locked.length ? `<h3 class="hub-sub">지금은 팔 수 없는 물건</h3><ul class="hub-rows">${locked.map(row).join('')}</ul>` : ''}${noticeLine()}`;
  }

  function safetyScreen() {
    return `<div class="hub-safety"><img src="${art}seal.webp" alt="" aria-hidden="true"><ul>
      <li><b>게임 속 베리·물건뿐이에요.</b> 진짜 돈이나 결제와는 아무 관계가 없어요.</li>
      <li><b>글은 정해진 카드 문구만</b> 고를 수 있어서 이름·연락처·험한 말이 오갈 수 없어요.</li>
      <li><b>보내는 양에 한도가 있어요.</b> 하루 ${GIFT_RULES.dailySends}번·${GIFT_RULES.dailyValue.toLocaleString()}베리 가치까지, 같은 친구에게는 하루 ${GIFT_RULES.perRecipientDaily}번까지, ${GIFT_RULES.minLevel}레벨부터, 우체통을 연 지 하루 뒤부터 보낼 수 있어요. 수수료 ${Math.round(GIFT_RULES.feeRate * 100)}%가 들어요.</li>
      <li><b>달라고 조르거나 거래를 강요하는 친구</b>는 선물 카드의 ‘신고·더 받지 않기’로 막을 수 있어요. 신고는 선생님께만 가요.</li>
      <li>열지 않은 선물은 ${GIFT_RULES.expireMs / 86400000}일 뒤 보낸 친구에게 돌아가요.</li>
      <li>선물을 받으려면 닉네임과 우체통 번호만 서로 알면 돼요. 학교·반·전화번호는 묻지도 보내지도 않아요.</li></ul>
      <p class="hub-soft">아이가 ‘누가 자꾸 달라고 해요’ 하면 함께 신고하고, 선물은 부담 없이 주고 싶을 때만 보내도록 이야기해 주세요.</p></div>`;
  }

  function paint() {
    root.querySelector('#hub-title')!.textContent = TITLES[screen];
    const content = screen === 'home' ? home() : screen === 'send' ? (offline && !view ? offlineBox() : sendScreen()) : screen === 'inbox' ? inboxScreen() : screen === 'history' ? historyScreen() : screen === 'resale' ? resaleScreen() : safetyScreen();
    body.innerHTML = header() + `<div class="hub-screen hub-screen-${screen}">${content}</div>`;
    const q = body.querySelector<HTMLInputElement>('#hub-q'); if (q && document.activeElement === document.body && !send.to && !send.matches.length) q.focus();
  }

  async function search() {
    const s = save(); if (!s) return; send.searched = false; send.matches = []; notice = '';
    const r = await mailCall<{ matches: { code: string; nickname: string; level: number }[] }>('lookup', { q: send.query });
    if (r.ok) { send.matches = r.matches; send.searched = true; } else notice = giftErrorText(r.error);
    paint();
  }
  async function doSend() {
    const s = save(); if (!s || !send.to || send.busy) return;
    const payload: GiftPayload = send.tab === 'berries' ? { berries: send.berries, item: null } : { berries: 0, item: send.item };
    send.busy = true; notice = ''; paint();
    const r = await sendGift(s, send.to.code, send.phrase, payload);
    send.busy = false;
    if (r.ok) { h.persist(); h.refresh(); h.toast(`🎁 ${r.toNick} 님에게 ${giftLabel(payload)}을(를) 보냈어요! (수수료 ${r.fee}베리)`); Object.assign(send, { to: null, matches: [], query: '', berries: 0, item: null, phrase: '', confirm: false, searched: false }); screen = 'history'; await load(); return; }
    notice = r.message ?? (r.error === 'unavailable' ? '연결이 끊겼어요. 우체통을 다시 열면 이어서 확인해 드려요. 베리는 아직 빠지지 않았어요.' : giftErrorText(r.error));
    if (r.error !== 'unavailable') send.confirm = false;
    paint();
  }
  async function doOpen(id: string) {
    const s = save(), gift = view?.gifts.find(g => g.id === id); if (!s || !gift) return;
    const r = await openGift(s, gift);
    if (r.ok) { h.persist(); h.refresh(); h.toast(`🎁 ${gift.fromNick} 님의 선물: ${r.message}`); await load(); return; }
    notice = giftErrorText(r.error); paint();
  }

  root.addEventListener('submit', e => { const f = (e.target as HTMLElement).closest<HTMLElement>('[data-hub-form]'); if (!f) return; e.preventDefault(); send.query = (root.querySelector<HTMLInputElement>('#hub-q')?.value ?? '').trim(); send.to = null; void search(); });
  root.addEventListener('input', e => { const t = e.target as HTMLInputElement; if (t.id === 'hub-q') send.query = t.value; });
  root.addEventListener('click', e => {
    const t = (e.target as HTMLElement).closest<HTMLElement>('[data-hub],[data-pick],[data-tab],[data-berries],[data-item],[data-phrase],[data-open],[data-report],[data-unblock],[data-sell],[data-qty]');
    if (!t) return; const d = t.dataset;
    if (d.hub) {
      const a = d.hub;
      if (a === 'close') h.close();
      else if (a === 'letter') { h.close(); h.openLetter(); }
      else if (a === 'retry') void load();
      else if (a === 'review') { send.confirm = true; notice = ''; paint(); }
      else if (a === 'unconfirm') { send.confirm = false; notice = ''; paint(); }
      else if (a === 'sendgo') void doSend();
      else if (a === 'unpick') { send.to = null; paint(); }
      else if (a === 'unreport') { reporting = null; paint(); }
      else if (a === 'reportgo' && reporting) { const id = reporting.id; reporting = null; void mailCall('report', { giftId: id }).then(r => { notice = r.ok ? '선생님께 알렸고, 이 친구의 선물은 더 오지 않아요.' : giftErrorText(r.error); return load(); }); }
      else if (a === 'unsell') { sell = null; notice = ''; paint(); }
      else if (a === 'sellgo' && sell) { const s = save(); if (!s) return; try { const r = resale(s, sell.entry.kind, sell.entry.id, sell.qty); h.persist(); h.refresh(); h.toast(`🍓 ${r.message}`); sell = null; notice = ''; } catch (err) { notice = (err as Error).message; } paint(); }
      else go(a as Screen);
      return;
    }
    if (d.pick) { const m = send.matches.find(x => x.code === d.pick); if (m) { send.to = { code: m.code, nickname: m.nickname }; paint(); } }
    else if (d.tab) { send.tab = d.tab as 'berries' | 'item'; paint(); }
    else if (d.berries) { send.berries = Number(d.berries); paint(); }
    else if (d.item) { const [kind, id, level] = d.item.split(':'); send.item = { kind: kind as GiftItem['kind'], id: Number(id), level: Number(level) }; paint(); }
    else if (d.phrase) { send.phrase = d.phrase; paint(); }
    else if (d.open) void doOpen(d.open);
    else if (d.report) { reporting = view?.gifts.find(g => g.id === d.report) ?? null; notice = ''; paint(); }
    else if (d.unblock) void mailCall('unblock', { code: d.unblock }).then(() => load());
    else if (d.sell) { const s = save(); const entry = s && resaleList(s).find(x => x.key === d.sell); if (entry && !entry.locked) { sell = { entry, qty: 1 }; notice = ''; paint(); } }
    else if (d.qty && sell) { sell.qty = d.qty === 'all' ? sell.entry.count : Math.min(sell.entry.count, Math.max(1, sell.qty + Number(d.qty))); paint(); }
  });
  paint(); if (start !== 'home') go(start); else void load();
}
