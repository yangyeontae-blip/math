// 기존 시험이 실제 시각(버닝타임 여부)에 흔들리지 않게 경험치 2배를 꺼 두어요. 버닝 규칙은 tests/burning.test.ts가 직접 시험해요.
import {forceBurningForTests} from '../src/burning.ts';
forceBurningForTests(false);
