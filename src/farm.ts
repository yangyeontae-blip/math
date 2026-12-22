// 내 농장(2026-12-22 선생님): 씨앗을 심고 하루 지나면 열매가 열려요. 수확 문제를 풀어 거두고, 농수산물 가게에서 팔아요.
// 숫자는 모두 이 파일 위쪽에 있어요. 판매 값에는 이벤트·버닝타임·물약·칭호 배수를 곱하지 않아요(tests/new-year-event.test.ts가 지켜요).
import type { Save } from './rules';

export interface FarmCrop { id: string; tree: string; fruit: string; seed: number; price: number; level: number }
/** 순서를 바꾸거나 지우지 마세요. 저장에는 이 순서의 번호만 적혀요. 새 나무는 맨 뒤에 더하고,
 * 그때는 validateSave에서 짧은 seeds·fruits 줄을 0으로 채운 뒤 검사해야 옛 저장이 열려요. */
export const FARM_CROPS: readonly FarmCrop[] = [
  { id: 'walnut', tree: '호두나무', fruit: '호두', seed: 700, price: 500, level: 1 },
  { id: 'apple', tree: '사과나무', fruit: '사과', seed: 800, price: 600, level: 1 },
  { id: 'cherry', tree: '체리나무', fruit: '체리', seed: 1000, price: 700, level: 1 },
  { id: 'pear', tree: '황금 배나무', fruit: '황금 배', seed: 1500, price: 900, level: 50 },
];
export const FARM_LANDS: readonly { plots: number; price: number }[] = [
  { plots: 12, price: 0 }, { plots: 24, price: 30_000 }, { plots: 48, price: 100_000 }, { plots: 96, price: 300_000 }, { plots: 160, price: 800_000 }, { plots: 300, price: 2_000_000 },
];
/** 한 그루에서 거둘 수 있는 횟수. 다 거두면 나무가 쉬고 자리가 비어요. */
export const FARM_HARVESTS = 5;
/** 심거나 거둔 뒤 적어도 이만큼은 지나야 열려요(자정 직전에 심고 바로 거두지 못하게). */
export const FARM_MIN_HOURS = 6;
/** 문제 하나로 거두는 나무 수의 바닥값과, 하루에 푸는 문제 수의 천장. 땅이 넓으면 묶음이 커져요. */
export const FARM_BATCH = 10, FARM_DAILY_QUESTIONS = 12;
/** 오늘의 인기 열매 값. */
export const FARM_FEATURED = 1.2;
export const FARM_SEED_LIMIT = 999, FARM_FRUIT_LIMIT = 1_000_000, FARM_WALLET_LIMIT = 1_000_000_000;

/** 나무 묶음: [그루 수, 나무 번호, 남은 수확 횟수, 열리는 시각(1970년부터 센 시간)]. 빈 자리는 [칸 수]. 자리 순서대로 이어져요. */
export type FarmRun = [number] | [number, number, number, number];
export interface Farm { land: number; seeds: number[]; fruits: number[]; plots: FarmRun[]; picked: number }
export interface FarmTree { kind: number; left: number; ready: number }

const HOUR = 3_600_000, DAY = 24 * HOUR, KST = 9 * HOUR;
export const farmDay = (now: number) => Math.floor((now + KST) / DAY);
/** 다음 날 0시(한국 시간)와 6시간 뒤 가운데 늦은 쪽. 저장을 작게 하려고 시간 단위로 올려 적어요. */
export function farmReadyHour(now: number): number { return Math.ceil(Math.max((farmDay(now) + 1) * DAY - KST, now + FARM_MIN_HOURS * HOUR) / HOUR); }

export const emptyFarm = (): Farm => ({ land: 0, seeds: FARM_CROPS.map(() => 0), fruits: FARM_CROPS.map(() => 0), plots: [], picked: 0 });
/** 보기만 할 때는 저장을 건드리지 않아요. */
export const readFarm = (s: Save): Farm => s.farm ?? emptyFarm();
const farmOf = (s: Save): Farm => s.farm ??= emptyFarm();
export function validFarm(v: unknown): v is Farm {
  const int = (n: unknown, min: number, max: number): n is number => typeof n === 'number' && Number.isSafeInteger(n) && n >= min && n <= max;
  if (!v || typeof v !== 'object' || Array.isArray(v)) return false;
  const f = v as Farm;
  if (!int(f.land, 0, FARM_LANDS.length - 1) || !int(f.picked, 0, 1e9)) return false;
  for (const [list, max] of [[f.seeds, FARM_SEED_LIMIT], [f.fruits, FARM_FRUIT_LIMIT]] as const) if (!Array.isArray(list) || list.length !== FARM_CROPS.length || list.some(n => !int(n, 0, max))) return false;
  if (!Array.isArray(f.plots) || f.plots.length > farmPlots(f)) return false;
  let used = 0;
  for (const run of f.plots) {
    if (!Array.isArray(run) || !int(run[0], 1, farmPlots(f)) || (run.length as number) !== 1 && (run.length as number) !== 4) return false;
    if (run.length === 4 && (!int(run[1], 0, FARM_CROPS.length - 1) || !int(run[2], 1, FARM_HARVESTS) || !int(run[3], 0, 1e7))) return false;
    used += run[0];
  }
  return used <= farmPlots(f);
}

