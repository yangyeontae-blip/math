import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateWorkshopMathRecipe } from '../src/potion-workshop-math.ts';
import { curriculumVisualHtml } from '../src/curriculum-visual.ts';

const visibleTexts = (html: string) => html.replace(/<[^>]+>/g, '|').split('|').map(t => t.trim()).filter(Boolean);

test('물약 공방 수학 문제 그림은 문제 글에 없는 정답을 글자로 보여 주지 않아요(전 학년·전 레시피)', () => {
  let checked = 0, masked = 0;
  for (let grade = 1; grade <= 6; grade++) for (let id = 0; id < 8; id++) for (let seed = 1; seed <= 150; seed++) {
    let x = seed * 7919 + 1; const random = () => { x = (x * 16807) % 2147483647; return x / 2147483647; };
    const { question: q } = generateWorkshopMathRecipe(grade as 1, id, 0, random);
    const given = q.prompt + (q.detail ?? ''), ans = q.answer.trim();
    const texts = visibleTexts(curriculumVisualHtml(q.visual));
    checked++;
    if (q.visual.kind === 'decimal' && q.visual.hideLabels) masked++;
    if (given.includes(ans)) continue;
    assert.ok(!texts.some(t => t === ans || t.split(/\s+/).includes(ans) || (ans.includes('/') && t.includes(ans))), `${grade}학년 레시피${id}: 그림이 정답 ${ans}을(를) 보여 줘요 → ${texts.join(' | ')}`);
  }
  assert.ok(checked >= 7000);
  assert.ok(masked > 0, '가림이 한 번도 일어나지 않았다면 시험이 의미가 없어요');
});

test('소수 칸 그림: 정답이 곧 라벨이면 ?로 가리고, 문제 글에 숫자가 있으면 그대로 둬요', () => {
  const html = curriculumVisualHtml({ kind: 'decimal', tenths: 5, hideLabels: true });
  assert.ok(!html.includes('0.5') && html.includes('<strong>?</strong>'));
  assert.ok(curriculumVisualHtml({ kind: 'decimal', tenths: 5 }).includes('0.5'));
});
