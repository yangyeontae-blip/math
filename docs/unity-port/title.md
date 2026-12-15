# 칭호 시스템 — 유니티 이식 기록 (2026-12-16)

웹판 기준 파일: `src/titles.ts`(데이터·계산), `src/title-view.ts`(칭호북), `src/title-banner.css`(띠 모양), `tests/title-bonus.test.ts`.

## 1. 기능 설명 (아이 입장)
1. 광장에서 캐릭터 머리 위·HUD 이름 아래에 장착한 칭호가 **장식 띠(등급별 틀) + 분류 메달 + 이름 글자**로 보인다.
2. 가방 → 칭호: **칭호북**이 열린다. 위에 모은 수(예 15/38)·진행 막대·모험가 명성 합계·장착 중 능력 요약.
3. 내 명찰 미리보기 → 분류 탭(전체·모험·수학·낚시·기부·계절·한정, 각 탭에 얻은 수/전체 수) → 카드 목록(얻은 것 먼저).
4. 카드를 누르면 아래 **설명창**: 등급 칩·메달·띠 미리보기·설명 글·얻는 방법(✔/🔒)·장착 효과·모험가 명성 → 「이 칭호 장착하기」 / 「장착 해제하기」 / 잠김이면 비활성. **보고 나서 장착**한다.
5. 새로 얻은 칭호는 카드에 NEW 표시, 칭호북을 처음 열 때 「새 칭호를 얻었어요!」 획득 연출(최대 3개 + 나머지 개수).
6. 칭호는 **장착한 하나만** 효과가 있다(겹쳐 쌓이지 않음). 조건이 사라지면(예: 뽀짝이 동행 해제) 자동 해제되고 안내 글이 뜬다.

## 2. 규칙·수치
### 2-1. 합산 상한 (한 칭호 기준, 코드에서 강제 clamp)
| 효과 | 최대 | 적용 위치 |
|---|---|---|
| 사냥 공격력 | +15% | huntingPower() |
| 사냥 베리 | +15% | huntingRewardFor(), 세계2 보상 |
| 학습 베리 | +3% | grantMathQuestionXp() |
| 경험치 | +3% | grantMathQuestionXp() |
| 이동 속도 | +2% | world.titleMoveSpeed |
| 낚시 희귀 확률 | +3%p | rollCard(random, bonus) |

