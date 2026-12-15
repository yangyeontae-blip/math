# 숲속 주식 거래소 — 막대 그래프 · 원인 풀이 (stock-art, 2026-12-16)

웹판 기준 파일: `worker/market.js`(시세·원인 기록), `src/market-news.ts`(원인 문구), `src/stock-market.ts`(타입·검증·거래), `src/stock-days.ts`(일별 막대 계산), `src/stock-market-view.ts` + `src/stock-market.css`(화면), 시험 `tests/stock-days.test.ts`, `e2e/stock-art.spec.mjs`.

## 1. 기능 설명 (아이 입장 흐름)
1. 마을에서 숲속 주식 거래소를 연다 → 위에 "지금 쓸 수 있는 베리 / 가진 주식을 지금 모두 팔면" 두 카드.
2. **가게 고르기**: 큰 마스코트 그림 카드 3장(숲속 빵집=곰 제빵사, 무지개 꽃가게=토끼 꽃집 주인, 별빛 모험용품점=여우 탐험가). 카드마다 오늘 1주 값과 어제 대비 ▲▼＝.
3. **가격 막대 그래프**(기본 7일, 탭 `7일 · 14일 · 30일`): 하루에 막대 하나(그날 마지막 값). 막대 위에서 아래로: 전날 대비 변화(`▲ +12` / `▼ -4` / `=`) → 가격 숫자 → 막대 → 날짜 라벨(`오늘 / 어제 / 그제 / 3일 전 …`).
   - 오른 날 **빨강 ▲**, 내린 날 **파랑 ▼**, 같은 날 **회색 ＝** (색 + 모양 둘 다, 색맹 대응).
   - 내가 이 가게 주식을 갖고 있으면 **갈색 점선 하나**가 평균 매입가 높이에 가로로 그려지고 아래에 "점선은 내가 산 값(평균 N베리)"이 적힌다.
   - 14일·30일은 옆으로 밀어서 본다(열이 40px 미만으로 좁아지지 않는다). 기록이 모자라면 "아직 기록이 쌓이는 중이에요."
4. **막대를 누르면** 아래에 말풍선 카드: 제목(`어제 · 92베리 · 전날보다 2베리 내렸어요 ▼`) → 그날 아침 9시/낮 1시 각각의 소식 제목 + 한 줄 원인 → "계산한 까닭" → "이렇게 해 봐요"(학습 한 줄). 누르기 전엔 "막대 하나를 눌러 보세요" 안내.
5. 아래에 거래 창(같은 톤): 가지고 있는 주식, 살 때 쓴 베리, 지금 전부 팔면 손익, 몇 주 살까(−/＋, 1·5·10주 빠른 버튼), "지금 내 베리로 최대 N주까지 살 수 있어요 / 이만큼 팔면 이익·손해 N베리", 확인 창 → 사기·팔기.
6. 깜빡임·대박 연출·확률 표시 없음. 가게별 값 범위만 알려 준다(빵집 90~110 등).

