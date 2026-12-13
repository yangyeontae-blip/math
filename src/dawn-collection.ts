export const DAWN_START={weapon:42,outfit:32,pet:24,ride:24} as const;
export const DAWN_WEAPONS=[
 {name:'태양서약 장검',desc:'숲의 첫 햇살을 칼날에 담았어요.\n',price:240000,bonus:94,multiplier:12.4,treePower:40,icon:'☀️',color:0xe7b86a},
 {name:'별노래 크리스털 하프',desc:'별들이 잠들기 전에 부른 노래가 줄마다 남았어요.\n',price:240000,bonus:94,multiplier:12.4,treePower:40,icon:'🎵',color:0xda9dbb},
 {name:'새벽깃 날개활',desc:'새벽새가 선물한 깃털로 활을 만들었어요.\n',price:240000,bonus:94,multiplier:12.4,treePower:40,icon:'🏹',color:0x85bfc5},
] as const;
export const DAWN_OUTFITS=[
 {name:'태양서약 기사 예복',price:210000,color:0x355868,accent:0xe7c781,icon:'☀️',desc:'해가 뜨면 기사의 어깨에서 작은 해가 떠올라요.',effect:'금빛 어깨 장식 · 사냥 최대 체력 +25%\n길에서 베리 +8 · 문제 경험치 +14\n숲을 마치면 베리 +90',berryBonus:8,xpBonus:14,clearBonus:90},
 {name:'별노래 공연 의상',price:210000,color:0xa76688,accent:0xf3dbac,icon:'🎼',desc:'한 바퀴 돌면 소매가 꽃처럼 피어요.',effect:'꽃잎 소매 · 사냥 최대 체력 +25%\n길에서 베리 +8 · 문제 경험치 +14\n숲을 마치면 베리 +90',berryBonus:8,xpBonus:14,clearBonus:90},
 {name:'새벽바람 탐험 망토',price:210000,color:0x527d79,accent:0xe5ca9c,icon:'🪶',desc:'바람이 불면 망토 끝의 깃털이 춤춰요.',effect:'은빛 깃털 · 사냥 최대 체력 +25%\n길에서 베리 +8 · 문제 경험치 +14\n숲을 마치면 베리 +90',berryBonus:8,xpBonus:14,clearBonus:90},
] as const;
export const DAWN_PETS=[
 {name:'별노래 아기여우 미오',price:110000,radius:20,flying:false,icon:'🦊',color:0xeab28c,desc:'크림빛 볼과 커다란 귀, 별 모양 꼬리를 가진 아기여우.\n네 발로 사뿐히 걸으며 20칸 안의 베리를 찾아요.'},
 {name:'새벽구름 아기고래 포롱',price:135000,radius:21,flying:true,icon:'🐳',color:0x9ecdd8,desc:'구름 지느러미와 금빛 별을 달고 둥실 떠다니는 아기고래.\n21칸 안의 베리를 찾아요.'},
] as const;
export const DAWN_RIDES=[
 {name:'새벽꽃 사슴 마차',price:35000,speed:4.4,flying:false,riderY:1.03,icon:'🦌',color:0xc39778,desc:'꽃잎 뿔과 금빛 안장을 갖춘 사슴을 타요.\n네 발로 땅 위를 4.4배 빠르게 달려요.'},
 {name:'별노래 하늘배',price:120000,speed:4.95,flying:true,riderY:1.08,icon:'⛵',color:0x748fbe,desc:'초승달 선체와 별빛 돛을 펼친 작은 하늘배.\n물과 낮은 장애물 위를 4.95배 빠르게 날아요.'},
] as const;
export type DawnKind=keyof typeof DAWN_START;
export function dawnItem(kind:DawnKind,id:number){const data={weapon:DAWN_WEAPONS,outfit:DAWN_OUTFITS,pet:DAWN_PETS,ride:DAWN_RIDES}[kind];return Number.isInteger(id)&&id>=DAWN_START[kind]&&id<DAWN_START[kind]+data.length?data[id-DAWN_START[kind]]:undefined;}
export function dawnIcon(kind:DawnKind,id:number){return dawnItem(kind,id)?'<img class="skyward-item-icon dawn-item-icon" src="'+(import.meta.env?.BASE_URL??'./')+'art/berry-items-v3/'+kind+'-'+id+'.webp" alt="" aria-hidden="true" width="72" height="72">':'';}
export function dawnShopBanner(kind:DawnKind){
  const label = {weapon:'새 무기',outfit:'새 옷',pet:'새 친구',ride:'새 탈것'}[kind];
  return `<section class="dawn-banner"><div><small>새로 나왔어요</small><strong>새벽서약</strong></div><button id="dawn-featured" class="secondary">${label} 구경하기</button></section>`;
}
export function dawnShopOrder(kind:DawnKind,selected:number,ids:number[]){return dawnItem(kind,selected)?[...ids.filter(id=>dawnItem(kind,id)),...ids.filter(id=>!dawnItem(kind,id))]:ids;}
