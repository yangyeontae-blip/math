# 베리숲 모험학교 작업 규칙

초등학교 3학년 수학 학습 RPG(TypeScript · Three.js · Vite). 사용자는 현직 교사이며 학생은 초3입니다.

## Protected behaviors (허락 없이 바꾸지 않기)
아래는 버그가 아니라 **의도된 설계**입니다. 개선·리뷰·리팩터링 중에도 사용자가 명시적으로 요청하기 전에는 바꾸지 마세요. 바꾸는 게 좋겠다 싶으면 수정하지 말고 "제안"으로 따로 적어 허락을 구하세요.
- 교사용 코드는 `teacher`입니다(`src/rules.ts`의 `TEACHER_CODE_HASH`는 이 코드의 SHA-256).
- 암호코드는 `teacher`, `hyperreal` 두 개만 남깁니다(운영자 기능 키 `yeontae0115`는 이 코드와 별개로 광장 서버가 확인합니다). `levelup`·`showmethemoney`·`greedisgood`·`star`·`level숫자`·`yeontae숫자` 같은 공개 코드는 선생님 결정(2026-12-18)으로 모두 없앴습니다. 저장 조작과 명예의 전당 도배의 길이었기 때문입니다. 다시 만들지 마세요.
- 오답·대련 중단에 손실이 없고, 몬스터 보상과 레벨업은 바로 저장됩니다.
- 저장 키 `berry-forest-save-v1`과 저장 파일 구조(version 18)는 마이그레이션 없이 바꾸지 마세요.
- 이 동작들은 `tests/protected-behavior.test.ts`가 고정합니다. 테스트를 고쳐서 통과시키지 마세요.

## 작업 방식
- "리뷰하고 개선해줘" 같은 넓은 요청에는 **먼저 번호 목록으로 제안만** 하고, 사용자가 고른 번호만 구현합니다. 동작이 바뀌는 항목은 따로 표시하세요.
- 변경 후에는 `pnpm exec tsc --noEmit`, `pnpm test`, `pnpm build`를 모두 통과시킨 뒤 끝났다고 보고하세요.
- 사용자가 눈으로 보는 변경은 빌드 결과를 브라우저에서 직접 열어 확인하고, 확인하지 못한 부분은 못 했다고 말하세요.

## 환경 (Windows · PowerShell · 한국어)
- 셸은 PowerShell(5.1)입니다. `&&` 대신 `;`를 쓰고, 파일은 UTF-8로 저장하세요(메모장 붙여넣기를 시키지 마세요).
- 경로가 길어지면 git이 실패합니다. 작업 복사본은 `C:\w\math`처럼 짧은 경로에 두세요.
- 이 PC에는 GitHub 로그인 정보가 없습니다. 푸시는 사용자가 PowerShell에서 `git push origin main`을 직접 실행합니다(로그인 창은 사용자가 조작). 로그인·토큰 입력을 대신하지 마세요.
- git `--amend` 같은 히스토리 변경은 쓰지 말고 새 커밋을 만드세요.

## 배포
- 게임(프런트): `main`에 푸시하면 GitHub Actions(`deploy-pages.yml`)가 타입체크·테스트·빌드 후 GitHub Pages에 배포합니다.
- 서버(`worker/index.js`: 랭킹·협동 보스·계정·커뮤니티·날씨, D1 `drizzle/`): 2026-11-18부터 Cloudflare Workers `berry-forest` → https://berry-forest.yangyeontae.workers.dev (ChatGPT Sites는 더 쓰지 않음). 게임이 보는 주소는 `.env.production`. 배포: PowerShell에서 `$env:NODE_OPTIONS='--use-system-ca'; pnpm build; npx wrangler deploy` (학교망 인증서 때문에 NODE_OPTIONS 필요). 새 테이블은 `npx wrangler d1 execute berry-forest-db --remote --file drizzle/<파일>.sql`. 비밀값은 `npx wrangler secret put <이름>`(ACCOUNT_PEPPER 설정됨, KMA_SERVICE_KEY 기상청 키).
- 인디스쿨 대표 주소(2026-11-24): https://berry-forest.yangyeontae.workers.dev — 같은 Worker가 `wrangler.jsonc`의 `assets`로 게임 화면(dist)도 보여 줍니다(server·.openai·promo.mp4는 build-worker.mjs가 만드는 `dist/.assetsignore`로 제외). GitHub Pages 주소는 끄지 않고 계속 같은 버전으로 유지합니다. **게임 화면을 바꾸면 main 푸시(GitHub Pages)와 함께 위 `npx wrangler deploy`도 꼭 해서 두 주소를 맞춥니다.** 기본 자동 저장은 주소마다 따로라 주소를 옮기면 계정 보관이나 저장 파일로 옮깁니다.
- 에듀집 등록 주소(2026-11-23): https://berry-forest-school.vercel.app — Vercel 프로젝트 `berry-forest-school`(GitHub 연결 없음, 정적 파일). 게임 화면을 바꾸면 GitHub Pages와 함께 이 주소도 다시 올립니다: 운영 빌드 후 `dist`에서 `server` 폴더를 뺀 내용을 `public/`에 담은 폴더에서 `npx vercel deploy --prod --yes`. 서버 허용 주소(worker/accounts.js·feedback.js·index.js, realtime/index.mjs, server/community.js)에 이 주소가 들어 있습니다.
- 서버가 옛 버전이어도 게임이 깨지지 않게 만드세요(클라이언트는 서버 오류를 "준비 중"으로 처리).

## 구조 빠른 안내
`src/rules.ts` 규칙·저장 검증 / `src/curriculum.ts` 단원 문제 / `src/world.ts` 3D 월드 / `src/main.ts` 화면·입력 / `src/boss.ts`·`report.ts`·`speech.ts`·`backup.ts` 보조 기능 / `worker/index.js` 서버. 자세한 내용은 README.md.