## 2. 규칙·수치
### 시세 모델 (서버 결정적, 한국 시각 매일 9시·13시 = 하루 2슬롯)
| 가게 | 범위 | 한 슬롯 변동 | 비고 |
|---|---|---|---|
| 0 숲속 빵집 | 90~110 | −2~+2 균등 | 원인 코드 `steady` |
| 1 무지개 꽃가게 | 70~130 | 직전 값 ≥128: −1~−3 (`rest`) / 아니면 78%: +1~+3 (`grow`), 22%: −1~−2 (`dip`) | |
| 2 별빛 모험용품점 | 40~160 | 방향 × (6~15), 방향은 3~6슬롯 유지(`trend`), 값 ≥148이면 내림·≤52이면 오름으로 강제 전환(`turn`) | |
- 모든 가게: 범위 끝에서 잘려 변동이 계산값과 다르면 원인 코드는 `limit`. 첫 슬롯(2026-12-01 13:00 기준 직후)은 전부 100, 코드 `start`.
- 원인 기록은 **난수를 더 쓰지 않는다**(가격이 예전과 똑같이 나온다). 소식 문구 변형 `v`(0~99)만 슬롯마다 같이 저장.
- 서버는 최근 **63슬롯**(KEEP=62 + 현재)까지 `slots`로 내려준다. `history`(14슬롯)·`paper`는 그대로.
### 원인 코드 → 아이 문구 (`reasonText(shop, code, change)`)
| 코드 | 가게 | 한 줄 원인(오름/내림) | 계산한 까닭 | 학습 한 줄 |
|---|---|---|---|---|
| start | 전체 | 가게가 문을 열고 처음 값을 정한 날 | 처음 값은 모두 100베리 | 소식을 읽고 왜 바뀌었는지 생각 |
| steady | 빵집 | 단골이 늘어 잘 팔렸어요 / 손님이 줄어 덜 팔렸어요 | 단골 수가 조금 바뀜, 최대 2베리 | 서두르지 않고 기다리기 |
| grow·dip | 꽃가게 | 꽃밭이 자라 손님이 늘었어요 / 모종 돌보느라 판매가 줄었어요 | 꽃 사는 손님이 늘 때가 많아 오르는 날이 더 잦음 | 소식 읽기 |
| rest | 꽃가게 | 꽃값이 많이 올라 쉬어 가요 | 128베리 이상이면 값을 조금 내림 | 높을 때 욕심내지 않기 |
| trend | 모험점 | 탐험이 잘 풀려 주문이 늘었어요 / 어려워서 줄었어요 | 같은 쪽으로 3~6번 이어서 크게 움직임 | 나누어 사기(분산) |
| turn | 모험점 | 너무 낮아 다시 오르기 / 너무 높아 내려가기 | 148 이상 내림, 52 이하 오름 | 나누어 사기 |
| limit | 전체 | 가게 값이 가장 높거나 낮은 값 근처에 닿음 | 가게마다 범위가 정해져 있음 | 여러 가게에 나누어 담기 |
- 원인 문구는 위 모델 규칙과 1:1 대응(거짓 원인 금지). 시험이 매 슬롯 코드와 실제 가격 이동의 일치를 검사한다.
### 막대(일별) 계산 `dayBars(quote, shop, range)`
- 하루 = 한국 시각 날짜. 하루 막대 값 = 그날 **마지막 슬롯**의 가격. `change` = 어제 막대 값과의 차이(어제 막대가 없으면 `null` → "첫날").
- `range` ∈ {7, 14, 30}, 오래된 날부터 순서대로, 마지막이 오늘. 오늘 슬롯이 아직 없으면 `serverTime` 기준으로 현재가를 오늘 막대로 추가.
- 막대 높이(px) = `14 + (가격−min)/(max−min) × 86` (가게마다 자기 범위로 정규화 → 빵집도 일직선이 되지 않음). 막대 한 칸 폭 최소 40px, 높이 터치 영역 ≥ 48px, 글자 ≥ 18px.
- 날짜 라벨: 0=오늘, 1=어제, 2=그제, n≥3=`n일 전`.
- 방향 색: rise=빨강 ▲, fall=파랑 ▼, flat/첫날=회색 ＝.
- 평균 매입가 = `round(cost / quantity)` (보유 수량 0이면 점선 없음).
### 거래 (기존 규칙 유지)
| 항목 | 값 |
|---|---|
| 1회 수량 | 1~25,000 정수 |
| 사기 | 필요 베리 = 가격×수량 ≤ 보유 베리, 사는 데 쓴 베리 누계(cost 합) ≤ 1,000,000 |
| 팔기 | 수량 ≤ 보유, 원가 = 전량이면 cost 전체, 아니면 `floor(cost×수량/보유)` |
| 가격 재확인 | 확인 누르면 서버 시세를 다시 받아 슬롯이 바뀌었으면 거래 취소 후 새 가격 안내 |
| 안전 | 가격 갱신은 9시·13시만, 가격 모양(확률 강조·깜빡임) 없음 |

