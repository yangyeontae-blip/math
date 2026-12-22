import {V2_WEAPONS,V2_OUTFITS,V2_PETS,V2_RIDES} from './v2-collection';
import {emptyBank,validBank,type BankSave} from './bank';
import { emptyMarket, validMarket, type MarketSave } from './stock-market';
import {DAWN_WEAPONS,DAWN_OUTFITS,DAWN_PETS,DAWN_RIDES,dawnItem} from './dawn-collection';
import {chargeBerryMachine,berryMachineMultiplier} from './berry-machine';
import {operatorAccess} from './operator-access';
import {burningBerryMultiplier,burningXpMultiplier,burningClockSynced} from './burning';
import {SKYWARD_WEAPONS,SKYWARD_OUTFITS,SKYWARD_RIDES,SKYWARD_PETS,skywardItem} from './skyward-collection';
import {emptyAstralStudy,validAstralStudy,type AstralStudy} from './astral-study';
import { isBlockedNickname } from './nickname';
import {migratedTitle,titleBonus,titleDefinition,type TitleId} from './titles';
import {emptyWorldTwo,expandWorldTwoSave,validWorldTwo,WORLD_TWO_WEAPONS,WORLD_TWO_OUTFITS,worldTwoEquipment,worldTwoEquipmentSource,type WorldTwoProgress} from './world-two';
import {HUNT_RECOVERY_ITEMS,LEGACY_POTION_COUNT,huntingSupply,supplyFailure,type SupplyUseResult} from './hunt-supplies';
import { emptyHomestead, validHomestead, type Homestead } from './homestead';
import { emptyExploration, validExploration, syncDiscoveries, type Exploration } from './exploration';
import { emptyForestActivities, validForestActivities, type ForestActivities } from './forest-activities';
import { emptyForestTrail, validForestTrail, type ForestTrail } from './forest-trail';
import { stageBerries, stageMonsters, stageTrees, stageSize, berryValue, clearBonus } from './stages';
import { emptyExpedition, expeditionLayout, EXPEDITION_TITLES, type ExpeditionProgress } from './expedition';
import { DAILY_MISSIONS, DAILY_GOAL_LIMITS, DATE_KEY, recordDaily, type DailyState } from './daily';
import { sha256Hex } from './sha256';
import { j } from './grade-helpers';
import {emptyCareer,validCareer,expandCareer,type CareerProgress} from './academy';
import {HUNT_ZONES,type HuntDefeatEvent} from './hunting';
import {todayKey} from './daily';
import { emptyFishing, validFishing, type FishingState } from './fishing';
import { cleanPlus,emptyPlus,type Plus } from './home-plus';
import { emptyFarm, validFarm, type Farm } from './farm';
import { scholarBonus } from './scholar-perks';
import { emptyPotionWorkshop, validPotionWorkshop, potionWorkshopOf, chargePotionWorkshop, dropHuntingIngredient, dropMathBattleIngredient, nextDropSeq, type IngredientDrop, shopBoostRemaining, recordShopBoost, workshopRecipe, WORKSHOP_ONLY_POTIONS, SHOP_LIMITED_POTIONS, SHOP_BOOST_DAILY_LIMIT, type PotionWorkshop } from './potion-workshop';
export const WEAPONS = [
  { name: '새싹 나무검', price: 0, bonus: 0, multiplier: 1, treePower: 1, icon: '🌱', color: 0x96bf6a },
  { name: '도토리 망치', price: 80, bonus: 2, multiplier: 1.2, treePower: 2, icon: '🔨', color: 0xbf8c52 },
  { name: '달빛 부채', price: 180, bonus: 4, multiplier: 1.5, treePower: 2, icon: '🌙', color: 0xa0b9f7 },
  { name: '별꽃 지팡이', price: 360, bonus: 6, multiplier: 2, treePower: 3, icon: '✨', color: 0xf4d66a },
  { name: '복숭아 단검', price: 480, bonus: 7, multiplier: 2.2, treePower: 3, icon: '🍑', color: 0xf49aaa },
  { name: '꿀벌 황금도끼', price: 620, bonus: 8, multiplier: 2.5, treePower: 4, icon: '🐝', color: 0xf0b52f },
  { name: '무지개 물뿌리개', price: 780, bonus: 10, multiplier: 2.8, treePower: 4, icon: '🌈', color: 0x72cbd4 },
  { name: '왕별 숲지팡이', price: 980, bonus: 12, multiplier: 3.2, treePower: 5, icon: '⭐', color: 0xffd95a },
  { name: '딸기잼 국자', price: 1180, bonus: 14, multiplier: 3.5, treePower: 5, icon: '🍓', color: 0xe9657b },
  { name: '구름양 대검', price: 1420, bonus: 16, multiplier: 3.8, treePower: 6, icon: '🐑', color: 0xeaf4ff },
  { name: '개구리 연잎창', price: 1680, bonus: 18, multiplier: 4.2, treePower: 6, icon: '🐸', color: 0x6abf72 },
  { name: '별사탕 왕홀', price: 2000, bonus: 21, multiplier: 4.6, treePower: 7, icon: '🍬', color: 0xc79bea },
  { name: '해바라기 우산', price: 2400, bonus: 23, multiplier: 4.9, treePower: 7, icon: '🌻', color: 0xf4c84e },
  { name: '꿀단지 철퇴', price: 2900, bonus: 25, multiplier: 5.2, treePower: 8, icon: '🍯', color: 0xd99736 },
  { name: '구구단 마법책', price: 3500, bonus: 28, multiplier: 5.6, treePower: 8, icon: '📕', color: 0xe88352 },
  { name: '황금벌 지휘봉', price: 4200, bonus: 31, multiplier: 6, treePower: 9, icon: '🐝', color: 0xf2bd35 },
  { name: '단단이의 발바닥', price: 3200, bonus: 27, multiplier: 5.4, treePower: 8, icon: '🐾', color: 0xf18fa5 },
  { name: '바람이의 칼', price: 5800, bonus: 38, multiplier: 6.8, treePower: 10, icon: '⚔️', color: 0xffcf45 },
  { name: '별빛 연필검', price: 6600, bonus: 42, multiplier: 7.2, treePower: 10, icon: '✏️', color: 0x7ba7e1 },
  { name: '무지개 하프봉', price: 7500, bonus: 46, multiplier: 7.6, treePower: 11, icon: '🎼', color: 0xc08ce8 },
  { name: '구름방울 철퇴', price: 8500, bonus: 50, multiplier: 8, treePower: 11, icon: '🔔', color: 0xd9eaf5 },
  { name: '해바라기 창', price: 9600, bonus: 55, multiplier: 8.5, treePower: 12, icon: '🌻', color: 0xf2be45 },
  { name: '베리혜성 지팡이', price: 11000, bonus: 60, multiplier: 9, treePower: 12, icon: '☄️', color: 0xe86988 },
  { name: '천둥 도토리 해머', price: 13000, bonus: 66, multiplier: 9.6, treePower: 13, icon: '⚡', color: 0xb9783f },
  { name: '서리꽃 쌍검', price: 15500, bonus: 72, multiplier: 10.2, treePower: 14, icon: '❄️', color: 0x9fd8f2 },
  { name: '불꽃 깃털 활', price: 18500, bonus: 79, multiplier: 10.9, treePower: 15, icon: '🔥', color: 0xf07a3c },
  { name: '은하수 왕관검', price: 22000, bonus: 86, multiplier: 11.6, treePower: 16, icon: '🌌', color: 0x8f7ff0 },
...WORLD_TWO_WEAPONS,
...SKYWARD_WEAPONS,
 {name:'여명 숲지기 망치',price:45000,bonus:86,multiplier:11.6,treePower:22,icon:'🔨',color:0xd5ae65},
 {name:'달그늘 초승달 낫',price:78000,bonus:86,multiplier:11.6,treePower:26,icon:'🌒',color:0x88c8b4},
 {name:'별서리 마도서',price:120000,bonus:86,multiplier:11.6,treePower:30,icon:'📖',color:0xa59bde},
...DAWN_WEAPONS,
...V2_WEAPONS,
] as const;
export const OUTFITS = [
  { name: '새싹 탐험복', price: 0, color: 0x4d9c78, accent: 0xffe4a3, desc: '처음 떠나는 모험의 설렘', effect: '추가 효과가 없는 기본 옷이에요.', berryBonus: 0, xpBonus: 0, clearBonus: 0 },
  { name: '색동 저고리', price: 40, color: 0xf08c9f, accent: 0x79c9d0, desc: '알록달록 소매와 고운 옷고름', effect: '길의 베리 1개를 주울 때마다 1베리를 더 받아요.', berryBonus: 1, xpBonus: 0, clearBonus: 0 },
  { name: '숲속 망토', price: 60, color: 0x267e68, accent: 0xc8df85, desc: '숲의 색을 닮은 포근한 망토', effect: '몬스터 1마리를 이길 때마다 경험치를 2 더 받아요.', berryBonus: 0, xpBonus: 2, clearBonus: 0 },
  { name: '구름 도포', price: 80, color: 0x79b5e2, accent: 0xf2f6ff, desc: '파란 하늘 아래 가벼운 발걸음', effect: '길의 베리 1개를 주울 때마다 2베리를 더 받아요.', berryBonus: 2, xpBonus: 0, clearBonus: 0 },
  { name: '꽃 도포', price: 100, color: 0xd77cba, accent: 0xffdf99, desc: '봄꽃처럼 화사한 긴 옷자락', effect: '한 스테이지의 몬스터를 모두 이기면 통과 보상에 20베리가 더해져요.', berryBonus: 0, xpBonus: 0, clearBonus: 20 },
  { name: '별빛 마법사복', price: 140, color: 0x7761b3, accent: 0xf6d36e, desc: '작은 별이 머무는 마법사의 옷', effect: '몬스터 1마리를 이길 때마다 경험치를 4 더 받아요.', berryBonus: 0, xpBonus: 4, clearBonus: 0 },
  { name: '달빛 무사복', price: 180, color: 0x405b8c, accent: 0xcbe4ee, desc: '은빛 옷깃이 빛나는 의상', effect: '길의 베리 1개를 주울 때마다 3베리를 더 받아요.', berryBonus: 3, xpBonus: 0, clearBonus: 0 },
  { name: '왕실 꽃비단', price: 240, color: 0xeab356, accent: 0xf9f0d5, desc: '금빛 비단과 풍성한 꽃장식', effect: '몬스터마다 경험치 +2, 스테이지를 통과하면 베리 +35를 받아요.', berryBonus: 0, xpBonus: 2, clearBonus: 35 },
  { name: '딸기 농장 멜빵', price: 280, color: 0x6ea6d9, accent: 0xf55f74, desc: '주머니에 딸기를 담는 포근한 멜빵', effect: '길의 베리 1개를 주울 때마다 4베리를 더 받아요.', berryBonus: 4, xpBonus: 0, clearBonus: 0 },
  { name: '노랑 오리 우비', price: 320, color: 0xf2c94c, accent: 0xfff4ad, desc: '빗방울도 신나는 통통한 우비', effect: '한 스테이지의 몬스터를 모두 이기면 통과 보상에 45베리가 더해져요.', berryBonus: 0, xpBonus: 0, clearBonus: 45 },
  { name: '토끼 귀 소풍복', price: 390, color: 0xe7a5c4, accent: 0xfff2f7, desc: '긴 토끼 귀와 보송한 꼬리가 달린 옷', effect: '몬스터 1마리를 이길 때마다 경험치를 6 더 받아요.', berryBonus: 0, xpBonus: 6, clearBonus: 0 },
  { name: '도토리 숲지기', price: 480, color: 0x9b7448, accent: 0xd8bb71, desc: '도토리 모자와 나뭇잎 가방 세트', effect: '길의 베리마다 +2, 스테이지를 통과하면 베리 +30을 받아요.', berryBonus: 2, xpBonus: 0, clearBonus: 30 },
  { name: '고양이 카페 앞치마', price: 560, color: 0x8d7f9f, accent: 0xffd9df, desc: '고양이 귀와 리본 주머니가 달린 앞치마', effect: '길의 베리마다 +3, 몬스터마다 경험치 +3을 받아요.', berryBonus: 3, xpBonus: 3, clearBonus: 0 },
  { name: '구름양 잠옷', price: 660, color: 0xb9d9eb, accent: 0xffffff, desc: '몽글몽글 양 귀와 구름 단추가 달린 옷', effect: '몬스터 1마리를 이길 때마다 경험치를 8 더 받아요.', berryBonus: 0, xpBonus: 8, clearBonus: 0 },
  { name: '개구리 연잎옷', price: 780, color: 0x70b978, accent: 0xd8f28c, desc: '동그란 눈과 연잎 망토가 귀여운 옷', effect: '길의 베리 1개를 주울 때마다 5베리를 더 받아요.', berryBonus: 5, xpBonus: 0, clearBonus: 0 },
  { name: '별사탕 요정복', price: 920, color: 0xb78ed3, accent: 0xffe083, desc: '별 날개와 사탕빛 리본이 반짝이는 옷', effect: '몬스터마다 경험치 +5, 스테이지를 통과하면 베리 +50을 받아요.', berryBonus: 0, xpBonus: 5, clearBonus: 50 },
  { name: '해바라기 원피스', price: 1080, color: 0xeebf3e, accent: 0x8fbf66, desc: '커다란 해바라기 리본이 달린 노란 원피스', effect: '길의 베리마다 +6, 몬스터마다 경험치 +2를 받아요.', berryBonus: 6, xpBonus: 2, clearBonus: 0 },
  { name: '꿀벌 후드', price: 1280, color: 0xf0bd38, accent: 0x493c35, desc: '작은 더듬이와 줄무늬 날개가 달린 후드', effect: '몬스터마다 경험치 +7, 스테이지를 통과하면 베리 +35를 받아요.', berryBonus: 0, xpBonus: 7, clearBonus: 35 },
  { name: '살구빛 구름옷', price: 1520, color: 0xf3ad79, accent: 0xffead3, desc: '살구빛 구름 자수와 폭신한 소매가 있는 옷', effect: '길의 베리마다 +4, 스테이지를 통과하면 베리 +55를 받아요.', berryBonus: 4, xpBonus: 0, clearBonus: 55 },
  { name: '곱셈별 예복', price: 1900, color: 0xcc7755, accent: 0xffdf72, desc: '숫자별과 햇살 망토가 반짝이는 특별 예복', effect: '몬스터마다 경험치 +9, 스테이지를 통과하면 베리 +65를 받아요.', berryBonus: 0, xpBonus: 9, clearBonus: 65 },
  { name: '송하나의 별고양이 갑옷', price: 3600, color: 0x8a6eb1, accent: 0xffcf70, desc: '민들레 고양이 문양과 별빛 방패를 갖춘 든든한 갑옷', effect: '길의 베리마다 +5, 몬스터마다 경험치 +10, 스테이지를 통과하면 베리 +70을 받아요.', berryBonus: 5, xpBonus: 10, clearBonus: 70 },
  { name: '라벤더 티파티 드레스', price: 4300, color: 0xb58aca, accent: 0xffe4a8, desc: '찻잔 리본과 라벤더 꽃잎이 달린 우아한 드레스', effect: '길의 베리마다 +6, 몬스터마다 경험치 +8을 받아요.', berryBonus: 6, xpBonus: 8, clearBonus: 0 },
  { name: '무지개 구름 우주복', price: 5100, color: 0x7bbdd8, accent: 0xf8e5ff, desc: '구름 조각과 별빛 헬멧이 포근한 탐험복', effect: '몬스터마다 경험치 +11, 스테이지 통과 베리 +60을 받아요.', berryBonus: 0, xpBonus: 11, clearBonus: 60 },
  { name: '딸기 마카롱 수트', price: 5900, color: 0xef8399, accent: 0xffe6b2, desc: '딸기 단추와 크림빛 망토를 갖춘 달콤한 수트', effect: '길의 베리마다 +7, 스테이지 통과 베리 +55를 받아요.', berryBonus: 7, xpBonus: 0, clearBonus: 55 },
  { name: '달토끼 수호복', price: 6800, color: 0xb5c9e8, accent: 0xffffff, desc: '달빛 귀와 은빛 망토가 달린 토끼 수호복', effect: '길의 베리마다 +5, 몬스터마다 경험치 +12를 받아요.', berryBonus: 5, xpBonus: 12, clearBonus: 0 },
  { name: '오로라 숲여왕 예복', price: 8000, color: 0x5f9e9a, accent: 0xffdf85, desc: '오로라 망토와 금빛 잎사귀 왕관의 특별 예복', effect: '길의 베리마다 +7, 몬스터마다 경험치 +12, 스테이지 통과 베리 +80을 받아요.', berryBonus: 7, xpBonus: 12, clearBonus: 80 },
...WORLD_TWO_OUTFITS,
...SKYWARD_OUTFITS,
...DAWN_OUTFITS,
...V2_OUTFITS,
] as const;
export const CHARACTERS = [
  { name: '봄이', desc: '동글동글 양 갈래', hair: 0x623d2e, skin: 0xffd8b1, style: 0 },
  { name: '하루', desc: '씩씩한 밤톨 머리', hair: 0x3d303a, skin: 0xf1bc91, style: 1 },
  { name: '여울', desc: '은빛 단발 머리', hair: 0xe5ddca, skin: 0xffdebe, style: 2 },
  { name: '나루', desc: '폭신한 곱슬 머리', hair: 0x946544, skin: 0xc68e6c, style: 3 },
] as const;
export const MONSTERS = [
  { name: '새싹 슬라임', icon: '🌱', berry: 8, xp: 10, score: 10, color: 0x91d975, rounds: 1 },
  { name: '버섯 요정', icon: '🍄', berry: 10, xp: 12, score: 15, color: 0xf493a6, rounds: 1 },
  { name: '구름 토끼', icon: '☁️', berry: 12, xp: 15, score: 20, color: 0xeaf4fc, rounds: 1 },
  { name: '도토리 정령', icon: '🌰', berry: 15, xp: 20, score: 25, color: 0xd3aa74, rounds: 1 },
  { name: '반짝 별꿀벌', icon: '🐝', berry: 18, xp: 23, score: 28, color: 0xf2c94c, rounds: 2 },
  { name: '말랑 민들레 고양이', icon: '🐱', berry: 20, xp: 25, score: 31, color: 0xf3ad79, rounds: 2 },
  { name: '살금 달빛 여우', icon: '🦊', berry: 22, xp: 28, score: 35, color: 0xb99be7, rounds: 2 },
  { name: '폭신 꽃구름 양', icon: '🐑', berry: 25, xp: 31, score: 39, color: 0xf0b7cf, rounds: 3 },
  { name: '씩씩 별도토리 곰', icon: '🐻', berry: 28, xp: 35, score: 44, color: 0x8eb7d6, rounds: 3 },
] as const;
export function monsterBattleRounds(monster: number, arena = false) { return arena ? 1 : MONSTERS[monster]?.rounds ?? 1; }
export const RIDES = [
  { name: '당근 씽씽카', price: 1000, speed: 1.6, flying: false, icon: '🥕', color: 0xf39a58, desc: '당근 바퀴로 통통 달리는 첫 탈것' },
  { name: '구름양 포포', price: 1800, speed: 1.85, flying: false, icon: '🐑', color: 0xd9eff7, desc: '폭신한 털을 흔들며 빠르게 달려요' },
  { name: '도토리 붕붕이', price: 2800, speed: 2.1, flying: false, icon: '🌰', color: 0xb98352, desc: '도토리 바퀴가 씩씩하게 숲길을 달려요' },
  { name: '무지개 사슴', price: 4000, speed: 2.35, flying: false, icon: '🦌', color: 0x82cfb2, desc: '무지개 발자국을 남기는 빠른 사슴' },
  { name: '별빛 페가수스', price: 5000, speed: 2.55, flying: true, icon: '🪽', color: 0xc9b5ef, desc: '반짝이는 날개로 물과 장애물 위를 날아요' },
  { name: '솜사탕 열기구', price: 6500, speed: 2.75, flying: true, icon: '🎈', color: 0xf2a9cf, desc: '달콤한 구름을 타고 하늘을 둥실 날아요' },
  { name: '달빛 아기용', price: 8000, speed: 3, flying: true, icon: '🐉', color: 0x7898d8, desc: '달빛 꼬리를 그리며 아주 빠르게 날아요' },
  { name: '오로라 고래', price: 10000, speed: 3.25, flying: true, icon: '🐳', color: 0x65b9d8, desc: '오로라 물결을 헤치며 가장 빠르게 날아요' },
  { name: '해바라기 사자', price: 12000, speed: 3.45, flying: true, icon: '🦁', color: 0xe6aa43, desc: '꽃잎 갈기를 흔들며 햇살 길을 빠르게 날아요' },
  { name: '꿀벌 하늘마차', price: 15000, speed: 3.7, flying: true, icon: '🐝', color: 0xf3c43f, desc: '꿀빛 날개 네 장으로 가장 빠르게 날아가요' },
  { name: '반짝 킥보드', price: 300, speed: 1.35, flying: false, icon: '🛴', color: 0x67c7f2, riderY: .26, desc: '발로 쓱쓱 밀며 달리는 가장 가벼운 첫 탈것' },
  { name: '바람 자전거', price: 700, speed: 1.5, flying: false, icon: '🚲', color: 0x7ccf88, riderY: .62, desc: '페달을 밟아 바람을 가르며 달려요' },
  { name: '번개 오토바이', price: 6000, speed: 2.9, flying: false, icon: '🏍️', color: 0xe0524e, riderY: .66, desc: '부릉부릉! 땅 위를 아주 빠르게 달려요' },
  { name: '황금별 스포츠카', price: 40000, speed: 4.5, flying: false, icon: '🚗', color: 0x2b3a67, riderY: .4, desc: '황금 장식이 반짝이는 최고급 자동차. 땅에서 가장 빨라요' },
  { name: '빨간판다 롤러스케이트', price: 18000, speed: 3.4, flying: false, icon: '🛼', color: 0xe97762, riderY: .34, desc: '반짝이는 바퀴로 숲길을 슝슝 달려요' },
  { name: '민들레 글라이더', price: 22000, speed: 3.55, flying: true, icon: '🪂', color: 0xf0c85b, desc: '민들레 씨앗처럼 부드럽게 하늘을 미끄러져요' },
  { name: '별토끼 로켓', price: 28000, speed: 3.85, flying: true, icon: '🚀', color: 0xa88de0, desc: '별가루 꼬리를 남기며 구름 위를 달려요' },
  { name: '구름버스 보송이', price: 34000, speed: 4.1, flying: true, icon: '☁️', color: 0xcfeafa, desc: '친구들과 타고 싶은 폭신한 하늘 버스예요' },
  { name: '베리혜성 썰매', price: 50000, speed: 4.7, flying: true, icon: '☄️', color: 0xea7192, desc: '베리빛 꼬리를 그리며 가장 빠르게 날아가요' },
  ...SKYWARD_RIDES,
...DAWN_RIDES,
...V2_RIDES,
] as const;
export function riderHeight(id: number) { const ride = RIDES[id]; return 'riderY' in ride ? ride.riderY : ride.flying ? 1.03 : .78; }
export const PLAYER_MOVE_SPEED = 8.45;
export function petChaseSpeed(rideSpeed: number) { return Math.max(12, PLAYER_MOVE_SPEED * rideSpeed * 1.2); }
export const BERRY_PICKUP_RADIUS = 1.25;
export function berryWithinReach(playerX: number, playerZ: number, berryX: number, berryZ: number) {
  return Math.hypot(playerX - berryX, playerZ - berryZ) <= BERRY_PICKUP_RADIUS;
}
export const PETS = [
  { name: '딸기 햄찌', price: 400, radius: 2.8, flying: false, icon: '🐹', color: 0xd9a16f, desc: '가까운 베리를 쪼르르 달려가 먹어 줘요' },
  { name: '구름 토끼콩', price: 700, radius: 3.3, flying: false, icon: '🐰', color: 0xf1e8ec, desc: '긴 귀로 베리 냄새를 잘 찾아요' },
  { name: '숲냥이 모리', price: 1200, radius: 3.8, flying: false, icon: '🐱', color: 0xb68b70, desc: '살금살금 다가가 주변 베리를 모아요' },
  { name: '별부엉이 루루', price: 2000, radius: 4.5, flying: false, icon: '🦉', color: 0x9b83bd, desc: '밝은 눈으로 조금 먼 베리도 찾아요' },
  { name: '아기용 베리링', price: 3500, radius: 5.2, flying: false, icon: '🐲', color: 0x75bd91, desc: '넓은 범위의 베리를 재빠르게 모아 줘요' },
  { name: '꿀벌 몽이', price: 4500, radius: 5.8, flying: false, icon: '🐝', color: 0xf2c94c, desc: '꽃가루를 반짝이며 먼 베리까지 날아가요' },
  { name: '해바라기 여우', price: 5500, radius: 6.4, flying: false, icon: '🦊', color: 0xe8a15b, desc: '해바라기 꼬리를 흔들며 넓게 찾아요' },
  { name: '도토리 다람쥐 콩이', price: 6500, radius: 7, flying: false, icon: '🐿️', color: 0xb97a4a, desc: '도토리 모자를 쓰고 먼 베리까지 쪼르르 찾아요' },
  { name: '신비의 별', price: 9000, radius: 9, flying: false, icon: '⭐', color: 0xffd54a, desc: '밤하늘에서 내려온 신비한 별. 넓은 곳의 베리를 반짝반짝 찾아내요' },
  { name: '달빛 수달 모모', price: 12000, radius: 10, flying: false, icon: '🦦', color: 0x76b8c4, desc: '반달 가방을 메고 물가처럼 부드럽게 베리를 찾아요' },
  { name: '무지개 알파카 포포', price: 22000, radius: 12, flying: false, icon: '🦙', color: 0xf1dfca, desc: '몽실몽실한 털과 무지개 안장을 갖춘 멀리 보는 탐험 친구예요' },
  { name: '호빵 별용사 팡팡', price: 50000, radius: 16, flying: false, icon: '🥯', color: 0xd69a62, desc: '따뜻한 빵 얼굴과 별빛 망토를 갖춘 최고급 용사. 장착하면 캐릭터 주위에 황금빛 광채가 돌아요' },
  { name: '별구름 아기새 루미', price: 18000, radius: 11, flying: true, icon: '🕊️', color: 0xddeaff, desc: '구름 날개로 땅 위를 둥실 날며 멀리 있는 베리까지 찾아가요' },
  { name: '달빛 아기용 세라', price: 32000, radius: 13, flying: true, icon: '🐉', color: 0x9b8bd8, desc: '달빛 날개를 크게 펄럭이며 넓은 곳의 베리를 찾아 날아가요' },
  { name: '오로라 날개고양이 나비', price: 45000, radius: 15, flying: true, icon: '🪽', color: 0x86d7cf, desc: '무지개빛 세 겹 날개로 둥실 떠서 아주 먼 베리도 찾아 줘요' },
  { name: '복숭아 너구리 보보', price: 24000, radius: 11.5, flying: false, icon: '🦝', color: 0xe79a7d, desc: '복숭아 주머니를 메고 달콤한 베리를 찾아요' },
  { name: '민들레 강아지 단추', price: 30000, radius: 12.5, flying: false, icon: '🐶', color: 0xe7c37c, desc: '민들레 꼬리를 흔들며 넓은 숲길을 살펴봐요' },
  { name: '구름양 아기 메에', price: 37000, radius: 13.5, flying: false, icon: '🐑', color: 0xe7eef5, desc: '구름처럼 포근한 털로 먼 베리도 찾아내요' },
  { name: '무지개 해파리 젤리', price: 44000, radius: 15.5, flying: true, icon: '🪼', color: 0x8eced9, desc: '빛나는 촉수를 흔들며 장애물 위를 둥실 떠다녀요' },
  { name: '별꼬리 여우 라온', price: 49000, radius: 15.8, flying: true, icon: '🦊', color: 0x7e87d5, desc: '별빛 꼬리로 가장 먼 베리까지 빠르게 찾아가요' },
  { name: '귀염둥이 뽀짝이', price: 150000, radius: 22, flying: false, icon: '🐩', color: 0xc9864b, desc: '살구빛 곱슬털의 전설 친구. 장착하면 사냥 공격력 45%·체력 35%·베리 50%·경험치 40% 증가, 받는 피해 20% 감소로 모험을 지켜요' },
  ...SKYWARD_PETS,
...DAWN_PETS,
...V2_PETS,
] as const;
export const PPOJJAK_PET_ID = 20;
export const SHINBI_STAR_PET_ID = 8;
export const HERO_BREAD_PET_ID = 11;
export const HAIRSTYLES = [
  { name: '기본 머리', price: 0, icon: '🙂' }, { name: '몽실 양갈래', price: 100, icon: '🎀' },
  { name: '반짝 단발', price: 160, icon: '✨' }, { name: '밤톨 웨이브', price: 240, icon: '🌰' },
  { name: '별빛 포니테일', price: 360, icon: '⭐' }, { name: '구름 트윈번', price: 500, icon: '☁️' },
  { name: '해바라기 땋은머리', price: 680, icon: '🌻' }, { name: '꿀벌 동글번', price: 820, icon: '🐝' },
  { name: '살구 웨이브', price: 980, icon: '🍑' }, { name: '햇살 왕관머리', price: 1250, icon: '☀️' },
  { name: '깔끔한 민머리', price: 150, icon: '✨' },
  { name: '은하 양쪽 땋기', price: 1600, icon: '🌌' },
  { name: '별비 솜구름', price: 1900, icon: '☁️' },
] as const;
export const FACES = [
  { name: '해맑은 얼굴', price: 0, icon: '😊' }, { name: '초롱초롱 눈', price: 100, icon: '🥺' },
  { name: '씩씩한 눈썹', price: 160, icon: '😎' }, { name: '방긋 고양이상', price: 240, icon: '😺' },
  { name: '별눈 반짝이', price: 360, icon: '🤩' }, { name: '졸린 달눈', price: 520, icon: '🌙' },
  { name: '토끼 앞니 미소', price: 700, icon: '🐰' }, { name: '하트 반짝눈', price: 900, icon: '💖' },
  { name: '용감한 번개눈', price: 1200, icon: '⚡' }, { name: '무지개 웃음', price: 1500, icon: '🌈' },
  { name: '햇살 초승달눈', price: 1750, icon: '☀️' }, { name: '꿀방울 미소', price: 2000, icon: '🍯' },
  { name: '해바라기 반짝눈', price: 2300, icon: '🌻' }, { name: '별숲 용기눈', price: 2600, icon: '🌟' },
  { name: '혜성 윙크', price: 2800, icon: '😉' },
  { name: '보석 안경 얼굴', price: 3000, icon: '👓' },
  { name: '별잼 주근깨', price: 3300, icon: '🍓' },
] as const;
export const POTIONS = [
  { name: '달콤 베리물약', icon: '🧃', price: 140, kind: 'berry', multiplier: 2, durationMinutes: 10, desc: '사용한 뒤 10분 동안 몬스터에게 받는 베리가 2배가 돼요.' },
  { name: '황금 베리물약', icon: '🍯', price: 360, kind: 'berry', multiplier: 3, durationMinutes: 5, desc: '사용한 뒤 5분 동안 몬스터에게 받는 베리가 3배가 돼요.' },
  { name: '쑥쑥 경험물약', icon: '🧪', price: 320, kind: 'xp', multiplier: 3, durationMinutes: 10, desc: '사용한 뒤 10분 동안 몬스터에게 받는 경험치가 3배가 돼요.' },
  { name: '긴밤 베리차', icon: '🌙', price: 420, kind: 'berry', multiplier: 2, durationMinutes: 20, desc: '사용한 뒤 20분 동안 몬스터에게 받는 베리가 2배가 돼요. 오래 모험할 때 좋아요.' },
  { name: '포근 공부물약', icon: '📘', price: 420, kind: 'xp', multiplier: 2, durationMinutes: 20, desc: '사용한 뒤 20분 동안 몬스터에게 받는 경험치가 2배가 돼요. 천천히 오래 공부할 때 좋아요.' },
  { name: '별빛 집중물약', icon: '✨', price: 680, kind: 'xp', multiplier: 4, durationMinutes: 5, desc: '사용한 뒤 5분 동안 몬스터에게 받는 경험치가 4배가 돼요. 짧고 힘이 센 물약이에요.' },
  ...HUNT_RECOVERY_ITEMS,
] as const;
export const WEAPON_UPGRADES = [60,120,240,1200,3000,7000,15000,30000,60000,120000];
export const OUTFIT_UPGRADES = [50, 100];
export type Operation = 'addition' | 'subtraction' | 'multiplication' | 'division';
export type ForestKind = Operation;
export type CurriculumUnitId = ForestKind | 'plane' | 'lengthTime' | 'fractionDecimal' | 'circle' | 'fraction' | 'measurement' | 'pictograph' | 'triangle';
export type NewCurriculumUnitId = Exclude<CurriculumUnitId, ForestKind>;
export type MultiplicationRange = 'stage' | 'tables';
export type PracticeTier = 0 | 1 | 2;
export type SchoolGrade = 1 | 2 | 3 | 4 | 5 | 6;
export interface PracticeChoice { operation: 'auto' | Operation; tier: PracticeTier; skipPicker: boolean }
export const OPERATIONS = ['addition', 'subtraction', 'multiplication', 'division'] as const;
export const OPERATION_INFO = {
  addition: { symbol: '+', name: '덧셈', aria: '더하기', icon: '🍎', ask: '모두 합하면 몇이 될까요?' },
  subtraction: { symbol: '−', name: '뺄셈', aria: '빼기', icon: '🍂', ask: '빼고 나면 몇이 남을까요?' },
  multiplication: { symbol: '×', name: '곱셈', aria: '곱하기', icon: '🌻', ask: '모두 몇 개가 될까요?' },
  division: { symbol: '÷', name: '나눗셈', aria: '나누기', icon: '🌱', ask: '몇씩 나누어 줄 수 있을까요?' },
} as const;
export const PRACTICE_TIER_NAMES = ['쉬움', '보통', '어려움'] as const;
export const PRACTICE_STAGES: Record<Operation, readonly [number, number, number]> = { addition: [1, 4, 7], subtraction: [1, 4, 7], multiplication: [1, 2, 7], division: [1, 4, 7] };
export interface Journey { stage: number; maps: { berries: number[]; monsters: number[]; trees: number[]; cleared: boolean }[] }
export interface MultiplicationFinal { left: number; right: number; step: 0 | 1 }
export interface CurriculumUnitProgress { completedMissions: number[]; stars: number[]; correct: number; wrong: number; hints: number; rewardClaimed: boolean }
export interface CurriculumMistake { unit: CurriculumUnitId; mission: number; skill: string }
export interface CurriculumProgress { units: Record<CurriculumUnitId, CurriculumUnitProgress>; wrongSkills: CurriculumMistake[]; graduationClaimed: boolean }
export interface RoomFurniturePosition { column: number; row: number }
import { emptyStory, type StoryProgress } from './story';
import { validActivity } from './story-activities';
import { validPetFriends, type PetFriends } from './pet-care';
import { emptyAdventure, defaultDesign, validAdventure, type AdventureProgress } from './adventure';
import { emptyFinanceSociology, repairFinanceSociology, validFinanceSociology, type FinanceSociologySave } from './finance-sociology';
export const ROOM_GRID_COLUMNS = 5;
export const ROOM_GRID_ROWS = 4;
export interface Save {
  version: 28; calendar?: {quizDay:number}; bank: BankSave; market: MarketSave; donationClaims: number[]; profileId:string; partyClaims:{id:string;expiresAt:number}[]; selectedTitleId:TitleId|null; astralStudy:AstralStudy; world2: WorldTwoProgress; career: CareerProgress; grade: SchoolGrade; nickname: string; character: number; berries: number; level: number; xp: number;
  weapon: number; outfit: number; weapons: Record<string, number>; outfits: Record<string, number>;
  ride: number; rides: Record<string, boolean>; pet: number; pets: Record<string, boolean>;
  hairstyle: number; hairstyles: Record<string, boolean>; face: number; faces: Record<string, boolean>; teacherMode: boolean;
  best: number; position: { x: number; z: number }; tutorial: { collected: boolean; battle: boolean; shop: boolean };
  settings: { music: boolean; sound: boolean; lowQuality: boolean; maxDividend: 0 | 90 | 180; multiplicationRange: MultiplicationRange; sessionMinutes: number; focusUnit: 'all' | CurriculumUnitId; spiralReview: boolean; practice: PracticeChoice };
  learning: { elapsedSeconds: number; correct: number; wrong: number; wrongQuestions: Question[] };
  discoveries: { monsters: number[]; pets: number[]; outfits: number[] };
  room: { furniture: number[]; inside: boolean; positions: Record<string, RoomFurniturePosition> };
  garden?: { rescued: number; flowers: number[] };
  /** 광장 연못 낚시 · 수학자 카드(2026-11). 저장 버전을 올리지 않도록 선택 항목으로 두고, 불러올 때 빈 상태를 채워요. */
  fishing?: FishingState;
  /** 광장 작은 기부함에 내가 낸 베리(2026-11-26). 합계는 서버에만 있어요. */
  donation?: { given: number; gifts: number };
  workshop?: PotionWorkshop;
  /** 내 농장(2026-12-22). 농장을 쓰기 시작할 때 생겨요. 없으면 빈 농장이에요. */
  farm?: Farm; homePlus?: Plus;
  /** 금융의 숲 실제 베리 경제 체험 및 선택 이유 기록(2026-12). */
  finSoc?: FinanceSociologySave;
  daily?: DailyState;
  expedition: ExpeditionProgress;
  homestead: Homestead;
  exploration: Exploration;
  forestTrail: ForestTrail;
  forestActivities: ForestActivities;
  story: StoryProgress;
  petFriends: PetFriends;
  adventure: AdventureProgress;
  forest: ForestKind;
  hub?: NewCurriculumUnitId;
  journey: Journey;
  multiplicationJourney: Journey;
  multiplicationFinal: MultiplicationFinal | null;
  multiplicationCompleted: boolean;
  multiplicationRewardClaimed: boolean;
  additionJourney: Journey;
  subtractionJourney: Journey;
  additionCompleted: boolean;
  subtractionCompleted: boolean;
  curriculum: CurriculumProgress;
  potions: { stock: number[]; berryMultiplier: 1 | 2 | 3; berryUntil: number; xpMultiplier: 1 | 2 | 3 | 4; xpUntil: number };
}
/** places는 소수 문제에서만 쓰며(저장하지 않아요) [나누어지는 수, 나누는 수, 답]의 소수점 아래 자리 수예요. 값은 모두 정수로 두고 이 자리 수로 소수점을 찍어 보여요. */
export interface Question { dividend: number; divisor: number; answer: number; remainder?: number; operation?: Operation; places?: readonly [number, number, number] }
export function formatScaled(value: number, places: number) {
  if (!places) return String(value);
  const text = String(Math.abs(value)).padStart(places + 1, '0'), whole = text.slice(0, -places), fraction = text.slice(-places).replace(/0+$/, '');
  return (value < 0 ? '-' : '') + whole + (fraction ? `.${fraction}` : '');
}
export const STAGE_DIVISION_DIFFICULTY = [
  { maxDividend: 80, maxAnswer: 9 },
  { maxDividend: 90, maxAnswer: 10 },
  { maxDividend: 90, maxAnswer: 12 },
  { maxDividend: 90, maxAnswer: 15 },
  { maxDividend: 100, maxAnswer: 20 },
  { maxDividend: 120, maxAnswer: 24 },
  { maxDividend: 140, maxAnswer: 28 },
  { maxDividend: 150, maxAnswer: 30 },
  { maxDividend: 160, maxAnswer: 36 },
  { maxDividend: 180, maxAnswer: 45 },
] as const;
export function newSave(nickname: string, character: number, grade: SchoolGrade = 3): Save {
  if (!nickname.trim() || [...nickname.trim()].length > 10 || !Number.isInteger(character) || character < 0 || character > 3 || !Number.isInteger(grade) || grade < 1 || grade > 6) throw new Error('이름은 1~10자, 학년과 캐릭터를 골라 주세요.');
  const hairstyle = CHARACTERS[character].style;
  // farm을 빼지 마세요: 계정 서버(worker/accounts.js)는 newSave에 있는 칸만 골라 보관해요.
  return { version: 28, homePlus: emptyPlus(), farm: emptyFarm(), bank: emptyBank(), market: emptyMarket(), donationClaims: [], fishing: emptyFishing(), donation: { given: 0, gifts: 0 }, workshop: emptyPotionWorkshop(), finSoc: emptyFinanceSociology(grade), profileId:crypto.randomUUID(), partyClaims:[], selectedTitleId:null, astralStudy:emptyAstralStudy(), world2: emptyWorldTwo(), career: emptyCareer(), grade, nickname: nickname.trim(), character, berries: 0, level: 1, xp: 0, weapon: 0, outfit: 0, weapons: { 0: 0 }, outfits: { 0: 0 }, ride: -1, rides: {}, pet: -1, pets: {}, hairstyle, hairstyles: { 0: true, [hairstyle]: true }, face: 0, faces: { 0: true }, teacherMode: false, best: 0, position: { x: 0, z: 8 }, tutorial: { collected: false, battle: false, shop: false }, settings: { music: true, sound: true, lowQuality: false, maxDividend: 0, multiplicationRange: 'stage', sessionMinutes: 0, focusUnit: 'all', spiralReview: true, practice: { operation: 'auto', tier: 1, skipPicker: false } }, learning: { elapsedSeconds: 0, correct: 0, wrong: 0, wrongQuestions: [] }, discoveries: { monsters: [], pets: [], outfits: [0] }, room: { furniture: [], inside: false, positions: {} }, forest: grade <= 2 ? 'addition' : 'division', journey: emptyJourney(), multiplicationJourney: emptyJourney(), multiplicationFinal: null, multiplicationCompleted: false, multiplicationRewardClaimed: false, additionJourney: emptyJourney(), subtractionJourney: emptyJourney(), additionCompleted: false, subtractionCompleted: false, curriculum: emptyCurriculumProgress(), potions: { stock: POTIONS.map(() => 0), berryMultiplier: 1, berryUntil: 0, xpMultiplier: 1, xpUntil: 0 }, garden: { rescued: 0, flowers: [-1, -1, -1] }, expedition: emptyExpedition(), story: emptyStory(), homestead: emptyHomestead(), exploration: emptyExploration(), forestTrail: emptyForestTrail(), forestActivities: emptyForestActivities(), petFriends: {}, adventure: emptyAdventure(grade) };
}

