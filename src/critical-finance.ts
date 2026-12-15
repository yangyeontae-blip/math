import type { Save, SchoolGrade } from './rules';
import { awardSticker, addHeart, addStars, noteQuestEvent } from './forest-progress';
import {
  ensureFinanceSociology,
  extractPaperCheckDate,
  gradeBandFor,
  kstDayNumber,
  MAX_WALLET_BERRIES,
  prunePaperChecks,
  recordDecision,
  type FinanceSociologySave,
  type GradeBand,
  type ReasonTag,
} from './finance-sociology';

export const DETECTIVE_REWARD_BERRIES = 80;
export const PAPER_CHECK_REWARD_BERRIES = 20;

export interface CriticalCase {
  poster?: string[];
  spots?: {id:string; x:number; y:number; label:string}[];
  trickSpot?: string;
  id: string;
  band: GradeBand;
  icon: string;
  theme: string;
  title: string;
  npc: string;
  stallA: string;
  stallB: string;
  clue: string;
  question: string;
  choices: { id: string; label: string }[];
  answerId: string;
  explanation: string;
  tip: string;
}

export interface NewspaperCriticalCheck {
  id: string;
  statement: string;
  kind: 'fact' | 'hype';
  feedback: string;
}

const BASE_CASES: readonly CriticalCase[] = [
  // 1~2학년 (low)
  {
    id: 'low-need-want',
    band: 'low',
    icon: '🎒',
    theme: '꼭 필요한 것 먼저!',
    title: '연필이 다 닳았는데 장난감이 보여요',
    npc: '도토리',
    stallA: '✏️ 문구점: 내일 수업에 꼭 쓸 연필 30베리',
    stallB: '✨ 장난감 가게: 반짝이 팽이 90베리 (사면 연필 못 삼!)',
    clue: '도토리 지갑에는 100베리가 있어요. 내일 수업에 꼭 필요한 것부터 챙겨야 해요!',
    question: '도토리의 100베리, 어떻게 쓰는 게 가장 똑똑할까요?',
    choices: [
      { id: 'a', label: '꼭 필요한 연필(30베리)부터 사고, 남은 70베리는 아껴 두어요' },
      { id: 'b', label: '반짝이 팽이(90베리)를 먼저 사고 연필은 안 사요' },
      { id: 'c', label: '눈에 보이는 걸 아무거나 먼저 다 사 버려요' },
    ],
    answerId: 'a',
    explanation: '꼭 필요한 물건(필요)을 먼저 챙기고, 갖고 싶은 물건(욕구)은 남은 베리로 천천히 생각해요!',
    tip: '사고 싶은 마음이 들 때 "지금 꼭 필요할까?" 한 번만 물어보면 베리를 지킬 수 있어요.',
  },
  {
    id: 'low-one-plus-one',
    band: 'low',
    icon: '🍓',
    theme: '묶음 세일의 비밀',
    title: '다 못 먹는 빵 묶음 할인!',
    npc: '빵빵이 빵사',
    stallA: '🥐 낱개 구매: 오늘 먹을 만큼 1개 = 20베리',
    stallB: '📣 "오늘만 4개 묶음 60베리!" (내일이면 딱딱해져서 못 먹음)',
    clue: '혼자 오늘 먹을 수 있는 빵은 1개뿐이에요. 버리게 되면 오히려 손해예요!',
    question: '베리를 아끼는 가장 현명한 방법은 무엇일까요?',
    choices: [
      { id: 'a', label: '묶음이 싸 보이니까 무조건 4개(60베리)를 사요' },
      { id: 'b', label: '오늘 먹을 1개(20베리)만 사거나, 친구 셋과 나눠 사요' },
      { id: 'c', label: '남으면 버리더라도 묶음으로 사요' },
    ],
    answerId: 'b',
    explanation: '혼자 사서 버리면 60베리를 쓰는 셈이에요! 꼭 쓸 만큼만 사거나 친구와 나눌 때만 묶음이 이득이에요.',
    tip: '"1+1", "묶음 특가" 표지판을 보면 내가 다 쓸 수 있는 양인지 먼저 세어 봐요.',
  },
  {
    id: 'low-ad-check',
    band: 'low',
    icon: '📣',
    theme: '과장 광고 조심!',
    title: '"마시기만 하면 달리기 1등!" 주스',
    npc: '수상한 너울',
    stallA: '📣 큰 글씨 광고: "한 모금에 달리기 무조건 1등! 200베리!"',
    stallB: '🔎 맨 아래 아주 작은 글씨: "그냥 평범한 사과맛 물입니다"',
    clue: '물건을 팔기 위해 믿기 힘들 만큼 대단한 약속을 하는 광고는 작은 안내 글씨까지 봐야 해요.',
    question: '이런 광고를 봤을 때 탐정처럼 행동하는 방법은?',
    choices: [
      { id: 'a', label: '큰 글씨만 믿고 200베리를 바로 내요' },
      { id: 'b', label: '작은 글씨와 실제 재료를 확인하고 과장된 말에 속지 않아요' },
      { id: 'c', label: '친구들에게도 진짜 마법 주스라고 소문을 내요' },
    ],
    answerId: 'b',
    explanation: '광고의 커다란 약속 뒤에는 작은 조건이 숨어 있을 수 있어요. 꼼꼼히 읽고 내 베리를 지켜요!',
    tip: '"무조건", "단숨에 1등" 같은 말이 보이면 사실인지 먼저 의심해 봐요.',
  },

  // 3~4학년 (mid)
  {
    id: 'mid-unit-price',
    band: 'mid',
    icon: '🧃',
    theme: '1개당 가격 비교',
    title: '어느 사과주스가 진짜 더 쌀까?',
    npc: '풋사과 농부',
    stallA: '🍎 초록 가게: 사과주스 3병 묶음 = 300베리',
    stallB: '🔥 빨간 가게: "초특가 세일!!" 사과주스 4병 묶음 = 480베리',
    clue: '"초특가" 말만 믿지 말고, 나눗셈으로 1병당 가격을 구해 비교해 보세요!',
    question: '1병당 가격이 진짜 더 알뜰한 가게는 어디일까요?',
    choices: [
      { id: 'a', label: '초록 가게! (1병당 100베리로 빨간 가게 120베리보다 싸요)' },
      { id: 'b', label: '초특가라고 적힌 빨간 가게가 더 싸요' },
      { id: 'c', label: '두 가게의 1병당 가격이 똑같아요' },
    ],
    answerId: 'a',
    explanation: '초록 가게는 300 ÷ 3 = 100베리, 빨간 가게는 480 ÷ 4 = 120베리예요! 간판 글씨보다 나눗셈 계산이 정확해요.',
    tip: '묶음 개수가 다를 때는 "전체 가격 ÷ 개수 = 1개 값"으로 비교해요!',
  },
  {
    id: 'mid-half-price-trap',
    band: 'mid',
    icon: '🏷',
    theme: '가짜 할인 찾기',
    title: '어제 가격표 위에 붙은 "50% 세일"',
    npc: '살구 탐정',
    stallA: '📅 어제까지 모자 가격표: 원래 400베리',
    stallB: '🏷 오늘 가격표: "정가 800베리 → 오늘만 50% 반값 할인 400베리!"',
    clue: '어제 가격과 오늘 실제로 내는 가격을 비교해 보세요!',
    question: '이 가게의 할인 표시에 숨은 비밀은 무엇일까요?',
    choices: [
      { id: 'a', label: '진짜 절반으로 싸졌으니 얼른 사야 해요' },
      { id: 'b', label: '원래 가격을 두 배로 올린 뒤 반값인 척해서 실제로는 똑같은 400베리예요' },
      { id: 'c', label: '할인 숫자가 크면 항상 이득이에요' },
    ],
    answerId: 'b',
    explanation: '평소 가격을 슬쩍 올린 뒤 큰 할인율을 적어 놓은 가짜 세일이에요! 평소 가격과 다른 가게 가격을 함께 살펴요.',
    tip: '"몇 % 할인" 숫자보다 내가 실제로 내는 베리가 알맞은지 확인해요.',
  },
  {
    id: 'mid-rumor-check',
    band: 'mid',
    icon: '🗞',
    theme: '소문일까, 진짜일까?',
    title: '"내일 무조건 두 배 오른대!" 소문',
    npc: '수다쟁이 참새',
    stallA: '🗣 소문: "친구의 친구가 그랬는데 내일 꽃가게 값이 무조건 2배 된대! 베리 다 걸어!"',
    stallB: '🗞 아침신문 기록: "꽃가게는 70~130베리 사이에서 오르내릴 수 있어요"',
    clue: '누구도 내일 가격을 100% 맞힐 수는 없어요. 비상금까지 다 걸면 큰일 나요!',
    question: '내 소중한 베리를 지키는 가장 현명한 선택은?',
    choices: [
      { id: 'a', label: '소문 대신 아침신문 기록을 직접 확인하고, 비상금은 절대 건드리지 않아요' },
      { id: 'b', label: '비상금과 저금통까지 다 깨서 한 곳에 전부 걸어요' },
      { id: 'c', label: '확인 안 해 보고 다른 친구들에게도 빨리 사라고 재촉해요' },
    ],
    answerId: 'a',
    explanation: '"무조건 오른다"는 말은 조심해야 해요! 기록을 직접 보고, 잃어도 괜찮을 만큼만 해요.',
    tip: '소문은 빨리 퍼지지만, 내가 손해 보면 아무도 갚아 주지 않아요.',
  },

  // 5~6학년 (high)
  {
    id: 'high-dark-pattern',
    band: 'high',
    icon: '⏳',
    theme: '빨리빨리 뽑기 상자',
    title: '"남은 시간 10초!" 행운 상자의 함정',
    npc: '뽑기꾼 두더지',
    stallA: '🎰 100베리 뽑기 상자: "10초 안에 뽑으세요!! 황금검 1%, 돌멩이(10베리) 99%"',
    stallB: '🛡 정직한 상점: "내가 원하는 튼튼한 방패 확정 구매 100베리"',
    clue: '시계로 "빨리빨리!" 재촉하면 생각할 틈이 없어요. 이런 속임수를 조심해요. 100번 중 99번은 뭐가 나올까요?',
    question: '천천히 생각해 보면, 어떻게 하는 게 좋을까요?',
    choices: [
      { id: 'a', label: '10초가 끝나기 전에 빨리 뽑기 상자를 여러 번 열어야 이득이에요' },
      { id: 'b', label: '급하게 만들고 1%로 꾀는 속임수예요. 필요한 방패를 확실히 사는 게 좋아요' },
      { id: 'c', label: '1% 확률이라도 10번 뽑으면 무조건 황금검이 나와요' },
    ],
    answerId: 'b',
    explanation: '재촉하는 시계는 생각을 못 하게 하는 속임수예요! 100번 중 99번은 돌멩이가 나와서 90베리를 손해 봐요.',
    tip: '"빨리!"라고 할수록 손을 멈추고 천천히 생각해요!',
  },
  {
    id: 'high-hidden-repair',
    band: 'high',
    icon: '🛷',
    theme: '숨겨진 조건 확인하기',
    title: '싸 보이는 중고 썰매의 숨은 수리비',
    npc: '장터 오소리',
    stallA: '🛷 중고 썰매 500베리: "겉모습 반짝반짝!" (바닥 날 수리비 400베리는 안 적어 놓음)',
    stallB: '✨ 새 썰매 750베리: "수리 필요 없음 · 1년 무상 수리 약속 포함"',
    clue: '고장 난 걸 파는 사람만 알아요. 그냥 사면 고치는 값까지 모두 900베리가 들어요!',
    question: '거래하기 전에 손해를 막기 위해 꼭 해야 할 행동은?',
    choices: [
      { id: 'a', label: '500베리가 더 싸 보이니까 아무것도 묻지 않고 바로 사요' },
      { id: 'b', label: '고장 난 곳과 고치는 값을 먼저 물어보고, 모두 얼마인지(500+400=900베리) 비교해요' },
      { id: 'c', label: '산 뒤에 고장 나면 내 잘못이니까 그냥 참고 써요' },
    ],
    answerId: 'b',
    explanation: '숨은 고치는 값까지 더하면 900베리라 새 썰매(750베리)보다 비싸요! 사기 전에 물어보는 건 당연한 거예요.',
    tip: '물건값만 보지 말고 고치는 값·배달비까지 "모두 얼마"인지 봐요!',
  },
  {
    id: 'high-contract',
    band: 'high',
    icon: '📜',
    theme: '미리 약속하고 팔기',
    title: '딸기 10상자, 어떻게 팔까?',
    npc: '제빵사 모락이',
    stallA: '🤝 빵집과 약속: 날씨가 어떻든 1상자에 50베리',
    stallB: '🎲 자유 장터: 맑으면 70베리, 비 오면 20베리 (내일 비 올 확률 반반!)',
    clue: '다음 주 씨앗값 300베리는 꼭 남겨야 해요!',
    question: '씨앗값도 지키고 더 벌 수도 있는 방법은?',
    choices: [
      { id: 'a', label: '6상자는 빵집에 약속대로 팔아 300베리를 꼭 챙기고, 남은 4상자만 장터에 내요' },
      { id: 'b', label: '비가 올 수도 있지만 무조건 10상자 전부 자유 장터에 걸어요' },
      { id: 'c', label: '빵집과 약속해 놓고 내일 날씨가 맑으면 약속을 몰래 깨요' },
    ],
    answerId: 'a',
    explanation: '꼭 필요한 돈은 약속 판매로 먼저 챙기고, 남는 것만 장터에 걸면 비가 와도 괜찮아요! 약속을 지키는 것도 소중한 자산이에요.',
    tip: '한 곳에 다 걸지 않으면 어떤 날씨여도 든든해요.',
  },
];

