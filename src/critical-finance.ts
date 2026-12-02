import type { Save, SchoolGrade } from './rules';
import {
  ensureFinanceSociology,
  gradeBandFor,
  recordDecision,
  type GradeBand,
  type ReasonTag,
} from './finance-sociology';

export interface CriticalCase {
  id: string;
  band: GradeBand;
  icon: string;
  theme: string;
  title: string;
  npc: string;
  story: string;
  clue: string;
  question: string;
  choices: { id: string; label: string }[];
  answerId: string;
  explanation: string;
  sociologyNote: string;
}

export interface NewspaperCriticalCheck {
  id: string;
  statement: string;
  kind: 'fact' | 'hype';
  feedback: string;
}

export const CRITICAL_CASES: readonly CriticalCase[] = [
  // 1~2학년군 (low)
  {
    id: 'low-need-want',
    band: 'low',
    icon: '🎒',
    theme: '필요와 욕구',
    title: '새 필통일까, 연필일까?',
    npc: '다람이',
    story: '다람이에게 100코인이 있어요. 내일 쓸 연필(30코인)이 다 닳았고, 상점에는 반짝이 장난감(90코인)이 보여요.',
    clue: '연필은 내일 수업에 꼭 필요하지만, 장난감은 지금 없어도 수업을 들을 수 있어요.',
    question: '다람이가 먼저 챙겨야 할 선택은 무엇일까요?',
    choices: [
      { id: 'a', label: '내일 수업에 꼭 필요한 연필부터 사고 남은 돈을 계획해요' },
      { id: 'b', label: '장난감을 먼저 사고 연필은 나중에 생각해요' },
      { id: 'c', label: '돈이 남았으니 눈에 보이는 걸 바로 다 써요' },
    ],
    answerId: 'a',
    explanation: '꼭 필요한 물건(필요)을 먼저 챙기고, 갖고 싶은 물건(욕구)은 남은 예산 안에서 천천히 고민해요.',
    sociologyNote: '소비는 습관으로 이어져요. 필요와 욕구를 구별하는 힘이 평생의 금융 태도가 돼요.',
  },
  {
    id: 'low-one-plus-one',
    band: 'low',
    icon: '🍓',
    theme: '합리적 소비',
    title: '하나 사면 하나 더?',
    npc: '토끼 빵사',
    story: '딸기빵이 1개에 20코인인데, "오늘만 4개 묶음 60코인!"이라고 써 있어요. 하지만 오늘 먹을 수 있는 빵은 1개뿐이고, 내일이면 딱딱해져요.',
    clue: '먹지 못하고 버리게 되면 싼 것처럼 보여도 실제로는 더 많은 돈을 쓰게 돼요.',
    question: '낭비하지 않는 현명한 선택은 무엇일까요?',
    choices: [
      { id: 'a', label: '묶음이 싸 보이니까 무조건 4개 묶음을 사요' },
      { id: 'b', label: '오늘 먹을 수 있는 1개(20코인)만 사거나 친구와 나눠 사요' },
      { id: 'c', label: '남으면 버려도 되니 4개를 사요' },
    ],
    answerId: 'b',
    explanation: '묶음 할인은 실제로 다 쓸 수 있거나 친구와 함께 나눌 때만 이득이에요.',
    sociologyNote: '상업적 할인 문구는 필요 이상의 소비를 유도해요. 내 실제 필요량을 기준으로 판단해요.',
  },
  {
    id: 'low-ad-check',
    band: 'low',
    icon: '📣',
    theme: '광고 읽기',
    title: '"마법처럼 키가 쑥쑥!" 광고',
    npc: '여우 상인',
    story: '길가 포스터에 "이 주스만 마시면 하루 만에 달리기가 1등!"이라고 크게 적혀 있고, 맨 아래 작은 글씨로 "개인차가 있습니다"라고 써 있어요.',
    clue: '지나치게 놀라운 약속을 하는 광고는 근거가 있는지 확인해야 해요.',
    question: '이 광고를 볼 때 가장 좋은 태도는 무엇일까요?',
    choices: [
      { id: 'a', label: '큰 글씨만 믿고 바로 주스를 여러 병 사요' },
      { id: 'b', label: '작은 글씨와 실제 재료를 확인하고 과장된 말인지 살펴봐요' },
      { id: 'c', label: '친구들에게도 무조건 사라고 소문을 내요' },
    ],
    answerId: 'b',
    explanation: '광고는 물건을 팔기 위해 좋은 점만 크게 보여 주곤 해요. 작은 안내 문구와 근거를 함께 읽어요.',
    sociologyNote: '비판적 금융문해력은 광고의 말과 실제 사실을 구별하는 데서 시작해요.',
  },
  {
    id: 'low-shared-care',
    band: 'low',
    icon: '🌳',
    theme: '공공재와 나눔',
    title: '함께 쓰는 숲속 그네',
    npc: '부엉이 마을지기',
    story: '마을 광장의 나무 그네는 모두가 무료로 타는 공공 물건이에요. 누군가 세게 밟고 낙서를 해서 고치는 비용이 들게 되었어요.',
    clue: '공공 물건을 고치는 돈은 마을 주민 모두가 모은 공동 예산에서 나와요.',
    question: '공공 물건을 대할 때 알맞은 생각은 무엇일까요?',
    choices: [
      { id: 'a', label: '내 돈으로 산 게 아니니까 마음대로 써도 돼요' },
      { id: 'b', label: '모두의 예산으로 가꾸는 물건이라 아껴 써야 다른 곳에도 쓸 수 있어요' },
      { id: 'c', label: '고장 나면 아무도 못 쓰게 치워 버리면 돼요' },
    ],
    answerId: 'b',
    explanation: '함께 쓰는 시설을 아끼면 수리비를 줄여 도서관이나 쉼터처럼 더 필요한 곳에 쓸 수 있어요.',
    sociologyNote: '금융교육은 개인 지갑을 넘어 우리 모두가 함께 관리하는 공공 자원의 가치를 이해하는 일이에요.',
  },

  // 3~4학년군 (mid)
  {
    id: 'mid-unit-price',
    band: 'mid',
    icon: '🧃',
    theme: '단위가격 비교',
    title: '어떤 사과주스가 더 알뜰할까?',
    npc: '사과 농부',
    story: 'A 가게는 사과주스 3병 묶음을 900코인에 팔고, B 가게는 같은 주스 4병 묶음을 1,000코인에 팔아요. 우리 모둠은 딱 4병이 필요해요.',
    clue: '1병당 가격(단위가격)을 나눗셈으로 구해 비교해 보세요.',
    question: '1병당 가격이 더 알뜰한 곳과 그 가격은 얼마인가요?',
    choices: [
      { id: 'a', label: 'A 가게 · 1병당 300코인' },
      { id: 'b', label: 'B 가게 · 1병당 250코인' },
      { id: 'c', label: '두 가게의 1병당 가격이 같아요' },
    ],
    answerId: 'b',
    explanation: 'A 가게는 900 ÷ 3 = 300코인, B 가게는 1,000 ÷ 4 = 250코인이에요. 필요한 수량과 단위가격을 함께 보면 합리적으로 고를 수 있어요.',
    sociologyNote: '수학의 나눗셈은 소비 현장에서 가격 착시를 꿰뚫어 보는 강력한 도구가 돼요.',
  },
  {
    id: 'mid-hidden-cost',
    band: 'mid',
    icon: '🍋',
    theme: '매출과 순이익',
    title: '레몬 주스 가게의 숨은 비용',
    npc: '나루',
    story: '나루가 주스를 한 잔에 400코인씩 5잔 팔아 2,000코인을 받았어요. 그런데 레몬·얼음·종이컵 재료비로 1,200코인이 들었고, 자릿세로 200코인을 냈어요.',
    clue: '받은 돈(매출)이 모두 이익이 아니라, 재료비와 운영 비용을 빼야 실제 남은 돈(순이익)이에요.',
    question: '나루에게 실제로 남은 순이익은 얼마일까요?',
    choices: [
      { id: 'a', label: '2,000코인 전부 순이익이에요' },
      { id: 'b', label: '800코인이에요' },
      { id: 'c', label: '600코인이에요' },
    ],
    answerId: 'c',
    explanation: '매출 2,000코인에서 재료비 1,200코인과 자릿세 200코인을 빼면 2,000 - 1,400 = 600코인이에요.',
    sociologyNote: '겉으로 보이는 수입만 보면 착각하기 쉬워요. 숨은 비용까지 계산하는 습관이 중요해요.',
  },
  {
    id: 'mid-rumor-check',
    band: 'mid',
    icon: '🗞',
    theme: '소문과 근거',
    title: '"내일 꽃가게가 두 배 오른대!"',
    npc: '광장 소문꾼',
    story: '광장에서 누군가 "꽃가게 주식이 내일 무조건 두 배가 된대! 지금 다 걸어야 해!"라고 말했어요. 하지만 아침신문에는 아직 확인된 소식이 없어요.',
    clue: '확인되지 않은 소문과 "무조건 오른다"는 말은 위험한 신호예요.',
    question: '이 상황에서 가장 책임 있는 판단은 무엇일까요?',
    choices: [
      { id: 'a', label: '출처와 최근 가격 흐름을 직접 확인하고, 감당할 수 없는 큰돈은 쓰지 않아요' },
      { id: 'b', label: '늦기 전에 비상금까지 전부 꽃가게에 넣어요' },
      { id: 'c', label: '확인하지 않고 다른 친구에게도 똑같이 전해 줘요' },
    ],
    answerId: 'a',
    explanation: '가격은 언제든 오르내릴 수 있어요. 확인된 근거를 살피고, 생활에 필요한 돈과 비상금은 절대 위험에 걸지 않아요.',
    sociologyNote: '금융 시장의 과열된 소문은 정보 격차를 키워 피해를 만들어요. 차분히 근거를 묻는 태도가 필요해요.',
  },
  {
    id: 'mid-half-price-trap',
    band: 'mid',
    icon: '🏷',
    theme: '가격 착시 판별',
    title: '"50% 파격 세일"의 비밀',
    npc: '탐정 베리',
    story: '평소 600코인이던 모자가 세일 전날 1,200코인으로 가격표가 바뀐 뒤, 오늘 "50% 할인! 600코인!"이라고 붙어 있어요.',
    clue: '할인율 숫자보다 평소 실제 가격과 비교하는 것이 중요해요.',
    question: '이 할인 표시에 대해 올바르게 파악한 것은 무엇일까요?',
    choices: [
      { id: 'a', label: '정말 절반 가격으로 싸졌으니 지금 사야 해요' },
      { id: 'b', label: '원래 가격을 올린 뒤 할인한 것처럼 보여 실제 가격은 그대로예요' },
      { id: 'c', label: '할인율이 높으면 물건 품질도 항상 더 좋아요' },
    ],
    answerId: 'b',
    explanation: '정가를 먼저 높여 놓고 큰 할인율을 적는 것은 흔한 가격 착시예요. 평소 가격과 다른 가게 가격을 함께 비교해요.',
    sociologyNote: '상업적 마케팅 기법을 읽어 내는 능력은 모든 시민이 학교에서 배워야 할 기초 역량이에요.',
  },

  // 5~6학년군 (high)
  {
    id: 'high-asymmetry',
    band: 'high',
    icon: '🔎',
    theme: '정보 비대칭',
    title: '판매자만 알고 있는 조건',
    npc: '중고 장터 상인',
    story: '튼튼해 보이는 중고 자전거가 8,000코인에 나왔어요. 판매자는 "겉이 아주 깨끗해요"라고만 말하고, 브레이크 수리가 필요하다는 사실은 묻지 않으면 말하지 않았어요.',
    clue: '거래에서 한쪽만 중요한 정보를 알고 있는 상태를 "정보 비대칭"이라고 해요.',
    question: '정보 비대칭으로 인한 피해를 줄이기 위해 거래 전에 꼭 해야 할 일은?',
    choices: [
      { id: 'a', label: '겉모습이 깨끗하니 질문 없이 바로 결제해요' },
      { id: 'b', label: '고장 여부·수리비·환불 조건을 미리 묻고 확인 기록을 남겨요' },
      { id: 'c', label: '비싸게 부르면 무조건 좋은 물건이라고 믿어요' },
    ],
    answerId: 'b',
    explanation: '중요한 결함·추가 비용·교환 조건을 미리 확인하고 기록해야 공정한 거래가 이루어져요.',
    sociologyNote: '정보 비대칭은 금융 불평등의 핵심 원인 중 하나예요. 질문하고 확인하는 권리를 아는 것이 금융 포용의 출발점이에요.',
  },
  {
    id: 'high-dark-pattern',
    band: 'high',
    icon: '⏳',
    theme: '다크패턴과 기대값',
    title: '"남은 시간 00:59!" 확률 상자',
    npc: '디지털 상점',
    story: '화면 위에서 빨간 시계가 줄어들며 "1분 안에 열면 전설 아이템 기회!"라고 재촉해요. 작은 안내문을 보니 전설 확률은 1%, 나머지 99%는 200코인짜리 흔한 물건이고 상자 가격은 1,000코인이에요.',
    clue: '시간 압박으로 차분한 생각을 방해하는 설계를 "다크패턴"이라고 해요.',
    question: '이 화면을 비판적으로 분석한 설명으로 가장 알맞은 것은?',
    choices: [
      { id: 'a', label: '시간이 끝나기 전에 빨리 열어야 손해를 안 봐요' },
      { id: 'b', label: '시간 압박과 낮은 확률을 이용해 기대 가치보다 비싼 지출을 유도하고 있어요' },
      { id: 'c', label: '10번 열면 반드시 전설 아이템이 나와요' },
    ],
    answerId: 'b',
    explanation: '카운트다운은 성급한 결정을 유도하는 다크패턴이에요. 확률이 1%라도 10번 만에 나온다는 보장은 없어요.',
    sociologyNote: '디지털 금융·게임 소비 환경에서는 설계자의 의도를 읽어 내는 비판적 문해력이 필수예요.',
  },
  {
    id: 'high-contract-opportunity',
    band: 'high',
    icon: '📜',
    theme: '계약과 기회비용',
    title: '약속 납품 vs 변동 장터',
    npc: '마을 제빵사',
    story: '딸기 10상자를 수확했어요. 빵집은 상자당 500코인 확정 가격으로 계약하자고 하고, 자유 장터는 날씨가 좋으면 700코인이지만 비가 오면 300코인으로 떨어져요.',
    clue: '안정적인 계약은 큰 대박은 없어도 생활비를 지켜 주고, 변동 시장은 이익과 손해 폭이 모두 커요.',
    question: '생활비를 안정적으로 지켜야 하는 상황이라면 어떤 전략이 합리적일까요?',
    choices: [
      { id: 'a', label: '일부는 확정 계약으로 안전망을 확보하고, 여유분만 조건을 보고 결정해요' },
      { id: 'b', label: '비가 올 가능성은 무시하고 전부 변동 장터에만 걸어요' },
      { id: 'c', label: '계약을 맺은 뒤 장터 가격이 오르면 약속을 일방적으로 깨요' },
    ],
    answerId: 'a',
    explanation: '확정 계약으로 기본 수입을 지키고 여유분으로 선택 폭을 조절하면 위험을 관리할 수 있어요. 또한 한 번 맺은 계약(신용)은 지키는 것이 원칙이에요.',
    sociologyNote: '신용과 계약은 공동체 경제를 움직이는 신뢰의 토대예요. 안정성과 기회비용을 함께 저울질해 봐요.',
  },
  {
    id: 'high-public-equity',
    band: 'high',
    icon: '⚖️',
    theme: '금융 포용과 공교육',
    title: '출발선이 다른 두 친구',
    npc: '연태쌤',
    story: '같은 마을에서도 어떤 친구는 집에서 경제 이야기를 자주 듣고, 어떤 친구는 용돈이나 은행 경험이 전혀 없어요. 사설 유료 강의는 비싸서 일부만 들을 수 있어요.',
    clue: '가정 배경에 따라 금융 이해력 격차가 커지면 사회 불평등이 더 깊어질 수 있어요.',
    question: '모든 학생이 공정하게 금융 역량을 기르기 위해 가장 중요한 역할은 무엇일까요?',
    choices: [
      { id: 'a', label: '금융은 어른이 된 뒤 각자 알아서 배우게 두어요' },
      { id: 'b', label: '학교와 교사가 공교육 안에서 모든 학생에게 평등하고 비판적인 금융교육을 제공해요' },
      { id: 'c', label: '수익을 많이 낸 학생에게만 특별 반을 열어 줘요' },
    ],
    answerId: 'b',
    explanation: '학교기반 금융교육은 가정 배경이나 사교육 여건과 관계없이 모든 학생에게 보편적인 금융역량을 길러 주는 사회적 안전망이에요.',
    sociologyNote: '이동성 교수의 《금융교육사회학》 핵심: 공교육과 교사가 중심이 되어 금융 포용과 기회의 형평성을 실현해요.',
  },
];

