import test from 'node:test';
import assert from 'node:assert/strict';
import { readPhoneHudLayout, PHONE_HUD_DEFAULT } from '../src/phone-hud';

test('폰 HUD 배치: 주소 ?hud= 가 저장값보다 먼저, 모르는 값은 기본(독)', () => {
  assert.equal(PHONE_HUD_DEFAULT, 'dock');
  assert.equal(readPhoneHudLayout('', null), 'dock');
  assert.equal(readPhoneHudLayout('?hud=fold', 'dock'), 'fold');
  assert.equal(readPhoneHudLayout('?hud=classic', null), 'classic');
  assert.equal(readPhoneHudLayout('', 'fold'), 'fold');
  assert.equal(readPhoneHudLayout('?hud=weird', 'classic'), 'classic');
  assert.equal(readPhoneHudLayout('?hud=weird', 'nope'), 'dock');
});