export const NEWSPAPER_CRITICAL_CHECKS: readonly NewspaperCriticalCheck[] = [
  {
    id: 'paper-check-1',
    statement: '"어제 빵집 주식이 100베리에서 104베리로 4베리 올랐어요."',
    kind: 'fact',
    feedback: '맞아요! 어제와 오늘 값은 기록으로 확인할 수 있는 진짜예요.',
  },
  {
    id: 'paper-check-2',
    statement: '"어제 올랐으니까 내일도 무조건 오를 거예요! 지금 다 사야 해요!"',
    kind: 'hype',
    feedback: '잘 찾았어요! 어제 올랐다고 내일도 오른다는 건 아무도 몰라요.',
  },
  {
    id: 'paper-check-3',
    statement: '"별빛 모험용품점은 40~160베리 사이로 움직여 세 가게 중 흔들림 폭이 가장 커요."',
    kind: 'fact',
    feedback: '맞아요! 가게마다 값이 움직이는 범위는 누구나 확인할 수 있어요.',
  },
  {
    id: 'paper-check-4',
    statement: '"이 가게 주식은 절대 내려갈 일이 없으니 비상금까지 다 넣으세요!"',
    kind: 'hype',
    feedback: '명탐정! 값이 오르내리는 곳에서 "절대 안 내려간다"는 말은 뻥이에요.',
  },
];