- 효과 계산은 `titleBonus(save)` 한 곳. 칭호 없음 = 곱 1, 낚시 가산 0 → 예전 숫자와 같다.
- `donation-together`(함께 빛낸 숲)는 꾸미기 전용: 능력 0, 명성만.
- 확률형 과금 없음. 모두 조건 달성으로만 얻는다.
### 2-2. 등급 → 띠·색
| 등급 | 이름 | 띠 틀 | 글자색 | 비고 |
|---|---|---|---|---|
| common | 일반 | frame-common | #6a4a2a | 잎 장식 |
| rare | 희귀 | frame-rare | #8a3a30 | 꽃망울 |
| hero | 영웅 | frame-hero | #5d5a1c | 별빛/날개 |
| legend | 전설 | frame-legend | #7d4a0c | 금빛 왕관·빛이 천천히 도는 모션 |
| limited | 한정·계절 | frame-limited | #2f6f93 | 눈꽃·무지개 |
모션은 `settings.lowQuality` 또는 `prefers-reduced-motion`이면 정지.
### 2-3. 칭호 38종 (효과는 %, 공=사냥 공격력, 사베=사냥 베리, 학베=학습 베리, 경=경험치, 속=이동속도, 낚=낚시 희귀)
| id | 이름 | 분류 | 등급 | 메달 | 명성 | 얻는 조건 | 공 | 사베 | 학베 | 경 | 속 | 낚 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| donation-together | 함께 빛낸 숲 | donation | limited | donation | 600 | 기부함 3천만 달성 선물 받기 | - | - | - | - | - | - |
| donation-heart | 따뜻한 마음 | donation | common | donation | 150 | 작은 기부함에 베리 1번 이상 기부하기 | - | - | 1 | 1 | - | - |
| donation-angel | 숲의 나눔 천사 | donation | limited | donation | 520 | 작은 기부함에 누적 100,000베리 기부하기 | - | - | 2 | 2 | 1 | - |
| season-winter | 겨울 숲의 눈꽃 | season | limited | season | 450 | 겨울 눈꽃 축제 기간 방문 또는 겨울 기부 참여 | - | - | 2 | 2 | - | 1 |
| garden-keeper | 꽃밭의 정원사 | season | rare | level | 260 | 구름양 돌봄 목장 3종 구출 완료 | - | - | 1.5 | 1.5 | 1 | - |
| story-weaver | 이야기 숲의 기록자 | adventure | rare | adventure | 280 | 숲 이야기 3장 모두 완주하기 | - | - | 1.5 | 2 | 1 | - |
| level-50 | 베리의 숲 지킴이 | adventure | common | level | 160 | 레벨 50 달성 | 5 | 5 | 1 | 1 | - | - |
| level-100 | 베리의 숲 전설 | adventure | hero | level | 380 | 레벨 100 달성 | 10 | 10 | 2 | 2 | 1 | - |
| level-300 | 베리의 숲 신 | adventure | hero | limited | 580 | 레벨 300 달성 | 15 | 15 | 2.5 | 2 | 1 | - |
| level-500 | 베리의 숲 정령 | adventure | hero | limited | 720 | 레벨 500 달성 | 15 | 15 | 2.5 | 2.5 | 2 | - |
| level-1000 | 베리의 숲 회장 | adventure | legend | legend | 960 | 레벨 1,000 달성 | 15 | 15 | 3 | 3 | 2 | - |
| level-2000 | 베리의 숲 VIP | adventure | legend | legend | 1200 | 레벨 2,000 달성 | 15 | 15 | 3 | 3 | 2 | 2 |
| ppojjaki | 뽀짝이의 수호자 | limited | rare | pet | 480 | 귀염둥이 뽀짝이와 동행 중 | 5 | 5 | 2 | 2 | 2 | - |
| expedition-0 | 모험가 | adventure | common | adventure | 80 | 원정 0회 완수 | - | - | - | - | - | - |
| expedition-1 | 첫 발자국 | adventure | common | adventure | 120 | 원정 1회 완수 | 0.5 | 0.5 | 1 | - | - | - |
| expedition-2 | 숲길 길잡이 | adventure | common | adventure | 160 | 원정 3회 완수 | 1.5 | 1.5 | 1 | - | 1 | - |
| expedition-3 | 반짝임 수집가 | adventure | rare | adventure | 220 | 원정 5회 완수 | 2.5 | 2.5 | 1.5 | - | 1 | - |
| expedition-4 | 별사탕 해결사 | adventure | rare | adventure | 260 | 원정 7회 완수 | 3.5 | 3.5 | 1.5 | 1 | 1 | - |
| expedition-5 | 별빛 탐험가 | adventure | hero | adventure | 360 | 원정 10회 완수 | 5 | 5 | 2 | 1 | 1 | - |
| expedition-6 | 달빛 개척자 | adventure | hero | adventure | 420 | 원정 15회 완수 | 7.5 | 7.5 | 2 | 1 | 1 | - |
| expedition-7 | 해바라기 수호대 | adventure | hero | adventure | 480 | 원정 20회 완수 | 10 | 10 | 2.5 | 1 | 1 | - |
| expedition-8 | 베리의 숲 수호자 | adventure | hero | adventure | 620 | 원정 30회 완수 | 15 | 15 | 2.5 | 2 | 2 | - |
| expedition-9 | 두 숲의 전설 | adventure | hero | adventure | 740 | 원정 50회 완수 | 15 | 15 | 2.5 | 2 | 2 | - |
| expedition-10 | 영원한 별빛 영웅 | adventure | legend | legend | 1050 | 원정 100회 완수 | 15 | 15 | 3 | 3 | 2 | - |
| grade-1 | 1학년 수학 탐험가 | math | rare | math | 300 | 1학년 학습 졸업 보상 받기 | 5 | 5 | 2 | 3 | - | - |
| grade-2 | 2학년 수학 탐험가 | math | rare | math | 300 | 2학년 학습 졸업 보상 받기 | 5 | 5 | 2 | 3 | - | - |
| grade-3 | 3학년 수학 탐험가 | math | rare | math | 300 | 3학년 학습 졸업 보상 받기 | 5 | 5 | 2 | 3 | - | - |
| grade-4 | 4학년 수학 탐험가 | math | rare | math | 300 | 4학년 학습 졸업 보상 받기 | 5 | 5 | 2 | 3 | - | - |
| grade-5 | 5학년 수학 탐험가 | math | rare | math | 300 | 5학년 학습 졸업 보상 받기 | 5 | 5 | 2 | 3 | - | - |
| grade-6 | 6학년 수학 탐험가 | math | rare | math | 300 | 6학년 학습 졸업 보상 받기 | 5 | 5 | 2 | 3 | - | - |
| multiplication | 곱셈숲 탐험가 | math | rare | math | 240 | 곱셈숲 완수 | 5 | 5 | 1.5 | 2.5 | - | - |
| math-friend | 수학자의 벗 | math | hero | math | 680 | 수학자 카드 24장 모두 모으기 | 5 | 5 | 2.5 | 3 | - | 2.5 |
| fish-common | 연못 낚시꾼 | fishing | rare | fishing | 240 | 보통 수학자 카드 모두 모으고 보상 받기 | 5 | 5 | 1 | - | - | 1 |
| fish-rare | 반짝 물결 낚시꾼 | fishing | hero | fishing | 420 | 희귀 수학자 카드 모두 모으고 보상 받기 | 5 | 5 | 2 | - | - | 2 |
| fish-hero | 수학자 낚시 명인 | fishing | hero | fishing | 640 | 영웅 수학자 카드 모두 모으고 보상 받기 | 5 | 5 | 2.5 | 2 | - | 3 |
| rich-1m | 백만장자 | adventure | rare | wealth | 320 | 베리 1,000,000개 모으기 | 5 | 5 | 1.5 | - | - | - |
| rich-10m | 천만장자 | adventure | hero | wealth | 560 | 베리 10,000,000개 모으기 | 10 | 10 | 2 | - | 1 | - |
| rich-100m | 억만장자 | adventure | legend | wealth | 1000 | 베리 100,000,000개 모으기 | 15 | 15 | 3 | - | 2 | - |

