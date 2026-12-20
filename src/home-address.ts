// 베리숲 '주소 하나로 모으기'(1/1 이사 준비).
// 브라우저는 주소(출처)마다 저장 칸을 따로 줘요. 그래서 같은 게임이라도 주소가 다르면 기록이 따로 있어요.
// 이 파일은 지금 열린 주소가 새 집(정본)인지 옛 주소인지 가려서 시작 화면 안내를 고르게 해요.
// 옛 주소의 저장 칸은 여기서 절대 읽어 바꾸거나 지우지 않아요. 안내 화면만 덧씌워요.

/** 정본(새 집) 주소. 확정·변경은 팀장이 이 한 줄만 고쳐요. 끝은 꼭 '/'로 둬요. */
export const HOME_ADDRESS = 'https://yeontae.com/berryforest/';
/** 옛 주소가 게임 대신 '이사 안내' 화면을 보여 주기 시작하는 때(한국 시각 2027-01-01 00:00). */
export const MOVE_AT = Date.parse('2027-01-01T00:00:00+09:00');

/** 지금 게임이 떠 있는 주소들(결과 파일의 주소별 동작 표와 같은 목록). */
export const KNOWN_ADDRESSES: readonly {url: string; name: string}[] = [
  {url: HOME_ADDRESS, name: '새 집(정본)'},
  {url: 'https://yangyeontae-blip.github.io/math/', name: 'GitHub Pages(예전 기본 주소)'},
  {url: 'https://berry-forest.yangyeontae.workers.dev/', name: '인디스쿨 주소(Workers)'},
  {url: 'https://berry-forest-school.vercel.app/', name: '에듀집 주소(Vercel)'},
];

export type AddressKind = 'home' | 'old' | 'local';
export interface AddressInfo {kind: AddressKind; label: string}

/** 'https://yeontae.com/berryforest/' → 'yeontae.com/berryforest' */
export function addressLabel(href: string): string {
  try {
    const u = new URL(href);
    const path = u.pathname.replace(/index\.html$/, '').replace(/\/+$/, '');
    return u.host + path;
  } catch { return href; }
}

const HOME = new URL(HOME_ADDRESS);
const LOCAL_HOSTS = /^(localhost|127\.0\.0\.1|\[::1\])$/;

/** 주소를 새 집·옛 주소·기기 안(개발·앱) 셋 중 하나로 가려요. */
export function classifyAddress(href: string): AddressInfo {
  let u: URL;
  try { u = new URL(href); } catch { return {kind: 'local', label: '이 기기'}; }
  if (!/^https?:$/.test(u.protocol)) return {kind: 'local', label: '이 기기 앱'};
  if (LOCAL_HOSTS.test(u.hostname)) return {kind: 'local', label: u.host};
  const homePath = HOME.pathname.replace(/\/+$/, '');
  const path = u.pathname.replace(/\/+$/, '');
  if (u.origin === HOME.origin && (path === homePath || path.startsWith(homePath + '/'))) return {kind: 'home', label: addressLabel(HOME_ADDRESS)};
  return {kind: 'old', label: addressLabel(u.origin + u.pathname)};
}

/** 1/1이 지났는지(한국 시각 기준). */
export function moveStarted(now: number): boolean { return now >= MOVE_AT; }

/**
 * 지금 창의 주소·시각. 개발 서버(127.0.0.1·localhost)에서만 미리보기 값을 받아요.
 * ?bf-address=old|home  ?bf-now=2027-01-02  (시험·스크린샷용, 실제 주소에서는 무시)
 */
export function currentAddress(loc: Pick<Location, 'href'> = location, now = Date.now()): AddressInfo & {moved: boolean} {
  const real = classifyAddress(loc.href);
  let info = real, at = now;
  if (real.kind === 'local') {
    const q = new URL(loc.href).searchParams;
    const preview = q.get('bf-address');
    if (preview === 'old') info = {kind: 'old', label: addressLabel(KNOWN_ADDRESSES[1].url)};
    else if (preview === 'home') info = {kind: 'home', label: addressLabel(HOME_ADDRESS)};
    const day = q.get('bf-now');
    if (day && /^\d{4}-\d{2}-\d{2}$/.test(day)) { const t = Date.parse(day + 'T12:00:00+09:00'); if (Number.isFinite(t)) at = t; }
  }
  return {...info, moved: info.kind === 'old' && moveStarted(at)};
}

const BYPASS_KEY = 'berry-forest-move-bypass-v1';
/** 이사 안내 뒤 '오늘만 여기서 놀기'를 고른 창인지(이 탭에서만, 저장과 무관). */
export function moveBypassed(store: Pick<Storage, 'getItem'> | null = safeSession()): boolean {
  try { return store?.getItem(BYPASS_KEY) === '1'; } catch { return false; }
}
export function setMoveBypass(store: Pick<Storage, 'setItem'> | null = safeSession()): void {
  try { store?.setItem(BYPASS_KEY, '1'); } catch { /* 이 탭에서만 쓰는 표시라 실패해도 괜찮아요. */ }
}
function safeSession(): Storage | null { try { return sessionStorage; } catch { return null; } }

