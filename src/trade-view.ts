// 거래 창: 광장·상점거리 친구 목록의 "거래하기"로 시작해요.
// 두 사람이 모두 "확정"을 눌러야 끝나요. 한쪽이 확정하면 두 제안이 잠겨서 확정이 풀리지 않아요(2026-11-22).
import type { PlazaPlayer } from './plaza-protocol';
import type { TradeMessage } from './plaza-client';
import type { Save } from './rules';
import { bumpSaveFile } from './save-file';
import { EMPTY_OFFER, applyTrade, checkOwnOffer, itemKindName, itemName, parseTradeOffer, tradableItems, tradeFee, type TradeOffer } from './trade';

type Send = (message: { type: 'trade-request' | 'trade-reply' | 'trade-offer' | 'trade-lock' | 'trade-cancel'; [key: string]: unknown }) => boolean;
type Hooks = { state: () => Save | null; available: () => boolean; send: Send; open: (html: string, cls?: string) => void; close: () => void; persist: () => void; refresh: () => void; toast: (text: string) => void };

export function tradeAvailable(context: { inTradeArea: boolean; modalOpen: boolean; bubbleOpen: boolean; battling: boolean; paused: boolean }) {
  return context.inTradeArea && !context.modalOpen && !context.bubbleOpen && !context.battling && !context.paused;
}

const esc = (text: string) => text.replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]!);
const n = (value: number) => value.toLocaleString('ko-KR');
const REASONS: Record<string, string> = { refused: '이 친구는 지금 거래 신청을 받지 않아요. 시합이나 문제 풀이 중일 수 있어요.', declined: '상대가 거래를 거절했어요.', cancelled: '거래가 취소됐어요. 아무것도 오가지 않았어요.', gone: '상대가 자리를 떠나 거래가 끝났어요. 아무것도 오가지 않았어요.', busy: '지금은 둘 중 한 명이 다른 거래 중이에요. 잠시 뒤 다시 신청해 주세요.', expired: '5분 동안 끝나지 않아 거래가 닫혔어요. 아무것도 오가지 않았어요.' };

// 거래 거부(2026-11-24): 켜 두면 들어오는 거래 신청을 묻지 않고 바로 거절해요. 이 기기에만 저장돼요.
const REFUSE_KEY = 'berry-forest-trade-refuse-v1';
type Store = Pick<Storage, 'getItem' | 'setItem'>;
export function tradeRefused(storage: Store = localStorage) { try { return storage.getItem(REFUSE_KEY) === '1'; } catch { return false; } }
export function setTradeRefused(on: boolean, storage: Store = localStorage) { try { storage.setItem(REFUSE_KEY, on ? '1' : '0'); } catch { /* 저장 못 해도 이번 접속 동안만 반영 안 됨 */ } }

export function offerText(offer: TradeOffer) {
  const parts = [...(offer.berries ? [`${n(offer.berries)}베리`] : []), ...offer.items.map(item => `${itemKindName(item.kind)} · ${itemName(item)}${item.level ? ` +${item.level}` : ''}`)];
  return parts.length ? parts : ['아직 아무것도 올리지 않았어요'];
}

