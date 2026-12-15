// 우체통 '선물 보내기': 친구에게 베리나 물건 하나를 선물해요(2026-12-16).
// 이 파일은 서버(realtime/mailbox.mjs)와 게임 화면이 함께 써요. 규칙 숫자는 GIFT_RULES 한 곳에만 있어요.
// 아이 안전: 카드 문구는 정해진 목록에서 고르기만 하고(자유 글 없음), 뭔가를 달라는 말은 목록에 없어요. 진짜 돈과는 아무 관계가 없어요.
import { OUTFITS, PETS, POTIONS, RIDES, WEAPONS, type Save } from './rules';
import { worldTwoEquipment } from './world-two';
import { RESALE_RATES } from './resale';

export const GIFT_RULES = {
  /** 선물을 보낼 수 있는 레벨(받는 건 누구나). */
  minLevel: 5,
  /** 우체통 번호를 받은 지 이만큼 지나야 보낼 수 있어요(새 계정을 돌려 가며 베리를 모으는 일을 막아요). */
  minAccountAgeMs: 24 * 3600_000,
  /** 하루(한국 시간 자정 기준)에 보낼 수 있는 선물 수 / 가치 합계(베리 + 물건 상점가). */
  dailySends: 5, dailyValue: 1000,
  /** 한 번에 보내는 베리(이 중에서만 고르기). */
  berryChoices: [50, 100, 200, 300, 500],
  /** 같은 사람에게 하루에 보낼 수 있는 선물 수 / 같은 사람에게 이번 주(7일 단위)에 보내는 가치 합계. */
  perRecipientDaily: 2, perPairWeekly: 1500,
  /** 받는 사람이 하루에 받을 수 있는 선물 수 / 한 주에 받을 수 있는 가치 합계 / 열지 않은 선물 보관 칸. */
  recipientDaily: 5, recipientWeekly: 3000, inboxMax: 20,
  /** 보내는 사람이 내는 수수료(가치의 5%, 0보다 크면 최소 1베리). 사라지는 베리라 돌려 막기가 손해예요. */
  feeRate: 0.05,
  /** 열지 않은 선물은 14일 뒤 보낸 사람에게 돌아가요(수수료는 돌려주지 않아요). 연 선물은 3일 뒤 목록에서 사라져요. */
  expireMs: 14 * 24 * 3600_000, openedKeepMs: 3 * 24 * 3600_000,
  historyMax: 30, maxBerries: 1e9, potionCap: 99,
} as const;

/** 카드 문구는 이 목록에서 고르기만 해요. 거래를 하자거나 무엇을 달라는 말은 넣지 않아요. */
export const GIFT_PHRASES: { id: string; text: string }[] = [
  { id: 'thanks', text: '고마워요! 덕분에 즐거웠어요.' },
  { id: 'cheer', text: '힘내요! 늘 응원하고 있어요.' },
  { id: 'birthday', text: '생일 축하해요!' },
  { id: 'welcome', text: '베리숲에서 만나서 반가워요.' },
  { id: 'together', text: '함께 모험해서 즐거웠어요.' },
  { id: 'great', text: '오늘도 정말 멋졌어요!' },
  { id: 'small', text: '작은 선물이에요. 부담 없이 받아요.' },
  { id: 'xmas', text: '메리 크리스마스! 따뜻한 겨울 보내요.' },
];
export const giftPhrase = (id: unknown) => GIFT_PHRASES.find(p => p.id === id);

export type GiftItemKind = 'weapon' | 'outfit' | 'pet' | 'ride' | 'potion';
export type GiftItem = { kind: GiftItemKind; id: number; level: number };
export type GiftPayload = { berries: number; item: GiftItem | null };
const CATALOG = { weapon: WEAPONS, outfit: OUTFITS, pet: PETS, ride: RIDES, potion: POTIONS } as const;
export const GIFT_KIND_NAMES: Record<GiftItemKind, string> = { weapon: '무기', outfit: '옷', pet: '펫', ride: '탈것', potion: '물약' };
const KINDS = Object.keys(CATALOG) as GiftItemKind[];

