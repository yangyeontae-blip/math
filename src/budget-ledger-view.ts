import type { Save } from './rules';
import { ensureFinanceSociology } from './finance-sociology';
import {
  DREAM_GOALS,
  canClaimSeedGrant,
  cancelDreamGoal,
  chooseDreamGoal,
  claimDreamGoal,
  claimSeedGrant,
  saveIntoDreamGoal,
  stashEmergencyBerries,
  testUmbrellaEmergency,
  withdrawEmergencyBerries,
} from './budget-ledger';

export interface FinSocViewHooks {
  open: (html: string, cls?: string) => void;
  persist: () => void;
  refresh: () => void;
  toast: (msg: string) => void;
  back?: () => void;
  goShop?: (target: 'outfit' | 'pet' | 'room' | 'potion') => void;
}

const esc = (v: string) =>
  v.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
const n = (v: number) => v.toLocaleString('ko-KR');

/** 부스 1: 🌱 새싹 지원소 & 비상금 금고 (실제 베리 사용) */
export function showSeedBooth(s: Save, h: FinSocViewHooks): void {
  const fin = ensureFinanceSociology(s);
  const seedCheck = canClaimSeedGrant(s);

  h.open(
    `<section class="finsoc-paper">
      <header class="finsoc-head">
        <span class="finsoc-kicker">금융의 숲 · 다람쥐 촌장네</span>
        <h2>🌱 새싹 지원소 & 비상금 금고</h2>
        <p>베리가 부족한 친구에게는 첫걸음 씨앗 베리를 나눠 주고, 갑작스러운 일에 쓸 <b>내 비상금 베리</b>를 안전하게 따로 보관해 줘요!</p>
      </header>

      <div class="finsoc-wallet" aria-label="내 실제 베리 지갑과 비상금">
        <div><span>내 지갑 속 진짜 베리</span><strong>🍓 ${n(s.berries)}<small>베리</small></strong></div>
        <div><span>🛡 비상금 주머니</span><strong>${n(fin.emergencyBerries)}<small>베리</small></strong></div>
        <div><span>합친 내 전체 베리</span><strong>${n(s.berries + fin.emergencyBerries)}<small>베리</small></strong></div>
      </div>

      <article class="finsoc-case-detail">
        <h3>🌱 첫걸음 씨앗 지원금 (300베리 미만 친구 전용)</h3>
        <p>${esc(seedCheck.reason)}</p>
        <button type="button" class="primary" id="seed-claim-btn" ${seedCheck.eligible ? '' : 'disabled'}>
          ${seedCheck.eligible ? '🍓 씨앗 지원금 300베리 받기' : '든든한 모험가는 스스로 모은 베리로 참여해요'}
        </button>
      </article>

      <article class="finsoc-case-detail">
        <h3>🛡 내 비상금 주머니 (언제든 바로 꺼낼 수 있어요)</h3>
        <p>사고 싶은 걸 다 사 버리면 갑자기 돈이 필요할 때 곤란해요! 지갑에서 조금만 떼어 비상금 주머니에 넣어 보세요.</p>
        <label class="finsoc-note-field" for="seed-note">
          <span>비상금을 챙기는 나만의 다짐 한 줄 (선택)</span>
          <input id="seed-note" type="text" maxlength="60" placeholder="예: 갑자기 물약이나 수리비가 필요할 때 쓰려고요!">
        </label>
        <div class="finsoc-inline-actions">
          ${[50, 100, 300]
            .map(
              amt =>
                `<button type="button" class="primary" data-stash="${amt}" ${s.berries < amt ? 'disabled' : ''}>+ ${n(amt)}베리 비상금 넣기</button>`,
            )
            .join('')}
          <button type="button" class="secondary" id="seed-withdraw-all" ${fin.emergencyBerries <= 0 ? 'disabled' : ''}>
            지갑으로 모두 꺼내기 (${n(fin.emergencyBerries)}베리)
          </button>
        </div>
      </article>

      <section class="finsoc-event-box">
        <h3>☔ 만약 갑자기 소나기가 내려서 우산 수리비(100베리)가 필요하다면?</h3>
        <p>비상금 주머니에 <b>100베리 이상</b> 넣어 둔 뒤 아래 버튼을 눌러 준비성을 시험해 보세요! (첫 성공 선물 🍓 +50베리)</p>
        <button type="button" class="secondary" id="seed-umbrella-test">☔ 돌발 소나기 시험해 보기</button>
        <p id="seed-umbrella-msg" class="finsoc-feedback" role="status" aria-live="polite"></p>
      </section>

      <div class="finsoc-footer-actions">
        ${h.back ? '<button type="button" class="secondary" data-finsoc-back>← 안내판으로</button>' : ''}
        <button type="button" class="secondary" data-close>금융의 숲으로 돌아가기</button>
      </div>
    </section>`,
    'finsoc-modal',
  );

  const claimBtn = document.querySelector<HTMLButtonElement>('#seed-claim-btn');
  if (claimBtn) {
    claimBtn.onclick = () => {
      try {
        const got = claimSeedGrant(s);
        h.persist();
        h.refresh();
        h.toast(`🌱 씨앗 지원금 🍓 +${got}베리를 받았어요!`);
        showSeedBooth(s, h);
      } catch (e) {
        h.toast((e as Error).message);
      }
    };
  }

  document.querySelectorAll<HTMLButtonElement>('[data-stash]').forEach(btn => {
    btn.onclick = () => {
      try {
        const amt = Number(btn.dataset.stash);
        const note = document.querySelector<HTMLInputElement>('#seed-note')?.value?.trim() || undefined;
        stashEmergencyBerries(s, amt, note);
        h.persist();
        h.refresh();
        h.toast(`🛡 비상금 주머니에 ${n(amt)}베리를 안전하게 챙겼어요!`);
        showSeedBooth(s, h);
      } catch (e) {
        h.toast((e as Error).message);
      }
    };
  });

  const withdrawBtn = document.querySelector<HTMLButtonElement>('#seed-withdraw-all');
  if (withdrawBtn) {
    withdrawBtn.onclick = () => {
      try {
        const backAmt = withdrawEmergencyBerries(s);
        h.persist();
        h.refresh();
        h.toast(`🍓 ${n(backAmt)}베리를 내 지갑으로 그대로 꺼냈어요.`);
        showSeedBooth(s, h);
      } catch (e) {
        h.toast((e as Error).message);
      }
    };
  }

  const testBtn = document.querySelector<HTMLButtonElement>('#seed-umbrella-test');
  if (testBtn) {
    testBtn.onclick = () => {
      const res = testUmbrellaEmergency(s);
      h.persist();
      h.refresh();
      const msgBox = document.querySelector<HTMLElement>('#seed-umbrella-msg')!;
      msgBox.className = `finsoc-feedback ${res.prepared ? 'is-correct' : 'is-retry'}`;
      msgBox.textContent = res.message;
    };
  }

  const backBtn = document.querySelector<HTMLButtonElement>('[data-finsoc-back]');
  if (backBtn && h.back) backBtn.onclick = h.back;
}

