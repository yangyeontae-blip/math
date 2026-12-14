import {operatorAccess} from './operator-access';
import type {Save} from './rules';

export const EXPEDITION_TITLES = [
  { name: '모험가', need: 0 },
  { name: '첫 발자국', need: 1 },
  { name: '숲길 길잡이', need: 3 },
  { name: '반짝임 수집가', need: 5 },
  { name: '별사탕 해결사', need: 7 },
  { name: '별빛 탐험가', need: 10 },
  { name: '달빛 개척자', need: 15 },
  { name: '해바라기 수호대', need: 20 },
  { name: '베리의 숲 수호자', need: 30 },
  { name: '두 숲의 전설', need: 50 },
  { name: '영원한 별빛 영웅', need: 100 },
] as const;


export type TitleId = 'donation-together'|'donation-star'|'donation-blessing'|'math-friend'|'level-50'|'level-100'|'level-300'|'level-500'|'level-1000'|'level-2000'|'ppojjaki'|'multiplication'|`grade-${number}`|`expedition-${number}`|'rich-1m'|'rich-10m'|'rich-100m'|'fish-common'|'fish-rare'|'fish-hero';
export type TitleStyle = 'leaf'|'star'|'divine'|'pet'|'study'|'explorer'|'wealth'|'gift';
export type TitleDefinition = {id:TitleId;name:string;style:TitleStyle;icon:string;requirement:string;level?:number;grade?:number;expeditions?:number;berries?:number;donated?:number};
/** 기부 칭호가 열리는 누적 기부액(내 기기에 저장된 donation.given 기준). */
export const DONATION_TITLE_STEPS = [{id:'donation-star',at:50_000_000},{id:'donation-blessing',at:100_000_000}] as const;
export const TITLES:readonly TitleDefinition[] = [
 {id:'donation-together',name:'함께 빛낸 숲',style:'leaf',icon:'🌈',requirement:'기부함 3천만 달성 선물 받기'},
 {id:'donation-star',name:'나눔의 별빛',style:'gift',icon:'✨',requirement:'기부함에 모두 합쳐 5천만 베리 기부하기',donated:50_000_000},
 {id:'donation-blessing',name:'융의 축복',style:'gift',icon:'🌟',requirement:'기부함에 모두 합쳐 1억 베리 기부하기',donated:100_000_000},
 {id:'level-50',name:'베리의 숲 지킴이',style:'leaf',icon:'🍃',requirement:'레벨 50 달성',level:50},
 {id:'level-100',name:'베리의 숲 전설',style:'star',icon:'✦',requirement:'레벨 100 달성',level:100},
 {id:'level-300',name:'베리의 숲 신',style:'divine',icon:'✧',requirement:'레벨 300 달성',level:300},
 {id:'level-500',name:'베리의 숲 정령',style:'divine',icon:'🧚',requirement:'레벨 500 달성',level:500},
 {id:'level-1000',name:'베리의 숲 회장',style:'star',icon:'♛',requirement:'레벨 1,000 달성',level:1000},
 {id:'level-2000',name:'베리의 숲 VIP',style:'divine',icon:'💎',requirement:'레벨 2,000 달성',level:2000},
 {id:'ppojjaki',name:'뽀짝이의 수호자',style:'pet',icon:'🐾',requirement:'귀염둥이 뽀짝이와 동행 중'},
 ...EXPEDITION_TITLES.map((t,i)=>({id:('expedition-'+i) as TitleId,name:t.name,style:'explorer' as const,icon:'🌿',requirement:'원정 '+t.need+'회 완수',expeditions:t.need})),
 ...Array.from({length:6},(_,i)=>({id:('grade-'+(i+1)) as TitleId,name:(i+1)+'학년 수학 탐험가',style:'study' as const,icon:'📚',requirement:(i+1)+'학년 학습 졸업 보상 받기',grade:i+1})),
 {id:'multiplication',name:'곱셈숲 탐험가',style:'study',icon:'✖',requirement:'곱셈숲 완수'},
 {id:'math-friend',name:'수학자의 벗',style:'study',icon:'✦',requirement:'수학자 카드 24장 모두 모으기'},
 {id:'fish-common',name:'연못 낚시꾼',style:'study',icon:'🎣',requirement:'보통 수학자 카드 모두 모으고 보상 받기'},
 {id:'fish-rare',name:'반짝 물결 낚시꾼',style:'study',icon:'🎣',requirement:'희귀 수학자 카드 모두 모으고 보상 받기'},
 {id:'fish-hero',name:'수학자 낚시 명인',style:'study',icon:'🎣',requirement:'영웅 수학자 카드 모두 모으고 보상 받기'},
 {id:'rich-1m',name:'백만장자',style:'wealth',icon:'🪙',requirement:'베리 1,000,000개 모으기',berries:1_000_000},
 {id:'rich-10m',name:'천만장자',style:'wealth',icon:'🪙',requirement:'베리 10,000,000개 모으기',berries:10_000_000},
 {id:'rich-100m',name:'억만장자',style:'wealth',icon:'🪙',requirement:'베리 100,000,000개 모으기',berries:100_000_000},
];
export function titleDefinition(id:unknown){return typeof id==='string'?TITLES.find(t=>t.id===id):undefined;}
export function titleAvailable(s:Save,t:TitleDefinition){
 if(operatorAccess())return true;
 if(t.level)return s.level>=t.level;
 if(t.id==='donation-together')return !!s.donationClaims?.includes(30000000);
 if(t.donated)return (s.donation?.given??0)>=t.donated;
 if(t.berries)return s.berries>=t.berries;
 if(t.grade)return s.grade===t.grade&&!!s.curriculum?.graduationClaimed;
 if(t.expeditions!==undefined)return (s.expedition?.completed??-1)>=t.expeditions;
 if(t.id==='math-friend')return !!s.fishing?.completed;
 if(t.id.startsWith('fish-'))return !!s.fishing?.tierClaimed?.includes(t.id.slice(5) as 'common'|'rare'|'hero');
 return t.id==='ppojjaki'?s.pet===20:!!s.multiplicationCompleted;
}
export function migratedTitle(s:Save):TitleId|null{
 const selected=s.expedition?.selectedTitle;
 if(selected>0){const t=titleDefinition('expedition-'+selected);if(t&&titleAvailable(s,t))return t.id;}
 if(s.pet===20)return 'ppojjaki';
 for(const id of ['level-2000','level-1000','level-500','level-300','level-100','level-50',('grade-'+s.grade),'multiplication']){
  const t=titleDefinition(id);if(t&&titleAvailable(s,t))return t.id;
 }
 return null;
}
export function activeTitle(s:Save){const t=titleDefinition(s.selectedTitleId);return t&&titleAvailable(s,t)?t:null;}
/** One equipped, earned title grants one bonus. Merely owning titles never stacks effects. */
export function titleEffect(s:Save){
 if(s.selectedTitleId==='donation-together')return {attack:1,berries:1,label:'꾸미기용 기념 칭호'};
 const t=activeTitle(s);
 if(t?.donated)return {attack:1,berries:1,label:'꾸미기용 기부 칭호 · 반짝이는 효과만 있어요'};
 if(!t||t.id==='expedition-0')return {attack:1,berries:1,label:'칭호 능력 효과 없음'};
 const bonus=t.style==='explorer'?Math.min(.15,(t.expeditions??0)*.005):t.style==='wealth'?({'rich-1m':.05,'rich-10m':.1,'rich-100m':.15} as Record<string,number>)[t.id]??.05:t.style==='divine'?.15:t.style==='star'?.1:.05;
 return {attack:1+bonus,berries:1+bonus,label:`사냥 공격력·사냥 베리 +${Math.round(bonus*100)}%`};
}
export function selectTitle(s:Save,id:TitleId|null){
 const t=titleDefinition(id);
 if(id!==null&&(!t||!titleAvailable(s,t)))throw Error('아직 사용할 수 없는 칭호예요.');
 s.selectedTitleId=id;if(t?.id.startsWith('expedition-')&&s.expedition.completed>=(t.expeditions??0))s.expedition.selectedTitle=Number(t.id.slice(11));
}
/** Visual-only tier (no save data, no reward rule): a fixed map from existing title ids.
 * Grades share one tier on purpose, so a school year never reads as a rank. */