/** 서버와 화면이 함께 쓰는 모양 검사. 베리 선물이거나 물건 한 개 선물 중 하나만 허용해요. 값이 이상하면 null. */
export function parseGiftPayload(value: unknown): GiftPayload | null {
  if (!value || typeof value !== 'object') return null;
  const v = value as { berries?: unknown; item?: unknown };
  if (!Number.isSafeInteger(v.berries)) return null;
  const berries = v.berries as number;
  if (v.item === null || v.item === undefined) return (GIFT_RULES.berryChoices as readonly number[]).includes(berries) ? { berries, item: null } : null;
  if (berries !== 0 || typeof v.item !== 'object') return null;
  const it = v.item as Partial<GiftItem>;
  if (!KINDS.includes(it.kind as GiftItemKind) || !Number.isSafeInteger(it.id) || it.id! < 0 || it.id! >= CATALOG[it.kind as GiftItemKind].length) return null;
  const kind = it.kind as GiftItemKind;
  if (!Number.isSafeInteger(it.level) || it.level! < 0 || it.level! > 20) return null;
  if ((kind === 'weapon' || kind === 'outfit') && (it.id === 0 || worldTwoEquipment(kind, it.id!))) return null;
  return { berries: 0, item: { kind, id: it.id!, level: kind === 'weapon' || kind === 'outfit' ? it.level! : 0 } };
}

export const giftItemName = (item: Pick<GiftItem, 'kind' | 'id'>) => CATALOG[item.kind][item.id]?.name ?? GIFT_KIND_NAMES[item.kind];
export function giftLabel(p: GiftPayload) { return p.item ? giftItemName(p.item) : `${p.berries.toLocaleString()}베리`; }
/** 한도 계산에 쓰는 가치: 베리 선물은 베리 그대로, 물건은 상점에서 사는 값. */
export function giftValue(p: GiftPayload) { return p.item ? (CATALOG[p.item.kind][p.item.id]?.price ?? 0) : p.berries; }
export function giftFee(p: GiftPayload) { const v = giftValue(p); return v > 0 ? Math.max(1, Math.ceil(v * GIFT_RULES.feeRate)) : 0; }

function owned(s: Save, kind: GiftItemKind, id: number) {
  return kind === 'weapon' ? s.weapons[id] !== undefined : kind === 'outfit' ? s.outfits[id] !== undefined : kind === 'pet' ? !!s.pets[id] : kind === 'ride' ? !!s.rides[id] : (s.potions.stock[id] ?? 0) > 0;
}
function inUse(s: Save, kind: GiftItemKind, id: number) {
  return kind === 'weapon' ? s.weapon === id : kind === 'outfit' ? s.outfit === id : kind === 'pet' ? s.pet === id : kind === 'ride' ? s.ride === id : false;
}

/** 선물로 보낼 수 있는 내 물건: 가지고 있고, 지금 쓰고 있지 않고, 기본 장비·모험 보상 장비가 아닌 것. 물약은 한 병씩. */
export function giftableItems(s: Save): GiftItem[] {
  const list: GiftItem[] = [];
  for (const kind of KINDS) CATALOG[kind].forEach((_, id) => {
    if (!owned(s, kind, id) || inUse(s, kind, id)) return;
    if (parseGiftPayload({ berries: 0, item: { kind, id, level: 0 } }) === null) return;
    list.push({ kind, id, level: kind === 'weapon' ? s.weapons[id] : kind === 'outfit' ? s.outfits[id] : 0 });
  });
  return list;
}

/** 보내기 전에 내 저장과 맞는지 확인. 문제가 있으면 아이에게 보여 줄 문장. */
export function checkGiftOut(s: Save, p: GiftPayload): string | null {
  if (s.level < GIFT_RULES.minLevel) return `선물은 ${GIFT_RULES.minLevel}레벨부터 보낼 수 있어요.`;
  const fee = giftFee(p);
  if (p.berries + fee > s.berries) return `베리가 모자라요. 보낼 베리 ${p.berries.toLocaleString()} + 수수료 ${fee.toLocaleString()}베리가 필요해요.`;
  if (p.item) {
    if (!owned(s, p.item.kind, p.item.id)) return `${giftItemName(p.item)}을(를) 가지고 있지 않아요.`;
    if (inUse(s, p.item.kind, p.item.id)) return `${giftItemName(p.item)}은(는) 지금 쓰고 있어서 보낼 수 없어요. 다른 것으로 바꾼 뒤 다시 골라 주세요.`;
    if (fee > s.berries) return `수수료 ${fee.toLocaleString()}베리가 모자라요.`;
  }
  return null;
}