## 3. 데이터 구조
저장(`berry-forest-save-v1`)은 **바뀌지 않았다**(옛 저장 v28 등 그대로 열림). 원인 기록은 서버 응답에만 있다.
```ts
type MarketSave = { holdings: { quantity: number; cost: number }[]; realized: number };   // 길이 3
type ReasonCode = 'start'|'steady'|'rest'|'grow'|'dip'|'trend'|'turn'|'limit';
type MarketSlot = { at: number /*epoch ms*/; prices: number[] /*3*/; why?: ReasonCode[] /*3*/; v?: number[] /*3, 0~99*/ };
type MarketQuote = { slot: number; serverTime?: number; nextAt: number; prices: number[]; news?: ShopNews[];
                     history: MarketHistory[] /*≤14*/; slots?: MarketSlot[] /*≤64, 옛 서버는 없음*/; paper?: {...} };
type DayBar = { day: number; at: number; price: number; prev: number|null; change: number|null; slots: SlotStory[] };
type SlotStory = { at: number; when: '아침'|'낮'; change: number; price: number; news: ShopNews; reason: ReasonText|null };
type ReasonText = { cause: string; basis: string; lesson: string };
```
```csharp
public enum ReasonCode { Start, Steady, Rest, Grow, Dip, Trend, Turn, Limit }
[Serializable] public class MarketSlot { public long at; public int[] prices = new int[3]; public ReasonCode[] why; public int[] v; }   // why/v 는 null 허용
[Serializable] public class MarketQuote { public int slot; public long serverTime; public long nextAt; public int[] prices; public MarketSlot[] slots; /* history 14, paper 생략 가능 */ }
public class DayBar { public int day; public long at; public int price; public int? prev; public int? change; public List<SlotStory> slots; }
public class SlotStory { public long at; public string when; public int change; public int price; public ShopNews news; public ReasonText reason; /* null이면 대체 문구 */ }
public struct ReasonText { public string cause, basis, lesson; }
```
검증(`validSlots`): 배열 길이 ≤64, 각 슬롯 `at` 정수·`prices` 3개 정수가 가게 범위 안, `why`가 있으면 길이 3이고 모두 허용 코드, `v`가 있으면 길이 3 정수. 하나라도 어긋나면 `validQuote` 전체가 거짓(가격을 믿지 않음).
옛 응답(slots 없음): `history` 14슬롯으로 막대를 그리되 원인은 `FALLBACK_REASON` = "그날 소식이 없었어요. 보통 움직임이에요." / "이 날은 이유를 따로 적어 두지 않았어요." / "값은 매일 조금씩 오르내려요…".

## 4. 화면 구성 (390×844 폰 기준, 웹은 CSS 변수 기준)
| 요소 | 크기·위치·상태 |
|---|---|
| 머리 그림 + 두 지갑 카드 | 위쪽, 한 줄 한 카드(폰) / 두 카드 나란히(데스크톱) |
| 가게 카드 3장 | 마스코트 정사각 그림(폰 가로 약 88px, 카드 안 왼쪽) + 이름·오늘 값·어제 대비. 선택됨=초록 테두리, `aria-pressed` |
| 막대 그래프 | 제목 + 기간 탭 3개(높이 ≥48). 열 `minmax(40px,1fr)`, 막대 트랙 최소 160px, 변화 줄·가격(20px bold)·라벨 18px. 선택된 막대=밝은 바탕+초록 3px 테두리. 가로 스크롤(14·30일), 열릴 때 오른쪽 끝(오늘)으로 스크롤 |
| 평균 매입가 점선 | 트랙 위에 절대 위치, 3px 갈색 점선, 막대 위로 겹침 |
| 원인 말풍선 | 둥근 카드(왼쪽 아래 꼬리 모양 모서리), 테두리 색=그날 방향색, 마스코트 64px + 제목, 슬롯별 소프트 색 블록, 아래 `계산한 까닭`·`이렇게 해 봐요` |
| 거래 창 | 가진 주식·쓴 베리·전체 매도 손익, 수량 스테퍼, 최대 구매 수·예상 손익 문장, 확인 박스 |
- 상태: 첫날(막대 1개, "첫날", 눌러도 시작 안내), 로딩("오늘 주식 값을 보고 있어요…"), 오류(보유 요약만 표시), 거래 중 모든 버튼 비활성.