export function defaultRoomFurniturePosition(index: number): RoomFurniturePosition {
  const safe = Math.max(0, Math.floor(index));
  return { column: safe % ROOM_GRID_COLUMNS, row: Math.floor(safe / ROOM_GRID_COLUMNS) % ROOM_GRID_ROWS };
}
export function roomFurniturePosition(s: Save, id: number): RoomFurniturePosition {
  return s.room.positions[String(id)] ?? defaultRoomFurniturePosition(Math.max(0, s.room.furniture.indexOf(id)));
}
export function addRoomFurniture(s: Save, id: number) {
  if (!Number.isInteger(id) || id < 0 || id > 19 || s.room.furniture.includes(id) || s.room.furniture.length >= ROOM_GRID_COLUMNS * ROOM_GRID_ROWS) return false;
  const occupied = new Set(s.room.furniture.map(item => { const p = roomFurniturePosition(s, item); return `${p.column},${p.row}`; }));
  let position = defaultRoomFurniturePosition(s.room.furniture.length);
  outer: for (let row = 0; row < ROOM_GRID_ROWS; row++) for (let column = 0; column < ROOM_GRID_COLUMNS; column++) if (!occupied.has(`${column},${row}`)) { position = { column, row }; break outer; }
  s.room.furniture.push(id); s.room.positions[String(id)] = position; return true;
}
export function removeRoomFurniture(s: Save, id: number) {
  if (!s.room.furniture.includes(id)) return false;
  s.room.furniture = s.room.furniture.filter(item => item !== id); delete s.room.positions[String(id)]; return true;
}
export function placeRoomFurniture(s: Save, id: number, column: number, row: number) {
  if (!s.room.furniture.includes(id) || !Number.isInteger(column) || !Number.isInteger(row) || column < 0 || column >= ROOM_GRID_COLUMNS || row < 0 || row >= ROOM_GRID_ROWS) return false;
  const previous = roomFurniturePosition(s, id);
  const occupant = s.room.furniture.find(item => item !== id && roomFurniturePosition(s, item).column === column && roomFurniturePosition(s, item).row === row);
  s.room.positions[String(id)] = { column, row };
  if (occupant !== undefined) s.room.positions[String(occupant)] = previous;
  return true;
}
// 3학년 한 해의 모든 모험 지역. 계산 숲 네 곳과 교구형 수학 지역 일곱 곳을 함께 완주해요.
const CURRICULUM_UNITS: CurriculumUnitId[] = ['addition', 'subtraction', 'plane', 'multiplication', 'division', 'lengthTime', 'fractionDecimal', 'circle', 'fraction', 'measurement', 'pictograph', 'triangle'];
const ALL_UNITS: CurriculumUnitId[] = [...CURRICULUM_UNITS];
/** 4학년에서만 쓰는 삼각형 지역(각도와 삼각형을 두 지역으로 나눴어요). */
const GRADE4_ONLY_UNITS: CurriculumUnitId[] = ['triangle'];
export function curriculumUnitsForGrade(grade: SchoolGrade): CurriculumUnitId[] {
  const common = grade === 4 ? CURRICULUM_UNITS : CURRICULUM_UNITS.filter(unit => !GRADE4_ONLY_UNITS.includes(unit));
  if (grade === 1) return common.filter(unit => unit !== 'multiplication' && unit !== 'division');
  if (grade === 2) return common.filter(unit => unit !== 'division');
  return [...common];
}
/** 계산 선택도 모험 지도와 같은 학년 범위를 따릅니다. */
export function operationsForGrade(grade: SchoolGrade): Operation[] { return OPERATIONS.filter(op => curriculumUnitsForGrade(grade).includes(op)); }
/** Forest encounters always use that forest. Only the village arena uses a selected operation. */
export function battleMode(s: Save, arena: boolean): { operation: Operation; practice?: { operation: Operation; tier: PracticeTier } } {
  const allowed = operationsForGrade(s.grade), choice = s.settings.practice;
  const forest = allowed.includes(s.forest) ? s.forest : allowed[0];
  const operation = arena && choice.operation !== 'auto' && allowed.includes(choice.operation) ? choice.operation : forest;
  return { operation, practice: arena && choice.operation !== 'auto' ? { operation, tier: choice.tier } : undefined };
}
export const NEW_CURRICULUM_UNITS: NewCurriculumUnitId[] = ['plane', 'lengthTime', 'fractionDecimal', 'circle', 'fraction', 'measurement', 'pictograph', 'triangle'];
/** 학년마다 실제로 열려 있는 새 지역(삼각형 지역은 4학년에만 있어요). */
export function newUnitsForGrade(grade: SchoolGrade): NewCurriculumUnitId[] { return NEW_CURRICULUM_UNITS.filter(unit => grade === 4 || !GRADE4_ONLY_UNITS.includes(unit)); }
export function emptyCurriculumUnit(): CurriculumUnitProgress { return { completedMissions: [], stars: Array(10).fill(0), correct: 0, wrong: 0, hints: 0, rewardClaimed: false }; }
export function emptyCurriculumProgress(): CurriculumProgress {
  return { units: Object.fromEntries(ALL_UNITS.map(id => [id, emptyCurriculumUnit()])) as Record<CurriculumUnitId, CurriculumUnitProgress>, wrongSkills: [], graduationClaimed: false };
}
export function curriculumUnitComplete(s: Save, unit: CurriculumUnitId) {
  if (unit === 'division') return s.journey.maps.slice(1).every(map => map.cleared);
  if (unit === 'multiplication') return s.multiplicationCompleted;
  if (unit === 'addition') return s.additionCompleted;
  if (unit === 'subtraction') return s.subtractionCompleted;
  return s.curriculum.units[unit].completedMissions.length === 10;
}
export function canStartCurriculumMission(s: Save, unit: NewCurriculumUnitId, mission: number) {
  const progress = s.curriculum.units[unit];
  return Number.isInteger(mission) && mission >= 0 && mission < 10 && (s.teacherMode || operatorAccess() || mission === 0 || progress.completedMissions.includes(mission - 1));
}
export function recordCurriculumAttempt(s: Save, unit: CurriculumUnitId, correct: boolean, mission = 0, skill = '', usedHint = false) {
  const progress = s.curriculum.units[unit];
  if (correct) progress.correct++; else {
    progress.wrong++;
    if (skill) {
      const key = `${unit}:${skill}`;
      if (!s.curriculum.wrongSkills.some(item => `${item.unit}:${item.skill}` === key)) s.curriculum.wrongSkills.unshift({ unit, mission, skill });
      s.curriculum.wrongSkills = s.curriculum.wrongSkills.slice(0, 30);
    }
  }
  if (usedHint) progress.hints++;
}
export function completeCurriculumMission(s: Save, unit: NewCurriculumUnitId, mission: number, stars: number) {
  if (!canStartCurriculumMission(s, unit, mission) || !Number.isInteger(stars) || stars < 1 || stars > 3) throw new Error('학습 임무 기록을 저장할 수 없어요.');
  const progress = s.curriculum.units[unit], firstCompletion = !progress.completedMissions.includes(mission);
  progress.stars[mission] = Math.max(progress.stars[mission], stars);
  let berries = 0;
  if (firstCompletion) { progress.completedMissions.push(mission); progress.completedMissions.sort((a, b) => a - b); berries += Math.floor((30 + mission * 5) * burningBerryMultiplier(undefined, true)); }
  const unitCompleted = progress.completedMissions.length === 10;
  const unitRewarded = unitCompleted && !progress.rewardClaimed;
  if (unitRewarded) { progress.rewardClaimed = true; berries += Math.floor(300 * burningBerryMultiplier(undefined, true)); }
  s.berries += berries;
  return { firstCompletion, unitCompleted, unitRewarded, berries };
}
export function curriculumGraduationAvailable(s: Save) { return curriculumUnitsForGrade(s.grade).every(unit => curriculumUnitComplete(s, unit)); }
export function claimCurriculumGraduation(s: Save) {
  if (!s.teacherMode && !curriculumGraduationAvailable(s)) throw new Error(`${s.grade}학년 수학 모험 지역을 먼저 모두 통과해 주세요.`);
  if (s.curriculum.graduationClaimed) return 0;
  s.curriculum.graduationClaimed = true; s.berries += 1500; return 1500;
}
export function emptyJourney(): Journey { return { stage: 0, maps: Array.from({ length: 11 }, () => ({ berries: [], monsters: [], trees: [], cleared: false })) }; }
export function journeyFor(s: Save, forest: ForestKind = s.forest): Journey {
  switch (forest) {
    case 'multiplication': return s.multiplicationJourney;
    case 'addition': return s.additionJourney;
    case 'subtraction': return s.subtractionJourney;
    default: return s.journey;
  }
}
export function canEnter(s: Save, stage: number, forest: ForestKind = s.forest) { const journey = journeyFor(s, forest); return operationsForGrade(s.grade).includes(forest) && Number.isInteger(stage) && stage >= 0 && stage <= 10 && (s.teacherMode || operatorAccess() || stage <= 1 || journey.maps[stage - 1].cleared); }
export function collectBerry(s: Save, id: number) {
  const journey = journeyFor(s), stage = journey.stage, map = journey.maps[stage];
  if (!Number.isInteger(id) || !stageBerries(stage)[id] || map.berries.includes(id)) return 0;
  const value = (berryValue(stage) + OUTFITS[s.outfit].berryBonus) * burningBerryMultiplier(undefined, stage > 0); map.berries.push(id); s.berries += value; s.tutorial.collected = true; recordDaily(s, 'berry'); return value;
}
export function recordWrongAnswer(s: Save, q: Question) {
  s.learning.wrong++;
  if (q.places) return;
  const key = `${q.operation ?? 'division'}:${q.dividend}/${q.divisor}/${q.remainder ?? 0}`;
  if (!s.learning.wrongQuestions.some(item => `${item.operation ?? 'division'}:${item.dividend}/${item.divisor}/${item.remainder ?? 0}` === key)) s.learning.wrongQuestions.unshift({ ...q, operation: q.operation ?? 'division' });
  s.learning.wrongQuestions = s.learning.wrongQuestions.slice(0, 30);
}
export function recordCorrectAnswer(s: Save, monster: number, countLearning = true) {
  if (countLearning) { s.learning.correct++; recordDaily(s, 'correct'); }
  if (!s.discoveries.monsters.includes(monster)) s.discoveries.monsters.push(monster);
}
export const STAGE_STORIES = ['새싹 슬라임과 인사하고 들판의 봄빛을 되찾아요.', '버섯 요정의 길 안내를 받아 오솔길을 밝혀요.', '벚꽃 언덕에 흩어진 꽃잎 축제를 도와요.', '호숫가 친구들과 반짝이는 물길을 지켜요.', '도토리 정령과 숲의 가을 잔치를 준비해요.', '구름 정원의 바람 종을 다시 울려요.', '수정숲의 별빛 조각을 모아 길을 비춰요.', '눈꽃 산책길에 따뜻한 발자국을 남겨요.', '옛터의 돌기둥에 숨은 이야기를 찾아요.', '꽃섬 친구들과 무지개 축제를 열어요.'] as const;
export function treeDamage(s: Save) { return WEAPONS[s.weapon].treePower + s.weapons[s.weapon]; }
export function fellTree(s: Save, id: number, reward: 2 | 3 | 4) {
  const journey = journeyFor(s), map = journey.maps[journey.stage];
  if (!Number.isInteger(id) || !stageTrees(journey.stage)[id] || map.trees.includes(id) || ![2, 3, 4].includes(reward)) return 0;
  const gain = reward * burningBerryMultiplier(undefined, journey.stage > 0); map.trees.push(id); s.berries += gain; return gain;
}
export function finishHunt(s: Save, id: number, rewardEligible = true) {
  const journey = journeyFor(s), stage = journey.stage, map = journey.maps[stage], monsters = stageMonsters(stage);
  if (!Number.isInteger(id) || !monsters[id] || map.monsters.includes(id)) return null;
  map.monsters.push(id); const reward = grantReward(s, monsters[id].type, false, Date.now(), rewardEligible);
  let clearReward = 0;
  if (stage > 0 && map.monsters.length === monsters.length && !map.cleared) { map.cleared = true; clearReward = (clearBonus(stage) + OUTFITS[s.outfit].clearBonus) * burningBerryMultiplier(undefined, true); s.berries += clearReward; }
  let completionReward = 0;
  if (map.cleared && stage === 10 && (s.forest === 'addition' || s.forest === 'subtraction')) {
    const key = s.forest === 'addition' ? 'additionCompleted' : 'subtractionCompleted';
    if (!s[key]) { s[key] = true; completionReward = 1500; s.berries += completionReward; }
  }
  return { ...reward, clearReward, completionReward };
}
/** 클리어한 숲에 다시 나온 몬스터: 몇 번이든 연습 시합을 할 수 있고, 베리는 절반만 받아요(경험치는 그대로). */
export function rematchHunt(s: Save, id: number, rewardEligible = true) {
  const journey = journeyFor(s), stage = journey.stage, map = journey.maps[stage], monsters = stageMonsters(stage);
  if (stage < 1 || !map.cleared || !Number.isInteger(id) || !monsters[id] || !map.monsters.includes(id)) return null;
  const reward = grantReward(s, monsters[id].type, false, Date.now(), rewardEligible), keep = Math.ceil(reward.berries / 2);
  s.berries -= reward.berries - keep;
  return { ...reward, berries: keep, clearReward: 0, completionReward: 0 };
}
export function questionPool(level: number, stage = 0, maxDividend: 0 | 90 | 180 = 0): Question[] {
  const result: Question[] = [];
  const step = Math.min(10, Math.max(0, stage));
  const stageLimits = [0, 90, 90, 99, 99, 299, 499, 99, 299, 599, 999];
  const stageMaxAnswers = [0, 9, 12, 20, 30, 99, 150, 30, 99, 199, 250];
  let minDividend = step >= 5 && step !== 7 ? 100 : 10;
  let dividendLimit = step === 0 ? (level < 4 ? 90 : level < 7 ? 120 : 180) : stageLimits[step];
  if (maxDividend) {
    dividendLimit = Math.min(dividendLimit, maxDividend);
    if (minDividend > dividendLimit) minDividend = 10;
  }
  const multiplesOfTenOnly = step === 0 || step <= 2;
  const remainderOnly = step === 7 || step === 8 || step === 9;
  const exactOnly = step === 0 || step <= 6;
  const maxAnswer = step > 0 ? stageMaxAnswers[step] : level < 4 ? 9 : Number.POSITIVE_INFINITY;
  for (let n = minDividend; n <= dividendLimit; n++) {
    if (multiplesOfTenOnly && n % 10 !== 0) continue;
    for (let d = 2; d <= 9; d++) {
      const answer = Math.floor(n / d), remainder = n % d;
      if (!answer || answer > maxAnswer || (remainderOnly && remainder === 0)) continue;
      if (exactOnly && remainder !== 0) continue;
      result.push({ dividend: n, divisor: d, answer, remainder, operation: 'division' });
    }
  }
  return result;
}
export function multiplicationCarryCount(left: number, right: number) {
  let value = left, carry = 0, count = 0;
  while (value > 0) {
    const product = value % 10 * right + carry;
    if (product >= 10) count++;
    carry = Math.floor(product / 10);
    value = Math.floor(value / 10);
  }
  return count;
}
export function multiplicationHasCarrying(left: number, right: number) { return multiplicationCarryCount(left, right) > 0; }
function multiplicationRange(stage: number, review = false) {
  if (review) return { min: 2, max: 9, rightMin: 2, rightMax: 9, tables: true, carry: null as boolean | null };
  if (stage <= 1) return { min: 2, max: 5, rightMin: 2, rightMax: 5, tables: true, carry: null };
  if (stage === 2) return { min: 2, max: 9, rightMin: 2, rightMax: 9, tables: true, carry: null };
  if (stage === 3) return { min: 10, max: 90, rightMin: 2, rightMax: 5, tens: true, carry: null };
  if (stage === 4) return { min: 10, max: 90, rightMin: 2, rightMax: 9, tens: true, carry: null };
  if (stage === 5) return { min: 11, max: 49, rightMin: 2, rightMax: 4, carry: false };
  if (stage === 6) return { min: 11, max: 49, rightMin: 2, rightMax: 4, carry: true };
  if (stage === 7) return { min: 11, max: 59, rightMin: 2, rightMax: 5, carry: true };
  if (stage === 8) return { min: 11, max: 79, rightMin: 2, rightMax: 6, carry: true };
  if (stage === 9) return { min: 100, max: 299, rightMin: 2, rightMax: 6, carry: null };
  return { min: 11, max: 49, rightMin: 11, rightMax: 19, carry: null };
}
export function multiplicationQuestionPool(stage = 1, tablesOnly = false, review = false): Question[] {
  const rule = multiplicationRange(tablesOnly ? 2 : Math.min(10, Math.max(1, stage)), review);
  const result: Question[] = [];
  for (let left = rule.min; left <= rule.max; left++) {
    if ('tens' in rule && rule.tens && left % 10 !== 0) continue;
    for (let right = rule.rightMin; right <= rule.rightMax; right++) {
      if (rule.carry !== null && multiplicationHasCarrying(left, right) !== rule.carry) continue;
      result.push({ dividend: left, divisor: right, answer: left * right, operation: 'multiplication' });
    }
  }
  return result;
}
const recentQuestions: string[] = [];
export function pickQuestion(level: number, previous?: Question, stage = 0, maxDividend: 0 | 90 | 180 = 0): Question {
  const all = questionPool(level, stage, maxDividend), blocked = new Set(recentQuestions.slice(-Math.min(8, Math.floor(all.length / 2)))), key = (q: Question) => `division:${q.dividend}/${q.divisor}`;
  let pool = all.filter(q => key(q) !== (previous ? key(previous) : '') && !blocked.has(key(q)));
  if (!pool.length) pool = all;
  const picked = pool[Math.floor(Math.random() * pool.length)]; recentQuestions.push(`${picked.operation ?? 'division'}:${picked.dividend}/${picked.divisor}`); if (recentQuestions.length > 16) recentQuestions.shift(); return picked;
}
export function questionAnswerText(q: Question) { return q.places ? formatScaled(q.answer, q.places[2]) : q.remainder ? `${q.answer}R${q.remainder}` : String(q.answer); }
export function pickMultiplicationQuestion(stage = 1, previous?: Question, range: MultiplicationRange = 'stage', allowTableReview = true): Question {
  const review = allowTableReview && range === 'stage' && stage >= 9 && Math.random() < .3;
  const all = multiplicationQuestionPool(stage, range === 'tables', review);
  const key = (q: Question) => `${q.operation}:${q.dividend}x${q.divisor}`;
  const blocked = new Set(recentQuestions.slice(-Math.min(8, Math.floor(all.length / 2))));
  let pool = all.filter(q => key(q) !== (previous ? key(previous) : '') && !blocked.has(key(q)));
  if (!pool.length) pool = all;
  const picked = pool[Math.floor(Math.random() * pool.length)]; recentQuestions.push(key(picked)); if (recentQuestions.length > 16) recentQuestions.shift(); return picked;
}
export function additionHasCarry(a: number, b: number) {
  while (a > 0 || b > 0) { if (a % 10 + b % 10 >= 10) return true; a = Math.floor(a / 10); b = Math.floor(b / 10); }
  return false;
}
export function subtractionHasBorrow(a: number, b: number) {
  while (b > 0) { if (a % 10 < b % 10) return true; a = Math.floor(a / 10); b = Math.floor(b / 10); }
  return false;
}
// 2학년 수준 덧셈·뺄셈 10단계. a는 첫째 수, b는 둘째 수의 범위이고 carry/borrow는 받아올림·받아내림 여부(null은 상관없음).
export const ADDITION_RULES = [
  { a: [1, 9], b: [1, 9], carry: false, sum: [2, 10] },
  { a: [2, 9], b: [2, 9], carry: true, sum: [11, 18] },
  { a: [11, 89], b: [1, 9], carry: false, sum: [12, 99] },
  { a: [11, 89], b: [2, 9], carry: true, sum: [13, 99] },
  { a: [10, 89], b: [10, 89], carry: false, sum: [20, 99] },
  { a: [11, 89], b: [11, 89], carry: true, sum: [22, 99] },
  { a: [11, 99], b: [11, 99], carry: true, sum: [100, 198] },
  { a: [100, 899], b: [10, 99], carry: false, sum: [110, 999] },
  { a: [100, 899], b: [10, 99], carry: true, sum: [110, 999] },
  { a: [100, 899], b: [100, 899], carry: null, sum: [200, 999] },
] as const;
export const SUBTRACTION_RULES = [
  { a: [2, 9], b: [1, 8], borrow: false },
  { a: [11, 18], b: [2, 9], borrow: true },
  { a: [11, 99], b: [1, 9], borrow: false },
  { a: [11, 99], b: [2, 9], borrow: true },
  { a: [20, 99], b: [10, 89], borrow: false },
  { a: [21, 99], b: [11, 89], borrow: true },
  { a: [100, 199], b: [11, 99], borrow: null },
  { a: [100, 899], b: [10, 99], borrow: false },
  { a: [100, 899], b: [10, 99], borrow: true },
  { a: [101, 999], b: [100, 899], borrow: null },
] as const;
export function additionFits(stage: number, a: number, b: number) {
  const rule = ADDITION_RULES[Math.min(10, Math.max(1, stage)) - 1];
  return a >= rule.a[0] && a <= rule.a[1] && b >= rule.b[0] && b <= rule.b[1] && a + b >= rule.sum[0] && a + b <= rule.sum[1] && (rule.carry === null || additionHasCarry(a, b) === rule.carry);
}
export function subtractionFits(stage: number, a: number, b: number) {
  const rule = SUBTRACTION_RULES[Math.min(10, Math.max(1, stage)) - 1];
  return a >= rule.a[0] && a <= rule.a[1] && b >= rule.b[0] && b <= rule.b[1] && a > b && (rule.borrow === null || subtractionHasBorrow(a, b) === rule.borrow);
}
function pickSimpleQuestion(operation: 'addition' | 'subtraction', stage: number, previous?: Question): Question {
  const step = Math.min(10, Math.max(1, stage)), rule = operation === 'addition' ? ADDITION_RULES[step - 1] : SUBTRACTION_RULES[step - 1];
  const fits = operation === 'addition' ? additionFits : subtractionFits, key = (a: number, b: number) => `${operation}:${a}/${b}`;
  const between = (range: readonly [number, number]) => range[0] + Math.floor(Math.random() * (range[1] - range[0] + 1));
  const blocked = new Set(recentQuestions.slice(-8)); let fallback: [number, number] | null = null;
  for (let tries = 0; tries < 2000; tries++) {
    const a = between(rule.a), b = between(rule.b); if (!fits(step, a, b)) continue;
    fallback ??= [a, b];
    if (previous && previous.operation === operation && previous.dividend === a && previous.divisor === b) continue;
    if (blocked.has(key(a, b)) && tries < 1500) continue;
    fallback = [a, b]; break;
  }
  const [a, b] = fallback!; recentQuestions.push(key(a, b)); if (recentQuestions.length > 16) recentQuestions.shift();
  return { dividend: a, divisor: b, answer: operation === 'addition' ? a + b : a - b, operation };
}
export function pickAdditionQuestion(stage = 1, previous?: Question) { return pickSimpleQuestion('addition', stage, previous); }
export function pickSubtractionQuestion(stage = 1, previous?: Question) { return pickSimpleQuestion('subtraction', stage, previous); }
/** 5·6학년 숲: 4단계부터 소수 계산 문제를 섞어요(5학년은 덧셈·뺄셈·곱셈, 6학년은 나눗셈까지). */
function decimalQuestion(grade: SchoolGrade, operation: Operation, stage: number, previous?: Question): Question | null {
  if (grade < 5 || stage < 3) return null;
  const between = (low: number, high: number) => low + Math.floor(Math.random() * (high - low + 1));
  for (let attempt = 0; attempt < 6; attempt++) {
    const p = stage >= 6 && Math.random() < .5 ? 2 : 1, low = p === 1 ? 11 : 101, high = p === 1 ? 150 : 899;
    let q: Question | null = null;
    if (operation === 'addition') { const a = between(p===1?111:1011,p===1?850:8999), b = between(p===1?111:1011,p===1?850:8999); q = { dividend: a, divisor: b, answer: a + b, operation, places: [p, p, p] }; }
    else if (operation === 'subtraction') { const min=p===1?111:1011; const a = between(min*2,p===1?850:8999), b = between(min,a-Math.floor(min/2)); q = { dividend: a, divisor: b, answer: a - b, operation, places: [p, p, p] }; }
    else if (operation === 'multiplication') {
      if (stage >= 5 && Math.random() < .5) { const a = between(11, 49), b = between(2, 9); q = { dividend: a, divisor: b, answer: a * b, operation, places: [1, 1, 2] }; }
      else { const a = between(low, p === 1 ? 99 : 499), n = between(2, 9); q = { dividend: a, divisor: n, answer: a * n, operation, places: [p, 0, p] }; }
    } else if (operation === 'division' && grade >= 6) {
      if (stage >= 6 && Math.random() < .4) { const b = between(2, 9), k = between(2, 9); q = { dividend: b * k, divisor: b, answer: k, operation, places: [1, 1, 0] }; }
      else { const n = between(2, 9), quotient = between(low, p === 1 ? 99 : 499); q = { dividend: quotient * n, divisor: n, answer: quotient, operation, places: [p, 0, p] }; }
    }
    if (!q) return null;
    if (!previous?.places || previous.operation !== q.operation || previous.dividend !== q.dividend || previous.divisor !== q.divisor) return q;
  }
  return null;
}
/** 3학년 학교 평가에서 자주 나오는 곱하는 수가 두 자리 수인 곱셈이에요(40×30, 35×25, 15×50처럼). 답은 네 자리 이하예요. */
function pickTwoDigitMultiplier(previous?: Question): Question {
  for (let attempt = 0; attempt < 20; attempt++) {
    const tens = Math.random() < .4;
    const left = tens ? (2 + Math.floor(Math.random() * 7)) * 10 : 11 + Math.floor(Math.random() * 39);
    const right = tens ? (2 + Math.floor(Math.random() * 4)) * 10 : 20 + Math.floor(Math.random() * 31);
    if (left * right > 2400 || (previous && previous.dividend === left && previous.divisor === right)) continue;
    return { dividend: left, divisor: right, answer: left * right, operation: 'multiplication' };
  }
  return { dividend: 35, divisor: 25, answer: 875, operation: 'multiplication' };
}
function gradeWholeQuestion(grade:SchoolGrade,operation:'addition'|'subtraction',stage:number,previous?:Question):Question {
    const step=Math.min(10,Math.max(1,stage)),floor=grade===3?100:1000,ceiling=grade===3?Math.min(899,250+step*60):Math.min(7999,2200+step*550);
    const between=(lo:number,hi:number)=>lo+Math.floor(Math.random()*(hi-lo+1));
    for(let i=0;i<25;i++){
      const a=operation==='addition'?between(floor,ceiling):between(grade===3?200+step*35:2000+step*300,grade===3?Math.min(999,400+step*60):Math.min(9999,ceiling*2));
      const b=between(floor,operation==='addition'?Math.min(ceiling,9999-a):a-Math.max(20,floor/2));
      if(previous?.dividend===a&&previous?.divisor===b)continue;
      return {dividend:a,divisor:b,answer:operation==='addition'?a+b:a-b,operation};
    }
    return {dividend:floor*3+7,divisor:floor+9,answer:operation==='addition'?floor*4+16:floor*2-2,operation};
  }
