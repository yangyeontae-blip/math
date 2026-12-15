// 12/16 합치기: 시작 화면 공지 팝업(start-art)은 공지 포스터(notices.ts) 하나로 합쳐 쓰지 않아요. 지우지 않고 보관만 해요(tests/retired 참고).
import { VILLAGE_NOTICES, sortedNotices, type VillageNotice } from '../notices';

export const NOTICE_POSTER_STORAGE_KEY = 'berry-notice-poster-v1';

export interface PosterStep {
  art: string;
  heading: string;
  detail: string;
}

export interface PosterEntry {
  id: string;
  tabLabel: string;
  kicker: string;
  title: string;
  lead: string;
  heroArt: string;
  steps: readonly PosterStep[];
  footnote: string;
  publishedAt: string;
}

interface PosterState {
  seenIds: string[];
  snoozedDate?: string;
  snoozedIds?: string[];
}

export type MinimalStorage = Pick<Storage, 'getItem' | 'setItem'>;

const FALLBACK_STEP_ARTS = [
  'art/start-poster/step-spark.webp',
  'art/start-poster/step-save.webp',
  'art/start-poster/step-friends.webp',
] as const;

/** 운영자 공지(notices.ts)의 사실만 추려 아이가 한눈에 읽는 포스터로 정리해요. */
const CURATED_POSTERS: Record<string, Omit<PosterEntry, 'id' | 'publishedAt'>> = {
  'move-2027-01-01': {
    tabLabel: '이사 안내',
    kicker: '중요 안내 · 2027년 1월 1일 이사',
    title: '베리숲이 새 집으로 이사 가요!',
    lead: '새 주소 yeontae.com/berryforest · 기록은 자동 이동이 안 돼요.',
    heroArt: 'art/plaza-guide/place-home.webp',
    steps: [
      {
        art: 'art/start-poster/step-settings.webp',
        heading: '설정 열기',
        detail: '게임 오른쪽 위 설정 버튼을 눌러요.',
      },
      {
        art: 'art/start-poster/step-save.webp',
        heading: '저장 파일 내려받기',
        detail: '내 모험 기록 파일을 받아 잘 보관해요.',
      },
      {
        art: 'art/start-poster/step-home.webp',
        heading: '새 집에서 불러오기',
        detail: '새 주소 시작 화면에서 그 파일을 골라요.',
      },
    ],
    footnote: '지금 주소는 이번 학기까지 열려요. 부모님·선생님과 함께 옮겨요!',
  },
  'save-help-2026-12-12': {
    tabLabel: '저장 도움말',
    kicker: '모험 기록 지키기',
    title: '기록이 달라 보일 때 확인해요',
    lead: '모험 기록은 지금 기기·브라우저·주소에 자동 저장돼요.',
    heroArt: 'art/start-poster/step-bag.webp',
    steps: [
      {
        art: 'art/start-poster/step-map.webp',
        heading: '같은 기기·주소인지 확인',
        detail: '시크릿 창이나 다른 브라우저는 기록이 달라요.',
      },
      {
        art: 'art/start-poster/step-settings.webp',
        heading: '게임 창은 하나만 열기',
        detail: '여러 창을 열면 덮어쓰기를 멈추고 알려 줘요.',
      },
      {
        art: 'art/start-poster/step-save.webp',
        heading: '저장 파일로 백업하기',
        detail: '설정에서 저장 파일 내려받기로 안전하게 지켜요.',
      },
    ],
    footnote: '계속 이상하면 의견 보내기로 기기·브라우저·상황을 알려 주세요.',
  },
};

function stripLeadingEmoji(value: string): string {
  return value.replace(/^[\p{Extended_Pictographic}\uFE0F\s✦★☆]+/u, '').trim() || value.trim();
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]!);
}

/** notices.ts에서 포스터에 보여 줄 고정 최신 공지 1~2개를 고릅니다. */
export function posterNotices(notices: readonly VillageNotice[] = VILLAGE_NOTICES, maxCount = 2): VillageNotice[] {
  const pinned = sortedNotices(notices).filter(n => n.pinned);
  return pinned.slice(0, Math.max(1, maxCount));
}

function buildFallbackPoster(notice: VillageNotice): PosterEntry {
  const cleanTitle = stripLeadingEmoji(notice.title);
  const paragraphs = notice.body
    .split(/\n+/)
    .map(line => line.replace(/^\d+\.\s*/, '').trim())
    .map(stripLeadingEmoji)
    .filter(line => line.length >= 6 && !/^—/.test(line));
  const lead = paragraphs[0] ?? cleanTitle;
  const rest = paragraphs.slice(1, 4);
  const stepLines = rest.length ? rest : [lead];
  const steps: PosterStep[] = stepLines.slice(0, 3).map((line, i) => {
    const trimmed = line.length > 52 ? line.slice(0, 51).trimEnd() + '…' : line;
    return {
      art: FALLBACK_STEP_ARTS[i % FALLBACK_STEP_ARTS.length],
      heading: `${i + 1}번째 안내`,
      detail: trimmed,
    };
  });
  return {
    id: notice.id,
    tabLabel: cleanTitle.length > 10 ? cleanTitle.slice(0, 9).trimEnd() + '…' : cleanTitle,
    kicker: `운영자 소식 · ${notice.publishedAt}`,
    title: cleanTitle,
    lead: lead.length > 58 ? lead.slice(0, 57).trimEnd() + '…' : lead,
    heroArt: 'art/start-poster/emblem-berry.webp',
    steps,
    footnote: '자세한 내용은 마을 광장 운영자 소식에서 언제든 볼 수 있어요.',
    publishedAt: notice.publishedAt,
  };
}