export const farmPlots = (f: Farm) => FARM_LANDS[f.land].plots;
export const farmBatch = (f: Farm) => Math.max(FARM_BATCH, Math.ceil(farmPlots(f) / FARM_DAILY_QUESTIONS));
/** 자리 순서대로 펼친 밭. 화면을 그리거나 심고 거둘 때만 잠깐 써요. */
export function farmField(f: Farm): (FarmTree | null)[] {
  const field: (FarmTree | null)[] = [];
  for (const run of f.plots) for (let i = 0; i < run[0]; i++) field.push(run.length === 4 ? { kind: run[1], left: run[2], ready: run[3] } : null);
  while (field.length < farmPlots(f)) field.push(null);
  return field;
}
function storeField(f: Farm, field: (FarmTree | null)[]) {
  const runs: FarmRun[] = [];
  for (const t of field) {
    const last = runs[runs.length - 1];
    if (last && (t ? last.length === 4 && last[1] === t.kind && last[2] === t.left && last[3] === t.ready : last.length === 1)) last[0]++;
    else runs.push(t ? [1, t.kind, t.left, t.ready] : [1]);
  }
  if (runs[runs.length - 1]?.length === 1) runs.pop();
  f.plots = runs;
}
const isRipe = (t: FarmTree, now: number) => t.ready * HOUR <= now;
/** 너무 먼 시각이 적힌 나무(고장 난 기록)를 내일로 되돌려요. 영영 안 열리는 나무가 없게, 농장을 열 때 불러요. 고쳤으면 true. */
export function settleFarm(s: Save, now: number | null): boolean {
  if (now === null || !s.farm) return false;
  const limit = farmReadyHour(now), field = farmField(s.farm);
  if (!field.some(t => t && t.ready > limit)) return false;
  for (const t of field) if (t && t.ready > limit) t.ready = limit;
  storeField(s.farm, field); return true;
}

export interface FarmStatus { plots: number; trees: number; empty: number; ripe: number; batch: number; questions: number; nextAt: number | null }
export function farmStatus(s: Save, now: number): FarmStatus {
  const f = readFarm(s), plots = farmPlots(f), batch = farmBatch(f);
  let trees = 0, ripe = 0, next = Infinity;
  for (const run of f.plots) if (run.length === 4) { trees += run[0]; const ready = run[3] * HOUR; if (ready <= now) ripe += run[0]; else next = Math.min(next, ready); }
  return { plots, trees, empty: plots - trees, ripe, batch, questions: Math.ceil(ripe / batch), nextAt: Number.isFinite(next) ? next : null };
}

function count(n: number) { if (!Number.isSafeInteger(n) || n < 1) throw new Error('몇 개인지 다시 골라 주세요.'); }
function clock(now: number | null): asserts now is number { if (now === null || !Number.isFinite(now)) throw new Error('숲 시계를 맞추지 못했어요. 인터넷을 확인하고 다시 눌러 주세요. 농장은 그대로 있어요.'); }
export const cropOpen = (s: Save, kind: number) => s.level >= (FARM_CROPS[kind]?.level ?? Infinity);