const midPosters = [
  ['mid-unit-price','초특가! 3병 360베리','2병 200베리','병 수와 값','초록 가게가 더 싸요(1병 100)','빨간 가게가 더 싸요','360÷3=120, 200÷2=100. 1병 값으로 비교해요.','a'],
  ['mid-half-price-trap','50% 세일! 400베리','어제 가격표 400','어제 가격표 400','어제랑 값이 같아요','진짜 반값이에요','어제도 400이었어요. 세일 글자만 붙였어요.','b'],
  ['mid-rumor-check','내일 무조건 두 배 오른대!','무조건','무조건','확인부터 해요','비상금까지 다 써요','"무조건"이란 말은 의심해요.','a'],
  ['mid-tiny-print','마시면 달리기 1등!','그런 효과는 없어요','작은 글씨','효과 없어요','진짜 1등 해요','큰 글씨보다 작은 글씨가 진짜예요.','a'],
  ['mid-hidden-fee','썰매 500베리!','바퀴 고치는 값 400베리','뒷면 메모','모두 900베리예요','500베리면 돼요','500+400=900. 모두 얼마인지 더해요.','a'],
  ['mid-bundle','빵 4개 묶음 60베리 · 낱개 20베리','1개만 먹어요','1개만 먹어요','1개 20베리가 좋아요','묶음이 무조건 좋아요','싸 보여도 남으면 버려요. 필요한 만큼만!','a'],
] as const;
export const CRITICAL_CASES: readonly CriticalCase[] = [
  ...BASE_CASES.filter(c=>c.band!=='mid'),
  ...midPosters.map(([id,a,b,spot,yes,no,explanation,answerId]):CriticalCase => ({
    id,band:'mid',icon:'🔎',theme:'광고',title:a,npc:'살구 탐정',stallA:a,stallB:b,clue:b,question:'수상한 곳을 찾아봐요.',
    choices:[{id:answerId,label:yes},{id:answerId==='a'?'b':'a',label:no}],answerId,explanation,tip:explanation,
    poster:[a,b],spots:[{id:'title',x:20,y:20,label:'큰 글씨'},{id:'clue',x:55,y:58,label:spot},{id:'edge',x:80,y:30,label:'장식'}],trickSpot:'clue',
  })),
];