export function toPosterEntry(notice: VillageNotice): PosterEntry {
  const curated = CURATED_POSTERS[notice.id];
  if (curated) {
    return { id: notice.id, publishedAt: notice.publishedAt, ...curated };
  }
  return buildFallbackPoster(notice);
}

export function todayDateKey(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function readPosterState(storage: MinimalStorage | null | undefined): PosterState {
  if (!storage) return { seenIds: [] };
  try {
    const raw = storage.getItem(NOTICE_POSTER_STORAGE_KEY);
    if (!raw) return { seenIds: [] };
    const parsed = JSON.parse(raw) as Partial<PosterState>;
    const seenIds = Array.isArray(parsed.seenIds) ? parsed.seenIds.filter((v): v is string => typeof v === 'string') : [];
    const snoozedIds = Array.isArray(parsed.snoozedIds) ? parsed.snoozedIds.filter((v): v is string => typeof v === 'string') : [];
    const snoozedDate = typeof parsed.snoozedDate === 'string' ? parsed.snoozedDate : undefined;
    return { seenIds, snoozedDate, snoozedIds };
  } catch {
    return { seenIds: [] };
  }
}

function writePosterState(storage: MinimalStorage | null | undefined, state: PosterState): void {
  if (!storage) return;
  try {
    storage.setItem(NOTICE_POSTER_STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* 저장소가 막혀 있어도 포스터 닫기는 그대로 동작해요. */
  }
}

export function hasUnreadPosterNotice(
  storage: MinimalStorage | null | undefined,
  notices: readonly VillageNotice[] = VILLAGE_NOTICES,
): boolean {
  const active = posterNotices(notices);
  if (!active.length) return false;
  const seen = new Set(readPosterState(storage).seenIds);
  return active.some(n => !seen.has(n.id));
}

export function shouldShowNoticePoster(
  storage: MinimalStorage | null | undefined,
  notices: readonly VillageNotice[] = VILLAGE_NOTICES,
  today = todayDateKey(),
): boolean {
  const active = posterNotices(notices);
  if (!active.length) return false;
  const state = readPosterState(storage);
  const seen = new Set(state.seenIds);
  const snoozed = state.snoozedDate === today ? new Set(state.snoozedIds ?? []) : new Set<string>();
  return active.some(n => !seen.has(n.id) && !snoozed.has(n.id));
}

export function markNoticePosterSeen(storage: MinimalStorage | null | undefined, ids: readonly string[]): void {
  const state = readPosterState(storage);
  const next = Array.from(new Set([...state.seenIds, ...ids]));
  writePosterState(storage, { ...state, seenIds: next });
}

export function snoozeNoticePosterToday(
  storage: MinimalStorage | null | undefined,
  ids: readonly string[],
  today = todayDateKey(),
): void {
  const state = readPosterState(storage);
  const prev = state.snoozedDate === today ? (state.snoozedIds ?? []) : [];
  writePosterState(storage, {
    ...state,
    snoozedDate: today,
    snoozedIds: Array.from(new Set([...prev, ...ids])),
  });
}

export function noticePosterHtml(
  entries: readonly PosterEntry[],
  activeIndex = 0,
  baseUrl = './',
): string {
  const safeIndex = Math.max(0, Math.min(activeIndex, entries.length - 1));
  const entry = entries[safeIndex];
  if (!entry) return '';
  const asset = (path: string) => `${baseUrl}${path.replace(/^\/+/, '')}`;
  const tabs = entries.length > 1
    ? `<nav class="poster-tabs" role="tablist" aria-label="중요 소식 선택">${entries.map((item, i) => `<button type="button" class="poster-tab ${i === safeIndex ? 'is-active' : ''}" role="tab" aria-selected="${i === safeIndex}" data-poster-tab="${i}">${escapeHtml(item.tabLabel)}</button>`).join('')}</nav>`
    : '';
  const steps = entry.steps.slice(0, 3).map((step, i) => `
    <li class="poster-step">
      <div class="poster-step-art">
        <span class="poster-step-num" aria-hidden="true">${i + 1}</span>
        <img src="${asset(step.art)}" alt="" width="76" height="76" decoding="async" draggable="false">
      </div>
      <div class="poster-step-copy">
        <strong>${escapeHtml(step.heading)}</strong>
        <p>${escapeHtml(step.detail)}</p>
      </div>
    </li>`).join('');
  return `<section class="notice-poster" id="notice-poster-modal" aria-labelledby="poster-heading" data-poster-id="${escapeHtml(entry.id)}">
    <header class="poster-top">
      <span class="poster-kicker">${escapeHtml(entry.kicker)}</span>
      <button type="button" class="poster-close" data-close aria-label="소식 닫기"><span aria-hidden="true">×</span></button>
    </header>
    ${tabs}
    <div class="poster-hero">
      <div class="poster-hero-copy">
        <h2 id="poster-heading">${escapeHtml(entry.title)}</h2>
        <p class="poster-lead">${escapeHtml(entry.lead)}</p>
      </div>
      <img class="poster-hero-art" src="${asset(entry.heroArt)}" alt="" width="112" height="112" decoding="async" draggable="false">
    </div>
    <ol class="poster-steps">${steps}</ol>
    <p class="poster-footnote">${escapeHtml(entry.footnote)}</p>
    <footer class="poster-actions">
      <button type="button" class="secondary poster-today" id="notice-poster-today" data-poster-today>오늘은 그만 보기</button>
      <button type="button" class="primary poster-ok" id="notice-poster-ok" data-poster-ok>알겠어요</button>
    </footer>
  </section>`;
}
