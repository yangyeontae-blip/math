// 광장 연못 진짜 물고기 낚시 · 농수산물 가게. 낚시는 공짜, 하루 낚시 횟수와 상인이 사는 양에 상한이 있어요.
// 확률은 모두 화면에 보여 주고, 돈을 내서 뽑는 요소는 없어요(베리는 상인에게 판 값으로만 늘어요).
import type { Save } from './rules';
import type { FishingState } from './fishing';

export type FishTier = 'common' | 'uncommon' | 'rare' | 'legend';
export type Season = 'spring' | 'summer' | 'autumn' | 'winter';
export type DayPart = 'morning' | 'day' | 'dusk' | 'night';
export type Fish = {
  id: string; name: string; tier: FishTier; minCm: number; maxCm: number; basePrice: number; weight: number;
  seasons: readonly Season[]; parts: readonly DayPart[]; hint: string; story: string;
};
export type FishCatch = { id: string; cm: number };
export type FishBookEntry = { n: number; maxCm: number };
/** 저장 위치: save.fishing.pond. 없으면 빈 연못으로 시작해서 옛 저장(v28 이하)도 그대로 열려요. */
export type PondState = { day: string; casts: number; sold: number; earned: number; quiz: boolean; bag: FishCatch[]; book: Record<string, FishBookEntry>; total: number };

export const POND_DAILY_CASTS = 30;
export const BAG_LIMIT = 30;
export const SELL_DAILY_LIMIT = 12;
export const QUIZ_BONUS = 20;
export const ALL_SEASONS: readonly Season[] = ['spring', 'summer', 'autumn', 'winter'];
export const ALL_PARTS: readonly DayPart[] = ['morning', 'day', 'dusk', 'night'];
export const SEASON_NAME: Record<Season, string> = { spring: '봄', summer: '여름', autumn: '가을', winter: '겨울' };
export const PART_NAME: Record<DayPart, string> = { morning: '아침', day: '낮', dusk: '저녁', night: '밤' };
/** 등급별 입질 뒤 당기기 제한 시간(ms). 큰 물고기일수록 타이밍이 빡빡해요. */
export const TIER_INFO: Record<FishTier, { name: string; color: string; windowMs: number; star: number }> = {
  common: { name: '보통', color: '#6d7a63', windowMs: 1500, star: 1 },
  uncommon: { name: '특별', color: '#2f8f7a', windowMs: 1250, star: 2 },
  rare: { name: '희귀', color: '#2f6fb0', windowMs: 1000, star: 3 },
  legend: { name: '전설', color: '#b07a12', windowMs: 800, star: 5 },
};
/** 대어 기준: 최대 크기의 85% 이상이면 값이 1.25배 올라요. */
export const BIG_CATCH_RATIO = 0.85;
export const BIG_CATCH_BONUS = 1.25;
export const WAIT_MIN_MS = 1500;
export const WAIT_MAX_MS = 4500;

