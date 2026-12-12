# 자동 놀이 시험단

```powershell
node tools/autoplay/run.mjs --days 30 --bots all
```

로컬 규칙 모듈로 30일을 가속하고, 별도 Chrome에서 시험 빌드의 실제 튜토리얼·버튼 연타·저장 복원을 확인한다. 기존 `node_modules`를 사용하며 추가 설치·강화학습·클라우드는 필요 없다. Playwright Chromium이 없으면 설치된 Chrome을 사용한다. 출력은 이 폴더에만 쓴다. Vite는 `.env`를 읽지 않으며 브라우저 HTTP·WebSocket은 로컬 외의 통신을 차단한다. 게임의 규칙·저장 구조는 바꾸지 않는다.

- `report.md`: 수치, 상위 5개 검토 항목, 검사 한계
- `results.tsv`: 헤더 + 전체 실행 요약 1행(JSON 열에 모든 봇 포함)
- `daily.tsv`: 시드·봇·날짜별 지갑 유입/유출, 수입/지출, 저금 이체, 부탁 완료
- `results.json`: 구매 가능일과 실제 구매일, 감사·정체·리플레이 결과
- `replays/*.json`: 행동과 입력, 가상 시각, 결과, 전후 전체 상태 SHA-256
- `browser-results.json`: 실제 화면 검사와 콘솔 오류(의도적으로 주입한 오프라인 오류 별도)
- `baseline.json`: 첫 검토 실행의 래칫 기준선. 이후 자동 갱신하지 않음
- `.work/`: 격리 빌드·시험 스냅샷·화면 증거. Git 제외

봇은 `diligent,careless,collector,breaker,novice`. 기본 학년은 3이며 `--grade 1..6`을 지원한다. 성실형은 90%, 대충형은 20%의 고정 정답 스케줄을 사용한다. 수집형은 주스·탐정과 구매만, 초보형은 튜토리얼 이후 의도적으로 대기한다. 버그 찾기형의 감사는 별도 복제 저장에서 실행하므로 정상 경제 기록에 감사 이득이 섞이지 않는다.

`seeds.json`의 tuning에서만 정책을 조정하고 locked는 최종 확인에만 쓴다. 시드는 처음부터 고정하며 성적에 따라 고르거나 바꾸지 않는다. 규칙 내부 난수·UUID·현재 시각도 고정하고, 모듈 전역 상태가 섞이지 않게 봇마다 새 프로세스로 실행한다.

```powershell
node tools/autoplay/run.mjs --days 30 --bots all --split tuning --no-browser
node tools/autoplay/run.mjs --replay tools/autoplay/replays/tuning-8613d70f-diligent-g3.json
node --test tools/autoplay/selftest.mjs
```

리플레이 파일명은 실제 `replays/` 목록 또는 보고서에서 확인한다. `--replay`는 정책을 재실행하지 않고 기록된 행동을 재생한다. 단계별 상태·반환값·오류와 최종 저장 전체가 같아야 성공한다. 원본 게임 소스가 달라지면 재생을 거절한다.

보고서를 검토한 실행에 `--accept-baseline`을 붙이면 래칫 기준선을 등록한다. 이후 동일 조건에서 오류·감사 플래그·감사별 이득·의도하지 않은 정체가 늘면 종료 코드 2다. 기준선은 알려진 문제의 현 상태를 고정하며 안전 인증을 의미하지 않는다. 커버리지가 다른 짧은 시험은 전체 기준선과 비교 시 실패할 수 있다.

30일 화면 전체와 모바일 조작을 자동 검증하는 도구는 아니다. 화면 장기 체류는 규칙의 논리 화면과 가상 활동 시간으로 측정하며, 실제 UI 검사는 따로 표시한다. 보스 응답·저장 용량 오류는 로컬 fixture다. 임의 목표 ID·날짜 감사는 모듈 경계에서만 재현한 위험이며 일반 화면의 공격 경로로 단정하지 않는다.
