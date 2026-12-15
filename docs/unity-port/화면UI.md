# 화면UI 유니티 이식 기록 (2026-12-16, 브랜치 feat/hud-art-1215)

## 1. 기능·흐름
- 첫 화면(광장): 왼쪽 위 레벨 카드(레벨 메달+이름+직업+현재 위치 잎 칩), 오른쪽 위 베리 현판, 왼쪽 아래 조이스틱, 오른쪽 아래 말 걸기·점프 메달, 맨 아래 독(가방·지도·모험·친구·대화·설정·더 보기).
- 독 버튼을 누르면 해당 창(모달)이 열림. 더 보기는 시야·화면 접기 등을 펼치고 '닫기'로 바뀜. 레벨 메달을 누르면 '내 성장' 시트.
- 지도 창: 허브 카드 3장(수학숲 모험·나의 집·상점거리) + '섬 전체 지도 보기' + 바로가기 칩.
- 모든 아이콘은 손그림 메달(크림 원판+주황 테두리). 글자·숫자는 코드로 얹음(그림 안에 글자 없음).

## 2. 규칙·수치
| 항목 | 값 |
|---|---|
| 독 높이 / 버튼 | 76px / 메달 약 44px + 이름 18px 안팎 |
| 레벨 메달 | 60px, 경험치 링 64px(-2px inset), 숫자는 코드 |
| 레벨 카드 | 최소 높이 68px, 최대 폭 min(63vw,248px) |
| 누르는 곳 | 최소 48px (루브릭 B3), 글자 18px 안팎 이상 |
| 눌렀을 때 | scale .92 → 튀어 오름(.18s bounce), 선택은 금빛 링 |
| 화면 정리 모드 | localStorage `berry-display-v1` {clean,view}; clean=true면 레벨 카드·위치 숨김 |

## 3. 데이터 구조
저장 구조 변경 없음(옛 저장 v28 호환). 읽기만 하는 값: state.level, state.berries, 현재 위치 이름, 설정(lowQuality).
```
class DisplayPref { public bool clean; public string view; }   // berry-display-v1
```

## 4. 화면 구성
- topbar(좌 8/우 8, 상단 안전영역+8): player-card(좌) / wallet(우)
- phone-dock: 하단 6px 여백, 7칸 균등, 크림 종이 판+나무 테두리+잎 장식
- touch-controls: 조이스틱(좌하), 말 걸기·점프(우하 메달 + 이름표)
- 모달: 크림 종이 바탕, 제목 띠(히어로 그림), 닫기 메달, 카드는 주황 테두리. `.nav-links/.nav-tabs` 칩은 크림 종이판.
- 지도 허브 카드: 왼쪽 52px 메달 + 제목 + 설명.

## 5. 자산 (public/art/hud2/, 256×256 투명 webp)
bag map adventure friends chat settings more talk jump attack skills berry level shop quest home — 용도는 파일명 그대로. 그 외 기존 public/art/mapbag/*, public/art/ui-icons/*(96px), public/art/ui-skin/kit2/close.webp 사용. 옛 public/art/hud/* 보존.

## 6. 시험 사례
- 입력: 신규 시작, 레벨 24·베리 12,450 → 기대: 레벨 카드에 24, 베리 현판 12,450, 이름 안 잘림.
- 지도 열기 → 허브 카드 3장에 모험·집·상점 메달이 보임(data-nav=explore/home/shops).
- 이전 메뉴 버튼 숨김 상태면 모달 맨 위 빈 막대가 없어야 함.
- 자동 시험: tsc, `pnpm test`(fail 0), `pnpm run build` 통과.

## 7. 한계·유니티에서 다르게
- 웹판은 CSS 배경 그림+DOM. 유니티는 UGUI/UI Toolkit 9-slice 스프라이트로 만들고 메달은 Image, 경험치 링은 Image.fillAmount(Radial360).
- 메달 그림은 256px 한 장 — 유니티에서는 스프라이트 아틀라스로 묶고 해상도별 2x 준비.
- 가로 화면에서 독 7칸 폭이 좁아지므로 유니티에선 Safe Area+Layout Group 사용.
- 헤드리스 소프트웨어 렌더라 '화면이 느려졌어요' 안내가 뜰 수 있음(실기기 아님).
