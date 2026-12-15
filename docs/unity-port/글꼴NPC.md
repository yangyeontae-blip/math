# 유니티 이식 기록 — 글꼴 체계 + NPC 이름·말투 (2026-12-16)

웹판 기준 파일: `src/font-system.css`, `src/npc-lines.ts`, `src/bubble.ts`, `src/world.ts`(addEntity), `public/fonts/forest/`, `public/fonts/fairy/`.

## 1. 기능 설명 (아이 입장 흐름)
1. 시작 화면: 큰 제목("베리의 숲")은 굵은 디스플레이 글꼴, 설명 글은 둥근 본문체, 버튼은 둥근 고딕(주아).
2. 광장·상점거리를 걸으면 NPC 머리 위에 이름표가 뜬다. 가까이 가면 `E`(폰은 말 걸기 버튼)로 말풍선이 열린다.
3. 말풍선: 위쪽 이름표(NPC 이름, 둥근 고딕) + 손글씨 대사(한 글자씩 나타남). 한 번 누르면 전체 표시, 한 번 더 누르면 닫히고 원래 열리던 창(상점·공지 등)이 이어서 열린다.
4. 상점 창 제목은 NPC 이름이 들어간다(예: "단단이의 무기 상점").
5. HUD 숫자(레벨·베리·경험치)는 밑미체 숫자, 칭호 띠는 장식체, 사냥터 피해 숫자는 도트체.

## 2. 규칙·수치
### 2-1. 글꼴 역할표
| 역할 | 변수 | 글꼴(파일) | 크기·굵기 | 로드 방식 |
| --- | --- | --- | --- | --- |
| 로고·큰 제목·간판 | `--font-display`(=`--font-brand`) | Black Han Sans (`forest/blackhan.woff2`, 80,600B) | 본래 단일 굵기, 간판 캔버스 116px→최소 52px | 시작 화면 preload |
| 버튼·메뉴 | `--font-control` | Jua (`@fontsource/jua`) | 400 | 글자 묶음 지연 로드 |
| 본문·설명 | `--font-body` | Gowun Dodum (`forest/gowun.woff2`, 148,360B), 보조 Lotte Mart Dream | 본문 18px 이상 | 시작 화면 preload |
| NPC 대사 | `--font-npc` | 온글잎 의연체 (`forest/uiyeun-npc.woff2`, 107,296B, 대사 글자만) → 나눔손글씨 펜 → Jua | PC 28px, 폰(≤600px) 25px, 줄 높이 1.5 | 말풍선이 처음 열릴 때 |
| 편지·일기 종이 | `--font-note` | Nanum Pen Script | 22px(1.375rem) | 기존 유지 |
| 숫자 | `--font-num`, `--ph-num-font` | 온글잎 밑미체 숫자만 (`forest/meetme-num.woff2`, 4,700B, `unicode-range U+0020-007E,U+00D7,U+00F7,U+2212`) → SF Rounded 계열 | HUD 7~28px | 시작 직후 |
| 칭호 띠(`.chosen-title`,`.title-preview>strong`) | `--font-ribbon` | 학교안심 나들이 Bold (`fairy/HakgyoansimNadeuri-B.woff2`, 181,788B) | 14px 이상 | 칭호 보일 때 |
| 이름표·닉네임 | `--font-name` | Jua | 700 | — |
| 도트(사냥터 피해 숫자) | `--font-dot` | Galmuri11 (`fairy/Galmuri11.woff2`, 46,384B) | 캔버스 66px(치명타 라벨 26px) | `hunting-world.ts` 모듈 로드 때 미리 받음 |
- 새로 늘어난 글꼴 용량: 약 339KB(디스플레이 81K+본문 148K+대사 107K+숫자 5K) + 지연 로드 장식·도트 228KB. 메이플체 1.3MB preload는 제거해 첫 화면 전송량은 오히려 줄었다.
- 한 화면에 쓰는 글꼴은 제목(디스플레이)·본문·버튼(주아)이 기본 3종, 말풍선에서는 이름표(주아)·대사(의연체) 2종.
- 글자 18px 이상(본문), 대비 4.5:1 이상 유지(색은 기존 값).

