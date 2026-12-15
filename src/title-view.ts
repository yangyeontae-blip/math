import {
  TITLES, TITLE_CATEGORIES, TITLE_BONUS_CAPS, TITLE_GRADE_LABEL,
  activeTitle, titleAvailable, renderTitle, selectTitle, titleBonus, titleStatsFor, totalTitleFame,
  titleMedalPath, titleMatchesCategory, unseenUnlockedTitles, markTitlesSeen, initSeenTitles,
  type TitleCategory, type TitleDefinition, type TitleId,
} from './titles';
import type {Save} from './rules';

const esc = (v: string) => v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const FAME_MAX = TITLES.reduce((n, t) => n + t.fame, 0);

/** 칭호북(도감): 분류 탭 · 진행률 · 카드 · 설명창(미리보기 후 장착) · 새로 얻음 연출.
 *  화면 상태(탭·고른 칭호)는 열려 있는 동안만 기억하고, 저장에는 아무것도 더하지 않아요. */
let tab: 'all' | TitleCategory = 'all';
let picked: TitleId | null = null;

function effectLines(t: TitleDefinition) {
  const lines = titleStatsFor(t).lines;
  return lines.length ? lines : ['능력 효과는 없고 이름만 반짝여요'];
}

function detailHtml(s: Save, t: TitleDefinition) {
  const unlocked = titleAvailable(s, t), equipped = s.selectedTitleId === t.id;
  const effects = effectLines(t).map(l => '<li>' + esc(l) + '</li>').join('');
  const action = equipped
    ? '<button class="secondary wide" data-title-choice="none">장착 해제하기</button>'
    : unlocked
      ? '<button class="primary wide" data-title-choice="' + t.id + '">이 칭호 장착하기</button>'
      : '<button class="secondary wide" disabled>아직 잠겨 있어요</button>';
  return '<section class="title-detail title-detail-' + t.rarity + (unlocked ? '' : ' is-locked') + '" aria-live="polite">'
    + '<div class="title-detail-head"><img class="title-detail-medal" src="' + titleMedalPath(t.medal) + '" alt="" width="64" height="64">'
    + '<div><span class="title-grade-chip" data-grade="' + t.rarity + '">' + TITLE_GRADE_LABEL[t.rarity] + '</span>'
    + '<h3>' + esc(t.name) + '</h3></div></div>'
    + '<div class="title-detail-stage">' + renderTitle(t) + '</div>'
    + '<p class="title-flavor">' + esc(t.flavor) + '</p>'
    + '<dl class="title-facts"><dt>얻는 방법</dt><dd class="' + (unlocked ? 'is-done' : '') + '">' + (unlocked ? '✔ ' : '🔒 ') + esc(t.requirement) + '</dd>'
    + '<dt>장착 효과</dt><dd><ul class="title-effect-list">' + effects + '</ul></dd>'
    + '<dt>모험가 명성</dt><dd><b class="title-fame">★ ' + t.fame + '</b></dd></dl>'
    + action + '</section>';
}

function cardHtml(s: Save, t: TitleDefinition, fresh: Set<string>) {
  const unlocked = titleAvailable(s, t), equipped = s.selectedTitleId === t.id, on = picked === t.id;
  return '<button type="button" class="title-card' + (unlocked ? '' : ' is-locked') + (equipped ? ' is-equipped' : '') + '" data-title-pick="' + t.id + '" aria-pressed="' + on + '" data-grade="' + t.rarity + '">'
    + '<span class="title-card-medal"><img src="' + titleMedalPath(t.medal) + '" alt="" width="56" height="56" loading="lazy" decoding="async"><i class="title-card-mark">' + (unlocked ? '✔' : '🔒') + '</i></span>'
    + '<span class="title-card-body">' + renderTitle(t)
    + '<small class="title-card-need">' + esc(t.requirement) + '</small></span>'
    + (fresh.has(t.id) ? '<em class="title-new">NEW</em>' : '')
    + (equipped ? '<em class="title-on">장착 중</em>' : '')
    + '</button>';
}

