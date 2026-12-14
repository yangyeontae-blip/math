// 접속 직후 '새 소식이 있어요' 안내창. 읽음 기록은 저장 파일(Save)과 따로, 마지막으로 읽은 공지 id 하나만 기억해요.
import {sortedNotices, type VillageNotice} from './notices';
export const NOTICE_READ_KEY = 'berry-forest-notice-read';
type Store = Pick<Storage, 'getItem' | 'setItem'>;
let dismissedThisSession = false;
/** 가장 새로운 날짜의 공지 id를 모두 묶어 기억해요(같은 날 공지가 여럿이거나 순서가 바뀌어도 새 소식을 놓치지 않게). */
export function newestNoticeId(notices: readonly VillageNotice[]): string | null {
  const list = sortedNotices(notices); if (!list.length) return null;
  const day = list.reduce((m, n) => n.publishedAt > m ? n.publishedAt : m, list[0].publishedAt);
  return list.filter(n => n.publishedAt === day).map(n => n.id).sort().join('|');
}
/** 읽지 않은 공지가 있고, 이번 접속에서 '나중에'를 누르지 않았을 때만 true예요. */
export function shouldPromptNotice(store: Store, notices: readonly VillageNotice[]): boolean {
  const id = newestNoticeId(notices); if (!id || dismissedThisSession) return false;
  try { return store.getItem(NOTICE_READ_KEY) !== id; } catch { return true; }
}
export function markNoticesRead(store: Store, notices: readonly VillageNotice[]) {
  const id = newestNoticeId(notices); if (!id) return;
  try { store.setItem(NOTICE_READ_KEY, id); } catch { /* 기록이 안 되면 다음에 한 번 더 보여 줘요 */ }
}
export function resetNoticePromptSession() { dismissedThisSession = false; }
export function showNoticePrompt(opts: {notices: readonly VillageNotice[]; store?: Store; openBoard: () => void}): boolean {
  const store = opts.store ?? localStorage;
  // 자동 화면 시험(webdriver)에서는 다른 시험을 가리지 않게 숨기고, 안내창 전용 시험만 ?noticeprompt=1 로 켜요. 실제 사용자에게는 영향이 없어요.
  if (typeof navigator !== 'undefined' && navigator.webdriver && !/[?&]noticeprompt=1/.test(location.search)) return false;
  if (!shouldPromptNotice(store, opts.notices) || document.getElementById('notice-prompt')) return false;
  const opener = document.activeElement as HTMLElement | null;
  const layer = document.createElement('div');
  layer.id = 'notice-prompt'; layer.className = 'notice-prompt'; layer.setAttribute('role', 'alertdialog'); layer.setAttribute('aria-modal', 'true');
  layer.setAttribute('aria-labelledby', 'notice-prompt-title'); layer.setAttribute('aria-describedby', 'notice-prompt-desc');
  layer.innerHTML = '<div class="notice-prompt-card"><h2 id="notice-prompt-title">새 소식이 있어요!</h2><p id="notice-prompt-desc">운영자 소식을 꼭 읽어 주세요.</p><div class="notice-prompt-actions"><button type="button" class="primary" id="notice-prompt-go">소식 보러 가기</button><button type="button" class="secondary" id="notice-prompt-later">나중에</button></div></div>';
  const close = () => { document.removeEventListener('keydown', onKey, true); layer.remove(); if (opener?.isConnected) opener.focus(); };
  const later = () => { dismissedThisSession = true; close(); };
  const go = () => { markNoticesRead(store, opts.notices); close(); opts.openBoard(); };
  const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); later(); } };
  document.addEventListener('keydown', onKey, true);
  layer.querySelector<HTMLButtonElement>('#notice-prompt-go')!.onclick = go;
  layer.querySelector<HTMLButtonElement>('#notice-prompt-later')!.onclick = later;
  layer.addEventListener('click', e => { if (e.target === layer) later(); });
  document.body.appendChild(layer);
  layer.querySelector<HTMLButtonElement>('#notice-prompt-go')!.focus();
  return true;
}