/** 씨앗 사기. 씨앗은 되팔 수 없고 열매는 살 수 없어서, 사고팔기만 해서는 베리가 늘지 않아요. */
export function buySeeds(s: Save, kind: number, amount: number): number {
  const crop = FARM_CROPS[kind]; count(amount);
  if (!crop) throw new Error('씨앗을 다시 골라 주세요.');
  if (!cropOpen(s, kind)) throw new Error(`${crop.fruit} 씨앗은 레벨 ${crop.level}부터 살 수 있어요.`);
  if (readFarm(s).seeds[kind] + amount > FARM_SEED_LIMIT) throw new Error(`씨앗 주머니에는 종류마다 ${FARM_SEED_LIMIT}개까지 들어가요.`);
  const cost = crop.seed * amount;
  if (s.berries < cost) throw new Error('베리가 모자라요. 개수를 줄여 볼까요?');
  s.berries -= cost; farmOf(s).seeds[kind] += amount;
  return cost;
}
/** 빈 자리에 앞에서부터 심어요. at을 주면 그 칸 하나에만 심어요. 심은 그루 수를 돌려줘요. */
export function plantSeeds(s: Save, kind: number, amount: number, now: number | null, at?: number): number {
  const crop = FARM_CROPS[kind]; count(amount); clock(now);
  if (!crop) throw new Error('씨앗을 다시 골라 주세요.');
  const f = farmOf(s);
  if (!f.seeds[kind]) throw new Error(`${crop.fruit} 씨앗이 없어요. 농수산물 가게에서 살 수 있어요.`);
  const field = farmField(f), ready = farmReadyHour(now), spots = at === undefined ? field.flatMap((t, i) => t ? [] : [i]) : field[at] === null ? [at] : [];
  if (!spots.length) throw new Error(at === undefined ? '빈 자리가 없어요. 땅을 넓히면 더 심을 수 있어요.' : '여기에는 이미 나무가 있어요.');
  const planted = spots.slice(0, Math.min(amount, f.seeds[kind]));
  for (const i of planted) field[i] = { kind, left: FARM_HARVESTS, ready };
  f.seeds[kind] -= planted.length; storeField(f, field);
  return planted.length;
}
export interface FarmHarvest { spots: number[]; fruits: number[]; count: number; rested: number }
/** 수확 문제를 맞힌 뒤에만 불러요. 잘 익은 나무를 앞에서부터 한 묶음 거둬요. */
export function harvestFarm(s: Save, now: number | null): FarmHarvest {
  clock(now);
  const f = farmOf(s), field = farmField(f), batch = farmBatch(f), ready = farmReadyHour(now), out: FarmHarvest = { spots: [], fruits: FARM_CROPS.map(() => 0), count: 0, rested: 0 };
  for (let i = 0; i < field.length && out.count < batch; i++) {
    const t = field[i];
    if (!t || !isRipe(t, now) || f.fruits[t.kind] >= FARM_FRUIT_LIMIT) continue;
    f.fruits[t.kind]++; out.fruits[t.kind]++; out.spots.push(i); out.count++;
    if (t.left <= 1) { field[i] = null; out.rested++; } else field[i] = { kind: t.kind, left: t.left - 1, ready };
  }
  if (!out.count) throw new Error('아직 익은 열매가 없어요. 내일 다시 와요.');
  f.picked = Math.min(1e9, f.picked + out.count); storeField(f, field);
  return out;
}
export const nextLand = (s: Save) => FARM_LANDS[readFarm(s).land + 1];
export function buyLand(s: Save): number {
  const land = nextLand(s);
  if (!land) throw new Error('가장 넓은 농장이에요!');
  if (s.berries < land.price) throw new Error(`${(land.price - s.berries).toLocaleString('ko-KR')}베리가 더 있어야 해요.`);
  s.berries -= land.price; farmOf(s).land++;
  return land.price;
}

/** 오늘의 인기 열매: 한국 시간 하루마다 차례로 바뀌어요. 숲 시계를 못 맞췄으면 없어요. */
export const featuredFruit = (now: number | null) => now === null ? -1 : farmDay(now) % FARM_CROPS.length;
export const fruitPrice = (kind: number, now: number | null) => Math.round(FARM_CROPS[kind].price * (featuredFruit(now) === kind ? FARM_FEATURED : 1));
export const fruitsValue = (s: Save, now: number | null) => readFarm(s).fruits.reduce((sum, n, kind) => sum + n * fruitPrice(kind, now), 0);
export function sellFruit(s: Save, kind: number, amount: number, now: number | null): number {
  count(amount);
  if (!FARM_CROPS[kind] || readFarm(s).fruits[kind] < amount) throw new Error('팔 열매가 모자라요.');
  const total = fruitPrice(kind, now) * amount;
  if (s.berries + total > FARM_WALLET_LIMIT) throw new Error('베리 주머니가 가득 찼어요. 베리를 쓴 뒤에 팔아 주세요.');
  farmOf(s).fruits[kind] -= amount; s.berries += total;
  return total;
}
export function sellAllFruit(s: Save, now: number | null): { count: number; total: number } {
  const fruits = [...readFarm(s).fruits], n = fruits.reduce((a, b) => a + b, 0), total = fruitsValue(s, now);
  if (!n) throw new Error('아직 팔 열매가 없어요. 농장에서 거두어 와요.');
  if (s.berries + total > FARM_WALLET_LIMIT) throw new Error('베리 주머니가 가득 찼어요. 베리를 쓴 뒤에 팔아 주세요.');
  fruits.forEach((amount, kind) => { if (amount) sellFruit(s, kind, amount, now); });
  return { count: n, total };
}
/** 시작 화면과 내 집 단추의 작은 표시. 거둘 것이 없으면 빈 글이에요(재촉하지 않아요). */
export function farmBadge(s: Save | null | undefined, now: number): string {
  const ripe = s ? farmStatus(s, now).ripe : 0;
  return ripe ? `열매 ${ripe}바구니가 익었어요` : '';
}