모험가 명성 전체 합계 17,150. `limited` 탭 = category가 limited이거나 limited 플래그.
### 2-4. 얻는 조건 판정 (`titleAvailable`)
레벨형 `level>=N` / 원정형 `expedition.completed>=N` / 베리형 `berries>=N` / 학년형 `grade==N && 졸업보상 수령` / 기부형 gifts·given·donationClaims / 계절 `christmasActive||기부 이력` / 정원 `garden.rescued>=3` / 이야기 `story.completed>=3` / 낚시 tierClaimed·completed / 뽀짝이 `pet==20` / 곱셈숲 `multiplicationCompleted`. 운영자는 전부 열림.

## 3. 데이터 구조
저장 키(Save): `selectedTitleId: TitleId|null` (기존 키 그대로, v28 호환). `expedition.selectedTitle`은 원정 칭호 선택 시 같이 갱신(옛 호환).
새로 얻음 기록은 **Save와 별개** localStorage 키 `berry-forest-titles-seen-v1` = `{ [profileKey]: string[] }` (profileKey = profileId||nickname||'default'). 처음 열 때 지금 가진 것을 기준선으로 삼아 옛 칭호가 NEW로 쏟아지지 않게 한다.
```ts
type TitleGrade='common'|'rare'|'hero'|'legend'|'limited';
type TitleCategory='adventure'|'math'|'fishing'|'donation'|'season'|'limited';
type TitleMedalKey='adventure'|'level'|'math'|'fishing'|'donation'|'season'|'limited'|'wealth'|'pet'|'legend';
type TitleStatData={attackPct?:number;huntBerryPct?:number;berryPct?:number;xpPct?:number;speedPct?:number;fishRarePct?:number};
type TitleDefinition={id:TitleId;name:string;style:TitleStyle;icon:string;requirement:string;category:TitleCategory;rarity:TitleGrade;medal:TitleMedalKey;fame:number;flavor:string;stats:TitleStatData;limited?:boolean;level?:number;grade?:number;expeditions?:number;berries?:number};
```
```csharp
public enum TitleGrade { Common, Rare, Hero, Legend, Limited }
public enum TitleCategory { Adventure, Math, Fishing, Donation, Season, Limited }
[System.Serializable] public class TitleStatData { public float attackPct, huntBerryPct, berryPct, xpPct, speedPct, fishRarePct; }
[CreateAssetMenu] public class TitleDefinition : ScriptableObject {
  public string id, displayName, requirement, flavor; public TitleCategory category; public TitleGrade rarity;
  public string medalKey; public int fame; public TitleStatData stats; public bool limited;
  public int level, grade, expeditions; public long berries;   // 0 = 조건 없음
}
public struct TitleBonus { public float attack=1, huntBerries=1, berries=1, xp=1, moveSpeed=1, fishingRareBonus=0; public int fame; }
// SaveData: string selectedTitleId; seen 목록은 PlayerPrefs 또는 별도 파일(저장 본문과 분리)
```
계산: 각 pct를 상한으로 `clamp(0,cap)` 후 `1+pct`(낚시는 가산). 장착·획득 한 칭호만.