const A = ALL_SEASONS, P = ALL_PARTS;
export const FISH: readonly Fish[] = [
  { id: 'minnow', name: '송사리', tier: 'common', minCm: 3, maxCm: 7, basePrice: 10, weight: 22, seasons: ['spring', 'summer', 'autumn'], parts: ['morning', 'day'], hint: '햇볕이 따뜻한 낮에 떼로 다녀요.', story: '눈이 머리 위쪽에 있어 물 위를 잘 봐요. 연못 가장자리 얕은 곳을 좋아해요.' },
  { id: 'crucian', name: '붕어', tier: 'common', minCm: 12, maxCm: 28, basePrice: 25, weight: 30, seasons: A, parts: P, hint: '언제나 연못에 사는 든든한 친구예요.', story: '우리나라 연못과 강 어디에나 사는 민물고기예요. 진흙 속 먹이를 찾아 먹어요.' },
  { id: 'loach', name: '미꾸라지', tier: 'common', minCm: 10, maxCm: 25, basePrice: 20, weight: 18, seasons: A, parts: ['dusk', 'night'], hint: '사철 어둑해지면 진흙 밖으로 나와요.', story: '수염으로 먹이를 더듬고, 공기가 적으면 물 위로 올라와 숨을 쉬어요.' },
  { id: 'carp', name: '잉어', tier: 'uncommon', minCm: 30, maxCm: 70, basePrice: 60, weight: 16, seasons: A, parts: ['morning', 'day', 'dusk'], hint: '크고 힘이 세서 당기는 맛이 있어요.', story: '오래 사는 큰 물고기예요. 연못 바닥을 휘저으며 먹이를 찾아요.' },
  { id: 'goldfish', name: '금붕어', tier: 'uncommon', minCm: 8, maxCm: 20, basePrice: 40, weight: 12, seasons: ['spring', 'summer'], parts: ['morning', 'day'], hint: '봄·여름 낮에 반짝이는 모습을 볼 수 있어요.', story: '붕어를 오래 길들여 예쁜 색과 지느러미를 갖게 된 물고기예요.' },
  { id: 'catfish', name: '메기', tier: 'uncommon', minCm: 25, maxCm: 60, basePrice: 70, weight: 12, seasons: ['spring', 'summer', 'autumn'], parts: ['dusk', 'night'], hint: '봄~가을 저녁과 밤의 어두운 물속이 좋아요.', story: '긴 수염으로 어둠 속에서도 먹이를 찾아요. 비 오기 전에 날뛴다는 이야기가 있어요.' },
  { id: 'trout', name: '무지개송어', tier: 'rare', minCm: 25, maxCm: 50, basePrice: 150, weight: 8, seasons: ['autumn', 'winter', 'spring'], parts: ['morning', 'night'], hint: '시원한 계절 이른 아침이나 밤에 나타나요.', story: '몸 옆의 분홍 줄무늬가 무지개 같아요. 맑고 차가운 물을 좋아해요.' },
  { id: 'snakehead', name: '가물치', tier: 'rare', minCm: 40, maxCm: 90, basePrice: 220, weight: 6, seasons: ['summer'], parts: ['night', 'dusk'], hint: '한여름 밤에 조심조심 나타나요.', story: '공기 호흡도 할 수 있는 튼튼한 물고기예요. 연못의 왕처럼 힘이 세요.' },
  { id: 'koi', name: '비단잉어', tier: 'rare', minCm: 35, maxCm: 80, basePrice: 250, weight: 5, seasons: ['spring', 'autumn', 'winter'], parts: ['day', 'dusk'], hint: '여름만 빼고 낮과 저녁에 꽃무늬 몸이 보여요.', story: '잉어 가운데 색이 아름답게 자란 것을 비단잉어라고 불러요.' },
  { id: 'goldencarp', name: '황금잉어', tier: 'legend', minCm: 40, maxCm: 70, basePrice: 800, weight: 1, seasons: A, parts: ['morning', 'dusk'], hint: '해가 뜰 때나 질 때, 아주 가끔만 보여요.', story: '온몸이 황금빛으로 빛나는 연못의 전설이에요. 만나면 하루 종일 기분이 좋아져요.' },
  // 12/18 선생님: "낚시 물고기 더 다양하게" — 14종 더해 24종(흔함 5 · 특별 4 · 희귀 3 · 전설 2).
  { id: 'pale', name: '피라미', tier: 'common', minCm: 8, maxCm: 15, basePrice: 15, weight: 20, seasons: ['spring', 'summer', 'autumn'], parts: ['morning', 'day'], hint: '봄~가을 아침과 낮에 떼 지어 헤엄쳐요.', story: '맑은 냇물에 떼 지어 살아요. 여름이 되면 수컷 몸이 분홍빛과 푸른빛으로 알록달록 물들어요.' },
  { id: 'topmouth', name: '참붕어', tier: 'common', minCm: 5, maxCm: 10, basePrice: 12, weight: 16, seasons: A, parts: ['morning', 'day', 'dusk'], hint: '사철 밤만 빼면 물가 풀숲에서 만나요.', story: '이름은 붕어지만 몸이 작고 날씬해요. 입이 위쪽을 보고 있고, 수컷이 알을 지켜요.' },
  { id: 'gudgeon', name: '모래무지', tier: 'common', minCm: 10, maxCm: 20, basePrice: 22, weight: 14, seasons: ['spring', 'summer', 'autumn'], parts: ['day', 'dusk'], hint: '봄~가을 낮과 저녁, 모래 바닥을 살펴봐요.', story: '모래 속에 몸을 묻고 숨어요. 모래를 입에 넣었다 뱉으며 그 속의 먹이만 골라 먹어요.' },
  { id: 'bluegill', name: '블루길', tier: 'common', minCm: 10, maxCm: 22, basePrice: 18, weight: 14, seasons: ['spring', 'summer', 'autumn'], parts: ['day', 'dusk'], hint: '봄~가을 낮과 저녁에 먹이를 잘 물어요.', story: '북아메리카에서 들어온 물고기예요. 아가미 덮개 끝에 검푸른 점이 있어요. 우리 물고기를 위협해서 생태계 교란 생물로 정해졌어요.' },
  { id: 'smelt', name: '빙어', tier: 'common', minCm: 8, maxCm: 15, basePrice: 20, weight: 26, seasons: ['winter'], parts: ['morning', 'day', 'dusk'], hint: '겨울에만 나와요. 얼음낚시의 단골이에요.', story: '차가운 물을 좋아하는 작은 물고기예요. 몸이 투명해서 속이 살짝 비쳐 보여요.' },
  { id: 'aucha', name: '꺽지', tier: 'uncommon', minCm: 12, maxCm: 25, basePrice: 55, weight: 10, seasons: ['spring', 'summer', 'autumn'], parts: ['dusk', 'night'], hint: '봄~가을 저녁과 밤에 돌 틈에서 나와요.', story: '우리나라에만 사는 물고기예요. 아가미 덮개에 파란 눈 같은 점이 있고, 수컷이 알을 지켜요.' },
  { id: 'bagrid', name: '동자개', tier: 'uncommon', minCm: 15, maxCm: 30, basePrice: 50, weight: 11, seasons: ['summer', 'autumn'], parts: ['dusk', 'night'], hint: '여름·가을 저녁과 밤, 수염 난 친구가 나와요.', story: '빠가사리라고도 불러요. 잡히면 가슴지느러미 가시를 비벼 "빠각빠각" 소리를 내요.' },
  { id: 'sweetfish', name: '은어', tier: 'uncommon', minCm: 15, maxCm: 25, basePrice: 65, weight: 10, seasons: ['summer', 'autumn'], parts: ['morning', 'day'], hint: '여름·가을 아침과 낮, 맑은 물에서 보여요.', story: '어릴 때 바다에서 겨울을 나고 봄에 강으로 올라와요. 돌에 붙은 이끼를 갉아 먹고, 수박 같은 향이 나요.' },
  { id: 'neon', name: '네온테트라', tier: 'uncommon', minCm: 2.5, maxCm: 4, basePrice: 45, weight: 7, seasons: A, parts: ['day'], hint: '낮에 연못 꾸밈 어항 근처를 살펴봐요.', story: '본래 남아메리카 아마존강의 따뜻한 물에 살아요. 파란 줄이 반짝이는 이 친구는 연못 꾸밈 어항에서 헤엄쳐 나왔대요.' },
  { id: 'mandarin', name: '쏘가리', tier: 'rare', minCm: 20, maxCm: 50, basePrice: 200, weight: 5, seasons: ['spring', 'summer', 'autumn'], parts: ['dusk', 'night'], hint: '봄~가을 저녁과 밤, 바위 그늘에 숨어 있어요.', story: '몸에 표범 같은 무늬가 있어요. 등지느러미 가시가 날카로우니 조심해서 잡아요.' },
  { id: 'eel', name: '뱀장어', tier: 'rare', minCm: 40, maxCm: 90, basePrice: 230, weight: 5, seasons: ['summer', 'autumn'], parts: ['night'], hint: '여름·가을 깊은 밤에만 나와요.', story: '먼 바다에서 태어나 강으로 올라와 자라요. 다 크면 다시 먼 바다로 돌아가 알을 낳아요.' },
  { id: 'salmon', name: '연어', tier: 'rare', minCm: 50, maxCm: 80, basePrice: 260, weight: 6, seasons: ['autumn'], parts: ['morning', 'dusk'], hint: '가을 아침과 저녁에 강을 거슬러 올라와요.', story: '강에서 태어나 바다에서 자라요. 가을이 되면 태어난 강으로 돌아와 알을 낳아요.' },
  { id: 'sturgeon', name: '철갑상어', tier: 'legend', minCm: 80, maxCm: 150, basePrice: 900, weight: 1, seasons: ['spring', 'autumn'], parts: ['day'], hint: '봄·가을 낮에 아주 가끔 깊은 곳에서 올라와요.', story: '몸에 단단한 뼈 판이 줄지어 있어요. 공룡이 살던 아주 먼 옛날부터 이어져 온 물고기 무리예요.' },
  { id: 'mooncarp', name: '달빛잉어', tier: 'legend', minCm: 40, maxCm: 75, basePrice: 1000, weight: 0.6, seasons: A, parts: ['night'], hint: '밤에 달빛이 비칠 때, 아주 가끔만 보여요.', story: '베리숲에만 전해 오는 이야기 속 물고기예요. 달빛을 받으면 비늘이 은빛으로 빛난대요.' },
];
export const fishById = (id: string) => FISH.find(f => f.id === id);
export const fishCount = FISH.length;

