import { test } from 'node:test';
import assert from 'node:assert/strict';
import { VILLAGE_NOTICES, sortedNotices, noticeListHtml, noticeDetailHtml, type VillageNotice } from '../src/notices';

const notice = (id: string, publishedAt: string, pinned = false): VillageNotice => ({ id, publishedAt, pinned, title: id, body: '첫 문단\n\n다음 문단' });
test('공지: 고정 우선, 각 그룹 최신순, 원본 순서 보존', () => {
  const input = [notice('old', '2026-01-01'), notice('new', '2026-10-18'), notice('pin', '2025-01-01', true)];
  assert.deepEqual(sortedNotices(input).map(n => n.id), ['pin', 'new', 'old']);
  assert.deepEqual(input.map(n => n.id), ['old', 'new', 'pin']);
});
test('의견 감사 공지는 저장 안내 바로 아래, 다른 공지의 기존 상대 순서는 유지한다', () => {
  const sorted = sortedNotices().filter(n => !/^((update|sorry-hall)-2026-12-14|cheat-warning-2026-12-18|(arena-rule|save-file)-2026-12-20|(new-year|farm|home)-2026-12-22)$/.test(n.id));
  assert.deepEqual(sorted.slice(0, 3).map(n => n.id), ['move-2027-01-01', 'save-help-2026-12-12', 'feedback-thanks-2026-12-12']);
  const thanks = sorted[2];
  assert.equal(thanks.pinned, true); assert.equal(thanks.publishedAt, '2026-12-12');
  assert.equal(VILLAGE_NOTICES.filter(n => n.id === thanks.id).length, 1);
  // 입력 배열이 뒤집혀도 같은 결과이고, 다른 동률 공지의 ID순은 유지한다.
  const input = [notice('z', thanks.publishedAt, true), thanks, sorted[1], notice('a', thanks.publishedAt, true)];
  assert.deepEqual(sortedNotices(input).map(n => n.id), ['save-help-2026-12-12', 'a', thanks.id, 'z']);
  const f = (a: VillageNotice[]) => a.filter(n => !/^((update|sorry-hall)-2026-12-14|cheat-warning-2026-12-18|(arena-rule|save-file)-2026-12-20|(new-year|farm|home)-2026-12-22)$/.test(n.id));
  assert.deepEqual(f(sortedNotices([...VILLAGE_NOTICES].reverse())), sorted);
  assert.deepEqual(sorted.filter(n => n !== thanks), f(sortedNotices(VILLAGE_NOTICES.filter(n => n !== thanks))));
});
test('의견 감사 공지는 실제 결과·미확인 제보·보류 의견을 구분하고 날짜·기능·복구를 약속하지 않는다', () => {
  const n = VILLAGE_NOTICES.find(n => n.id === 'feedback-thanks-2026-12-12')!;
  for (const phrase of ['🙏 고마워요', '너무 재밌어요', '동물들이 귀여워요', '불편한 점 없이', '✅ 고쳤어요', '오래된 창', '쉬운 단계', '작은 기부함', '한 번에 넣기', '아직 원인을', '기기·브라우저·시각', '배우지 않은 나눗셈', '안내하도록 바꿨어요', '🔜 좋은 생각', '세계 4', '레이드', '6차 전직', '친구와 같이 싸우기', '집 가구', '차원침공', '닉네임 길이', '🙅 이건 어려워요', '문제를 풀며', '종류에 맞게', '같은 글', '이름·학교·반·전화번호', '새롭게 좋아질 준비']) assert.ok(n.body.includes(phrase), phrase);
  assert.doesNotMatch(n.body, /\d{4}[-./년]|\d+월|\d+일|내일|다음 주|곧 출시|반드시|무조건|약속|보장|복구해 드|추가할게|만들어 드|보낸 친구|학년부터 열/);
  assert.doesNotMatch(n.title + n.body, /[\w.+-]+@[\w.-]+\.[a-z]{2,}|01[016789][- ]?\d{3,4}[- ]?\d{4}|[가-힣]+초등학교|\d+학년\s*\d+반/);
  assert.equal((n.body.match(/[🙏✅🔜🙅]/gu) ?? []).length, 4);
});
test('공지: 빈 목록과 긴 본문을 손실 없이 표시하고 HTML은 실행하지 않음', () => {
  assert.match(noticeListHtml([]), /아직 등록된 소식/);
  const n = { ...notice('a" onclick="bad', '2026-10-18'), title: '<script>&"\'', body: '<img src=x onerror=bad>\n\n' + '긴 글'.repeat(3000) };
  const html = noticeDetailHtml(n);
  assert.ok(!html.includes('<script>') && !html.includes('<img'));
  assert.ok(html.includes('&lt;img') && html.includes('긴 글'.repeat(3000)) && html.includes('\n\n'));
  assert.ok(noticeListHtml([n]).includes('a&quot; onclick=&quot;bad'));
});
test('공지: 운영자 데이터의 고유 ID와 유효한 게시일', () => {
  assert.equal(new Set(VILLAGE_NOTICES.map(n => n.id)).size, VILLAGE_NOTICES.length);
  for (const n of VILLAGE_NOTICES) { assert.match(n.publishedAt, /^\d{4}-\d{2}-\d{2}$/); assert.equal(new Date(n.publishedAt).toISOString().slice(0, 10), n.publishedAt); assert.ok(n.title.trim() && n.body.trim()); }
});