export type TitleTier='sprout'|'bud'|'star'|'mystic'|'legend';
export const TITLE_TIERS:readonly TitleTier[]=['sprout','bud','star','mystic','legend'];
const TIER_BY_ID:Record<string,TitleTier>={
 'level-50':'sprout','expedition-0':'sprout','expedition-1':'sprout','expedition-2':'sprout',
 'ppojjaki':'bud','multiplication':'bud','expedition-3':'bud','expedition-4':'bud','rich-1m':'bud','fish-common':'bud',
 'level-100':'star','expedition-5':'star','expedition-6':'star','expedition-7':'star','rich-10m':'star','fish-rare':'star','donation-together':'star','donation-star':'star','donation-blessing':'legend',
 'level-300':'mystic','level-500':'mystic','math-friend':'mystic','expedition-8':'mystic','expedition-9':'mystic','fish-hero':'mystic',
 'level-1000':'legend','level-2000':'legend','expedition-10':'legend','rich-100m':'legend',
};
export function titleTier(t:{id:string;style?:string}):TitleTier{
 if(Object.hasOwn(TIER_BY_ID,t.id))return TIER_BY_ID[t.id];
 if(t.id.startsWith('grade-'))return 'bud';
 return t.style==='divine'?'mystic':t.style==='star'?'star':'sprout';
}
export const TITLE_TIER_LABEL:Record<TitleTier,string>={sprout:'새싹',bud:'꽃망울',star:'별빛',mystic:'신비',legend:'숲의 전설'};
export type TitleTheme = 'leaf'|'astral'|'divine'|'spirit'|'royal'|'pet'|'study'|'explorer'|'scholar'|'wealth'|'vip'|'gift'|'blessing';
export function titleTheme(t:TitleDefinition):TitleTheme {
 if(t.id==='level-2000')return 'vip';
 if(t.id==='level-1000')return 'royal';
 if(t.id==='level-500')return 'spirit';
 if(t.id==='math-friend')return 'scholar';
 if(t.id==='donation-blessing')return 'blessing';
 return t.style==='star'?'astral':t.style;
}
export function titleThemeLabel(t:TitleDefinition){return {
 leaf:'생명의 잎사귀와 초록빛 수호진',astral:'보라·금빛 별자리와 유성',divine:'무지개빛 성환과 빛의 날개',
 spirit:'민트빛 정령불과 달빛 고리',royal:'황금 왕관과 로열 별빛',pet:'살구빛 발자국과 꽃잎',
 study:'푸른 지혜의 문양',wealth:'황금 동전과 산딸기 보석',vip:'산딸기 보석 왕관과 금빛 리본',explorer:'황금 나침반과 숲빛 궤적',scholar:'오로라 책갈피와 지혜의 별',gift:'은은한 금빛 오라와 금테 이름표',blessing:'황금 후광과 떨어지는 베리 꽃잎',
 }[titleTheme(t)];}