/** 선택 학년에 맞는 기본 사건 목록만 반환합니다. */
export function casesForGrade(grade: SchoolGrade): CriticalCase[] {
  const band = gradeBandFor(grade);
  return CRITICAL_CASES.filter(c => c.band === band);
}

/** 더 도전하기(다른 학년군) 사건 목록을 별도로 반환합니다. */
export function challengeCasesForGrade(grade: SchoolGrade): CriticalCase[] {
  const band = gradeBandFor(grade);
  const rank: Record<GradeBand, number> = { low: 0, mid: 1, high: 2 };
  return CRITICAL_CASES.filter(c => rank[c.band] > rank[band]);
}

export function dailyNewspaperCheck(dateKey: string): NewspaperCriticalCheck {
  let hash = 0;
  for (let i = 0; i < dateKey.length; i++) hash = (hash * 31 + dateKey.charCodeAt(i)) >>> 0;
  return NEWSPAPER_CRITICAL_CHECKS[hash % NEWSPAPER_CRITICAL_CHECKS.length];
}

export function submitCriticalCase(
  s: Save,
  caseId: string,
  choiceId: string,
  reasonTag: ReasonTag = 'evidence',
  note?: string,
): { correct: boolean; rewardBerries: number; feedback: string; tip: string } {
  const item = CRITICAL_CASES.find(c => c.id === caseId);
  if (!item) throw new Error('탐정 의뢰를 찾지 못했어요.');
  const fin = ensureFinanceSociology(s);
  const correct = choiceId === item.answerId;
  let rewardBerries = 0;
  if (correct) {
    noteQuestEvent(s,'caseSolved'); addHeart(s,'fox'); awardSticker(s,'magnifier');
    if (!fin.solvedCases.includes(item.id)) {
      fin.solvedCases.push(item.id);
      rewardBerries = DETECTIVE_REWARD_BERRIES;
      s.berries = Math.min(MAX_WALLET_BERRIES, s.berries + rewardBerries);
      addStars(s,1); awardSticker(s,'berry-coin');
    }
    recordDecision(s, {
      activity: 'detective',
      domain: 'knowledge',
      choiceLabel: `장터 탐정: ${item.title}`,
      reasonTag,
      note,
      outcomeSummary: `${item.theme} 함정을 찾았어요!${rewardBerries ? ` (상금 +${rewardBerries}베리)` : ''}`,
    });
  }
  return {
    correct,
    rewardBerries,
    feedback: correct ? item.explanation : `앗, 아깝다! 단서를 다시 볼까요? ${item.clue}`,
    tip: item.tip,
  };
}