## 4. 화면 구성
- **띠(renderTitle)**: 높이 2.5em, 좌우 장식 폭 1.8~2.3em(border-image 9분할 → 가운데 종이만 글자 길이에 맞춰 늘어남), 왼쪽 메달 1.55em, 이름 글자 14px 굵게. 전설은 위로 .5em 띄움. 반짝임 ✦ 6개(`--spark`)가 궤도를 돈다.
- **칭호북 모달**(390×844 / 1280): 제목 → 진행 카드(모은 수/전체 · 명성 배지 · 진행 막대 · 장착 요약) → (새 칭호 연출 카드) → 명찰 미리보기 → 가로 스크롤 탭(메달22px+이름+수) → 카드 그리드(모바일 1열, PC 2열: 메달 56px+체크/잠금 표시 + 띠 + 조건 글; NEW·장착 중 뱃지; 잠김은 회색 실루엣) → 설명창 → 안내 글 → 가방으로.
- 상태: 선택 카드 aria-pressed, 장착 중 강조, 잠김 비활성 버튼, 탭 상태·선택 칭호는 화면에서만 기억(저장 안 함).
- 스샷: `screenshots/1216/title/{mobile,pc}-*.png`.

## 5. 그림·소리 자산
| 경로 | 크기 | 용도 |
|---|---|---|
| public/art/titles/frame-common.webp | 16 KB | 등급 띠 틀(글자·가운데 비움, 9분할 늘이기) |
| public/art/titles/frame-hero.webp | 22 KB | 등급 띠 틀(글자·가운데 비움, 9분할 늘이기) |
| public/art/titles/frame-legend.webp | 28 KB | 등급 띠 틀(글자·가운데 비움, 9분할 늘이기) |
| public/art/titles/frame-limited.webp | 20 KB | 등급 띠 틀(글자·가운데 비움, 9분할 늘이기) |
| public/art/titles/frame-rare.webp | 20 KB | 등급 띠 틀(글자·가운데 비움, 9분할 늘이기) |
| public/art/titles/medal-adventure.webp | 22 KB | 분류 메달 아이콘 |
| public/art/titles/medal-donation.webp | 20 KB | 분류 메달 아이콘 |
| public/art/titles/medal-fishing.webp | 20 KB | 분류 메달 아이콘 |
| public/art/titles/medal-legend.webp | 21 KB | 분류 메달 아이콘 |
| public/art/titles/medal-level.webp | 20 KB | 분류 메달 아이콘 |
| public/art/titles/medal-limited.webp | 21 KB | 분류 메달 아이콘 |
| public/art/titles/medal-math.webp | 19 KB | 분류 메달 아이콘 |
| public/art/titles/medal-pet.webp | 22 KB | 분류 메달 아이콘 |
| public/art/titles/medal-season.webp | 26 KB | 분류 메달 아이콘 |
| public/art/titles/medal-wealth.webp | 17 KB | 분류 메달 아이콘 |
그림 속 한글 없음(이름은 코드로 얹음). 소리: 이번 판에 새 효과음 없음 → 유니티에서 획득 연출 효과음·장착 소리 추가 권장.

## 6. 시험 사례 (`tests/title-bonus.test.ts`, 전체 752개 통과)
| 입력 | 기대 |
|---|---|
| 모든 칭호 | id 유일, 메달·틀 경로 규칙, 각 효과가 상한 이하, 모든 탭이 비어 있지 않음 |
| 칭호 미장착 | 학베·경·속 곱 1, 낚시 가산 0 |
| 레벨 100 + level-100 장착 → 레벨 10으로 내려감 | 효과 0(조건 사라지면 무효) |
| 학습 문제 보상, 장착 vs 미장착 | 베리·경험치 ≤ +3%(+올림 1) |
| 사냥 보상, 장착 vs 미장착 | 베리 ≤ +20% 이내 |
| rollTier 보너스 0 / 0.03 / 0.9 | 0.03이면 희귀가 조금 늘고(≤31/1000), 0.9는 0.03과 같음(상한) |
| 명성 | 얻은 칭호의 명성만 합산 |
| NEW 추적 | 기준선 후 0개 → 레벨 상승 시 새 칭호만 → 본 뒤 0개, Save 문자열 불변 |

## 7. 한계·유니티에서 다르게 할 점
- 띠는 CSS border-image 9분할 → 유니티는 9-slice Sprite(Image Type Sliced) + TMP 이름. 반짝임·빛 도는 모션은 Particle/Shader로.
- 얻는 조건은 현재 `titleAvailable`의 if 나열 → 유니티는 TitleDefinition에 조건 종류 enum + 값으로 데이터화.
- 낚시 희귀 보너스는 카드 뽑기 단계에만 적용(유료 요소 없음 유지).
- NEW 기록이 브라우저 localStorage라 기기를 바꾸면 초기화(옛 칭호가 새 기준선으로 처리돼 안전). 유니티는 서버 저장으로 옮기면 좋다.
- 38개 중 학년 6종은 같은 능력·같은 띠(학년이 서열처럼 보이지 않게 의도).
- 효과음·획득 연출은 최소(웹판 한계). 전설 모션은 저사양 설정이면 정지.