export const emptyPond = (): PondState => ({ day: '', casts: 0, sold: 0, earned: 0, quiz: false, bag: [], book: {}, total: 0 });
export function validPond(v: unknown): v is PondState {
  if (!v || typeof v !== 'object') return false;
  const p = v as PondState;
  return typeof p.day === 'string' && p.day.length <= 10 && Number.isSafeInteger(p.casts) && p.casts >= 0 && p.casts <= 100_000
    && Number.isSafeInteger(p.sold) && p.sold >= 0 && p.sold <= 100_000 && Number.isSafeInteger(p.earned) && p.earned >= 0 && p.earned <= 1e9
    && typeof p.quiz === 'boolean' && Number.isSafeInteger(p.total) && p.total >= 0 && p.total <= 1e9
    && Array.isArray(p.bag) && p.bag.length <= BAG_LIMIT && p.bag.every(c => !!c && !!fishById(c.id) && Number.isFinite(c.cm) && c.cm >= fishById(c.id)!.minCm && c.cm <= fishById(c.id)!.maxCm)
    && !!p.book && typeof p.book === 'object' && Object.entries(p.book).every(([id, e]) => !!fishById(id) && !!e && Number.isSafeInteger(e.n) && e.n >= 1 && e.n <= 1e9 && Number.isFinite(e.maxCm) && e.maxCm >= fishById(id)!.minCm && e.maxCm <= fishById(id)!.maxCm);
}
export function pondOf(s: Save): PondState {
  const f = ((s as Save & { fishing?: FishingState }).fishing ??= { day: '', casts: 0, cards: {}, pieces: 0, completed: false }) as FishingState;
  return f.pond ??= emptyPond();
}
/** 날짜가 바뀌면 하루 낚시·판매 횟수를 0으로 되돌려요(가방과 도감은 그대로). */
export function rollPondDay(s: Save, today: string): PondState {
  const p = pondOf(s);
  if (p.day !== today) { p.day = today; p.casts = 0; p.sold = 0; p.earned = 0; p.quiz = false; }
  return p;
}