export function hasClaimedNewspaperCheck(fin: FinanceSociologySave, dateKey: string, checkId?: string): boolean {
  const key = checkId ? `${dateKey}:${checkId}` : null;
  if (key && fin.paperChecks.includes(key)) return true;
  if (fin.paperChecks.some(entry => entry.startsWith(`${dateKey}:`))) return true;
  const isoDate = extractPaperCheckDate(dateKey);
  if (isoDate && fin.paperCheckWatermark && isoDate <= fin.paperCheckWatermark) return true;
  return false;
}

export function submitNewspaperCheck(
  s: Save,
  dateKey: string,
  picked: 'fact' | 'hype',
): { correct: boolean; rewardBerries: number; feedback: string } {
  const today = new Date(kstDayNumber() * 86_400_000).toISOString().slice(0, 10);
  if (dateKey !== today) {
    return { correct: false, rewardBerries: 0, feedback: '오늘 신문만 확인할 수 있어요. 신문을 다시 열어 주세요!' };
  }
  const check = dailyNewspaperCheck(dateKey);
  const fin = ensureFinanceSociology(s);
  const correct = picked === check.kind;
  if(correct) { noteQuestEvent(s,'paper'); addHeart(s,'fox'); }
  const key = `${dateKey}:${check.id}`;
  let rewardBerries = 0;
  if (correct && !hasClaimedNewspaperCheck(fin, dateKey, check.id)) {
    const nextTotal = Math.max(fin.paperChecksTotal ?? fin.paperChecks.length, fin.paperChecks.length) + 1;
    const pruned = prunePaperChecks([...fin.paperChecks, key], fin.paperCheckWatermark, nextTotal);
    fin.paperChecks = pruned.paperChecks;
    if (pruned.paperCheckWatermark) fin.paperCheckWatermark = pruned.paperCheckWatermark;
    if (pruned.paperChecksTotal !== undefined) fin.paperChecksTotal = pruned.paperChecksTotal;

    rewardBerries = PAPER_CHECK_REWARD_BERRIES;
    s.berries = Math.min(MAX_WALLET_BERRIES, s.berries + rewardBerries);
    awardSticker(s,'berry-coin');
    if((fin.paperChecksTotal??fin.paperChecks.length)>=5) awardSticker(s,'clue-note');
    recordDecision(s, {
      activity: 'newspaper',
      domain: 'knowledge',
      choiceLabel: '아침신문 소문·사실 구별하기',
      reasonTag: 'evidence',
      outcomeSummary: `신문 문장을 정확히 구별해 +${rewardBerries}베리를 받았어요.`,
    });
  }
  return {
    correct,
    rewardBerries,
    feedback: correct
      ? check.feedback
      : check.kind === 'fact'
        ? '숫자나 기록으로 확인할 수 있는 말인지 다시 봐요!'
        : '"무조건", "절대"처럼 내일 일을 장담하는 말인지 봐요!',
  };
}