export const NEWSPAPER_CRITICAL_CHECKS: readonly NewspaperCriticalCheck[] = [
  {
    id: 'paper-check-1',
    statement: '"어제 빵집 가격이 100베리에서 104베리로 4베리 올랐어요."',
    kind: 'fact',
    feedback: '정확해요! 지난 가격과 오늘 가격의 차이는 기록으로 확인할 수 있는 객관적 사실(근거)이에요.',
  },
  {
    id: 'paper-check-2',
    statement: '"어제 올랐으니까 내일도 무조건 계속 오를 거예요! 지금 다 사야 해요!"',
    kind: 'hype',
    feedback: '잘 찾아냈어요! 과거에 올랐다고 미래에도 무조건 오른다는 보장은 없어요. 재촉하는 말은 과장·추측이에요.',
  },
  {
    id: 'paper-check-3',
    statement: '"별빛 모험용품점은 40~160베리 사이로 오르내리는 폭이 세 가게 중 가장 커요."',
    kind: 'fact',
    feedback: '맞아요! 가격 변동 범위는 미리 공개된 규칙과 기록으로 확인할 수 있는 사실이에요.',
  },
  {
    id: 'paper-check-4',
    statement: '"이 가게만 고르면 손해 볼 일이 절대 없어요!"',
    kind: 'hype',
    feedback: '정확히 짚었어요! 변동이 있는 자산에서 "손해가 절대 없다"는 말은 위험을 숨기는 과장 표현이에요.',
  },
];