## 5. 그림·소리 자산
| 파일 | 크기 | 용도 |
|---|---|---|
| `public/art/stock-market/bakery-mascot-v1.webp` | 512×512 | 곰 제빵사 마스코트(가게 카드·원인 카드) |
| `public/art/stock-market/flowers-mascot-v1.webp` | 512×512 | 토끼 꽃집 주인 |
| `public/art/stock-market/adventure-mascot-v1.webp` | 512×512 | 여우 탐험가(12/16 새로 뽑음, 이전 가게 풍경은 교체) |
| `public/art/stock-market/*-v1.webp` (가게 풍경) | 768×512 | 옛 가게 그림, 현재 카드엔 미사용 |
- 생성: 구글 크레딧 Vertex `gemini-2.5-flash-image`(지역 돌리기), 꽃가게 마스코트를 화풍 참고로 붙여 같은 수채·가는 갈색 선·크림 종이 바탕. 그림 속 글자 없음.
- 소리 없음(주식 화면 전용 효과음은 만들지 않음, 기존 UI 클릭음만).

## 6. 시험 사례 (`tests/stock-days.test.ts`, 7개 모두 통과)
| 입력 | 기대 |
|---|---|
| 개장 후 40일째 시세, 같은 비밀값 두 번 | `slots` 63개, 서로 동일, 마지막 슬롯 가격=현재가, 모든 `why`가 3개·허용 코드, `history`와 겹치는 슬롯 가격 일치 |
| 28일째 모든 슬롯 | 빵집 변동 ≤2, `rest`면 직전≥128이고 내림, `grow`면 오름, `dip`이면 내림, `turn`이면 반대 방향, `trend`면 변동≥6, `limit`이면 값이 범위 끝 |
| 가게 0·1·2, 범위 7·14·30 | 막대 7·14·30개, 마지막 막대 가격=현재가, 날짜 연속, 오늘 막대 슬롯 1~2개 |
| 라벨 [0,1,2,3,10] | `오늘, 어제, 그제, 3일 전, 10일 전`; 방향 [1,−1,0,null] → rise, fall, flat, flat |
| 개장 2시간 뒤 | 막대 ≤1개, `change`=null, 가격 100 |
| `slots` 삭제한 옛 응답 | 막대 7~8개(14슬롯), 모든 원인 null → 대체 문구에 "소식이 없었어요"·"보통 움직임" |
| 잘못된 `why`·범위 밖 가격·슬롯 65개 | `validQuote` 거짓 |
| 모든 가게×코드×변화(−5,0,5) | 원인 60자 이하, 오름·내림 문구가 다름 |
e2e(`e2e/stock-art.spec.mjs`, 데스크톱+폰 6개): 마스코트 3장 로딩, 가로 넘침 없음, 막대 7개·라벨 `오늘/어제/그제`, 막대 높이≥48, 점선 표시, 막대 클릭→원인 카드, 14·30일 개수, 첫날 화면, 최대 구매 문장.

## 7. 웹판의 한계 · 유니티에서 다르게 할 점
- 서버 시세는 슬롯을 처음부터 다시 계산(상태 저장 없음, 개장일부터 반복). 유니티 서버가 DB를 쓰면 슬롯을 저장해 두고 `why`·`v`도 같이 저장하면 된다(계산량↓, 값은 같게 유지하려면 현재 난수식을 그대로 이식).
- 30일 이상 기록은 개장 후 30일이 지나야 가득 찬다(그전엔 있는 만큼만 표시).
- 웹은 DOM 버튼 막대, 유니티는 UI Toolkit/uGUI 가로 스크롤뷰 + 막대 프리팹 풀링 권장. ▲▼ 글자는 폰트 대신 스프라이트 아이콘으로 바꿔도 되지만 색+모양 이중 표기는 유지.
- 점선은 `LineRenderer`/UI 점선 스프라이트로. 접근성 라벨(`aria-label`)은 유니티 접근성 노드로 옮긴다.
- 원인 문구는 코드값 → 문장 표(위 2절)만 옮기면 되고, 소식 제목은 `shopNews(shop, change, price, v)`의 가게×(오름/내림/같음) 문구 풀에서 `v % 풀크기`로 고른다.
