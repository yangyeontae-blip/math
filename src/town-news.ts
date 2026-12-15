import type { Save } from './rules';
import { SAVINGS_TOTAL, BANK_LIMIT, bankDay, bankPayout } from './bank';
import { schoolDaysBetween } from './school-days';

const n = (v: number) => v.toLocaleString('ko-KR');
export const BANK_TIPS = [
  '예금은 베리를 한 번 맡겨요. 학교 가는 날 5일을 기다린 뒤 찾으면 맡긴 베리의 3%를 이자로 더 받아요. 100베리라면 3베리예요.',
  '적금은 학교 가는 날에 같은 금액을 하루에 한 번, 5번 넣어요. 공휴일이 끼면 다음 학교 가는 날부터 이어서 넣어요. 다 모으면 바로 찾을 수 있고 모은 베리의 5%를 더 받아요. 해마다 받는 이자가 아니에요.',
  '만기는 약속한 베리를 찾는 때예요. 예금과 적금을 만기 전에 해지하면 원금(넣은 베리)만 돌려받고 이자는 없어요.',
  `은행에는 적금에 앞으로 넣을 베리까지 예금과 합쳐 ${n(BANK_LIMIT)}베리까지 맡길 수 있어요. 적금 한 번 금액은 ${n(Math.floor(BANK_LIMIT / SAVINGS_TOTAL))}베리까지예요.`,
  '적금은 학교 가는 평일(공휴일은 빼고)에 하루 한 번 넣을 수 있어요. 못 넣은 날에도 벌금은 없어요. 하루에 여러 번 넣지는 못해요.',
  '적금은 5번을 다 넣으면 그날 바로 찾을 수 있어요. 주말과 공휴일은 쉬어요. 학교 가는 날마다 은행에 들러 한 칸씩 채워 봐요.',
] as const;
export const BANK_SMALL_NEWS = [
  '오늘 쓸 베리를 남겨 두고, 모을 베리를 따로 정해 볼까요?',
  '통장에 넣은 베리와 지금 가진 베리를 더하면 모두 얼마일까요?',
  '적금 한 번 금액에 모을 번수를 곱하면 앞으로 모을 베리를 알 수 있어요.',
  '하루 쉬었다고 서두르지 않아도 돼요. 다음 날 한 번 더 모아 봐요.',
  '이자는 약속한 날까지 맡긴 베리에 더해 주는 선물이에요.',
  '은행에 가기 전에 얼마를 모을지 작은 목표를 정해 봐요.',
] as const;

/** 한국 날짜에 따라 같은 순서로 돌아가요. 저장이나 난수를 쓰지 않아요. */
export function bankNewsForDay(now: number) {
  const day = bankDay(now);
  return { tip: BANK_TIPS[((day % BANK_TIPS.length) + BANK_TIPS.length) % BANK_TIPS.length], news: BANK_SMALL_NEWS[((day % BANK_SMALL_NEWS.length) + BANK_SMALL_NEWS.length) % BANK_SMALL_NEWS.length] };
}

export function bankSubscriptionSummary(s: Pick<Save, 'bank'>, now: number): string {
  const lines: string[] = [];
  for (const kind of ['deposit', 'savings'] as const) {
    const product = s.bank[kind];
    if (!product) continue;
    const name = kind === 'deposit' ? '예금' : '적금';
    if (kind === 'savings' && s.bank.savings!.paid < SAVINGS_TOTAL) {
      // 모두 납입했을 때의 예상 이자도 은행의 지급 함수를 사용해요. 실제 통장은 바꾸지 않아요.
      const projected = { ...s.bank, savings: { ...s.bank.savings!, paid: SAVINGS_TOTAL, endsAt: 1 } };
      const interest = bankPayout(projected, kind, 1)!.interest;
      lines.push(`${name} ${s.bank.savings!.paid}/5번 납입 · 앞으로 ${Math.max(0,5 - s.bank.savings!.paid)}번 더 모아요. 5번을 모으면 바로 받아요. 모두 모을 때 예상 이자 ${n(interest)}베리`);
    } else {
      const payout = bankPayout(s.bank, kind, Math.max(now, product.endsAt))!;
      const remaining = now >= product.endsAt ? 0 : kind === 'deposit' ? Math.max(1, schoolDaysBetween(bankDay(now), bankDay(product.endsAt))) : Math.max(0, Math.ceil((product.endsAt - now) / 86400000));
      lines.push(`${name} ${remaining ? `만기까지 ${kind === 'deposit' ? '학교 가는 날 ' : ''}${remaining}일` : '만기가 되었어요'} · ${remaining ? '예상 ' : ''}이자 ${n(payout.interest)}베리`);
    }
  }
  return lines.join(' / ') || '아직 가입한 통장이 없어요. 상점거리의 베리 은행에서 예금과 적금을 살펴보세요.';
}

export function townNewsHtml(s: Pick<Save, 'bank'>, now = Date.now()): string {
  const { tip, news } = bankNewsForDay(now);
  return `<section class="forest-paper town-bank-news" aria-labelledby="town-bank-heading"><h3 id="town-bank-heading">🏦 은행 이자·금리 소식</h3><h4>오늘의 은행 팁</h4><p>${tip}</p><h4>내 가입 현황</h4><p>${bankSubscriptionSummary(s, now)}</p><small>남은 날은 이 기기 시각으로 어림해요. 정확한 만기와 거래 가능 여부는 은행에서 확인해 주세요.</small><h4>오늘의 작은 소식</h4><p>${news}</p></section>`;
}