export function mountTrade(h: Hooks) {
  let current: { id: string; partner: string; mine: TradeOffer; theirs: TradeOffer; myLock: boolean; theirLock: boolean } | null = null;
  let draft: TradeOffer = EMPTY_OFFER, sendTimer: ReturnType<typeof setTimeout> | undefined;
  let invitation: string | null = null;
  const applied = new Set<string>();
  const el = <T extends HTMLElement>(selector: string) => document.querySelector<T>(selector);

  function readDraft(): TradeOffer {
    const berries = Math.max(0, Math.floor(Number(el<HTMLInputElement>('#trade-berries')?.value) || 0));
    const items = [...document.querySelectorAll<HTMLInputElement>('[data-trade-item]:checked')].map(box => JSON.parse(box.dataset.tradeItem!));
    return parseTradeOffer({ berries, items }) ?? EMPTY_OFFER;
  }
  function updateLive() {
    const s = h.state(); if (!s || !current) return;
    const fee = tradeFee(draft), problem = checkOwnOffer(s, draft);
    const feeEl = el('#trade-fee'); if (feeEl) feeEl.textContent = `수수료 ${n(fee)}베리 (보내는 것 가치의 1%) · 내 베리 ${n(s.berries)}`;
    const err = el('#trade-error'); if (err) err.textContent = problem ? (current.theirLock && !current.myLock ? `${problem} 상대가 먼저 확정해서 바꿀 수 없어요. 거래를 취소하고 다시 시작해 주세요.` : problem) : '';
    const theirs = el('#trade-theirs'); if (theirs) theirs.innerHTML = offerText(current.theirs).map(t => `<li>${esc(t)}</li>`).join('');
    const lockState = el('#trade-locks'); if (lockState) lockState.textContent = `${current.myLock ? '나: 확정함' : '나: 고르는 중'} · ${current.theirLock ? `${current.partner}: 확정함` : `${current.partner}: 고르는 중`}`;
    const lock = el<HTMLButtonElement>('#trade-lock'); if (lock) { lock.disabled = !!problem || current.myLock; lock.textContent = current.myLock ? '상대의 확정을 기다려요' : '이대로 확정'; }
    // 2026-11-22 한쪽이라도 확정하면 두 사람의 제안을 모두 잠가요. 그래서 확정이 풀리지 않고, 바꾸려면 거래를 취소해요.
    document.querySelectorAll<HTMLInputElement>('#trade-mine input').forEach(input => input.disabled = current!.myLock || current!.theirLock);
  }
  function render(s: Save) {
    if (!current) return;
    const items = tradableItems(s);
    h.open(`<div class="trade-sheet"><header><small>광장 거래</small><h2>${esc(current.partner)}와(과) 거래</h2><p>두 사람 모두 확정하면 바로 주고받아요. 누군가 먼저 확정하면 두 사람 모두 더 바꿀 수 없어요. 바꾸고 싶으면 거래를 취소하고 다시 시작해요.</p></header>
      <div class="trade-columns"><section id="trade-mine"><h3>내가 줄 것</h3><label class="trade-berries">베리 <input id="trade-berries" type="number" inputmode="numeric" min="0" step="1" value="${draft.berries}"></label>
      <div class="trade-items">${items.length ? items.map(item => `<label><input type="checkbox" data-trade-item='${JSON.stringify(item)}' ${draft.items.some(d => d.kind === item.kind && d.id === item.id) ? 'checked' : ''}><span>${esc(itemKindName(item.kind))}</span>${esc(itemName(item))}${item.level ? ` +${item.level}` : ''}</label>`).join('') : '<p class="trade-empty">보낼 수 있는 물건이 없어요. 지금 쓰고 있는 장비와 기본 장비는 보낼 수 없어요.</p>'}</div>
      <p id="trade-fee" class="trade-fee"></p><p id="trade-error" class="error" role="alert"></p></section>
      <section><h3>받을 것</h3><ul id="trade-theirs" class="trade-theirs"></ul></section></div>
      <p id="trade-locks" class="trade-locks" role="status" aria-live="polite"></p>
      <div class="trade-actions"><button id="trade-lock" class="primary">이대로 확정</button><button id="trade-cancel" class="secondary">거래 취소</button></div></div>`, 'trade-modal');
    const changed = () => { draft = readDraft(); updateLive(); if (sendTimer) clearTimeout(sendTimer); sendTimer = setTimeout(() => { if (current) h.send({ type: 'trade-offer', tradeId: current.id, offer: draft }); }, 250); };
    el('#trade-mine')!.addEventListener('input', changed);
    el<HTMLButtonElement>('#trade-lock')!.onclick = () => { const st = h.state(); if (!current || !st) return; if (current.theirLock) { draft = current.mine; const problem = checkOwnOffer(st, draft); if (problem) { updateLive(); return; } h.send({ type: 'trade-lock', tradeId: current.id }); return; } draft = readDraft(); const problem = checkOwnOffer(st, draft); if (problem) { updateLive(); return; } if (sendTimer) clearTimeout(sendTimer); h.send({ type: 'trade-offer', tradeId: current.id, offer: draft }); h.send({ type: 'trade-lock', tradeId: current.id }); };
    el<HTMLButtonElement>('#trade-cancel')!.onclick = () => { if (current) h.send({ type: 'trade-cancel', tradeId: current.id }); };
    updateLive();
  }

  return {
    dismiss() {
      if (invitation) { const id = invitation; invitation = null; h.send({ type: 'trade-reply', tradeId: id, accept: false }); h.close(); }
      else if (current) h.send({ type: 'trade-cancel', tradeId: current.id });
    },
    start(peer: PlazaPlayer) {
      if (!h.available()) return;
      if (!h.send({ type: 'trade-request', to: peer.id })) { h.toast('광장에 연결된 뒤 거래할 수 있어요.'); return; }
      h.toast(`${peer.profile.nickname}에게 거래를 신청했어요.`);
    },
    receive(m: TradeMessage) {
      const s = h.state(); if (!s) return;
      if (m.type === 'trade-invite') {
        const id = String(m.tradeId), from = esc(String((m.from as { nickname?: string })?.nickname ?? '친구'));
        // 서버의 busy는 '이미 다른 거래 중' 전용이에요. 기존 일반 거절로 기다림을 끝내요.
        // 시합·대련·친구 대전·문제 풀이·창이 열린 동안에는 묻지 않고 거절해요. 2026-12-14: 상대에게 '지금 받지 않아요'로 알려요(서버가 아는 refused 사유).
        if (!h.available()) { h.send({ type: 'trade-reply', tradeId: id, accept: false, reason: 'refused' }); return; }
        if (tradeRefused()) { h.send({ type: 'trade-reply', tradeId: id, accept: false, reason: 'refused' }); h.toast(`${from}의 거래 신청을 자동으로 거절했어요. (설정 › 거래 신청 받지 않기)`); return; }
        invitation = id;
        h.open(`<div class="trade-sheet"><header><small>광장 거래</small><h2>${from}이(가) 거래를 신청했어요</h2><p>베리와 무기·옷·펫·탈것을 주고받을 수 있어요. 보내는 쪽이 가치의 1%를 수수료로 내요.</p></header><div class="trade-actions"><button id="trade-accept" class="primary">거래 창 열기</button><button id="trade-decline" class="secondary">괜찮아요</button></div></div>`, 'trade-modal');
        el<HTMLButtonElement>('#trade-accept')!.onclick = () => { invitation = null; h.close(); h.send({ type: 'trade-reply', tradeId: id, accept: true }); };
        el<HTMLButtonElement>('#trade-decline')!.onclick = () => { invitation = null; h.send({ type: 'trade-reply', tradeId: id, accept: false }); h.close(); };
        return;
      }
      if (m.type === 'trade-pending') { h.toast(`${String((m.to as { nickname?: string })?.nickname ?? '친구')}의 대답을 기다려요.`); return; }
      if (m.type === 'trade-state') {
        const mine = parseTradeOffer(m.mine) ?? EMPTY_OFFER, theirs = parseTradeOffer(m.theirs) ?? EMPTY_OFFER, id = String(m.tradeId);
        const fresh = current?.id !== id;
        // 신청 뒤 문제를 연 경우에도 늦게 도착한 승인이 화면을 가로채지 않아요.
        if (fresh && !h.available()) { h.send({ type: 'trade-cancel', tradeId: id }); return; }
        current = { id, partner: String((m.partner as { nickname?: string })?.nickname ?? '친구'), mine, theirs, myLock: m.myLock === true, theirLock: m.theirLock === true };
        // 12/20: 누군가 확정하면 서버가 내 제안 변경을 받지 않아요. 화면에만 남은(보내지지 않은) 고침이 있으면
        // 실제로 주고받을 내용과 화면이 어긋나므로, 확정이 걸리면 화면을 서버의 내 제안으로 다시 그려요.
        const locked = current.myLock || current.theirLock;
        if (fresh || !el('#trade-mine') || (locked && JSON.stringify(readDraft()) !== JSON.stringify(mine))) {
          if (locked && !fresh && el('#trade-mine') && JSON.stringify(readDraft()) !== JSON.stringify(mine)) h.toast('상대가 먼저 확정해서 마지막으로 보낸 제안으로 되돌렸어요.');
          if (sendTimer) { clearTimeout(sendTimer); sendTimer = undefined; }
          draft = mine; render(s);
        } else updateLive();
        return;
      }
      if (m.type === 'trade-done') {
        const id = String(m.tradeId), gave = parseTradeOffer(m.gave), got = parseTradeOffer(m.got);
        if (!gave || !got || applied.has(id)) return;
        applied.add(id);
        const { fee } = applyTrade(s, gave, got);
        // 2026-12-20: 내가 준 것이 있으면, 거래 전에 받아 둔 저장 파일은 '옛 파일'이 돼요(옛 파일로 되돌려 두 배 만들기 막기).
        if (gave.berries || gave.items.length) void bumpSaveFile(s.profileId);
        h.persist(); h.refresh(); current = null; h.close();
        h.toast(`거래 완료! ${got.berries || got.items.length ? `받은 것: ${offerText(got).join(', ')}` : '보내기만 했어요'}${fee ? ` · 수수료 ${n(fee)}베리` : ''}`);
        return;
      }
      if (m.type === 'trade-closed') {
        if (invitation && (!m.tradeId || invitation === m.tradeId)) { invitation = null; h.close(); }
        if (!m.tradeId || current?.id === m.tradeId) { if (current) h.close(); current = null; }
        h.toast(REASONS[String(m.reason)] ?? '거래가 끝났어요.');
      }
    },
  };
}