function titleCrest(t:TitleDefinition){
 const shapes:Record<TitleTheme,string>={
  leaf:'<path d="M19 4C8 3 3 9 6 16s14 3 13-12Z"/><path d="m6 20 9-11m-6 7-1-5m5 1 4 1"/>',
  astral:'<path d="m12 3 2.4 6.6L21 12l-6.6 2.4L12 21l-2.4-6.6L3 12l6.6-2.4Z"/><path d="m20 3 .7 1.8L22 5.5l-1.3.7L20 8l-.7-1.8-1.3-.7 1.3-.7Z"/>',
  divine:'<ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(-24 12 12)"/><path d="m12 3 3.3 9L12 21l-3.3-9Z"/><circle cx="12" cy="12" r="2"/>',
  spirit:'<path d="M12 3c-1 5-6 7-6 12a6 6 0 0 0 12 0c0-3-1-5-3-7 0 4-2 5-3 3s-1-5 0-8Z"/><path d="M10 19c-2-3 1-5 2-6 0 3 3 3 2 6"/>',
  royal:'<path d="m3 7 4 4 5-7 5 7 4-4-2 12H5Z"/><path d="M5 16h14M9 12v2m6-2v2"/><circle cx="3" cy="6" r="1"/><circle cx="12" cy="3" r="1"/><circle cx="21" cy="6" r="1"/>',
  pet:'<ellipse cx="5" cy="9" rx="2" ry="3"/><ellipse cx="10" cy="5.5" rx="2" ry="3"/><ellipse cx="15.5" cy="6" rx="2" ry="3"/><ellipse cx="20" cy="10" rx="2" ry="3"/><path d="M7 15c2-5 7-5 10 0 5 6-1 7-5 5-4 2-10 0-5-5Z"/>',
  study:'<path d="M12 6C8 3 5 4 3 5v14c4-2 6-1 9 1 3-2 5-3 9-1V5c-2-1-5-2-9 1Zm0 0v14M6 8l3 1M6 12l3 1m6-4 3-1m-3 5 3-1"/>',
  explorer:'<circle cx="12" cy="12" r="9"/><path d="m16 7-2 7-7 3 3-7Z"/><path d="M12 1v2m0 18v2M1 12h2m18 0h2"/>',
  vip:'<path d="M6 4h12l4 5-10 12L2 9Z"/><path d="M2 9h20M9 4l3 5 3-5M7.5 9 12 21l4.5-12"/>',
  wealth:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="5.5"/><path d="M12 8.5c-2 0-3 1-3 2.2 0 2.6 3 2.6 3 4.8m0-7c1.6 0 2.6.7 2.9 1.8M12 15.5c-1.4 0-2.6-.6-3-1.6M12 6.8v1.7m0 7v1.7"/>',
  gift:'<path d="m12 2 2 6 6 2-6 2-2 6-2-6-6-2 6-2Z"/><path d="m19 14 .8 2.2L22 17l-2.2.8L19 20l-.8-2.2L16 17l2.2-.8Z"/>',
  blessing:'<circle cx="12" cy="9" r="6"/><ellipse cx="12" cy="3.5" rx="5" ry="1.6"/><path d="M12 15v6m-4-3h8M9 8.5c1 1.2 5 1.2 6 0"/>',
  scholar:'<path d="M12 9c-4-3-7-3-10-2v13c4-1 7 0 10 2 3-2 6-3 10-2V7c-3-1-6-1-10 2Zm0 0v13"/><path d="m12 1 1.2 3.2 3.3 1.3-3.3 1.2L12 10l-1.2-3.3-3.3-1.2 3.3-1.3Z"/>',
 };
 return '<svg class="title-crest" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" focusable="false" aria-hidden="true">'+shapes[titleTheme(t)]+'</svg>';
}
/** Original Berry Forest plate ornaments, one fixed-size SVG per edge so long names never stretch them.
 * sprout: one leaf tab · bud: flower buds on both sides · star: gold corner stars ·
 * mystic: fanned leaf wings · legend: berry-blossom crown and gold leaf wings. */
