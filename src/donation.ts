// 광장 작은 기부함(2026-11-26): 아이들이 베리를 내고, 모두 함께 얼마나 모았는지 본다.
// 서버에는 금액과 요청 번호만 간다(이름·저장 기록은 보내지 않음). 서버가 받기 전에는 베리를 빼지 않는다.
import type { Save } from './rules';

const API_ORIGIN = ((import.meta as { env?: Record<string, string | undefined> }).env?.VITE_RANKING_API || 'https://berry-forest.yangyeontae.workers.dev').replace(/\/+$/, '');
export const DONATION_URL = API_ORIGIN + '/api/donation';
/** 한 번에 낼 수 있는 최대: 저장에 담을 수 있는 베리 한도(1e9)와 같다. 서버(worker/donation.js)도 같은 값. */
export const DONATION_MAX = 1_000_000_000;
export const DONATION_PRESETS = [10, 100, 1_000, 10_000, 100_000, 1_000_000, 10_000_000, 50_000_000, 100_000_000];
export const donationAllAmount = (s: Pick<Save, 'berries'>) => Math.min(DONATION_MAX, Math.max(0, Math.floor(s.berries)));
/** 기부함은 크리스마스(2026-12-25, 한국 시간)까지 열려요. 서버(worker/donation.js)도 같은 날짜로 막아요. */
export const DONATION_END = Date.parse('2026-12-26T00:00:00+09:00');
export const donationOpen = (now = Date.now()) => now < DONATION_END;
/** 크리스마스까지 남은 날(오늘 포함). */
export const donationDaysLeft = (now = Date.now()) => Math.max(0, Math.ceil((DONATION_END - now) / 86_400_000));
/** 모두의 합계가 이만큼 모이면 기부함 둘레가 하나씩 꾸며져요. */
export const DONATION_GOALS = [
  { at: 10_000, label: '기부함 둘레에 꽃이 피어요' },
  { at: 100_000, label: '반딧불 등불 두 개가 켜져요' },
  { at: 1_000_000, label: '무지개 깃발이 올라가요' },
  { at: 10_000_000, label: '베리 나무 화관이 생겨요' },
  { at: 20_000_000, label: '빛나는 꽃길 · 모두 5,000베리 선물' },
  { at: 30_000_000, label: '무지개와 별 · 모두 10,000베리와 기념 칭호' },
] as const;
export type DonationTotal = { total: number; gifts: number };

export const donationOf = (s: Save) => (s.donation ??= { given: 0, gifts: 0 });
export const goalsReached = (total: number) => DONATION_GOALS.filter(g => total >= g.at).length;
export function donationError(s: Save, amount: number, now = Date.now()): string {
  if (!donationOpen(now)) return '기부함은 크리스마스(12월 25일)까지만 열려 있었어요. 함께해 줘서 고마워요!';
  if (!Number.isSafeInteger(amount) || amount < 1) return '낼 베리를 1베리 이상 골라 주세요.';
  if (amount > DONATION_MAX) return `한 번에 ${DONATION_MAX.toLocaleString('ko-KR')}베리까지 낼 수 있어요.`;
  if (amount > s.berries) return `베리가 ${(amount - s.berries).toLocaleString('ko-KR')}개 모자라요.`;
  return '';
}
/** 서버가 받은 뒤에만 부른다: 베리를 빼고 내 기록에 더한다. */
export function applyDonation(s: Save, amount: number) {
  const d = donationOf(s); s.berries -= amount; d.given = Math.min(1e12, d.given + amount); d.gifts = Math.min(1e9, d.gifts + 1);
}
const parseTotal = (v: unknown): DonationTotal | null => {
  const o = v as Partial<DonationTotal> | null;
  return o && Number.isSafeInteger(o.total) && Number.isSafeInteger(o.gifts) && o.total! >= 0 && o.gifts! >= 0 ? { total: o.total!, gifts: o.gifts! } : null;
};
async function call(init: RequestInit | undefined, fetcher: typeof fetch): Promise<DonationTotal> {
  let response: Response;
  try { response = await fetcher(DONATION_URL, { cache: 'no-store', ...init }); } catch { throw new Error('기부함에 연결하지 못했어요. 인터넷을 확인하고 다시 해 봐요.'); }
  const body = await response.json().catch(() => null) as { error?: string } | null;
  if (!response.ok) throw new Error(body?.error || (response.status === 404 || response.status === 503 ? '기부함을 준비하는 중이에요.' : '기부함이 잠시 쉬고 있어요.'));
  const total = parseTotal(body);
  if (!total) throw new Error('기부함 소식을 읽지 못했어요.');
  return total;
}
export const fetchDonationTotal = (fetcher: typeof fetch = fetch) => call(undefined, fetcher);
export const sendDonation = (amount: number, requestId: string, fetcher: typeof fetch = fetch) =>
  call({ method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ amount, requestId }) }, fetcher);

export function claimDonation(s:Save,total:number,goal:number){
 if(![20_000_000,30_000_000].includes(goal)||!Number.isSafeInteger(total)||total<goal)throw Error('아직 목표에 도착하지 않았어요.');
 if(s.donationClaims.includes(goal))throw Error('이미 받은 선물이에요.');
 const amount=goal===20_000_000?5000:10000;if(s.berries+amount>1e9)throw Error('베리를 조금 쓴 뒤 선물을 받아 주세요.');
 s.berries+=amount;s.donationClaims.push(goal);return amount;
}