export function casesForGrade(grade: SchoolGrade): CriticalCase[] {
  const band = gradeBandFor(grade);
  const mine = CRITICAL_CASES.filter(c => c.band === band);
  const others = CRITICAL_CASES.filter(c => c.band !== band);
  return [...mine, ...others];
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
): { correct: boolean; feedback: string; sociologyNote: string } {
  const item = CRITICAL_CASES.find(c => c.id === caseId);
  if (!item) throw new Error('탐정 의뢰를 찾지 못했어요.');
  const fin = ensureFinanceSociology(s);
  const correct = choiceId === item.answerId;
  if (correct) {
    if (!fin.solvedCases.includes(item.id)) fin.solvedCases.push(item.id);
    recordDecision(s, {
      activity: 'detective',
      domain: 'knowledge',
      choiceLabel: `경제 탐정: ${item.title}`,
      reasonTag,
      note,
      outcomeSummary: `${item.theme} 사례를 근거를 바탕으로 해결했어요.`,
    });
  }
  return {
    correct,
    feedback: correct ? item.explanation : `조금 더 살펴볼까요? 단서: ${item.clue}`,
    sociologyNote: item.sociologyNote,
  };
}

export function submitNewspaperCheck(
  s: Save,
  dateKey: string,
  picked: 'fact' | 'hype',
): { correct: boolean; feedback: string } {
  const check = dailyNewspaperCheck(dateKey);
  const fin = ensureFinanceSociology(s);
  const correct = picked === check.kind;
  const key = `${dateKey}:${check.id}`;
  if (correct && !fin.paperChecks.includes(key)) {
    fin.paperChecks.push(key);
    recordDecision(s, {
      activity: 'newspaper',
      domain: 'knowledge',
      choiceLabel: '아침신문 1분 비판적 읽기',
      reasonTag: 'evidence',
      outcomeSummary: check.kind === 'fact' ? '확인 가능한 사실(근거)을 구별했어요.' : '과장·추측 표현을 걸러냈어요.',
    });
  }
  return {
    correct,
    feedback: correct
      ? check.feedback
      : check.kind === 'fact'
        ? '숫자나 기록으로 직접 확인할 수 있는 문장인지 다시 읽어 보세요.'
        : '"무조건", "절대"처럼 확인되지 않은 미래를 단정하는 말이 숨어 있지 않은지 살펴보세요.',
  };
}