const svg=(box:string,body:string)=>'<svg viewBox="'+box+'" focusable="false" aria-hidden="true">'+body+'</svg>';
/** Three fanned leaves; the right-hand wing is mirrored inside the SVG so CSS motion stays simple. */
const WING=(ink:string,a:string,b:string,c:string,mirror:boolean)=>'<g'+(mirror?' transform="translate(28 0) scale(-1 1)"':'')+' stroke="'+ink+'" stroke-width="1.2" stroke-linejoin="round"><path d="M26 15C18 15 9 10 3 3c9-1 18 3 23 12Z" fill="'+a+'"/><path d="M26 16C17 18 8 17 1 12c8-3 18-2 25 4Z" fill="'+b+'"/><path d="M26 17c-7 4-15 7-22 6 5-5 14-8 22-6Z" fill="'+c+'"/></g>';
const ORN={
 leaf:svg('0 0 20 20','<path d="M3 17C2 9 8 3 17 3c0 9-6 15-14 14Z" fill="#a9cf73" stroke="#4f7d4c" stroke-width="1.5" stroke-linejoin="round"/><path d="M4.5 15.5 13 7" fill="none" stroke="#4f7d4c" stroke-width="1.2" stroke-linecap="round"/>'),
 bud:svg('0 0 16 26','<path d="M8 17c-5 0-7 3-7 6 4 0 7-2 7-6Zm0 0c5 0 7 3 7 6-4 0-7-2-7-6Z" fill="#8cc26a" stroke="#4f7d4c" stroke-width="1.1" stroke-linejoin="round"/><path d="M8 2c4.5 4 5.5 10 0 15-5.5-5-4.5-11 0-15Z" fill="#e9788b" stroke="#9c4558" stroke-width="1.3" stroke-linejoin="round"/><path d="M8 5c1.6 2.4 2 6 0 9" fill="none" stroke="#ffd9df" stroke-width="1.3" stroke-linecap="round"/>'),
 star:svg('0 0 14 14','<path d="M7 .5 8.7 5.3 13.5 7 8.7 8.7 7 13.5 5.3 8.7.5 7l4.8-1.7Z" fill="#f2be58" stroke="#946a1e" stroke-width="1" stroke-linejoin="round"/><circle cx="7" cy="7" r="1.3" fill="#fff3d8"/>'),
 wing:svg('0 0 28 26',WING('#3f5f6a','#67c5c3','#9f93d6','#bfe8de',false)),
 wingR:svg('0 0 28 26',WING('#3f5f6a','#67c5c3','#9f93d6','#bfe8de',true)),
 crown:svg('0 0 48 24','<path d="M10 21c-4-1-8-5-8-10 5 0 8 4 8 10Zm28 0c4-1 8-5 8-10-5 0-8 4-8 10Z" fill="#8cc26a" stroke="#4f7d4c" stroke-width="1.2" stroke-linejoin="round"/><path d="M12 22 9 9l7 5 8-11 8 11 7-5-3 13Z" fill="#f2be58" stroke="#8f6417" stroke-width="1.4" stroke-linejoin="round"/><g fill="#e9788b" stroke="#9c4558" stroke-width="1"><circle cx="24" cy="10" r="3.2"/><circle cx="20.3" cy="13.2" r="3.2"/><circle cx="27.7" cy="13.2" r="3.2"/><circle cx="21.8" cy="17.4" r="3.2"/><circle cx="26.2" cy="17.4" r="3.2"/></g><circle cx="24" cy="14.4" r="2.4" fill="#fff3d8" stroke="#c99532" stroke-width="1"/>'),
 goldWing:svg('0 0 28 26',WING('#8f6417','#f2be58','#ffe2a0','#f6b2bf',false)),
 goldWingR:svg('0 0 28 26',WING('#8f6417','#f2be58','#ffe2a0','#f6b2bf',true)),
};
function titleFrame(tier:TitleTier){
 const piece=(cls:string,art:string)=>'<i class="tf '+cls+'">'+art+'</i>';
 const inner=tier==='sprout'?piece('tf-tab',ORN.leaf)
  :tier==='bud'?piece('tf-l',ORN.bud)+piece('tf-r',ORN.bud)
  :tier==='star'?piece('tf-c tf-c1',ORN.star)+piece('tf-c tf-c2',ORN.star)+piece('tf-c tf-c3',ORN.star)+piece('tf-c tf-c4',ORN.star)
  :tier==='mystic'?piece('tf-l',ORN.wing)+piece('tf-r',ORN.wingR)
  :piece('tf-l',ORN.goldWing)+piece('tf-r',ORN.goldWingR)+piece('tf-top',ORN.crown);
 return '<i class="title-frame" aria-hidden="true">'+inner+'</i>';
}
export function renderTitle(t:TitleDefinition|null){
 if(!t)return '<span class="title-empty">칭호 없음</span>';
 const tier=titleTier(t);
 return '<span class="chosen-title title-'+t.style+'" data-title-id="'+t.id+'" data-title-theme="'+titleTheme(t)+'" data-title-tier="'+tier+'">'+titleFrame(tier)+'<b aria-hidden="true">'+titleCrest(t)+'</b><span class="title-word">'+t.name+'</span><i class="title-sparks" aria-hidden="true">'+Array.from({length:6},(_,i)=>'<i style="--spark:'+i+'">✦</i>').join('')+'</i></span>';
}
