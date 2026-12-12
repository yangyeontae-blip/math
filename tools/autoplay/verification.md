# 실제 확인 기록

- 로컬 브랜치: `finance-ghibli`, 시작 HEAD: `933a094392790a062a1cb9c7725c8218755dd27b`. 기존 미커밋 변경이 있는 사본에서 검사했다. 기존 변경 파일은 수정하지 않았다.
- `node node_modules/typescript/bin/tsc --noEmit`: 종료 코드 0.
- `node --import ./scripts/test-os-fallback.mjs --import tsx --test tests/*.test.ts tests/*.test.mjs`: **603/603 통과**, 실패·생략 0. 보호 동작 테스트 포함. 약 37.7초.
- `node --test tools/autoplay/selftest.mjs`: 시드 분리, 회계 일치, 실제 규칙 감사, 새 프로세스 리플레이, 변조 기록 거절, 래칫 악화 감지 검사. 3/3 통과.
- `node tools/autoplay/run.mjs --days 30 --bots all --accept-baseline`: 43.120초, 10개 실행의 리플레이 일치. 보고서 검토 후 알려진 문제를 기준선으로 등록했다.
- 기본 실행 `node tools/autoplay/run.mjs --days 30 --bots all`: 최종 `results.json`의 elapsedSeconds·ratchet·browser에서 재실행 수치를 확인한다.
- 실제 게임 Vite 시험 빌드: `.env`를 읽지 않고 `VITE_BROWSER_TEST=1`과 동일한 빌드 상수를 지정했다. `tools/autoplay/.work/browser/`에 빌드하고 로컬 preview를 새 Chrome 프로필에서 열었다. 실제 튜토리얼·연타·저장 복원 3개 검사 통과. 캡처 `.work/tutorial.png`도 직접 확인했다.
- 브라우저의 HTTP 외부 호출은 로컬 503 응답으로 대체하고 WebSocket은 연결 전에 닫았다. 의도적인 오프라인 콘솔 503은 별도 집계한다. 실제 서버·계정·사용자 저장소는 사용하지 않았다.

이 환경에는 `pnpm` 명령이 없어 타입 검사와 전체 테스트는 위 Node 등가 명령으로 실행했다. 게임 변경을 만들지 않았으므로 루트 `dist/`를 덮어쓰는 워커 패키징은 실행하지 않았다. Vite 빌드 산출물은 시험 폴더 안에만 생성했다. 배포 빌드 전체·실서버 동작·모바일 이동·30일 전체 화면 체류를 검증했다는 뜻은 아니다.

추가 파일은 모두 `tools/autoplay/` 아래다: `run.mjs`, `simulate.mjs`, `core.mjs`, `browser.mjs`, `selftest.mjs`, `seeds.json`, `.gitignore`, `README.md`, `verification.md`, `baseline.json`, `report.md`, `results.tsv`, `daily.tsv`, `results.json`, `browser-results.json`, `replays/*.json`. `.work/`는 격리된 임시 빌드와 검증 자료이며 Git에서 제외한다. 삭제·이동·커밋·푸시·배포는 하지 않았다.