test('공지: 세계 2 요청 범위와 이후 친구 서버 계획을 고정 공지로 안내한다',()=>{const latest=VILLAGE_NOTICES.find(n=>n.id==='world-two-plan-2026-11-03')!;assert.ok(latest);assert.equal(latest.pinned,true);assert.equal(latest.body,'의견 보내기를 검토한 결과 ‘세계 2의 지역 3곳 + 새 장비 12종 + 혼자 도전 가능한 보스 1종’를 추가하고, 이후에 서버를 만들어 친구들과 만날 수 있도록 하겠습니다.');});

test('공지: 렉 완화 안내는 실제 설정과 저장 후 새로고침 순서를 안내한다',()=>{const n=sortedNotices().filter(n => !/^((update|sorry-hall)-2026-12-14|cheat-warning-2026-12-18|(arena-rule|save-file)-2026-12-20|(new-year|farm|home)-2026-12-22)$/.test(n.id)).find(x=>x.id==='lag-help-2026-11-05')!;assert.equal(n.id,'lag-help-2026-11-05');assert.ok(n.pinned);for(const label of ['가벼운 화면','계절과 날씨 이벤트','혼자 다니기','친구들과 만나기','저장 파일 내려받기','의견 보내기'])assert.ok(n.body.includes(label));assert.ok(n.body.indexOf('저장 파일 내려받기')<n.body.indexOf('새로고침'));assert.ok(!/캐시.*삭제|저장소.*삭제/.test(n.body));});

import { noticePosterHtml, unseenPosterNotice, readSeenNotices, markNoticeSeen, NOTICE_SEEN_KEY } from '../src/notices';
const mem = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) }; };
test('공지 포스터: 이사·의견 감사 공지에 포스터가 있고 한 줄 설명·큰 버튼이 있다', () => {
  const move = VILLAGE_NOTICES.find(n => n.id === 'move-2027-01-01')!;
  assert.ok(move.poster && move.poster.steps?.length === 3 && move.poster.cta);
  const html = noticePosterHtml(move, '/berryforest/', { cta: true });
  assert.match(html, /art\/notices\/move-2027-01-01\.webp/); assert.match(html, /id="poster-cta"/); assert.match(html, /poster-headline/);
  assert.ok(!/[🏡💌🍓]/u.test(html), '포스터 제목에 이모지를 쓰지 않는다');
  assert.ok(move.poster.sub.length <= 60, '한 줄 설명은 짧게');
});
test('공지 포스터: 상세는 포스터 + 접힌 자세히 본문, 포스터 없는 공지는 기존 모양', () => {
  const move = VILLAGE_NOTICES.find(n => n.id === 'move-2027-01-01')!;
  const html = noticeDetailHtml(move);
  assert.match(html, /<details class="notice-more">/); assert.ok(html.includes('저장 파일 불러오기')); assert.ok(!html.includes('아이디 만들기')); assert.ok(!html.includes('id="poster-cta"'));
  assert.ok(!noticeDetailHtml(VILLAGE_NOTICES.find(n => !n.poster)!).includes('notice-poster'));
});
test('공지 포스터: 첫 접속 팝업은 안 본 가장 새 포스터 공지 하나, 본 뒤에는 없다', () => {
  const s = mem();
  for(const id of ['farm-2026-12-22','home-2026-12-22']){
    assert.equal(unseenPosterNotice(readSeenNotices(s))?.id,id);
    markNoticeSeen(s,id);
  }
  assert.equal(unseenPosterNotice(readSeenNotices(s))?.id, 'new-year-2026-12-22');
  markNoticeSeen(s, 'new-year-2026-12-22');
  assert.equal(unseenPosterNotice(readSeenNotices(s))?.id, 'arena-rule-2026-12-20');
  markNoticeSeen(s, 'arena-rule-2026-12-20');
  assert.equal(unseenPosterNotice(readSeenNotices(s))?.id, 'save-file-2026-12-20');
  markNoticeSeen(s, 'save-file-2026-12-20');
  assert.equal(unseenPosterNotice(readSeenNotices(s))?.id, 'move-2027-01-01');
  markNoticeSeen(s, 'move-2027-01-01');
  assert.equal(unseenPosterNotice(readSeenNotices(s))?.id, 'feedback-thanks-2026-12-12');
  markNoticeSeen(s, 'feedback-thanks-2026-12-12');
  assert.equal(unseenPosterNotice(readSeenNotices(s)), undefined);
  assert.deepEqual(readSeenNotices({ getItem: () => '{깨짐' }), []);
  assert.deepEqual(JSON.parse(s.getItem(NOTICE_SEEN_KEY)!), ['farm-2026-12-22', 'home-2026-12-22', 'new-year-2026-12-22', 'arena-rule-2026-12-20', 'save-file-2026-12-20', 'move-2027-01-01', 'feedback-thanks-2026-12-12']);
});
test('공지 포스터: 그림 파일이 실제로 있다', async () => {
  const { existsSync } = await import('node:fs');
  for (const n of VILLAGE_NOTICES.filter(n => n.poster)) for (const f of [n.poster!.image, ...(n.poster!.steps ?? []).map(s => s.art)]) assert.ok(existsSync(`public/art/notices/${f}`), f);
});