export function seasonOf(now: Date): Season { const m = now.getMonth() + 1; return m >= 3 && m <= 5 ? 'spring' : m >= 6 && m <= 8 ? 'summer' : m >= 9 && m <= 11 ? 'autumn' : 'winter'; }
export function dayPartOf(now: Date): DayPart { const h = now.getHours(); return h >= 5 && h < 10 ? 'morning' : h >= 10 && h < 17 ? 'day' : h >= 17 && h < 20 ? 'dusk' : 'night'; }
export const availableFish = (season: Season, part: DayPart) => FISH.filter(f => f.seasons.includes(season) && f.parts.includes(part));
/** 지금 계절·시간대에 낚이는 물고기와 각각의 확률(%) — 화면에 그대로 보여 줘요. */
export function fishOdds(season: Season, part: DayPart) {
  const list = availableFish(season, part), total = list.reduce((a, f) => a + f.weight, 0);
  return list.map(f => ({ fish: f, percent: Math.round(f.weight * 1000 / total) / 10 }));
}
export function rollFish(season: Season, part: DayPart, random: () => number = Math.random): Fish {
  const list = availableFish(season, part), total = list.reduce((a, f) => a + f.weight, 0);
  let r = random() * total;
  for (const f of list) { r -= f.weight; if (r < 0) return f; }
  return list[list.length - 1];
}
/** 크기(cm, 소수 첫째 자리): 두 번 굴려 평균을 내서 중간 크기가 흔하고 아주 큰 것은 드물어요. */
export function rollSize(fish: Fish, random: () => number = Math.random): number {
  const u = (random() + random()) / 2;
  return Math.round((fish.minCm + (fish.maxCm - fish.minCm) * u) * 10) / 10;
}
export const isBigCatch = (c: FishCatch) => { const f = fishById(c.id)!; return c.cm >= f.minCm + (f.maxCm - f.minCm) * BIG_CATCH_RATIO; };
/** 오늘의 인기 물고기: 날짜로 정해서 하루 종일 같아요(시세 1.3배). 속임수 없이 누구나 같은 값이에요. */
export function featuredFish(today: string): Fish {
  let h = 0; for (const ch of today) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return FISH[h % FISH.length];
}
export const FEATURED_BONUS = 1.3;
/** 판매값: 기본값 × (0.5 ~ 1.5, 크기에 비례) × 대어 1.25 × 오늘의 인기 1.3, 반올림. */
export function fishPrice(c: FishCatch, today: string): number {
  const f = fishById(c.id)!, frac = f.maxCm === f.minCm ? 1 : (c.cm - f.minCm) / (f.maxCm - f.minCm);
  let v = f.basePrice * (0.5 + frac);
  if (isBigCatch(c)) v *= BIG_CATCH_BONUS;
  if (featuredFish(today).id === c.id) v *= FEATURED_BONUS;
  return Math.max(1, Math.round(v));
}

