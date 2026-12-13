import type { Save } from './rules';

export const WORLD_FOUR_NAME='무지개 구름 나라';
export const CLOUD_ISLANDS=[
  {id:0,name:'물방울 나루',scene:'river',monster:'방울 젤리',boss:'물결 고래',level:900,berries:4200,xp:2900,bonus:85000},
  {id:1,name:'노을 언덕',scene:'gold',monster:'햇살 솜뭉치',boss:'노을 여우',level:1000,berries:4600,xp:3200,bonus:95000},
  {id:2,name:'별빛 구름성',scene:'aurora',monster:'별사탕 꼬마',boss:'무지개 용',level:1100,berries:5000,xp:3500,bonus:105000}
] as const;
export const LIGHT_STEP=3, CLOUD_GOAL=3*LIGHT_STEP, BOSS_GOAL=3;
export function emptyClouds(){
  return CLOUD_ISLANDS.map(()=>({kills:0,hits:0,wins:0,date:'',dailyKills:0,dailyWins:0}));
}
export type CloudProgress=ReturnType<typeof emptyClouds>;
export function validClouds(value:unknown,treeWins:number){
  const count=(n:number,max=1e9)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
  if(!Array.isArray(value)||value.length!==CLOUD_ISLANDS.length)return false;
  for(const [id,r] of value.entries()){
    if(!r||!count(r.kills,CLOUD_GOAL)||!count(r.hits,BOSS_GOAL-1)||!count(r.wins)||
      !count(r.dailyKills)||!count(r.dailyWins)||typeof r.date!=='string'||(r.date!==''&&!/^\d{4}-\d{2}-\d{2}$/.test(r.date)))return false;
    if((r.hits||r.wins)&&r.kills<CLOUD_GOAL)return false;
    if(r.kills&&!(id?value[id-1].wins:treeWins))return false;
  }
  return true;
}
export function cloudLock(s:Save,id:number){
  const island=CLOUD_ISLANDS[id];
  if(!Number.isInteger(id)||!island)return '없는 섬이에요.';
  const needs=[];
  if(s.level<island.level)needs.push('레벨 '+island.level+'까지 '+(island.level-s.level)+' 남음');
  if(!s.world2.thirdBoss.wins)needs.push('세계 3 세계수 수호자에게 승리하기');
  else if(id&&!s.world2.clouds[id-1].wins)needs.push(CLOUD_ISLANDS[id-1].boss+'에게 승리하기');
  return needs.join(' · ');
}
export function cloudUnits(grade:Save['grade'],id:number){
  const basic=['addition','subtraction'] as const;
  const advanced=['multiplication','division'] as const;
  return id===0?basic:id===1?(grade<3?['subtraction'] as const:advanced):grade<3?basic:[...basic,...advanced];
}
