import test from 'node:test';
import assert from 'node:assert/strict';
import {questionVisualHtml} from '../src/curriculum-visual.ts';
import {generateReviewQuestion} from '../src/curriculum.ts';
import {curriculumUnitsForGrade} from '../src/rules.ts';
import {farmQuestion} from '../src/farm-question.ts';

const caption = (html: string) => /<text x="100" y="142">([^<]*)<\/text>/.exec(html)?.[1] ?? '';
const plain = (t: string) => t.replace(/\s/g, '');
test('도형 문제: 그림 밑 글과 그림 설명에 정답이 적혀 있지 않아요', () => {
  let seen = 0;
  const check = (q: any) => {
    if (q.visual.kind !== 'geometry') return; seen++;
    const html = questionVisualHtml(q), right = q.choices?.find((c: any) => c.value === q.answer)?.label ?? q.answer;
    const aria = /aria-label="([^"]*)"/.exec(html)![1];
    if (String(right).length > 1) { assert.ok(!plain(caption(html)).includes(plain(right)), `${q.prompt} → ${caption(html)}`); assert.ok(!plain(aria).includes(plain(right)), `${q.prompt} → ${aria}`); }
  };
  for (const g of [1, 2, 3, 4, 5, 6] as const) for (const u of curriculumUnitsForGrade(g)) for (let i = 0; i < 60; i++) { try { check(generateReviewQuestion(u, Math.random, g)); } catch (e) { if (e instanceof assert.AssertionError) throw e; } }
  for (const g of [1, 2, 3, 4, 5, 6] as const) for (let i = 0; i < 150; i++) check(farmQuestion(g, null as any));
  assert.ok(seen > 50, `도형 문제를 ${seen}개만 봤어요`);
});
