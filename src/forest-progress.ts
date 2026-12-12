import type { Save } from './rules';
import { ensureFinanceSociology, kstDayNumber, FOREST_QUEST_REWARD, BUILD_COST, STICKER_IDS, MAX_WALLET_BERRIES, recordDecision, type CoopBuildKind, type ForestResident } from './finance-sociology';

export const QUESTS = [
  '곰돌이 가게에서 주스를 2번 팔아 줄래요?',
  '여우 탐정이 못 푼 사건 하나를 도와 주세요.',
  '꿈 저금통에 50베리를 넣어 볼까요?',
  '오늘의 쪽지가 진짜인지 봐 줄래요?',
  '곰돌이 가게에서 딱 맞는 값을 찾아 주세요.',
] as const;
export function todayQuest(day: number) { return ((day % 5) + 5) % 5; }
export function questProgress(s: Save, now = Date.now()) {
  const f = ensureFinanceSociology(s), day = kstDayNumber(now);
  if (f.questProgress?.day !== day) f.questProgress = {day,juice:0,saved:0,caseSolved:false,paper:false,bestPrice:false};
  return f.questProgress;
}
export function noteQuestEvent(s: Save, kind: 'juice' | 'saved' | 'caseSolved' | 'paper' | 'bestPrice', now = Date.now(), amount = 1) {
  const p = questProgress(s,now);
  if (kind === 'juice') p.juice = Math.min(100000,p.juice+1);
  else if (kind === 'saved') { if (Number.isSafeInteger(amount) && amount > 0) p.saved = Math.min(Number.MAX_SAFE_INTEGER,p.saved+amount); }
  else p[kind] = true;
}
export function questStatus(s: Save, now = Date.now()) {
  const f = ensureFinanceSociology(s), p = questProgress(s,now), first = !f.tutorialDone && !(f.forestQuestsDone ?? 0);
  const id = first ? 0 : todayQuest(p.day), target = id === 0 ? (first ? 1 : 2) : id === 2 ? 50 : 1;
  const value = [p.juice,Number(p.caseSolved),p.saved,Number(p.paper),Number(p.bestPrice)][id];
  return { id, target, value: f.forestQuestDay===p.day ? target : Math.min(value,target), ready:value>=target, claimed:f.forestQuestDay===p.day, text:first ? '첫 부탁이에요. 곰돌이 가게에서 주스 1번 팔아 주세요.' : QUESTS[id] };
}
export function claimForestQuest(s: Save, now = Date.now()) {
  const q = questStatus(s,now), f = ensureFinanceSociology(s);
  if (!q.ready || q.claimed) return false;
  f.forestQuestDay = kstDayNumber(now); f.forestQuestsDone = Math.min(100000,(f.forestQuestsDone??0)+1);
  s.berries = Math.min(MAX_WALLET_BERRIES,s.berries+FOREST_QUEST_REWARD);
  addStars(s,1); awardSticker(s,'star-sticker'); awardSticker(s,'berry-coin'); addHeart(s,'owl',now);
  return true;
}
export function awardSticker(s: Save, id: string) {
  if (!(STICKER_IDS as readonly string[]).includes(id)) return false;
  const f = ensureFinanceSociology(s); f.stickers ??= [];
  if (f.stickers.includes(id)) return false;
  f.stickers.push(id); return true;
}
export function addHeart(s: Save, who: ForestResident, now = Date.now()) {
  const f = ensureFinanceSociology(s), day = kstDayNumber(now); f.hearts ??= {};
  const old = f.hearts[who]; if (old?.day === day) return false;
  f.hearts[who] = {n:Math.min(5,(old?.n??0)+1),day}; return true;
}
export function addStars(s: Save, n: number) { const f=ensureFinanceSociology(s); if(Number.isSafeInteger(n)&&n>0) f.forestStars=Math.min(999,(f.forestStars??0)+n); }
export function spendStars(s: Save,n:number) { const f=ensureFinanceSociology(s); if(!Number.isSafeInteger(n)||n<1||(f.forestStars??0)<n) return false; f.forestStars=(f.forestStars??0)-n; return true; }
export function noteBestPrice(s: Save, weather: 'hot'|'breezy'|'rainy', now=Date.now()) {
  const f=ensureFinanceSociology(s); f.bestPriceWeathers??=[];
  noteQuestEvent(s,'bestPrice',now);
  if(f.bestPriceWeathers.includes(weather)) return false;
  f.bestPriceWeathers.push(weather); addStars(s,1); return true;
}
export function forestStage(count:number) { return count>=12?'반짝이는 숲':count>=9?'꽃 핀 숲':count>=6?'작은 숲':count>=3?'새싹 숲':'씨앗 숲'; }
export function buildProp(s: Save,kind:CoopBuildKind) {
  const f=ensureFinanceSociology(s); f.builtProps??=[];
  if (!(kind in BUILD_COST) || f.builtProps.includes(kind) || !spendStars(s,BUILD_COST[kind])) return false;
  f.builtProps.push(kind); f.coopChoice??=kind;
  awardSticker(s,{flowers:'bench',lanterns:'street-lamp',starter:'gift-box'}[kind]); addHeart(s,'rabbit');
  recordDecision(s,{activity:'coop',domain:'civic',choiceLabel:{flowers:'꽃길 벤치',lanterns:'숲 가로등',starter:'새싹 선물 상자'}[kind],reasonTag:'public-good',outcomeSummary:'별로 모두가 함께 쓰는 숲 시설을 지었어요.'}); return true;
}
export function plantFlower(s: Save) { const f=ensureFinanceSociology(s); if((f.builtProps?.length??0)<3||(f.flowerBeds??0)>=5||!spendStars(s,1)) return false; f.flowerBeds=(f.flowerBeds??0)+1; addHeart(s,'rabbit'); return true; }
