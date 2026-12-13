import { test } from 'node:test';
import assert from 'node:assert/strict';
import { freshSample, sampleFrame } from '../src/frame-hint';

function frames(count: number, seconds: number, sample = freshSample) {
  for (let i = 0; i < count; i++) sample = sampleFrame(sample, seconds);
  return sample;
}

test('20fps 미만이 세 구간 연속일 때만 안내한다', () => {
  const before = frames(47, 1/16);
  assert.equal(before.slowWindows, 2);
  assert.equal(sampleFrame(before, 1/16).slowWindows, 3);
  assert.equal(frames(80, 1/20).slowWindows, 0);
  assert.equal(frames(120, 1/30).slowWindows, 0);
});

test('정상 속도 복귀, 일시정지, 긴 로딩은 연속 측정을 초기화한다', () => {
  const slow = frames(32, 1/16);
  assert.deepEqual(frames(32, 1/32, slow), freshSample);
  assert.deepEqual(sampleFrame(slow, 0), freshSample);
  assert.deepEqual(sampleFrame(slow, 2), freshSample);
  assert.equal(frames(90, 1/60, sampleFrame(freshSample, .25)).slowWindows, 0);
});