/** 보내기 확정: 내 저장에서 빼요(서버가 받아 줬을 때만 불러요). 같은 요청을 두 번 빼지 않도록 부르는 쪽이 요청 번호를 기억해요. */
export function applyGiftOut(s: Save, p: GiftPayload) {
  const fee = giftFee(p);
  s.berries = Math.max(0, s.berries - p.berries - fee);
  if (p.item) {
    const { kind, id } = p.item;
    if (kind === 'weapon') delete s.weapons[id]; else if (kind === 'outfit') delete s.outfits[id]; else if (kind === 'pet') delete s.pets[id]; else if (kind === 'ride') delete s.rides[id];
    else s.potions.stock[id] = Math.max(0, (s.potions.stock[id] ?? 0) - 1);
  }
  return { fee };
}

/** 선물 받기: 내 저장에 넣어요. 이미 가진 장비·펫·탈것이면 같은 값의 베리로 바꿔 줘서 선물이 헛되지 않게 해요. */
export function applyGiftIn(s: Save, p: GiftPayload): string {
  if (!p.item) { s.berries = Math.min(GIFT_RULES.maxBerries, s.berries + p.berries); return `${p.berries.toLocaleString()}베리를 받았어요!`; }
  const { kind, id, level } = p.item, name = giftItemName(p.item);
  const exchange = () => { const b = Math.floor((CATALOG[kind][id]?.price ?? 0) * RESALE_RATES[kind]); s.berries = Math.min(GIFT_RULES.maxBerries, s.berries + b); return `${name}은(는) 이미 있어서 ${b.toLocaleString()}베리로 바꿔 드렸어요.`; };
  if (kind === 'weapon') { if (s.weapons[id] !== undefined) return exchange(); s.weapons[id] = Math.min(10, level); }
  else if (kind === 'outfit') { if (s.outfits[id] !== undefined) return exchange(); s.outfits[id] = Math.min(10, level); if (!s.discoveries.outfits.includes(id)) s.discoveries.outfits.push(id); }
  else if (kind === 'pet') { if (s.pets[id]) return exchange(); s.pets[id] = true; if (!s.discoveries.pets.includes(id)) s.discoveries.pets.push(id); }
  else if (kind === 'ride') { if (s.rides[id]) return exchange(); s.rides[id] = true; }
  else { if ((s.potions.stock[id] ?? 0) >= GIFT_RULES.potionCap) return exchange(); s.potions.stock[id] = (s.potions.stock[id] ?? 0) + 1; }
  return `${name}을(를) 받았어요!`;
}

/** 서버가 돌려주는 거절 이유를 아이 말투로. 받는 사람이 막은 경우도 같은 문장이라 누가 막았는지 알 수 없어요. */
export const GIFT_ERRORS: Record<string, string> = {
  level: `선물은 ${GIFT_RULES.minLevel}레벨부터 보낼 수 있어요.`,
  new_account: '우체통을 처음 연 지 하루가 지나면 선물을 보낼 수 있어요. 내일 다시 와요!',
  daily_sends: `오늘은 선물을 ${GIFT_RULES.dailySends}번 모두 보냈어요. 내일 다시 보낼 수 있어요.`,
  daily_value: '오늘 보낼 수 있는 선물 양을 모두 보냈어요. 내일 다시 보낼 수 있어요.',
  pair_daily: `같은 친구에게는 하루에 ${GIFT_RULES.perRecipientDaily}번까지만 보낼 수 있어요.`,
  pair_weekly: '같은 친구에게 이번 주에 보낼 수 있는 양을 모두 보냈어요. 다음 주에 다시 보내요.',
  cannot: '지금은 이 친구에게 선물을 보낼 수 없어요. 다른 친구를 골라 주세요.',
  not_found: '그런 우체통 번호를 찾지 못했어요. 번호를 다시 확인해 주세요.',
  self: '나에게는 선물을 보낼 수 없어요.',
  input: '선물 내용이 맞지 않아요. 처음부터 다시 골라 주세요.',
  fee: '수수료가 맞지 않아요. 게임을 새로 열고 다시 해 주세요.',
  rate: '너무 빨라요. 조금 있다가 다시 해 주세요.',
  register: '우체통을 먼저 열어 주세요.',
  unavailable: '우체통 서버가 아직 준비 중이에요. 잠시 뒤에 다시 와 주세요.',
  gone: '이 선물은 더 이상 열 수 없어요.',
};
export const giftErrorText = (code: unknown) => GIFT_ERRORS[typeof code === 'string' ? code : ''] ?? GIFT_ERRORS.unavailable;