function pickGradeOperationQuestion(grade: SchoolGrade, operation: Operation, stage: number, previous: Question | undefined, level: number, maxDividend: 0 | 90 | 180, range: MultiplicationRange) {
  if (grade >= 5 && Math.random() < .5) { const decimal = decimalQuestion(grade, operation, operation==='addition'||operation==='subtraction'?Math.max(3,stage):stage, previous); if (decimal) return decimal; }
  if(grade>=3&&(operation==='addition'||operation==='subtraction'))return gradeWholeQuestion(grade,operation,stage,previous);
  if (operation === 'addition') return pickAdditionQuestion(grade === 1 ? Math.min(2, stage) : grade === 2 ? Math.min(6, stage) : stage, previous);
  if (operation === 'subtraction') return pickSubtractionQuestion(grade === 1 ? Math.min(2, stage) : grade === 2 ? Math.min(6, stage) : stage, previous);
  if (operation === 'multiplication' && grade === 3 && range === 'stage' && stage >= 8 && Math.random() < .4) return pickTwoDigitMultiplier(previous);
  // 고학년 첫 단계에서는 기초 구구단보다 자리 수가 있는 곱셈을 연습해요.
  if (operation === 'multiplication') return pickMultiplicationQuestion(grade === 2 ? Math.min(2, stage) : grade >= 4 && range === 'stage' ? Math.min(10, stage + 4) : stage, previous, grade === 2 ? 'tables' : range, grade < 4);
  if (grade >= 4) {
    const divisor = 10 + Math.floor(Math.random() * Math.min(40, 10 + stage * 3));
    const answer = 2 + Math.floor(Math.random() * Math.min(90, 8 + stage * 5));
    const remainder = stage >= 7 ? Math.floor(Math.random() * Math.min(divisor, 10)) : 0;
    return { dividend: divisor * answer + remainder, divisor, answer, remainder, operation: 'division' as const };
  }
  return pickQuestion(level, previous, stage, maxDividend);
}
export function practiceQuestion(operation: Operation, tier: PracticeTier, previous?: Question, level = 1, grade: SchoolGrade = 3): Question {
  const stage = PRACTICE_STAGES[operation][tier];
  return pickGradeOperationQuestion(grade, operation, stage, previous, level, 0, 'stage');
}
export function multiplicationUsesStory(monsterIndex: number) {
  return Number.isInteger(monsterIndex) && monsterIndex >= 0 && (monsterIndex + 1) % 3 === 0;
}
export function startMultiplicationFinal(s: Save): MultiplicationFinal | null {
  if (!s.teacherMode && !s.multiplicationJourney.maps[10].cleared) return null;
  if (!s.multiplicationFinal) {
    const q = multiplicationQuestionPool(2)[Math.floor(Math.random() * multiplicationQuestionPool(2).length)];
    s.multiplicationFinal = { left: q.dividend, right: q.divisor, step: 0 };
  }
  return s.multiplicationFinal;
}
export function answerMultiplicationFinal(s: Save, answer: number) {
  const gate = s.multiplicationFinal; if (!gate) return { correct: false, complete: false, reward: false };
  const expected = gate.step === 0 ? gate.left * gate.right : gate.left;
  if (answer !== expected) return { correct: false, complete: false, reward: false };
  if (gate.step === 0) { gate.step = 1; return { correct: true, complete: false, reward: false }; }
  s.multiplicationCompleted = true; s.multiplicationFinal = null;
  const reward = !s.multiplicationRewardClaimed;
  if (reward) s.multiplicationRewardClaimed = true;
  return { correct: true, complete: true, reward };
}
/** 물약 효과. berryMultiplier·xpMultiplier에는 수학자 카드 보너스(2026-12-16)가 곱해져 있어요. 물약만의 배수는 berryPotion·xpPotion. unit을 주면 그 단원에서만 켜지는 카드 효과도 더해요. */
export function potionEffects(s: Save, now = Date.now(), unit?: CurriculumUnitId) {
  const scholar = scholarBonus(s, unit), berryPotion = s.potions.berryUntil > now ? s.potions.berryMultiplier : 1, xpPotion = s.potions.xpUntil > now ? s.potions.xpMultiplier : 1;
  return {
    berryPotion, xpPotion,
    berryMultiplier: berryPotion * (1 + scholar.berry),
    berrySeconds: Math.max(0, Math.ceil((s.potions.berryUntil - now) / 1000)),
    xpMultiplier: xpPotion * (1 + scholar.xp),
    xpSeconds: Math.max(0, Math.ceil((s.potions.xpUntil - now) / 1000)),
  } as const;
}
/** 전직 수련 문제로 세는 조건. 숲·시합장이 같은 판정(보상 자격과 같아요: 힌트를 쓰거나 너무 쉬운 연습은 세지 않아요)을 써요. */
export function careerTrialCounts(s: Save, question: Question, usedHint: boolean, practiceTier?: PracticeTier): boolean {
  return battleRewardReason(s, question, usedHint, practiceTier) === null;
}
/** 학년보다 쉬운 반복 계산과 힌트로 정답을 확인한 시합은 연습으로만 인정해요. */
export function battleRewardReason(s: Save, question: Question, usedHint: boolean, practiceTier?: PracticeTier): 'hint' | 'easy' | null {
  if (usedHint) return 'hint';
  // 고른 쉬움 단계는 곱셈·나눗셈도 보상 없는 연습이에요. 물약 배율 적용 전 판정해요.
  if (s.grade >= 3 && practiceTier === 0) return 'easy';
  if (s.grade >= 3 && !question.places && (question.operation === 'addition' || question.operation === 'subtraction')
    && (practiceTier !== undefined && practiceTier < 2 || question.dividend < 100 && question.divisor < 100 && question.answer < 100)) return 'easy';
  return null;
}
/** 2026-11-21: 수학 정답 베리가 레벨과 함께 커져요(정답 한 판마다 레벨 × 8베리). */
export const MATH_BERRY_PER_LEVEL=8;
export function mathLevelBerries(level:number,rounds=1){const safe=Math.max(1,Math.min(100000,Math.floor(Number.isFinite(level)?level:1)));return safe*MATH_BERRY_PER_LEVEL*Math.max(1,Math.floor(rounds));}
/** A correct math answer keeps at least 20% of the next-level XP at high levels. */
export function mathQuestionXp(level:number,base:number,questions=1){return 2*Math.max(base,Math.ceil(Math.max(1,Math.min(100000,level))*4)*questions);}
/** 수학숲의 단원 문제·원정·마지막 문 정답 보상. 부르는 곳이 모두 수학숲이라 새해 이벤트에서 수학숲 배수를 써요. */
export function grantMathQuestionXp(s:Save,base=12,now=Date.now(),unit?:CurriculumUnitId){chargeBerryMachine(s);chargePotionWorkshop(s,1);const effects=potionEffects(s,now,unit),tb=titleBonus(s),berries=Math.floor(mathLevelBerries(s.level)*effects.berryMultiplier*burningBerryMultiplier(now,true)*berryMachineMultiplier(s)*tb.berries);s.berries=Math.min(1e9,s.berries+berries);const xp=Math.floor(mathQuestionXp(s.level,base)*effects.xpMultiplier*burningXpMultiplier(now,true)*tb.xp);s.xp+=xp;let levels=0;while(s.level<100000&&s.xp>=s.level*40){s.xp-=s.level*40;s.level++;levels++;s.berries=Math.min(1e9,s.berries+20+({30:30000,50:50000,100:100000}[s.level]??0));}if(s.level===100000)s.xp=Math.min(s.xp,s.level*40-1);return {xp,levels,berries};}
/** 2026-12-19: 시합장도 사냥처럼 하루(한국 날짜) 첫 100판만 온전한 보상, 그 뒤에는 25%예요. 서버 천장(realtime/hall-ceiling.mjs)도 같은 grantReward를 써서 이 규칙이 그대로 따라와요. */
export const ARENA_DAILY_FULL_REWARDS=100;
export const ARENA_DAILY_OVER_MULTIPLIER=.25;
export function kstDateKey(now:number){return new Date(now+9*3_600_000).toISOString().slice(0,10);}
/** 날짜 기록(arenaDate)은 앞으로만 가요. 기기 날짜를 과거로 돌려도 가장 늦은 날짜를 기준으로 세요(서버 시각을 받았다면 now가 이미 서버 기준이에요). */
function arenaEffectiveDate(s:Save,now:number){const d=s.career.daily,today=kstDateKey(now);return d.arenaDate&&d.arenaDate>today?d.arenaDate:today;}
export function arenaDailyCount(s:Save,now=Date.now()){const d=s.career.daily;return Number.isFinite(now)&&d.arenaDate===arenaEffectiveDate(s,now)?d.arena??0:0;}
/** 서버 시각이 없는데 기기 날짜가 기록보다 과거면(시계를 돌렸을 수 있어요) 게임은 계속하되 보상은 1/4로 보수적으로 줘요. */
export function arenaRewardMultiplier(s:Save,now=Date.now()){const d=s.career.daily;if(Number.isFinite(now)&&!burningClockSynced()&&d.arenaDate&&d.arenaDate>kstDateKey(now))return ARENA_DAILY_OVER_MULTIPLIER;return arenaDailyCount(s,now)>=ARENA_DAILY_FULL_REWARDS?ARENA_DAILY_OVER_MULTIPLIER:1;}
function recordArenaReward(s:Save,now:number){if(!Number.isFinite(now))return;const date=arenaEffectiveDate(s,now),d=s.career.daily;d.arena=(d.arenaDate===date?d.arena??0:0)+1;d.arenaDate=date;}
export function rewardFor(s: Save, monster: number, arena: boolean, now = Date.now(), eligible = true) {
  const m = MONSTERS[monster], w = WEAPONS[s.weapon];
  const { berryMultiplier, xpMultiplier } = potionEffects(s, now);
  const tb = titleBonus(s);
  const stage = arena ? 0 : journeyFor(s).stage;
  const baseBerries = m.berry + (arena ? 0 : 2 + stage * 5);
  const berries = stage > 0 ? Math.round(baseBerries * 1.1) : baseBerries;
  const xp = stage > 0 ? Math.round(m.xp * 1.1) : m.xp;
  const levelBerries = mathLevelBerries(s.level, arena ? 1 : monsterBattleRounds(monster, false));
  const arenaMul = arena ? arenaRewardMultiplier(s, now) : 1;
  return {
    berries: eligible ? Math.floor((2*(berries + w.bonus) + levelBerries) * berryMultiplier * burningBerryMultiplier(now, stage > 0) * berryMachineMultiplier(s) * tb.berries * arenaMul) : 0,
    xp: eligible ? Math.floor((mathQuestionXp(s.level,xp,arena?1:stage===10&&monster===stageMonsters(10).at(-1)!.type?5:monsterBattleRounds(monster,false)) + 2*OUTFITS[s.outfit].xpBonus) * xpMultiplier * burningXpMultiplier(now, stage > 0) * tb.xp * arenaMul) : 0,
    score: eligible && arena ? Math.round(m.score * (w.multiplier + s.weapons[s.weapon] * 0.1)) : 0,
  };
}
export function grantReward(s: Save, monster: number, arena: boolean, now = Date.now(), eligible = true) {
  const reward = rewardFor(s, monster, arena, now, eligible); let levels = 0;
  const milestones: { level: number; berries: number }[] = [];
  s.berries = Math.min(1e9,s.berries + reward.berries); s.xp += reward.xp; s.tutorial.battle = true; let ingredients: IngredientDrop[] = []; if (eligible) { if (arena) recordArenaReward(s, now); recordDaily(s, 'monster'); chargePotionWorkshop(s, arena ? 1 : monsterBattleRounds(monster, false)); ingredients = arena || monster >= 5 ? dropMathBattleIngredient(s, monster, arena) : dropHuntingIngredient(s, monster >= 3 ? 1 : 0, nextDropSeq(s)); }
  while (s.level < 100000 && s.xp >= s.level * 40) {
    s.xp -= s.level * 40; s.level++; s.berries = Math.min(1e9,s.berries + 20); levels++;
    const gift = s.level === 30 ? 30_000 : s.level === 50 ? 50_000 : s.level === 100 ? 100_000 : 0;
    if (gift) { s.berries = Math.min(1e9,s.berries + gift); milestones.push({ level: s.level, berries: gift }); }
  }
  if(s.level===100000)s.xp=Math.min(s.xp,s.level*40-1);
  return { ...reward, levels, milestones, ingredients };
}
/** Combat power is separate from all learning reward bonuses. */
export function huntingCompanionStats(s:{pet?:number;outfit?:number}){const armor=s.outfit===undefined?1:dawnItem('outfit',s.outfit)?1.25:skywardItem('outfit',s.outfit)?1.2:worldTwoEquipment('outfit',s.outfit)?1.15:1;return s.pet===PPOJJAK_PET_ID?{maxHpMultiplier:1.35*armor,damageReduction:.2}:{maxHpMultiplier:armor,damageReduction:0};}
export function huntingPower(s:Pick<Save,'level'|'weapon'|'weapons'>&{pet?:number;selectedTitleId?:TitleId|null}){const w=WEAPONS[s.weapon]??WEAPONS[0],upgrade=Math.max(0,Math.min(10,s.weapons[s.weapon]??0)),level=Math.min(100000,s.level);return (8+level*1.15+Math.sqrt(level)*1.8)*(1+(w.treePower-1)*.22+upgrade*.15)*(s.pet===PPOJJAK_PET_ID?1.45:1)*(s.selectedTitleId?titleBonus(s as Save).attack:1);} // 레벨의 힘을 키우되 기존 무기·강화 배율은 유지해요.
/** 2026-11-21: 사냥 구역마다 하루 첫 100마리만 온전한 보상, 그 뒤에는 25%예요. */
export const HUNT_DAILY_FULL_REWARDS=100;
export function huntingRewardFor(s:Save,zone:number,now=Date.now()){
  const z=HUNT_ZONES[zone];if(!z||s.level<z.level||!Number.isFinite(now)||!Number.isFinite(new Date(now).getTime()))return {berries:0,xp:0,eligible:false,multiplier:0};
  const date=todayKey(new Date(now)),count=s.career.daily.date===date?s.career.daily.counts[zone]:0;
  // Never penalize the highest zone this player can actually enter.
  const higherZoneOpen=HUNT_ZONES.some(next=>next.level>z.level&&s.level>=next.level);
  const multiplier=(higherZoneOpen&&s.level>=z.level+20?.1:1)*(count>=HUNT_DAILY_FULL_REWARDS?.25:1),potion=potionEffects(s,now),tb=titleBonus(s);
  return {berries:Math.floor(z.berries*multiplier*potion.berryMultiplier*burningBerryMultiplier(now)*tb.huntBerries*berryMachineMultiplier(s)*(s.pet===PPOJJAK_PET_ID?1.5:1)),xp:Math.floor(z.xp*multiplier*potion.xpMultiplier*burningXpMultiplier(now)*tb.xp*(s.pet===PPOJJAK_PET_ID?1.4:1)),eligible:true,multiplier};
}
const huntingClaims=new WeakMap<Save,Set<string>>();
export function grantHuntingReward(s:Save,zoneOrEvent:number|HuntDefeatEvent,enemyTypeOrNow:string|number='melee',now=Date.now()){
  const zero={berries:0,xp:0,score:0,levels:0,milestones:[] as {level:number;berries:number}[],eligible:false,multiplier:0};
  const event=typeof zoneOrEvent==='number'?null:zoneOrEvent,zone=typeof zoneOrEvent==='number'?zoneOrEvent:zoneOrEvent.zone;
  if(event?.practice||event?.encounter)return zero;if(typeof enemyTypeOrNow==='number')now=enemyTypeOrNow;
  if(event){const claims=huntingClaims.get(s)??new Set<string>();if(claims.has(event.id))return zero;claims.add(event.id);huntingClaims.set(s,claims);}
  const reward=huntingRewardFor(s,zone,now);if(!reward.eligible)return zero;
  const date=todayKey(new Date(now));if(s.career.daily.date!==date)s.career.daily={...s.career.daily,date,counts:[0,0,0,0]};
  chargeBerryMachine(s);s.career.daily.counts[zone]++;s.career.stats.defeats++;s.career.stats.byZone[zone]++;s.career.stats.totalBerries+=reward.berries;s.career.stats.totalXp+=reward.xp;
  const enemyType=event?.enemyType??(typeof enemyTypeOrNow==='string'?enemyTypeOrNow:'melee');if(['melee','charge','ranged'].includes(enemyType)&&!s.career.stats.seen.includes(enemyType))s.career.stats.seen.push(enemyType);
  s.berries=Math.min(1e9,s.berries+reward.berries);s.xp+=reward.xp;let levels=0;const milestones:{level:number;berries:number}[]=[];
  while(s.level<100000&&s.xp>=s.level*40){s.xp-=s.level*40;s.level++;levels++;s.berries=Math.min(1e9,s.berries+20);const gift=s.level===30?30000:s.level===50?50000:s.level===100?100000:0;if(gift){s.berries=Math.min(1e9,s.berries+gift);milestones.push({level:s.level,berries:gift});}}
  if(s.level===100000)s.xp=Math.min(s.xp,s.level*40-1);
  return {...reward,score:0,levels,milestones};
}
export function buy(s: Save, kind: 'weapon' | 'outfit', id: number): string {
  const items = kind === 'weapon' ? WEAPONS : OUTFITS;
  const owned = kind === 'weapon' ? s.weapons : s.outfits;
  if (!Number.isInteger(id) || !items[id]) throw new Error('없는 장비예요.');
  if (Object.hasOwn(owned, id)) { s[kind] = id; return '장착했어요!'; }
  if(worldTwoEquipment(kind,id))throw Error(worldTwoEquipmentSource(kind,id)+'으로 얻어요.');
  if (s.berries < items[id].price) throw new Error(`${items[id].price - s.berries}베리가 더 필요해요.`);
  s.berries -= items[id].price; owned[id] = 0; s[kind] = id; return '새 장비를 장착했어요!';
}
export function upgrade(s: Save, kind: 'weapon' | 'outfit', id: number): string {
  const owned = kind === 'weapon' ? s.weapons : s.outfits;
  const costs = kind === 'weapon' ? WEAPON_UPGRADES : OUTFIT_UPGRADES;
  if (!Object.hasOwn(owned, id)) throw new Error('먼저 장비를 구매해 주세요.');
  const cost = costs[owned[id]];
  if (cost === undefined) throw new Error('가장 멋진 단계예요!');
  if (s.berries < cost) throw new Error(`${cost - s.berries}베리가 더 필요해요.`);
  s.berries -= cost; owned[id]++; return `${owned[id]}단계로 강화했어요!`;
}
export function buyRide(s: Save, id: number): string {
  const ride = RIDES[id];
  if (!Number.isInteger(id) || !ride) throw new Error('없는 탈것이에요.');
  if (s.rides[id]) { s.ride = id; return `${ride.name}에 탔어요!`; }
  if (s.berries < ride.price) throw new Error(`${ride.price - s.berries}베리가 더 필요해요.`);
  s.berries -= ride.price; s.rides[id] = true; s.ride = id; return `${j(ride.name, '을를')} 만나 함께 달려요!`;
}
export function dismount(s: Save) { s.ride = -1; return '탈것에서 내려 천천히 걸어요.'; }
export function buyPet(s: Save, id: number): string {
  const pet = PETS[id]; if (!Number.isInteger(id) || !pet) throw new Error('없는 펫이에요.');
  if (s.pets[id]) { s.pet = id; return `${j(pet.name, '와과')} 함께 모험해요!`; }
  if (s.berries < pet.price) throw new Error(`${pet.price - s.berries}베리가 더 필요해요.`);
  s.berries -= pet.price; s.pets[id] = true; s.pet = id; return `${j(pet.name, '이가')} 새 친구가 되었어요!`;
}
export function unequipPet(s: Save) { s.pet = -1; return '펫이 포근한 집에서 쉬어요.'; }
export function buyLook(s: Save, kind: 'hairstyle' | 'face', id: number): string {
  const items = kind === 'hairstyle' ? HAIRSTYLES : FACES, owned = kind === 'hairstyle' ? s.hairstyles : s.faces;
  if (!Number.isInteger(id) || !items[id]) throw new Error('없는 꾸미기예요.');
  if (!owned[id]) { if (s.berries < items[id].price) throw new Error(`${items[id].price - s.berries}베리가 더 필요해요.`); s.berries -= items[id].price; owned[id] = true; }
  s[kind] = id; return kind === 'hairstyle' ? '새 헤어스타일로 변신했어요!' : '새로운 표정으로 변신했어요!';
}
export const NICKNAME_CHANGE_PRICE = 100_000;
export function quoteNicknameChange(s: Pick<Save, 'nickname' | 'berries'>, proposed: string) {
  const name = proposed.trim();
  if (!name || [...name].length > 10 || /[\u0000-\u001f\u007f<>]/.test(name)) throw new Error('닉네임은 1~10자로 적어 주세요.');
  if (isBlockedNickname(name.normalize('NFKC'))) throw new Error('다른 모험가 이름을 골라 주세요.');
  if (name === s.nickname) throw new Error('지금 쓰는 닉네임과 같아요.');
  if (s.berries < NICKNAME_CHANGE_PRICE) throw new Error(`${(NICKNAME_CHANGE_PRICE - s.berries).toLocaleString()}베리가 더 필요해요.`);
  return name;
}
export function changeNickname(s: Save, proposed: string) {
  const name = quoteNicknameChange(s, proposed);
  s.nickname = name;
  s.berries -= NICKNAME_CHANGE_PRICE;
}
export function buyPotion(s: Save, id: number, now = Date.now()) {
  const potion = POTIONS[id]; if (!Number.isInteger(id) || !potion) throw new Error('없는 물약이에요.');
  if (WORKSHOP_ONLY_POTIONS.includes(id)) throw new Error(`${j(potion.name, '은는')} 물약 공방에서 수학 지혜 구슬로 만들어요.`);
  const limited = SHOP_LIMITED_POTIONS.includes(id) && !s.teacherMode;
  if (limited && shopBoostRemaining(s, now) <= 0) throw new Error(`베리·경험치 물약은 하루 ${SHOP_BOOST_DAILY_LIMIT}병까지 살 수 있어요. 물약 공방에서 수학으로 더 만들어요!`);
  if (s.potions.stock[id] >= 99) throw new Error('이 물약은 99개까지 보관할 수 있어요.');
  if (s.berries < potion.price) throw new Error(`${potion.price - s.berries}베리가 더 필요해요.`);
  s.berries -= potion.price; s.potions.stock[id]++; if (limited) recordShopBoost(s, now); return `${j(potion.name, '을를')} 가방에 넣었어요!`;
}
/** 물약 공방: 수학 정답으로 모은 지혜 구슬로 배수 물약을 만들어요. 베리는 들지 않아요. */
export function brewPotion(s: Save, id: number) {
  const recipe = workshopRecipe(id), potion = POTIONS[id];
  if (!Number.isInteger(id) || !recipe || !potion) throw new Error('공방에서 만들 수 없는 물약이에요.');
  if (s.potions.stock[id] >= 99) throw new Error('이 물약은 99개까지 보관할 수 있어요.');
  const w = potionWorkshopOf(s);
  if (w.orbs < recipe.orbs) throw new Error(`지혜 구슬이 ${recipe.orbs - w.orbs}개 더 필요해요. 수학숲에서 문제를 맞혀 모아요!`);
  w.orbs -= recipe.orbs; w.brewed = Math.min(1e9, w.brewed + 1); s.potions.stock[id]++;
  return `가마솥이 보글보글! ${j(potion.name, '을를')} 만들었어요.`;
}
export function useHuntingSupply(s:Save,id:number,activate:(id:number)=>SupplyUseResult){
 const item=huntingSupply(id);if(!item||!s.potions.stock[id])throw new Error('가방에 이 보급품이 없어요.');
 const result=activate(id);if(!result.used)throw new Error(supplyFailure(result.reason));
 s.potions.stock[id]--;
 return item.kind==='food'?item.name+' 먹는 중 · '+item.durationSeconds+'초 동안 체력을 회복해요.':item.name+' 사용 · 체력 '+Math.round(result.healed)+' 회복!';
}
export function usePotion(s: Save, id: number, now = Date.now()) {
  const potion = POTIONS[id]; if (!Number.isInteger(id) || !potion || !s.potions.stock[id]) throw new Error('가방에 이 물약이 없어요.');
  if (potion.kind !== 'berry' && potion.kind !== 'xp') throw new Error('사냥터의 음식·물약 빠른 버튼으로 사용해 주세요.');
  const effects = potionEffects(s, now);
  if (potion.kind === 'berry' && effects.berrySeconds) throw new Error(`베리 물약 효과가 ${Math.ceil(effects.berrySeconds / 60)}분 정도 남아 있어요.`);
  if (potion.kind === 'xp' && effects.xpSeconds) throw new Error(`경험치 물약 효과가 ${Math.ceil(effects.xpSeconds / 60)}분 정도 남아 있어요.`);
  s.potions.stock[id]--;
  if (potion.kind === 'berry') { s.potions.berryMultiplier = potion.multiplier as 2 | 3; s.potions.berryUntil = now + Math.round(potion.durationMinutes * 60_000 * (1 + scholarBonus(s).craft)); }
  else { s.potions.xpMultiplier = potion.multiplier as 2 | 3 | 4; s.potions.xpUntil = now + Math.round(potion.durationMinutes * 60_000 * (1 + scholarBonus(s).craft)); }
  return `${j(potion.name, '을를')} 사용했어요. ${Math.round(potion.durationMinutes * (1 + scholarBonus(s).craft))}분 동안 효과가 있어요!`;
}
/** 교사용 코드(`teacher`)의 SHA-256. 더 어려운 코드로 바꾸려면 새 코드의 해시로 교체하세요(README 참고). */
export const TEACHER_CODE_HASH = '1057a9604e04b274da5a4de0c8f4b4868d9b230989f8c8c6a28221143cc5a755';
export function enableTeacherMode(s: Save, code: string, teacherHash = TEACHER_CODE_HASH): string {
  return applyTeacherCode(s, code, teacherHash);
}
export function applyTeacherCode(s: Save, code: string, teacherHash = TEACHER_CODE_HASH): string {
  if (code === 'hyperreal') {
    unlockTeacherMode(s);
    s.level = 1000; s.xp = 0; s.berries = 10_000_000;
    return '하이퍼리얼 모드! 1,000레벨과 1,000만 베리, 모든 아이템과 스테이지가 열렸어요.';
  }
  // 선생님 결정(2026-12-18): 누구나 쓰던 공개 코드(levelup·showmethemoney·greedisgood·star·level숫자·yeontae숫자)는 저장 파일 조작과 명예의 전당 도배의 길이 되어 모두 없앴어요. 남은 암호코드는 teacher·hyperreal뿐이에요(운영자 기능 키 yeontae0115는 광장 서버가 따로 확인해요).
  if (sha256Hex(code) !== teacherHash) throw new Error('암호코드가 맞지 않아요.');
  return unlockTeacherMode(s);
}
function unlockTeacherMode(s: Save): string {
  s.teacherMode = true; s.berries = 1_000_000;
  WEAPONS.forEach((_, id) => { s.weapons[id] = 3; }); OUTFITS.forEach((_, id) => { s.outfits[id] = 2; }); RIDES.forEach((_, id) => { s.rides[id] = true; }); PETS.forEach((_, id) => { s.pets[id] = true; }); HAIRSTYLES.forEach((_, id) => { s.hairstyles[id] = true; }); FACES.forEach((_, id) => { s.faces[id] = true; });
  s.potions.stock = POTIONS.map(() => 9);
  s.discoveries.monsters = MONSTERS.map((_, id) => id); s.discoveries.pets = PETS.map((_, id) => id); s.discoveries.outfits = OUTFITS.map((_, id) => id);
  s.multiplicationCompleted = true; s.multiplicationRewardClaimed = true;
  return '선생님 모드가 열렸어요! 모든 아이템과 스테이지를 사용할 수 있어요.';
}
export function validateSave(value: unknown): Save {
  const fail = () => { throw new Error('베리숲 저장 파일이 아니거나 내용이 손상되었어요.'); };
  if (!value || typeof value !== 'object') return fail();
  const migrated = structuredClone(value) as Record<string, unknown>;
  if (migrated.version === 1) { migrated.version = 2; migrated.journey = emptyJourney(); }
  if (migrated.version === 2) { migrated.version = 3; const journey = migrated.journey as Save['journey']; journey.maps.forEach(m => { m.trees = []; }); }
  if (migrated.version === 3) { migrated.version = 4; migrated.ride = -1; migrated.rides = {}; migrated.teacherMode = false; }
  if (migrated.version === 4 && migrated.teacherMode === undefined) migrated.teacherMode = false;
  if (migrated.version === 4) { migrated.version = 5; migrated.pet = -1; migrated.pets = {}; migrated.hairstyle = 0; migrated.hairstyles = { 0: true }; migrated.face = 0; migrated.faces = { 0: true }; }
  if (migrated.version === 5) {
    migrated.version = 6;
    migrated.settings = { ...(migrated.settings as object), maxDividend: 0, sessionMinutes: 0 };
    migrated.learning = { elapsedSeconds: 0, correct: 0, wrong: 0, wrongQuestions: [] };
    migrated.discoveries = { monsters: [], pets: Object.keys(migrated.pets as object).map(Number), outfits: Object.keys(migrated.outfits as object).map(Number) };
    migrated.room = { furniture: [], inside: false, positions: {} };
  }
  if (migrated.version === 6) { migrated.version = 7; migrated.expedition = emptyExpedition(); }
  if (migrated.version === 7) {
    migrated.version = 8;
    migrated.forest = 'division';
    migrated.multiplicationJourney = emptyJourney();
    migrated.multiplicationFinal = null;
    migrated.multiplicationCompleted = migrated.teacherMode === true;
    migrated.multiplicationRewardClaimed = migrated.teacherMode === true;
    migrated.settings = { ...(migrated.settings as object), multiplicationRange: 'stage' };
    const learning = migrated.learning as Save['learning'] | undefined;
    if (learning?.wrongQuestions) learning.wrongQuestions = learning.wrongQuestions.map(q => ({ ...q, operation: q.operation ?? 'division' }));
    const expedition = migrated.expedition as ExpeditionProgress | undefined;
    if (expedition?.active?.gateQuestion) expedition.active.gateQuestion = { ...expedition.active.gateQuestion, operation: 'division' };
  }
  if (migrated.version === 8) {
    const old = migrated.potions as { stock?: number[]; berryMultiplier?: number; berryUses?: number; xpMultiplier?: number; xpUses?: number } | undefined;
    const now = Date.now(), preserveMs = 5 * 60_000;
    const berryActive = !!old?.berryUses && [2, 3].includes(old.berryMultiplier ?? 0), xpActive = !!old?.xpUses && old.xpMultiplier === 3;
    migrated.version = 9;
    migrated.potions = {
      stock: Array.isArray(old?.stock) ? old.stock : (migrated.teacherMode ? POTIONS.map(() => 9) : [0, 0, 0]),
      berryMultiplier: berryActive ? old!.berryMultiplier : 1,
      berryUntil: berryActive ? now + preserveMs : 0,
      xpMultiplier: xpActive ? 3 : 1,
      xpUntil: xpActive ? now + preserveMs : 0,
    };
  }
  if (migrated.version === 9) {
    migrated.version = 10;
    migrated.curriculum = emptyCurriculumProgress();
    migrated.settings = { ...(migrated.settings as object), focusUnit: 'all', spiralReview: true };
  }
  if (migrated.version === 10) {
    migrated.version = 11;
    migrated.additionJourney = emptyJourney(); migrated.subtractionJourney = emptyJourney(); migrated.additionCompleted = false; migrated.subtractionCompleted = false;
    const curriculum = migrated.curriculum as Save['curriculum'] | undefined;
    if (curriculum?.units) for (const unit of ['addition', 'subtraction'] as const) curriculum.units[unit] ??= emptyCurriculumUnit();
    migrated.settings = { ...(migrated.settings as object), practice: { operation: 'auto', tier: 1, skipPicker: false } };
  }
  if (migrated.version === 11) {
    migrated.version = 12;
    const curriculum = migrated.curriculum as Save['curriculum'] | undefined;
    if (curriculum?.units) {
      for (const unit of ['plane', 'lengthTime', 'fractionDecimal'] as const) curriculum.units[unit] ??= emptyCurriculumUnit();
      for (const unit of ['addition', 'subtraction', 'multiplication', 'division', 'circle', 'fraction', 'measurement', 'pictograph'] as const) {
        const progress = curriculum.units[unit];
        if (!progress || progress.stars.length !== 9) continue;
        const oldGuardianStar = progress.stars[8] ?? 0;
        progress.stars.push(progress.rewardClaimed ? oldGuardianStar : 0);
        if (['circle', 'fraction', 'measurement', 'pictograph'].includes(unit) && progress.rewardClaimed && progress.completedMissions.length === 9) progress.completedMissions.push(9);
      }
      // 기존 3-2 완주 선물은 그대로 보유하고, 새 3학년 전체 수료장은 다시 도전할 수 있어요.
      curriculum.graduationClaimed = false;
    }
  }
  if (migrated.version === 12) {
    migrated.version = 13;
    const room = migrated.room as { furniture?: number[]; inside?: boolean; positions?: Record<string, RoomFurniturePosition> } | undefined;
    if (room) room.positions = Object.fromEntries((room.furniture ?? []).map((id, index) => [String(id), defaultRoomFurniturePosition(index)]));
  }
  if (migrated.version === 13) {
    migrated.version = 14;
    const potions = migrated.potions as Save['potions'] | undefined;
    if (potions && Array.isArray(potions.stock)) potions.stock = POTIONS.map((_, id) => potions.stock[id] ?? (migrated.teacherMode ? 9 : 0));
  }
  if (migrated.version === 14) { migrated.version = 15; migrated.story = emptyStory(); }
  if (migrated.version === 15) {
    migrated.version = 16; migrated.petFriends = {};
    const story = migrated.story as StoryProgress | undefined;
    if (story?.active) story.active.activity = null;
  }
  // 학년 기능이 생기기 전의 저장은 기존 내용에 맞게 3학년으로 이어가요.
  if (migrated.version === 16) { migrated.version = 17; migrated.adventure = emptyAdventure(); }
  if (migrated.grade === undefined) migrated.grade = 3;
  if (migrated.version === 17) {
    const grade = migrated.grade as SchoolGrade, a = migrated.adventure as AdventureProgress | undefined;
    if (a && Array.isArray(a.completed) && Array.isArray(a.recovered)) {
      a.designs = Array.from({ length: 3 }, () => defaultDesign(grade)); a.tool = null;
      if (a.active) { a.active.design = defaultDesign(a.active.grade); a.active.editing = false; }
    }
    migrated.version = 18;
  }
  if (migrated.version === 18) { migrated.version = 19; migrated.forestTrail = emptyForestTrail(); }
  if (migrated.version === 19) { migrated.version = 20; migrated.forestActivities = emptyForestActivities(); }
  if (migrated.version === 20) { migrated.version = 21; migrated.homestead = emptyHomestead(); migrated.exploration = emptyExploration(); }
  if (migrated.version === 21) { migrated.version = 22; migrated.career = emptyCareer(); }
  if (migrated.version === 22) { migrated.version = 23; migrated.world2 = emptyWorldTwo(); }
  if(migrated.version===23){migrated.version=24;migrated.astralStudy=emptyAstralStudy();}
  if(migrated.version===24){migrated.version=25;migrated.selectedTitleId=migratedTitle(migrated as unknown as Save);}
  if(migrated.version===25){migrated.version=26;migrated.partyClaims=[];}
  migrated.world2 = expandWorldTwoSave(migrated.world2);
  if(migrated.version===26&&migrated.profileId===undefined){const hash=sha256Hex('berry-profile-v26:'+JSON.stringify(value));migrated.profileId=hash.slice(0,8)+'-'+hash.slice(8,12)+'-'+hash.slice(12,16)+'-'+hash.slice(16,20)+'-'+hash.slice(20,32);}
  if(migrated.version===26){migrated.version=27;migrated.market=emptyMarket();migrated.donationClaims=[];}
  if(migrated.version===27){migrated.version=28;migrated.bank=emptyBank();}
  {const old=(migrated as any).bank?.savings;if(old&&old.total===undefined&&old.paid>=5&&old.endsAt===0)old.endsAt=old.lastPaidAt;} // 예전 7번 적금: 5번 넘게 넣었으면 받을 수 있게
  migrated.career=expandCareer(migrated.career);
  const s = migrated as unknown as Save;
  // Older v22 saves retain their six potion quantities; new recovery slots start empty.
  if(s.potions&&Array.isArray(s.potions.stock)&&s.potions.stock.length===LEGACY_POTION_COUNT)s.potions.stock.push(...HUNT_RECOVERY_ITEMS.map(()=>s.teacherMode?9:0));
  if (s.garden === undefined) s.garden = { rescued: 0, flowers: [-1, -1, -1] };
  if (s.fishing === undefined) s.fishing = emptyFishing();
  if (s.donation === undefined) s.donation = { given: 0, gifts: 0 };
  if (s.workshop === undefined) s.workshop = emptyPotionWorkshop();
  if (s.finSoc === undefined || !validFinanceSociology(s.finSoc)) {
    const finGrade = typeof s.grade === 'number' && Number.isInteger(s.grade) && s.grade >= 1 && s.grade <= 6 ? s.grade as SchoolGrade : 3;
    const repaired = repairFinanceSociology(s.finSoc, finGrade);
    if (repaired.state) s.finSoc = repaired.state;
  }
  // 4학년 '각도와 삼각형길'을 각도·삼각형 두 지역으로 나눴어요. 예전 진행은 삼각형 지역에도 그대로 이어 줘요(저장 구조 버전은 그대로예요).
  if (s.curriculum?.units && !s.curriculum.units.triangle) { const angle = s.curriculum.units.lengthTime; s.curriculum.units.triangle = s.grade === 4 && angle ? structuredClone(angle) : emptyCurriculumUnit(); }
  if (s.potions === undefined) s.potions = { stock: s.teacherMode ? POTIONS.map(() => 9) : POTIONS.map(() => 0), berryMultiplier: 1, berryUntil: 0, xpMultiplier: 1, xpUntil: 0 };
  if (s.room && s.room.inside === undefined) s.room.inside = false;
  // Teacher saves may predate newly released collection items. Keep the demonstration wardrobe complete.
  const hasTeacherCollection = s.teacherMode && (Object.keys(s.weapons).length > 1 || Object.keys(s.outfits).length > 1 || Object.keys(s.rides).length > 0 || Object.keys(s.pets).length > 0);
  if (hasTeacherCollection) {
    WEAPONS.forEach((_, id) => { if (s.weapons[id] === undefined) s.weapons[id] = 3; });
    OUTFITS.forEach((_, id) => { if (s.outfits[id] === undefined) s.outfits[id] = 2; });
    RIDES.forEach((_, id) => { s.rides[id] = true; }); PETS.forEach((_, id) => { s.pets[id] = true; });
    HAIRSTYLES.forEach((_, id) => { s.hairstyles[id] = true; }); FACES.forEach((_, id) => { s.faces[id] = true; });
    s.potions.stock = POTIONS.map((_, id) => s.potions.stock[id] ?? 9);
    s.discoveries.monsters = MONSTERS.map((_, id) => id); s.discoveries.pets = PETS.map((_, id) => id); s.discoveries.outfits = OUTFITS.map((_, id) => id);
  }
  const integer = (v: unknown, min: number, max: number): v is number => typeof v === 'number' && Number.isSafeInteger(v) && v >= min && v <= max;
  if (!validFishing(s.fishing)) return fail();
  if (!s.donation || !integer(s.donation.given, 0, 1e12) || !integer(s.donation.gifts, 0, 1e9)) return fail();
  if (!validPotionWorkshop(s.workshop)) return fail();
  if (!validFinanceSociology(s.finSoc)) return fail();
  if (s.farm !== undefined && !validFarm(s.farm)) return fail();
  if (!s.garden || !integer(s.garden.rescued, 0, 3) || !Array.isArray(s.garden.flowers) || s.garden.flowers.length !== 3 || s.garden.flowers.some(f => !integer(f, -1, 2)) || s.garden.flowers.filter(f => f >= 0).length > s.garden.rescued) return fail();
  if (s.version !== 28 || !validBank(s.bank) || (s.calendar!==undefined&&!(s.calendar&&typeof s.calendar==='object'&&integer(s.calendar.quizDay,0,1e6))) || !validMarket(s.market) || !Array.isArray(s.donationClaims) || s.donationClaims.some(n=>![20000000,30000000].includes(n)) || new Set(s.donationClaims).size!==s.donationClaims.length || typeof s.profileId!=='string'||!/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/.test(s.profileId) || !Array.isArray(s.partyClaims)||s.partyClaims.length>4096||s.partyClaims.some(r=>!r||typeof r.id!=='string'||!/^[a-f0-9-]{36}:\d$/.test(r.id)||!Number.isSafeInteger(r.expiresAt)||r.expiresAt<0)||new Set(s.partyClaims.map(r=>r.id)).size!==s.partyClaims.length || (s.selectedTitleId!==null&&!titleDefinition(s.selectedTitleId)) || !validAstralStudy(s.astralStudy,s.grade,s.level) || s.astralStudy.location!==null&&(s.world2.location!==null||s.career?.location!==null||s.room?.inside||s.homestead?.inside) || !validWorldTwo(s.world2) || s.world2.location!==null&&(s.career?.location!==null||s.room?.inside||s.homestead?.inside) || !validCareer(s.career) || !integer(s.grade, 1, 6) || !OPERATIONS.includes(s.forest) || typeof s.teacherMode !== 'boolean' || typeof s.nickname !== 'string' || !s.nickname.trim() || [...s.nickname].length > 10 || !integer(s.character, 0, 3) || !integer(s.berries, 0, 1e9) || !integer(s.level, 1, 100000) || !integer(s.xp, 0, s.level * 40 - 1) || !integer(s.best, 0, 1e9)) return fail();
  if (!validHomestead(s.homestead) || !validExploration(s.exploration) || s.homestead.inside && s.room?.inside || !validForestActivities(s.forestActivities, s.grade) || !validForestTrail(s.forestTrail) || !validAdventure(s.adventure) || !s.pets || !validPetFriends(s.petFriends, s.pets)) return fail();
  const story = s.story;
  if (!story || !Array.isArray(story.completed) || story.completed.some(id => !integer(id, 0, 2)) || new Set(story.completed).size !== story.completed.length) return fail();
  if (story.active !== null) {
    const a = story.active;
    if (!a || !integer(a.chapter, 0, 2) || !OPERATIONS.includes(a.forest) || !Array.isArray(a.found) || a.found.length > 3 || a.found.some((id, index) => id !== index) || typeof a.solved !== 'boolean' || (a.solved && a.found.length !== 3) || !integer(a.seed, 0, 0x7fffffff)) return fail();
    if (a.activity !== null && (!validActivity(a.activity, a.chapter) || a.found.length !== 3)) return fail();
  }
  if (!s.potions || !Array.isArray(s.potions.stock) || s.potions.stock.length !== POTIONS.length || s.potions.stock.some(n => !integer(n, 0, 99)) || ![1, 2, 3].includes(s.potions.berryMultiplier) || !integer(s.potions.berryUntil, 0, Number.MAX_SAFE_INTEGER) || ![1, 2, 3, 4].includes(s.potions.xpMultiplier) || !integer(s.potions.xpUntil, 0, Number.MAX_SAFE_INTEGER) || (s.potions.berryUntil === 0) !== (s.potions.berryMultiplier === 1) || (s.potions.xpUntil === 0) !== (s.potions.xpMultiplier === 1)) return fail();
  const expedition = s.expedition;
  if (!expedition || !integer(expedition.completed, 0, 1e8) || !integer(expedition.selectedTitle, 0, EXPEDITION_TITLES.length - 1) || expedition.completed < EXPEDITION_TITLES[expedition.selectedTitle].need) return fail();
  if (expedition.active !== null) {
    const active = expedition.active, layout = expeditionLayout(expedition.completed), q = active?.gateQuestion;
    if (!active || active.stage !== layout.stage || ![0, 1].includes(active.storyKind) || !Array.isArray(active.stars) || !Array.isArray(active.monsters)) return fail();
    for (const [found, allowed] of [[active.stars, layout.stars], [active.monsters, layout.monsters]] as const) if (found.some(id => !allowed.includes(id)) || new Set(found).size !== found.length) return fail();
    if (!q || !integer(q.dividend, 10, 180) || q.dividend % 10 !== 0 || !integer(q.divisor, 2, 9) || q.dividend % q.divisor !== 0 || q.answer !== q.dividend / q.divisor) return fail();
  }
  for (const [key, total, max] of [['weapons', WEAPONS.length, WEAPON_UPGRADES.length], ['outfits', OUTFITS.length, 2]] as const) {
    const map = s[key];
    if (!map || typeof map !== 'object' || Array.isArray(map) || !Object.hasOwn(map, '0')) return fail();
    for (const [id, v] of Object.entries(map)) if (!/^\d+$/.test(id) || !integer(Number(id), 0, total - 1) || !integer(v, 0, max)) return fail();
  }
  if (!integer(s.weapon, 0, WEAPONS.length - 1) || !integer(s.outfit, 0, OUTFITS.length - 1) || !Object.hasOwn(s.weapons, s.weapon) || !Object.hasOwn(s.outfits, s.outfit)) return fail();
  if (!integer(s.ride, -1, RIDES.length - 1) || !s.rides || typeof s.rides !== 'object' || Array.isArray(s.rides)) return fail();
  for (const [id, owned] of Object.entries(s.rides)) if (!/^\d+$/.test(id) || !integer(Number(id), 0, RIDES.length - 1) || owned !== true) return fail();
  if (s.ride >= 0 && !s.rides[s.ride]) return fail();
  for (const [key, selected, items] of [['pets', s.pet, PETS], ['hairstyles', s.hairstyle, HAIRSTYLES], ['faces', s.face, FACES]] as const) {
    const owned = s[key]; if (!owned || typeof owned !== 'object' || Array.isArray(owned)) return fail();
    for (const [id, value] of Object.entries(owned)) if (!/^\d+$/.test(id) || !integer(Number(id), 0, items.length - 1) || value !== true) return fail();
    if (!integer(selected, key === 'pets' ? -1 : 0, items.length - 1) || (selected >= 0 && !owned[selected])) return fail();
  }
  for (const journey of [s.journey, s.multiplicationJourney, s.additionJourney, s.subtractionJourney]) {
    if (!journey || !integer(journey.stage, 0, 10) || !Array.isArray(journey.maps) || journey.maps.length !== 11) return fail();
    for (let stage = 0; stage <= 10; stage++) {
      const m = journey.maps[stage];
      if (!m || typeof m.cleared !== 'boolean') return fail();
      for (const [key, max] of [['berries', stageBerries(stage).length], ['monsters', stageMonsters(stage).length], ['trees', stageTrees(stage).length]] as const) if (!Array.isArray(m[key]) || m[key].some(id => !integer(id, 0, max - 1)) || new Set(m[key]).size !== m[key].length) return fail();
      if (stage > 0 && m.cleared !== (m.monsters.length === stageMonsters(stage).length)) return fail();
      if (!s.teacherMode && stage > 1 && (m.cleared || m.monsters.length || m.berries.length || m.trees.length) && !journey.maps[stage - 1].cleared) return fail();
    }
  }
  if (typeof s.multiplicationCompleted !== 'boolean' || typeof s.multiplicationRewardClaimed !== 'boolean' || (s.multiplicationCompleted && !s.multiplicationRewardClaimed)) return fail();
  for (const [done, journey] of [[s.additionCompleted, s.additionJourney], [s.subtractionCompleted, s.subtractionJourney]] as const) if (typeof done !== 'boolean' || (done && !s.teacherMode && !journey.maps.slice(1).every(map => map.cleared))) return fail();
  if (s.multiplicationFinal !== null) {
    const gate = s.multiplicationFinal;
    if (!integer(gate.left, 2, 9) || !integer(gate.right, 2, 9) || ![0, 1].includes(gate.step)) return fail();
  }
  if ((s.multiplicationCompleted || s.multiplicationFinal) && !s.teacherMode && !s.multiplicationJourney.maps[10].cleared) return fail();
  if (expedition.active && !s.teacherMode && !s.journey.maps.slice(1).every(map => map.cleared)) return fail();
  // Validate the original unlocked progress before normalizing an old, unavailable forest below.
  const currentJourney = journeyFor(s);
  if (!s.teacherMode && currentJourney.stage > 1 && !currentJourney.maps[currentJourney.stage - 1].cleared) return fail();
  const bounds = stageSize(journeyFor(s).stage);
  if (!s.position || !Number.isFinite(s.position.x) || !Number.isFinite(s.position.z) || Math.abs(s.position.x) > bounds.x || Math.abs(s.position.z) > bounds.z) return fail();
  if (!s.tutorial || ['collected', 'battle', 'shop'].some(k => typeof s.tutorial[k as keyof Save['tutorial']] !== 'boolean')) return fail();
  if (!s.settings || ['music', 'sound', 'lowQuality', 'spiralReview'].some(k => typeof s.settings[k as keyof Save['settings']] !== 'boolean') || ![0, 90, 180].includes(s.settings.maxDividend) || !['stage', 'tables'].includes(s.settings.multiplicationRange) || !['all', ...ALL_UNITS].includes(s.settings.focusUnit) || !integer(s.settings.sessionMinutes, 0, 180)) return fail();
  const practice = s.settings.practice;
  if (!practice || typeof practice !== 'object' || !['auto', ...OPERATIONS].includes(practice.operation) || !integer(practice.tier, 0, 2) || typeof practice.skipPicker !== 'boolean') return fail();
  const validQuestion = (q: Question) => q.operation === 'addition'
    ? integer(q.dividend, 1, 9999) && integer(q.divisor, 1, 9999) && q.answer === q.dividend + q.divisor
    : q.operation === 'subtraction'
    ? integer(q.dividend, 2, 9999) && integer(q.divisor, 1, 9998) && q.dividend > q.divisor && q.answer === q.dividend - q.divisor
    : q.operation === 'multiplication'
    ? integer(q.dividend, 2, 999) && integer(q.divisor, 2, 99) && q.answer === q.dividend * q.divisor
    : integer(q.dividend, 10, 9999) && integer(q.divisor, 2, 99) && integer(q.remainder ?? 0, 0, q.divisor - 1) && q.answer === Math.floor(q.dividend / q.divisor) && (q.remainder ?? 0) === q.dividend % q.divisor;
  if (!s.learning || !integer(s.learning.elapsedSeconds, 0, 1e9) || !integer(s.learning.correct, 0, 1e9) || !integer(s.learning.wrong, 0, 1e9) || !Array.isArray(s.learning.wrongQuestions) || s.learning.wrongQuestions.length > 30 || s.learning.wrongQuestions.some(q => !validQuestion(q))) return fail();
  if (!s.curriculum || typeof s.curriculum.graduationClaimed !== 'boolean' || !s.curriculum.units || !Array.isArray(s.curriculum.wrongSkills) || s.curriculum.wrongSkills.length > 30) return fail();
  for (const unit of ALL_UNITS) {
    const progress = s.curriculum.units[unit];
    if (!progress || !Array.isArray(progress.completedMissions) || progress.completedMissions.some(id => !integer(id, 0, 9)) || new Set(progress.completedMissions).size !== progress.completedMissions.length || !Array.isArray(progress.stars) || progress.stars.length !== 10 || progress.stars.some(star => !integer(star, 0, 3)) || !integer(progress.correct, 0, 1e9) || !integer(progress.wrong, 0, 1e9) || !integer(progress.hints, 0, 1e9) || typeof progress.rewardClaimed !== 'boolean') return fail();
    if (progress.completedMissions.some(id => progress.stars[id] === 0) || progress.stars.some((star, id) => star > 0 && !progress.completedMissions.includes(id))) return fail();
    if (progress.rewardClaimed && !OPERATIONS.includes(unit as Operation) && progress.completedMissions.length !== 10) return fail();
  }
  if (s.curriculum.wrongSkills.some(item => !item || !ALL_UNITS.includes(item.unit) || !integer(item.mission, 0, 9) || typeof item.skill !== 'string' || !item.skill || item.skill.length > 40)) return fail();
  if (s.curriculum.graduationClaimed && !s.teacherMode && !curriculumGraduationAvailable(s)) return fail();
  if (!s.discoveries || !s.room || typeof s.room.inside !== 'boolean' || !Array.isArray(s.room.furniture) || s.room.furniture.some(id => !integer(id, 0, 19)) || new Set(s.room.furniture).size !== s.room.furniture.length || !s.room.positions || typeof s.room.positions !== 'object' || Array.isArray(s.room.positions)) return fail();
  const occupiedRoomCells = new Set<string>();
  for (const [idText, position] of Object.entries(s.room.positions)) {
    if (!/^\d+$/.test(idText) || !s.room.furniture.includes(Number(idText)) || !position || !integer(position.column, 0, ROOM_GRID_COLUMNS - 1) || !integer(position.row, 0, ROOM_GRID_ROWS - 1)) return fail();
    const cell = `${position.column},${position.row}`; if (occupiedRoomCells.has(cell)) return fail(); occupiedRoomCells.add(cell);
  }
  if (s.room.furniture.some(id => !Object.hasOwn(s.room.positions, id))) return fail();
  if (s.room.inside && journeyFor(s).stage !== 0) return fail();
  if (s.hub !== undefined && (!NEW_CURRICULUM_UNITS.includes(s.hub) || journeyFor(s).stage !== 0)) return fail();
  if (s.daily !== undefined) {
    const d = s.daily;
    if (!d || typeof d !== 'object' || typeof d.date !== 'string' || (d.date !== '' && !DATE_KEY.test(d.date)) || typeof d.lastStamp !== 'string' || (d.lastStamp !== '' && !DATE_KEY.test(d.lastStamp)) || !integer(d.streak, 0, 1e6) || typeof d.allClaimed !== 'boolean') return fail();
    if (!Array.isArray(d.progress) || d.progress.length !== DAILY_MISSIONS.length || !Array.isArray(d.claimed) || d.claimed.length !== DAILY_MISSIONS.length) return fail();
    if (DAILY_GOAL_LIMITS.some((m, i) => !integer(d.progress[i], 0, m.max) || typeof d.claimed[i] !== 'boolean' || (d.claimed[i] && d.progress[i] < m.min)) || d.allClaimed !== d.claimed.every(Boolean)) return fail();
  }
  for (const [key, max] of [['monsters', MONSTERS.length], ['pets', PETS.length], ['outfits', OUTFITS.length]] as const) if (!Array.isArray(s.discoveries[key]) || s.discoveries[key].some(id => !integer(id, 0, max - 1))) return fail();
  cleanPlus(s);
  // Old saves may contain an arena choice or current forest unavailable to this grade.
  // Keep all earned progress and inventory; return to a grade-appropriate village.
  const available = operationsForGrade(s.grade);
  if (s.settings.practice.operation !== 'auto' && !available.includes(s.settings.practice.operation)) s.settings.practice.operation = 'auto';
  if (!available.includes(s.forest)) { s.forest = available[0]; journeyFor(s).stage = 0; s.position = { x: 0, z: 8 }; }
  syncDiscoveries(s);
  return structuredClone(s);
}
export class Encounter {
  question: Question; solved = false; monster: number; arena: boolean; stage: number;
  constructor(monster: number, arena: boolean, level: number, previous?: Question, stage = 0, maxDividend: 0 | 90 | 180 = 0, operation: Operation = 'division', multiplicationRange: MultiplicationRange = 'stage', practice?: { operation: Operation; tier: PracticeTier }, grade: SchoolGrade = 3) {
    this.monster = monster; this.arena = arena; this.stage = stage;
    this.question = practice ? practiceQuestion(practice.operation, practice.tier, previous, level, grade)
      : pickGradeOperationQuestion(grade, operation, stage || 1, previous, level, maxDividend, multiplicationRange);
  }
  answer(value: string): 'correct' | 'wrong' | 'ignored' {
    if (this.solved) return 'ignored';
    if (this.question.places) {
      if (!/^\d{1,3}(?:\.\d{1,3})?$/.test(value) || Math.round(parseFloat(value) * 1000) !== Math.round(this.question.answer / 10 ** this.question.places[2] * 1000)) return 'wrong';
      this.solved = true; return 'correct';
    }
    if (!/^\d{1,4}(?:R\d)?$/.test(value) || value !== questionAnswerText(this.question)) return 'wrong';
    this.solved = true; return 'correct';
  }
}
