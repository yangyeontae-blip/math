export const V2_START = { weapon:45, outfit:35, pet:26, ride:26 } as const;

export const V2_WEAPONS = [
  {name: "딸기 크레용",price: 80,bonus: 2,multiplier: 1.2,treePower: 2,icon: "🖍️",color: 15291989,desc: "2.0 기념 · 빨간 선으로 모험길을 그려요."},
  {name: "햇살 색연필",price: 480,bonus: 7,multiplier: 2.2,treePower: 3,icon: "✏️",color: 16760372,desc: "노란 햇살을 쓱쓱 그려요."},
  {name: "민트 붓",price: 1420,bonus: 16,multiplier: 3.8,treePower: 6,icon: "🖌️",color: 6606506,desc: "붓 끝에 풀잎 색을 묻혔어요."},
  {name: "파란 별봉",price: 3500,bonus: 28,multiplier: 5.6,treePower: 8,icon: "⭐",color: 6332394,desc: "파란 별로 밤하늘을 꾸며요."},
  {name: "벚꽃 지팡이",price: 8500,bonus: 50,multiplier: 8,treePower: 11,icon: "🌸",color: 16157610,desc: "분홍 꽃잎을 활짝 펼쳐요."},
  {name: "보라 달봉",price: 18500,bonus: 79,multiplier: 10.9,treePower: 15,icon: "🌙",color: 11633375,desc: "보라색 초승달을 손에 들어요."}
] as const;

export const V2_OUTFITS = [
  {name: "딸기 화가 망토",price: 40,color: 15291989,accent: 16772555,desc: "2.0 기념 · 딸기처럼 빨간 모자와 망토예요.",effect: "길의 베리 1개를 주울 때마다 1베리를 더 받아요.",berryBonus: 1,xpBonus: 0,clearBonus: 0,icon: "🖍️"},
  {name: "햇살 화가 망토",price: 100,color: 16760372,accent: 16772555,desc: "해처럼 노란 모자와 망토예요.",effect: "한 스테이지의 몬스터를 모두 이기면 통과 보상에 20베리가 더해져요.",berryBonus: 0,xpBonus: 0,clearBonus: 20,icon: "✏️"},
  {name: "민트 화가 망토",price: 320,color: 6606506,accent: 16772555,desc: "풀잎처럼 싱그러운 모자와 망토예요.",effect: "한 스테이지의 몬스터를 모두 이기면 통과 보상에 45베리가 더해져요.",berryBonus: 0,xpBonus: 0,clearBonus: 45,icon: "🖌️"},
  {name: "파란 별 화가 망토",price: 780,color: 6332394,accent: 16772555,desc: "하늘처럼 파란 모자와 망토예요.",effect: "길의 베리 1개를 주울 때마다 5베리를 더 받아요.",berryBonus: 5,xpBonus: 0,clearBonus: 0,icon: "⭐"},
  {name: "벚꽃 화가 망토",price: 3600,color: 16157610,accent: 16772555,desc: "꽃잎처럼 분홍빛인 모자와 망토예요.",effect: "길의 베리마다 +5, 몬스터마다 경험치 +10, 스테이지를 통과하면 베리 +70을 받아요.",berryBonus: 5,xpBonus: 10,clearBonus: 70,icon: "🌸"},
  {name: "보라 달 화가 망토",price: 8000,color: 11633375,accent: 16772555,desc: "포도처럼 보랏빛인 모자와 망토예요.",effect: "길의 베리마다 +7, 몬스터마다 경험치 +12, 스테이지 통과 베리 +80을 받아요.",berryBonus: 7,xpBonus: 12,clearBonus: 80,icon: "🌙"}
] as const;

export const V2_PETS = [
  {name: "딸기 고양이",price: 400,radius: 2.8,flying: false,color: 15291989,icon: "🐱",desc: "2.0 기념 · 빨간 귀를 쫑긋 세워요. 2.8칸 안의 베리를 찾아요."},
  {name: "햇살 토끼",price: 2000,radius: 4.5,flying: false,color: 16760372,icon: "🐰",desc: "긴 귀가 살랑거려요. 4.5칸 안의 베리를 찾아요."},
  {name: "민트 곰",price: 6500,radius: 7,flying: false,color: 6606506,icon: "🐻",desc: "둥근 귀에 민트색을 칠했어요. 7칸 안의 베리를 찾아요."},
  {name: "파란 날개냥",price: 12000,radius: 10,flying: true,color: 6332394,icon: "🐱",desc: "하늘을 나는 고양이예요. 10칸 안의 베리를 찾아요."},
  {name: "벚꽃 날개토끼",price: 32000,radius: 13,flying: true,color: 16157610,icon: "🐰",desc: "분홍 날개로 팔랑팔랑 날아요. 13칸 안의 베리를 찾아요."},
  {name: "보라 날개곰",price: 65000,radius: 18,flying: true,color: 11633375,icon: "🐻",desc: "작은 날개로 둥실 떠요. 18칸 안의 베리를 찾아요."}
] as const;

export const V2_RIDES = [
  {name: "딸기 붕붕차",price: 1000,speed: 1.6,flying: false,riderY: 0.78,color: 15291989,icon: "🚗",desc: "2.0 기념 · 빨간 차를 타고 1.6배 빠르게 달려요."},
  {name: "햇살 꼬마 버스",price: 4000,speed: 2.35,flying: false,riderY: 0.78,color: 16760372,icon: "🚌",desc: "노란 버스를 타고 2.35배 빠르게 달려요."},
  {name: "수채 구름",price: 18000,speed: 3.4,flying: true,riderY: 0.84,color: 6332394,icon: "☁️",desc: "파란 물감을 머금은 구름이 3.4배 빠르게 날아요."},
  {name: "벚꽃 날개구름",price: 38000,speed: 4.2,flying: true,riderY: 0.84,color: 16157610,icon: "🪽",desc: "분홍 구름이 날개를 펴고 4.2배 빠르게 날아요."}
] as const;

type Kind = keyof typeof V2_START;
export function v2Banner(kind: Kind) {
  const first = {weapon:V2_WEAPONS,outfit:V2_OUTFITS,pet:V2_PETS,ride:V2_RIDES}[kind][0];
  return `<button class="secondary" id="v2-featured">🎨 2.0 기념 상점 · 언제나 열려요 · ${first.name} ${first.price}베리부터</button>`;
}
export function v2Order(kind: Kind, selected: number, ids: number[]) {
  const start = V2_START[kind];
  return selected < start ? ids : [...ids.filter(i=>i>=start), ...ids.filter(i=>i<start)];
}
