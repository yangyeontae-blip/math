import {ITEM_ICON_PATHS} from './item-icon-paths';
import {GEAR2_ICONS} from './gear2-manifest';
import {GEAR3_ICONS} from './gear3-manifest';
export type ItemIconKind=keyof typeof ITEM_ICON_PATHS;
const PAINTED=new Set<string>(['weapon','outfit','ride','pet','potion']);
/** Decorative artwork accompanies the existing item name and never changes catalogue/save data. */
export function itemIcon(kind:ItemIconKind,id:number){
 const old=Number.isInteger(id)&&id>=0?ITEM_ICON_PATHS[kind]?.[id]:undefined;
 if(!old)return '';
 // 2026-11-24 무기·옷·탈것·펫·물약은 Codex 수채화 아이콘(berry-items-v3)으로 바꿨다.
 // 2026-12-16 gear2: 256px 새 손그림이 있으면 먼저 쓰고, 없으면 v3를 그대로 쓴다(같은 id, 저장 호환).
 // 2026-12-21 gear3: 연필·수채 화풍으로 다시 그린 그림이 있으면 gear2보다 먼저 쓴다(같은 id).
 const gear3=GEAR3_ICONS[`${kind}-${id}`];
 const gear=gear3||GEAR2_ICONS[`${kind}-${id}`];
 const path=gear3?`art/gear3/${kind}-${id}.webp`:gear?`art/gear2/${kind}-${id}.webp`:PAINTED.has(kind)?`art/berry-items-v3/${kind}-${id}.webp`:old;
 const legacy=old.includes('/skyward-')||old.includes('/dawn-');
 return `<img class="catalog-item-icon${legacy?' skyward-item-icon':''}${old.includes('/dawn-')?' dawn-item-icon':''}" src="${import.meta.env?.BASE_URL??'./'}${path}" alt="" aria-hidden="true" width="64" height="64" decoding="async" draggable="false" data-item-icon-kind="${kind}"${gear?` data-gear-rarity="${gear}"`:''}${gear3?' data-gear3="1"':''} data-item-icon-id="${id}">`;
}