export function titleBag(s: Save, open: (html: string) => void, changed: () => void, back: () => void) {
  initSeenTitles(s);
  const fresh = new Set<string>(unseenUnlockedTitles(s).map(t => t.id));
  const celebrate = [...fresh];
  markTitlesSeen(s);
  if (!picked || !TITLES.some(t => t.id === picked)) picked = (activeTitle(s)?.id ?? TITLES.find(t => titleAvailable(s, t))?.id ?? TITLES[0].id) as TitleId;
  let revealed = celebrate.length > 0;
  const motion = !s.settings.lowQuality && !matchMedia('(prefers-reduced-motion: reduce)').matches;

  const show = () => {
    const owned = TITLES.filter(t => titleAvailable(s, t));
    const list = TITLES.filter(t => titleMatchesCategory(t, tab));
    const shown = [...list].sort((a, b) => Number(titleAvailable(s, b)) - Number(titleAvailable(s, a)));
    const current = activeTitle(s), bonus = titleBonus(s);
    const pick = TITLES.find(t => t.id === picked) ?? TITLES[0];
    const percent = Math.round(owned.length / TITLES.length * 100);
    const tabs = TITLE_CATEGORIES.map(c => {
      const all = TITLES.filter(t => titleMatchesCategory(t, c.id)), got = all.filter(t => titleAvailable(s, t)).length;
      return '<button type="button" role="tab" class="title-tab" data-title-tab="' + c.id + '" aria-selected="' + (tab === c.id) + '"><img src="' + titleMedalPath(c.medal) + '" alt="" width="22" height="22"><span>' + c.label + '</span><small>' + got + '/' + all.length + '</small></button>';
    }).join('');
    const reveal = revealed ? '<section class="title-reveal' + (motion ? ' is-motion' : '') + '" role="status"><p>새 칭호를 얻었어요!</p>'
      + celebrate.slice(0, 3).map(id => { const t = TITLES.find(x => x.id === id)!; return '<div class="title-reveal-item"><img src="' + titleMedalPath(t.medal) + '" alt="" width="72" height="72">' + renderTitle(t) + '</div>'; }).join('')
      + (celebrate.length > 3 ? '<small>그 밖에 ' + (celebrate.length - 3) + '개를 더 얻었어요</small>' : '')
      + '<button type="button" class="secondary" data-title-reveal-close>칭호북 보기</button></section>' : '';
    open('<div class="title-wardrobe title-book"><button class="close" data-close type="button" aria-label="닫기">×</button>'
      + '<p class="eyebrow">나의 가방 · 칭호북</p><h2>칭호북</h2>'
      + '<div class="title-progress"><div class="title-progress-top"><strong>' + owned.length + '<span>/' + TITLES.length + '</span></strong><span>모은 칭호</span><b class="title-fame-total">모험가 명성 ★ ' + totalTitleFame(s).toLocaleString() + '</b></div>'
      + '<div class="title-progress-bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + TITLES.length + '" aria-valuenow="' + owned.length + '"><i style="width:' + percent + '%"></i></div>'
      + '<p class="title-effect">' + (current ? '장착 중: ' + esc(bonus.summary) : '칭호를 장착하면 작은 능력이 생겨요') + '</p></div>'
      + reveal
      + '<div class="title-preview ' + (motion ? 'has-title-effects' : '') + '" aria-label="내 명찰 미리 보기"><strong>Lv. ' + s.level + ' ' + esc(s.nickname) + '</strong>' + renderTitle(current) + '</div>'
      + '<div class="title-tabs" role="tablist" aria-label="칭호 분류">' + tabs + '</div>'
      + '<div class="title-grid ' + (motion ? 'has-title-effects' : '') + '">' + shown.map(t => cardHtml(s, t, fresh)).join('') + '</div>'
      + detailHtml(s, pick)
      + '<p class="note">효과는 장착한 칭호 하나만 적용돼요(학습 베리·경험치 최대 +' + Math.round(TITLE_BONUS_CAPS.berries * 100) + '%, 이동 속도 최대 +' + Math.round(TITLE_BONUS_CAPS.moveSpeed * 100) + '%). 뽀짝이 칭호는 해당 펫과 동행할 때만 표시돼요. 가벼운 화면과 동작 줄이기에서는 장식을 정지해요. 모험가 명성은 모두 모으면 ' + FAME_MAX.toLocaleString() + '점이에요.</p>'
      + '<button id="title-bag-back" class="secondary wide">가방으로</button></div>');

    document.querySelectorAll<HTMLButtonElement>('[data-title-tab]').forEach(b => b.onclick = () => { tab = b.dataset.titleTab as typeof tab; show(); });
    document.querySelectorAll<HTMLButtonElement>('[data-title-pick]').forEach(b => b.onclick = () => { picked = b.dataset.titlePick as TitleId; show(); document.querySelector('.title-detail')?.scrollIntoView({block: 'nearest', behavior: motion ? 'smooth' : 'auto'}); });
    document.querySelectorAll<HTMLButtonElement>('[data-title-choice]').forEach(b => b.onclick = () => { selectTitle(s, b.dataset.titleChoice === 'none' ? null : b.dataset.titleChoice as TitleId); changed(); show(); });
    document.querySelector<HTMLButtonElement>('[data-title-reveal-close]')?.addEventListener('click', () => { revealed = false; show(); });
    document.querySelector<HTMLButtonElement>('#title-bag-back')!.onclick = back;
  };
  show();
}