export const castsLeftPond = (s: Save, today: string) => { const p = pondOf(s); return p.day === today ? Math.max(0, POND_DAILY_CASTS - p.casts) : POND_DAILY_CASTS; };
export const sellLeft = (s: Save, today: string) => { const p = pondOf(s); return p.day === today ? Math.max(0, SELL_DAILY_LIMIT - p.sold) : SELL_DAILY_LIMIT; };
export const dexCount = (s: Save) => Object.keys(pondOf(s).book).length;

/** 던지기: 기다릴 시간(ms)을 정해요. 낚시 횟수는 입질 결과가 나올 때 한 번 세요. */
export const rollWait = (random: () => number = Math.random) => Math.round(WAIT_MIN_MS + (WAIT_MAX_MS - WAIT_MIN_MS) * random());
export type PondCatch = { fish: Fish; cm: number; fresh: boolean; newRecord: boolean; big: boolean; price: number; kept: boolean };
/** 입질 뒤 제때 당겨 낚았을 때: 도감을 채우고 가방에 넣어요(가방이 가득하면 놓아줘요). */
export function landFish(s: Save, fish: Fish, cm: number, today: string): PondCatch {
  const p = rollPondDay(s, today);
  if (p.casts >= POND_DAILY_CASTS) throw new Error('오늘 낚시는 여기까지예요. 내일 또 만나요!');
  p.casts += 1; p.total += 1;
  const prev = p.book[fish.id], fresh = !prev, newRecord = !!prev && cm > prev.maxCm;
  p.book[fish.id] = { n: (prev?.n ?? 0) + 1, maxCm: Math.max(prev?.maxCm ?? 0, cm) };
  const kept = p.bag.length < BAG_LIMIT;
  if (kept) p.bag.push({ id: fish.id, cm });
  const c = { id: fish.id, cm };
  return { fish, cm, fresh, newRecord, big: isBigCatch(c), price: fishPrice(c, today), kept };
}
/** 놓쳤을 때도 낚시 한 번이 지나가요(타이밍 연습만 하고 계속 던질 수는 없게). */
export function missCast(s: Save, today: string) {
  const p = rollPondDay(s, today);
  if (p.casts >= POND_DAILY_CASTS) throw new Error('오늘 낚시는 여기까지예요. 내일 또 만나요!');
  p.casts += 1;
}
/** 당기는 순간 판정: 입질 후 reactMs 안에 눌렀는지. */
export const reelSucceeded = (reactMs: number, fish: Fish, windowMs: number = TIER_INFO[fish.tier].windowMs) => reactMs >= 0 && reactMs <= windowMs;