const esc = (s: string) => s.replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]!));

/** 시작 화면 '이 주소에 저장돼요' 한 줄 + 옛 주소용 띠. */
export function addressStartHtml(info: AddressInfo): string {
  if (info.kind === 'local' && info.label !== '이 기기 앱') return ''; // 개발 주소(127.0.0.1)에서는 안내 줄을 보이지 않아요
  const where = info.kind === 'local' && info.label === '이 기기 앱'
    ? '<p class="start-address-line" id="start-address-line">모험은 <b>이 기기 앱</b>에 저장돼요</p>'
    : `<p class="start-address-line" id="start-address-line">이 주소에 저장돼요: <b>${esc(info.label)}</b></p>`;
  if (info.kind !== 'old') return where;
  const home = addressLabel(HOME_ADDRESS);
  return where + `<section class="start-move-band" id="start-move-band" aria-label="새 집 이사 안내">
    <p><b>새 집으로 가기 전에 저장 파일을 받아 두어요</b><span>1월 1일부터 베리숲 집은 <b>${esc(home)}</b>이에요. 기록은 저절로 옮겨지지 않아요.</span></p>
    <div class="start-move-band-actions"><button type="button" class="primary" id="start-move-keep">저장 파일로 옮기기</button><a class="secondary start-move-home" id="start-move-home" href="${esc(HOME_ADDRESS)}">새 집 열어 보기</a></div>
  </section>`;
}

export interface MoveSaveSummary {nickname: string; grade: number; level: number}

/** 1/1 뒤 옛 주소가 게임 대신 보여 주는 '이사 안내 + 이 기기 기록을 저장 파일로 내려받기' 화면(2026-12-20 아이디 대신 저장 파일). */
export function moveScreenHtml(info: AddressInfo, save: MoveSaveSummary | null, unreadable: boolean): string {
  const home = addressLabel(HOME_ADDRESS);
  const record = save
    ? `<div class="move-record"><span class="move-record-kicker">이 기기에 남은 모험</span><strong>${esc(save.nickname)}</strong><span>${save.grade}학년 · Lv.${save.level}</span><small>이 기록은 지우지 않고 그대로 두었어요.</small></div>`
    : unreadable
      ? '<div class="move-record move-record-empty"><strong>이 기기 기록을 읽지 못했어요</strong><small>지우지 않고 그대로 두었어요. 선생님께 알려 주세요.</small></div>'
      : '<div class="move-record move-record-empty"><strong>이 기기에는 저장된 모험이 없어요</strong><small>새 집에서 새로 시작하거나, 저장 파일을 불러와요.</small></div>';
  return `<div class="forest-landscape" aria-hidden="true"></div><section class="move-card" id="move-screen" aria-labelledby="move-title">
    <span class="move-kicker">2027년 1월 1일 · 베리숲 이사</span>
    <h1 id="move-title">베리숲이 새 집으로 이사했어요</h1>
    <p class="move-address">새 집 주소<b>${esc(home)}</b></p>
    <p class="move-here">여기는 옛 주소 <b>${esc(info.label)}</b>예요. 주소가 다르면 기록도 따로 있어서, 새 집에는 이 기록이 저절로 가지 않아요.</p>
    ${record}
    <ol class="move-steps">
      <li><b>1</b><span>${save ? '아래 버튼으로 <b>저장 파일을 내려받아요</b>' : '다른 기기에서 받은 저장 파일을 준비해요'}</span></li>
      <li><b>2</b><span><b>새 집</b>으로 가요</span></li>
      <li><b>3</b><span>“다른 기기에서 이어하기 → 저장 파일 불러오기”로 그 파일을 골라요</span></li>
    </ol>
    <div class="move-actions">
      ${save ? '<button type="button" class="primary wide" id="move-keep">이 기기 기록을 저장 파일로 내려받기</button>' : ''}
      <a class="${save ? 'secondary' : 'primary'} wide move-go-home" id="move-go-home" href="${esc(HOME_ADDRESS)}">새 집으로 가기</a>
      ${save ? '<button type="button" class="secondary wide" id="move-export">아이디가 있는 친구: 아이디로 보관하기</button>' : ''}
    </div>
    <p class="move-help">내려받을 때와 불러올 때 인터넷이 필요해요. 잘 모르겠으면 선생님께 이 화면을 보여 주세요.</p>
    <button type="button" class="text-button move-stay" id="move-stay">보관이 잘 안 되면: 오늘만 여기서 이어서 놀기</button>
  </section>`;
}