### 2-2. NPC 이름표
| id | 새 이름 | 이름표(월드) | 역할 | 위치(x,z) |
| --- | --- | --- | --- | --- |
| guide | 연태쌤(유지) | 연태쌤 · 마을 안내 | 안내 | (0,3) |
| arena | 호두 | 호두 · 수학 시합 | 시합장 사회자 | 시합장 |
| hallGuide | 뽀짝이(유지) | 뽀짝이 · 명예의 전당 보기 | 순위 안내 | (-13.2,8.4) |
| weapon | 단단이 | 단단이 · 무기 가게 · 무기 고르기 | 무기 상인 | MARKET_SHOPS[0] |
| outfit | 고운이 | 고운이 · 의상 가게 … | 의상 | MARKET_SHOPS[1] |
| pet | 몽실이 | 몽실이 · 펫 가게 … | 펫 | MARKET_SHOPS[2] |
| ride | 바람이 | 바람이 · 탈것 가게 … | 탈것 | MARKET_SHOPS[3] |
| beauty | 꽃단이 | 꽃단이 · 스타일 살롱 … | 미용 | MARKET_SHOPS[4] |
| potion | 쑥이 | 쑥이 · 물약 가게 … | 물약 상인 | MARKET_SHOPS[5] |
| potionWorkshop | 방울이 | 방울이 · 물약 공방 | 공방 주인 | (-14.5,12.4) |
| storyFriend | 달래 | 달래 · 편지 친구 | 편지 이야기 친구 | (-4.2,-3) |
| (목장) | 보리 | 목장주인 보리 | 구름양 나누기 | 대사·창 제목에서만 등장 |
| 집 방문객 | 보리·고운이 | (강아지 단추와 함께) | 정원 구경 | `HOME_VISITORS` |
- 말풍선 이름표는 이름표 문자열을 `' · '`로 나눈 **첫 부분**만 보여 준다. 그래서 사람 이름이 맨 앞에 오게 정했다(`단단이 · 무기 가게 …`).
- 전체 옛→새 표와 말투는 `작업기록/2026-12-15/베리숲UI/NPC이름표.md`.

### 2-3. 대사 규칙(`GREETINGS`, `NIGHT_LINES`, `RAIN_LINES`, `CHRISTMAS_LINES`)
| 규칙 | 값 |
| --- | --- |
| 한 줄 길이 | 40자 이하(시험으로 검사) |
| NPC당 대사 수 | 3개 이상, 중복 없음 |
| 직전 말 반복 | 피함(`pickLine`의 `previous`) |
| 밤/비 대사 섞기 | 확률 0.3 (공지판·안내판·뽀짝이·우체통·기부함 제외) |
| 크리스마스 대사 | 행사 중 확률 0.4 |
| 말투 | 보리: 느긋한 "~예요/매에~", 단단이: 호탕한 "~다!", 고운이: 다정한 "~랍니다", 바람이: "슝!", 몽실이: "~몽", 쑥이: "~시게/~라네", 꽃단이: "어머/호호", 호두: "좋아!/한판" |

## 3. 데이터 구조
저장 데이터는 바뀌지 않았다(저장 v28 그대로, 이름은 화면 문자열이라 저장하지 않음). 무기 `강지후의 발바닥`·`나현이의 칼`은 **이름만** 바뀌었고 id(배열 번호)로 저장되므로 옛 저장이 그대로 열린다.
```ts
export type LineContext = { night?: boolean; rain?: boolean; christmas?: boolean };
export const GREETINGS: Record<string, string[]>;      // NPC id → 대사 목록
export const CHRISTMAS_LINES: Record<string, string[]>;
type Entity = { id: string; name: string; x: number; z: number; mesh: Group; label: HTMLDivElement }; // name = "이름 · 설명 · …"
```
C# 옮김:
```csharp
[Serializable] public class LineContext { public bool night, rain, christmas; }
[CreateAssetMenu] public class NpcLines : ScriptableObject {
  public string npcId;            // "weapon", "guide" …
  public string displayName;      // "단단이"
  public string role;             // "무기 가게"
  public string[] greetings;      // 3개 이상, 각 40자 이하
  public string[] christmas;
}
public class FontRoleTable : ScriptableObject {   // 역할 → TMP_FontAsset
  public TMP_FontAsset display, control, body, npc, note, num, ribbon, dot;
}
```

