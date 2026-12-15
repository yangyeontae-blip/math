import {CAREER_TITLES} from './career-catalog';
import {titleDefinition,type TitleId} from './titles';
import {isBlockedNickname} from './nickname';
export const PLAZA_VERSION = 1;
export const PLAZA_ROOM = 'central-plaza-v1';
export const PLAZA_CAPACITY = 128;
export const PLAZA_AVATAR_CATALOG=5;
// Catalogue 5 remains the wire format until the plaza supports the new models.
const WIRE_LIMITS = {character:4,outfit:35,weapon:45,hairstyle:13,face:17,pet:26,ride:26} as const;
export const AVATAR_LIMITS = {...WIRE_LIMITS,outfit:41,weapon:51,pet:32,ride:30} as const;
export const JOB_TITLES=CAREER_TITLES;
export const ADVENTURE_TITLES = ['모험가','첫 발자국','숲길 길잡이','반짝임 수집가','별사탕 해결사','별빛 탐험가','달빛 개척자','해바라기 수호대','베리의 숲 수호자','두 숲의 전설','영원한 별빛 영웅'] as const;
export const PLAZA_EMOTES = {wave:'안녕! 👋',heart:'반가워! 💛',cheer:'멋지다! ✨',play:'함께 놀자! 🌿'} as const;
export type PlazaEmote = keyof typeof PLAZA_EMOTES;
export interface PlazaProfile {
 nickname:string; level:number; character:number; outfit:number; weapon:number;
 outfitLevel:number; weaponLevel:number; hairstyle:number; face:number; pet:number; ride:number;
 job:keyof typeof JOB_TITLES; rank:number; achievement:number; gradeTitle:number; multiplicationTitle:boolean; selectedTitleId?:TitleId|null;
}
/** Older web/app clients keep seeing the same friend, with a similar legacy model. */
export function compatiblePlazaProfile(p:PlazaProfile,catalog:number|undefined) {
 if (catalog === PLAZA_AVATAR_CATALOG) return p;
 p={...p,job:p.job==='bard'?'mage':p.job,rank:Math.min(4,p.rank),weapon:p.weapon>=42?36+(p.weapon-42):p.weapon,outfit:p.outfit>=32?29+(p.outfit-32):p.outfit,pet:p.pet>=24?21+(p.pet-24):p.pet,ride:p.ride>=24?22+(p.ride-24):p.ride};
 if(catalog===4)return p;
 p={...p,job:p.job==='druid'?'ranger':p.job==='alchemist'?'mage':p.job,rank:Math.min(3,p.rank)};
 if(p.weapon>=39)p={...p,weapon:23+(p.weapon-39)};
 if(catalog===3)return p;
 const classicLook = p.hairstyle < 10 && p.face < 14;
 const classicGear = p.weapon < 36 && p.outfit < 29 && p.pet < 21 && p.ride < 19;
 if (classicLook && (catalog === 2 || classicGear)) return p;
 const look = { ...p, hairstyle: p.hairstyle < 10 ? p.hairstyle : 0, face: p.face < 14 ? p.face : 0 };
 if (catalog === 2 || classicGear) return look;
 return { ...look, weapon:p.weapon<36?p.weapon:33+p.weapon-36, outfit:p.outfit<29?p.outfit:26+p.outfit-29, pet:p.pet<21?p.pet:([1,0,12][p.pet-21]??-1), ride:p.ride<19?p.ride:([1,3,7,17,6][p.ride-19]??-1) };
}
export const PLAZA_TITLE_CATALOG=7;
/** Catalog 7 adds the title-book titles (donation-heart, donation-angel, season-winter, garden-keeper, story-weaver). Catalog 6 adds the donation titles (donation-star, donation-blessing). Catalog 4 adds the fishing tier-set titles (fish-*). Catalog 3 adds the berry-wealth titles and level 2000 VIP; 2 adds level 500/1000. Older peers would drop unknown ids. */
export function titleCatalogOf(v:unknown){return v===2||v===3||v===4||v===5||v===6||v===7?v:1;}
const CATALOG7_ONLY=new Set<string>(['donation-heart','donation-angel','season-winter','garden-keeper','story-weaver']);
export function compatibleTitleProfile(p:PlazaProfile,catalog=1):PlazaProfile{if(catalog<7&&p.selectedTitleId&&CATALOG7_ONLY.has(p.selectedTitleId))p={...p,selectedTitleId:null};if(catalog<6&&(p.selectedTitleId==='donation-star'||p.selectedTitleId==='donation-blessing'))p={...p,selectedTitleId:null};if(catalog<5&&p.selectedTitleId==='donation-together')p={...p,selectedTitleId:null};if(catalog<4&&String(p.selectedTitleId).startsWith('fish-'))p={...p,selectedTitleId:null};if(catalog<3&&String(p.selectedTitleId).startsWith('rich-'))p={...p,selectedTitleId:null};if(catalog<3&&p.selectedTitleId==='level-2000')p={...p,selectedTitleId:'level-1000'};const legacy=catalog<2&&(p.selectedTitleId==='level-500'||p.selectedTitleId==='level-1000')?{...p,selectedTitleId:'level-300' as TitleId}:p;return catalog<2&&!parsePlazaProfile(legacy)?{...legacy,selectedTitleId:null}:legacy;}
export function forestLevelTitle(level:number) {
 if(level>=1000)return '베리의 숲 회장';
 if(level>=500)return '베리의 숲 정령';
 if (level >= 300) return '베리의 숲 신';
 if (level >= 100) return '베리의 숲 전설';
 if (level >= 50) return '베리의 숲 지킴이';
 return '';
}
export interface PlazaPose {x:number;y:number;z:number;angle:number}
export interface PlazaPlayer {id:string;profile:PlazaProfile;pose:PlazaPose;role?:'player'|'operator';party?:{grade:number;invites:boolean;presenceId?:string}}
const integer=(v:unknown,lo:number,hi:number):v is number=>Number.isSafeInteger(v)&&Number(v)>=lo&&Number(v)<=hi;
export function parsePlazaProfile(value:unknown,operator=false):PlazaProfile|null {
 if(!value||typeof value!=='object')return null;
 const p=value as Record<string,unknown>;
 if(typeof p.nickname!=='string'||p.nickname!==p.nickname.trim()||![...p.nickname].length||[...p.nickname].length>10||/[\u0000-\u001f\u007f<>]/.test(p.nickname)||isBlockedNickname(p.nickname)||!integer(p.level,1,100000))return null;
 if(p.job==='novice'&&Number(p.rank)>3)return null;
 if(typeof p.job!=='string'||!Object.hasOwn(JOB_TITLES,p.job)||!integer(p.rank,0,5)||!integer(p.achievement,0,ADVENTURE_TITLES.length-1)||!integer(p.gradeTitle,0,6)||typeof p.multiplicationTitle!=='boolean'||!integer(p.outfitLevel,0,3)||!integer(p.weaponLevel,0,3))return null;
 const result={nickname:p.nickname,level:p.level,job:p.job,rank:p.rank,achievement:p.achievement,gradeTitle:p.gradeTitle,multiplicationTitle:p.multiplicationTitle,outfitLevel:p.outfitLevel,weaponLevel:p.weaponLevel} as PlazaProfile;
 for(const [key,count] of Object.entries(WIRE_LIMITS)){const id=p[key],min=key==='pet'||key==='ride'?-1:0;if(!integer(id,min,count-1))return null;(result as unknown as Record<string,unknown>)[key]=id;}
 if(p.selectedTitleId!==undefined){const t=titleDefinition(p.selectedTitleId);if(p.selectedTitleId!==null&&!t)return null;if(!operator&&(t?.level&&Number(p.level)<t.level||t?.id==='ppojjaki'&&p.pet!==20||t?.grade&&p.gradeTitle!==t.grade||t?.id==='multiplication'&&!p.multiplicationTitle))return null;result.selectedTitleId=p.selectedTitleId as TitleId|null;}
 return result;
}
export function profileTitles(p:PlazaProfile) {
 const legacy=p.pet===20?'ppojjaki':p.achievement?'expedition-'+p.achievement:p.level>=1000?'level-1000':p.level>=500?'level-500':p.level>=300?'level-300':p.level>=100?'level-100':p.level>=50?'level-50':p.gradeTitle?'grade-'+p.gradeTitle:p.multiplicationTitle?'multiplication':null;
 const definition=titleDefinition(p.selectedTitleId===undefined?legacy:p.selectedTitleId);
 return {nickname:p.nickname,title:definition?.name??'',legendary:definition?.id==='ppojjaki',definition:definition??null};
}
export function parsePlazaPose(value:unknown,forest=false):PlazaPose|null {
 if(!value||typeof value!=='object')return null;const p=value as PlazaPose;
 if(![p.x,p.y,p.z,p.angle].every(Number.isFinite))return null;
 return {x:Math.max(forest?-48:-23.4,Math.min(forest?48:23.4,p.x)),y:Math.max(0,Math.min(7,p.y)),z:Math.max(forest?-45:-18.4,Math.min(forest?45:18.4,p.z)),angle:Math.atan2(Math.sin(p.angle),Math.cos(p.angle))};
}
export function parsePlazaPlayer(value:unknown,forest=false):PlazaPlayer|null {
 if(!value||typeof value!=='object')return null;const v=value as PlazaPlayer,profile=parsePlazaProfile(v.profile,v.role==='operator'),pose=parsePlazaPose(v.pose,forest);
 const party=v.party&&integer(v.party.grade,1,6)&&v.party.invites===true?{grade:v.party.grade,invites:true,...(typeof v.party.presenceId==='string'&&/^[a-f0-9-]{36}$/.test(v.party.presenceId)?{presenceId:v.party.presenceId}:{})}:undefined;
 return typeof v.id==='string'&&/^[a-f0-9-]{36}$/.test(v.id)&&profile&&pose?{id:v.id,profile,pose,...(party?{party}:{}),...(v.role==='operator'?{role:'operator' as const}:{})}:null;
}
export function isPlazaEmote(value:unknown):value is PlazaEmote{return typeof value==='string'&&Object.hasOwn(PLAZA_EMOTES,value);}