/** 부스 2: 🎯 내 꿈 저금통 · 토끼 목수 (실제 베리로 상점 목표 모으기) */
export function showBudgetLedger(s: Save, h: FinSocViewHooks): void {
  const fin = ensureFinanceSociology(s);
  const goal = fin.dreamGoal;

  if (!goal) {
    const cards = DREAM_GOALS.map(g => {
      const doneBefore = fin.completedGoals.includes(g.id);
      return `
        <button type="button" class="finsoc-card-btn" data-dream-goal="${g.id}">
          <span class="finsoc-card-icon" aria-hidden="true">${g.icon}</span>
          <strong>${g.name}</strong>
          <small>${g.desc}</small>
          <span class="finsoc-pill">목표 🍓 ${n(g.targetBerries)}베리${doneBefore ? ' · 달성 완료 ✓' : ' · 첫 달성 +10% 보너스!'}</span>
        </button>
      `;
    }).join('');

    h.open(
      `<section class="finsoc-paper">
        <header class="finsoc-head">
          <span class="finsoc-kicker">금융의 숲 · 토끼 목수네</span>
          <h2>🎯 내 꿈 저금통</h2>
          <p>베리의 숲에서 <b>진짜 사고 싶은 것</b>을 하나 고르고 내 베리를 차곡차곡 모아 보세요! 첫 목표를 달성하면 <b>+10% 응원 장학 베리</b>도 선물해요. (내 지갑: 🍓 ${n(s.berries)}베리)</p>
        </header>
        <div class="finsoc-grid">${cards}</div>
        <div class="finsoc-footer-actions">
          ${h.back ? '<button type="button" class="secondary" data-finsoc-back>← 안내판으로</button>' : ''}
          <button type="button" class="secondary" data-close>금융의 숲으로 돌아가기</button>
        </div>
      </section>`,
      'finsoc-modal',
    );

    document.querySelectorAll<HTMLButtonElement>('[data-dream-goal]').forEach(btn => {
      btn.onclick = () => {
        try {
          chooseDreamGoal(s, btn.dataset.dreamGoal!);
          h.persist();
          h.refresh();
          h.toast('🎯 새 꿈 저금통을 만들었어요! 조금씩 채워 볼까요?');
          showBudgetLedger(s, h);
        } catch (e) {
          h.toast((e as Error).message);
        }
      };
    });
    const backBtn = document.querySelector<HTMLButtonElement>('[data-finsoc-back]');
    if (backBtn && h.back) backBtn.onclick = h.back;
    return;
  }

  const pct = Math.min(100, Math.round((goal.savedBerries / Math.max(1, goal.targetBerries)) * 100));
  const reached = goal.savedBerries >= goal.targetBerries;
  const tpl = DREAM_GOALS.find(g => g.id === goal.goalId);
  const firstBonus = !fin.completedGoals.includes(goal.goalId) ? Math.min(200, Math.floor(goal.targetBerries * 0.1)) : 0;

  h.open(
    `<section class="finsoc-paper">
      <header class="finsoc-head">
        <span class="finsoc-kicker">내 꿈 저금통 · 차곡차곡 모으는 중</span>
        <h2>${tpl?.icon ?? '🎯'} ${esc(goal.targetName)}</h2>
        <p>모은 베리 <b>🍓 ${n(goal.savedBerries)} / ${n(goal.targetBerries)}베리</b> (${pct}%)</p>
        <div class="finsoc-progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}">
          <i style="width:${pct}%"></i>
        </div>
      </header>

      <div class="finsoc-wallet">
        <div><span>내 지갑 베리</span><strong>🍓 ${n(s.berries)}<small>베리</small></strong></div>
        <div><span>저금통에 모인 베리</span><strong>${n(goal.savedBerries)}<small>베리</small></strong></div>
        <div><span>목표까지 남은 베리</span><strong>${n(Math.max(0, goal.targetBerries - goal.savedBerries))}<small>베리</small></strong></div>
      </div>

      ${
        reached
          ? `<section class="finsoc-event-box">
              <h3>🎉 드디어 목표 금액을 다 모았어요!</h3>
              <p>저금통을 열면 내가 모은 <b>${n(goal.savedBerries)}베리</b>${firstBonus ? `에 토끼 목수의 응원 보너스 <b>+${n(firstBonus)}베리</b>를 더해` : '를'} 내 지갑으로 돌려받아요!</p>
              <button type="button" class="primary" id="dream-claim">🎉 저금통 열고 베리 받기!</button>
            </section>`
          : `<article class="finsoc-case-detail">
              <h3>🍓 오늘 얼마를 저금할까요?</h3>
              <label class="finsoc-note-field" for="dream-note">
                <span>어떻게 아끼거나 모은 베리인가요? (선택)</span>
                <input id="dream-note" type="text" maxlength="60" placeholder="예: 오늘 수학 문제 풀고 받은 베리를 아꼈어요!">
              </label>
              <div class="finsoc-inline-actions">
                ${[50, 100, 300, 500]
                  .map(
                    amt =>
                      `<button type="button" class="primary" data-dream-save="${amt}" ${s.berries < Math.min(amt, goal.targetBerries - goal.savedBerries) ? 'disabled' : ''}>+ ${n(amt)}베리 넣기</button>`,
                  )
                  .join('')}
              </div>
            </article>`
      }

      ${
        goal.notes.length
          ? `<section class="finsoc-section"><h3>✍️ 나의 저금 메모</h3><ul class="finsoc-entry-list">${goal.notes.map(memo => `<li><span>💬 ${esc(memo)}</span></li>`).join('')}</ul></section>`
          : ''
      }

      <div class="finsoc-footer-actions">
        <button type="button" class="secondary" id="dream-cancel">다른 목표로 바꾸기 (모은 베리 전부 돌려받기)</button>
        ${h.back ? '<button type="button" class="secondary" data-finsoc-back>← 안내판으로</button>' : ''}
        <button type="button" class="secondary" data-close>금융의 숲으로 돌아가기</button>
      </div>
    </section>`,
    'finsoc-modal',
  );

  document.querySelectorAll<HTMLButtonElement>('[data-dream-save]').forEach(btn => {
    btn.onclick = () => {
      try {
        const amt = Number(btn.dataset.dreamSave);
        const note = document.querySelector<HTMLInputElement>('#dream-note')?.value?.trim() || undefined;
        const res = saveIntoDreamGoal(s, amt, note);
        h.persist();
        h.refresh();
        h.toast(res.reached ? '🎉 목표 금액 달성! 저금통을 열어 보세요!' : `🎯 꿈 저금통에 베리를 넣었어요! (${n(res.saved)}/${n(res.target)})`);
        showBudgetLedger(s, h);
      } catch (e) {
        h.toast((e as Error).message);
      }
    };
  });

  const claimBtn = document.querySelector<HTMLButtonElement>('#dream-claim');
  if (claimBtn) {
    claimBtn.onclick = () => {
      try {
        const res = claimDreamGoal(s);
        h.persist();
        h.refresh();
        h.toast(`🎉 원금 ${n(res.principal)}베리${res.bonus ? ` + 응원 보너스 ${n(res.bonus)}베리` : ''}를 받았어요!`);
        if (h.goShop) h.goShop(res.shopTarget);
        else showBudgetLedger(s, h);
      } catch (e) {
        h.toast((e as Error).message);
      }
    };
  }

  const cancelBtn = document.querySelector<HTMLButtonElement>('#dream-cancel');
  if (cancelBtn) {
    cancelBtn.onclick = () => {
      const refunded = cancelDreamGoal(s);
      h.persist();
      h.refresh();
      h.toast(refunded ? `모아 둔 ${n(refunded)}베리를 지갑으로 돌려받았어요.` : '새 목표를 골라 보세요.');
      showBudgetLedger(s, h);
    };
  }

  const backBtn = document.querySelector<HTMLButtonElement>('[data-finsoc-back]');
  if (backBtn && h.back) backBtn.onclick = h.back;
}
