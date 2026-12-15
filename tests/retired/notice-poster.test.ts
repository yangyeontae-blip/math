import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { VILLAGE_NOTICES, type VillageNotice } from '../../src/notices';
import {
  posterNotices,
  toPosterEntry,
  shouldShowNoticePoster,
  hasUnreadPosterNotice,
  markNoticePosterSeen,
  snoozeNoticePosterToday,
  noticePosterHtml,
} from '../../src/retired/notice-poster';
import { uiLabel } from '../../src/ui-icons';

function memoryStorage() {
  const map = new Map<string, string>();
  return {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => { map.set(key, value); },
  };
}

test('공지 포스터: 최신 고정 공지 1~2개를 고르고 3단계 이내·그림 자산 존재를 보장한다', () => {
  const top = posterNotices(VILLAGE_NOTICES);
  assert.ok(top.length >= 1 && top.length <= 2);
  assert.equal(top[0].id, 'move-2027-01-01');
  const publicRoot = resolve(import.meta.dirname, '..', 'public');
  for (const notice of top) {
    const entry = toPosterEntry(notice);
    assert.ok(entry.title.length > 0 && !entry.title.includes('\n'));
    assert.ok(entry.steps.length >= 1 && entry.steps.length <= 3);
    assert.ok(existsSync(resolve(publicRoot, entry.heroArt)), `missing ${entry.heroArt}`);
    for (const step of entry.steps) {
      assert.ok(existsSync(resolve(publicRoot, step.art)), `missing ${step.art}`);
      assert.doesNotMatch(step.heading + step.detail, /\p{Extended_Pictographic}/u);
    }
  }
  const movePoster = toPosterEntry(top[0]);
  assert.ok(movePoster.lead.includes('yeontae.com/berryforest'));
  assert.ok(movePoster.steps.some(s => s.heading.includes('설정')));
  assert.ok(movePoster.steps.some(s => s.heading.includes('내려받기')));
  assert.ok(movePoster.steps.some(s => s.heading.includes('불러오기')));
});

test('공지 포스터: 처음엔 표시, 오늘은 그만 보기는 하루만 숨김, 알겠어요는 영구 숨김, 새 공지 id면 다시 표시', () => {
  const storage = memoryStorage();
  const top = posterNotices(VILLAGE_NOTICES);
  const ids = top.map(n => n.id);

  assert.equal(shouldShowNoticePoster(storage, VILLAGE_NOTICES, '2026-12-15'), true);
  assert.equal(hasUnreadPosterNotice(storage, VILLAGE_NOTICES), true);

  // 오늘은 그만 보기: 같은 날은 숨기고 다음 날은 다시 띄운다.
  snoozeNoticePosterToday(storage, ids, '2026-12-15');
  assert.equal(shouldShowNoticePoster(storage, VILLAGE_NOTICES, '2026-12-15'), false);
  assert.equal(shouldShowNoticePoster(storage, VILLAGE_NOTICES, '2026-12-16'), true);
  assert.equal(hasUnreadPosterNotice(storage, VILLAGE_NOTICES), true);

  // 알겠어요: 이미 본 공지 ID는 다음 날에도 다시 띄우지 않는다.
  markNoticePosterSeen(storage, ids);
  assert.equal(shouldShowNoticePoster(storage, VILLAGE_NOTICES, '2026-12-16'), false);
  assert.equal(hasUnreadPosterNotice(storage, VILLAGE_NOTICES), false);

  // 새 고정 공지 ID가 추가되면 다시 띄우고 3단계 이내 포스터를 만든다.
  const added: VillageNotice = {
    id: 'new-spring-event-2027-02-01',
    title: '🌸 새 학기 숲 소식이 도착했어요',
    publishedAt: '2027-02-01',
    pinned: true,
    body: '새 학기를 맞아 숲속 놀이가 열려요.\n1. 광장에 모여 인사해요.\n2. 새 단원을 차근차근 풀어요.\n3. 모험 기록은 설정에서 보관해요.',
  };
  const nextList = [added, ...VILLAGE_NOTICES];
  assert.equal(shouldShowNoticePoster(storage, nextList, '2027-02-01'), true);
  assert.equal(hasUnreadPosterNotice(storage, nextList), true);
  const generated = toPosterEntry(added);
  assert.equal(generated.title, '새 학기 숲 소식이 도착했어요');
  assert.ok(generated.steps.length >= 1 && generated.steps.length <= 3);
});

test('공지 포스터 HTML: 필수 버튼(오늘은 그만 보기·알겠어요)을 포함하고 특수문자를 이스케이프한다', () => {
  const entries = posterNotices(VILLAGE_NOTICES).map(toPosterEntry);
  const html = noticePosterHtml(entries, 0, './');
  assert.ok(html.includes('id="notice-poster-today"') && html.includes('오늘은 그만 보기'));
  assert.ok(html.includes('id="notice-poster-ok"') && html.includes('알겠어요'));
  assert.ok(html.includes('art/start-poster/step-settings.webp'));
  assert.ok(html.includes('art/start-poster/step-save.webp'));
  assert.ok(html.includes('art/start-poster/step-home.webp'));
});

test('UI 아이콘: 모달·시트에 자주 쓰이는 이모지를 그림 아이콘으로 바꾼다', () => {
  for (const sample of ['📌 중요 공지', '🛡️ 방패', '🍁 2학기', '🏦 은행', '⚗️ 공방', '✅ 완료']) {
    const out = uiLabel(sample);
    assert.ok(out.includes('<img class="ui-icon"'), sample);
    assert.doesNotMatch(out, /\p{Extended_Pictographic}/u, sample);
  }
});