## 4. 화면 구성
- 말풍선(`.talk-bubble`): 화면 아래 중앙, PC 폭 약 560px/폰 `100vw-24px`, 폰에서는 하단 도크 위 132px. 구성: 위쪽 이름표 알약(초록 `#668c62` 계열, 18px, 주아) → 대사 영역(28/25px 의연체, 색 `#665e4e`) → 오른쪽 아래 ▼. 모서리 26px, 배경 `#fffdf0f5`, 얇은 테두리·부드러운 그림자.
- 상점 창 제목: "NPC이름의 ○○ 상점"(디스플레이 글꼴), 부제 일반 문장(본문체).
- 월드 이름표(`.entity-label`): 둥근 고딕, 가까운 NPC만 또렷.
- 유니티에서는 TextMeshPro 글꼴 에셋 8종을 만들고(`Window ▸ TextMeshPro ▸ Font Asset Creator`, 아틀라스 동적 모드, 한글 2,350자 정적 + 대사 글자), 역할 이름 그대로 `FontRoleTable`에 담는다.

## 5. 그림·소리 자산 목록
| 파일 | 크기 | 용도 |
| --- | --- | --- |
| `public/fonts/forest/blackhan.woff2` | 80,600B | 제목·간판 |
| `public/fonts/forest/gowun.woff2` | 148,360B | 본문 |
| `public/fonts/forest/uiyeun-npc.woff2` | 107,296B | NPC 대사(334글자) |
| `public/fonts/forest/meetme-num.woff2` | 4,700B | 숫자 |
| `public/fonts/fairy/HakgyoansimNadeuri-B.woff2` | 181,788B | 칭호 띠 |
| `public/fonts/fairy/Galmuri11.woff2` | 46,384B | 도트 피해 숫자 |
| 라이선스 | `forest/LICENSE-*.txt`, `fairy/*LICENSE*`, `fairy/Galmuri-OFL.txt` | 설정 창 저작권 안내·THIRD_PARTY_NOTICES.md |
- 유니티에는 원본 TTF(공용글꼴 폴더의 `라이브러리_1207`)를 쓰면 된다. 웹판 woff2는 부분 글꼴이라 유니티에 그대로 쓰지 않는다. 의연체·밑미체 TTF는 눈누 라이선스 문구를 다시 확인한다.
- 소리: 말풍선 글자 소리 `audio.talk(index)`(2글자마다) — 변경 없음.

## 6. 시험 사례
| 입력 | 기대 결과 |
| --- | --- |
| `tests/npc-lines.test.ts` 모든 NPC 대사 | 3개 이상·중복 없음·40자 이하 |
| 말풍선 `showBubble('단단이 · 무기 가게', …)` | 이름표에 "단단이"만 표시 |
| 무기 목록에서 `'단단이의 발바닥'` 검색 | 가격 3200·옛 저장의 같은 번호 무기가 그대로 열림 |
| `document.fonts` | 시작 화면 후 Berry Display·Berry Body 로드, 말풍선 후 Berry Hand, HUD 후 Berry Num, 사냥 후 Berry Dot |
| 옛 이름 grep(src·tests·e2e) | 0건 |

## 7. 웹판 한계·유니티에서 다르게 할 점
- 의연체 대사 글꼴은 **대사에 쓰인 334글자만** 들어 있다. 새 대사를 추가하면 `uiyeun-npc.woff2`를 다시 잘라야 하고, 빠진 글자는 나눔손글씨로 이어진다(유니티는 동적 아틀라스라 걱정 없음).
- 밑미체는 숫자·기호만 담아 한글은 다른 글꼴로 나온다.
- 캔버스 간판은 글꼴이 늦게 오면 한 번 다시 그린다(`document.fonts.load`). 유니티 TMP는 필요 없음.
- 말풍선 글자 크기는 웹판에서 손글씨 특성(작은 글꼴 몸집)을 보정해 28/25px로 키웠다. 유니티에서는 글꼴 에셋의 몸집을 보고 18pt 이상으로 맞춘다.
- 비밀상인·학교 선생님·은행/주식 직원은 아직 고유 이름이 없다(선생님이 정하면 `GREETINGS`와 이름표에 추가).