/** 상인에게 팔기. index는 가방 번호, 하루 판매 한도(12마리)를 넘으면 막혀요. 판 돈은 베리로 들어와요. */
export function sellFish(s: Save, index: number, today: string): { fish: Fish; cm: number; price: number } {
  const p = rollPondDay(s, today);
  const c = p.bag[index];
  if (!c) throw new Error('팔 물고기를 찾지 못했어요.');
  if (p.sold >= SELL_DAILY_LIMIT) throw new Error(`오늘 상인은 ${SELL_DAILY_LIMIT}마리까지만 살 수 있어요. 내일 다시 오세요.`);
  const price = fishPrice(c, today);
  p.bag.splice(index, 1); p.sold += 1; p.earned += price; s.berries += price;
  return { fish: fishById(c.id)!, cm: c.cm, price };
}
/** 비싼 것부터 한도까지 한꺼번에 팔기. */
export function sellAll(s: Save, today: string): { count: number; total: number } {
  const p = rollPondDay(s, today);
  let count = 0, total = 0;
  while (p.sold < SELL_DAILY_LIMIT && p.bag.length) {
    let best = 0; p.bag.forEach((c, i) => { if (fishPrice(c, today) > fishPrice(p.bag[best], today)) best = i; });
    total += sellFish(s, best, today).price; count += 1;
  }
  if (!count) throw new Error(p.bag.length ? `오늘 상인은 ${SELL_DAILY_LIMIT}마리까지만 살 수 있어요.` : '가방에 물고기가 없어요.');
  return { count, total };
}
/** 가방의 물고기를 놓아주기(값은 못 받지만 도감은 그대로예요). */
export function releaseFish(s: Save, index: number) {
  const p = pondOf(s);
  if (!p.bag[index]) throw new Error('놓아줄 물고기를 찾지 못했어요.');
  p.bag.splice(index, 1);
}

/** 거스름돈 한 문제(하루 한 번, 맞히면 +20베리). 문제는 날짜로 정해져 새로고침해도 같아요. */
export type ChangeQuiz = { pay: number; cost: number; answer: number; choices: number[] };
export function changeQuiz(today: string): ChangeQuiz {
  let h = 7; for (const ch of today) h = (h * 33 + ch.charCodeAt(0)) >>> 0;
  const next = () => { h = (h * 1103515245 + 12345) >>> 0; return h / 4294967296; };
  const pay = [500, 1000][Math.floor(next() * 2)], cost = (Math.floor(next() * 30) + 6) * 10 + (next() < .5 ? 0 : 50);
  const answer = pay - cost, set = new Set<number>([answer]);
  for (const d of [10, -10, 100, -100, 50, -50, 20]) { if (set.size >= 3) break; if (answer + d > 0) set.add(answer + d); }
  const choices = [...set].sort((a, b) => ((a * 7 + h) % 13) - ((b * 7 + h) % 13));
  return { pay, cost, answer, choices };
}
export function answerChangeQuiz(s: Save, today: string, value: number): boolean {
  const p = rollPondDay(s, today);
  if (p.quiz) throw new Error('오늘 거스름돈 문제는 이미 풀었어요.');
  if (!p.sold) throw new Error('물고기를 하나 이상 판 뒤에 풀 수 있어요.');
  p.quiz = true;
  const ok = value === changeQuiz(today).answer;
  if (ok) s.berries += QUIZ_BONUS;
  return ok;
}
