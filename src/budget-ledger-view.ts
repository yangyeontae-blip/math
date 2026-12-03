import type { Save } from './rules';
import { financeArt, financeResident } from './finance-sociology-art';
import { ensureFinanceSociology } from './finance-sociology';
import {
  DREAM_GOALS,
  canClaimSeedGrant,
  cancelDreamGoal,
  chooseDreamGoal,
  claimDreamGoal,
  claimSeedGrant,
  findDreamGoalTemplate,
  isDreamGoalItemOwned,
  saveIntoDreamGoal,
  stashEmergencyBerries,
  testUmbrellaEmergency,
  totalFinancialAssets,
  withdrawEmergencyBerries,
} from './budget-ledger';

export interface FinSocViewHooks {
  open: (html: string, cls?: string) => void;
  persist: () => void;
  refresh: () => void;
  toast: (msg: string) => void;
  back?: () => void;
  goShop?: (target: 'outfit' | 'pet' | 'room' | 'potion' | 'ride', itemId?: number) => void;
  openGoal?: () => void;
  openJuice?: () => void;
}

const esc = (v: string) =>
  v.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
const n = (v: number) => v.toLocaleString('ko-KR');
const assetUrl = (path?: string) => (path ? `${import.meta.env.BASE_URL}${path}` : '');

/** 부스 1: 🌱 새싹 지원소 & 비상금 금고 (실제 베리 사용) */
export function showSeedBooth(s: Save, h: FinSocViewHooks): void {
  const fin = ensureFinanceSociology(s);
  const seedCheck = canClaimSeedGrant(s);
  const assets = totalFinancialAssets(s);
  const investedTotal = assets.bank + assets.stocksCost;

  h.open(
    `<section class="finsoc-paper finsoc-seed">
      <header class="finsoc-head">
        <div class="finsoc-header-art">${financeResident('seed')}</div>
        <span class="finsoc-kicker">금융의 숲 · 다람쥐 촌장네</span>
        <h2>🌱 새싹 지원소 & 비상금 금고</h2>
        <p>갑작스러운 일에 쓸 <b>내 비상금 베리</b>를 수수료 없이 따로 챙겨 두는 곳이에요.</p>
      </header>

      <div class="finsoc-wallet" aria-label="내 실제 베리 지갑과 자산">
        <div><span>내 지갑 베리</span><strong>🍓 ${n(s.berries)}<small>베리</small></strong></div>
        <div><span>🛡 비상금 주머니</span><strong>${n(fin.emergencyBerries)}<small>베리</small></strong></div>
        <div><span>전체 보유 자산</span><strong>${n(assets.total)}<small>베리</small></strong></div>
      </div>
      ${
        investedTotal > 0
          ? `<p class="finsoc-soc-note">🏦 은행 원금 <b>${n(assets.bank)}베리</b> · 📈 주식 매수 원금 <b>${n(assets.stocksCost)}베리</b>도 전체 자산에 함께 계산돼요.</p>`
          : ''
      }

      <article class="finsoc-case-detail">
        <h3>🌱 첫걸음 씨앗 지원금 (전체 보유 자산 300베리 미만 친구)</h3>
        <p>${esc(seedCheck.reason)}</p>
        <button type="button" class="primary" id="seed-claim-btn" ${seedCheck.eligible ? '' : 'disabled'}>
          ${seedCheck.eligible ? '🍓 씨앗 지원금 300베리 받기' : '보유 자산이 든든해요 (자격 기준: 전체 300베리 미만)'}
        </button>
      </article>

      <article class="finsoc-case-detail">
        <h3>🛡 내 비상금 주머니</h3>
        <p>지갑에서 조금만 떼어 비상금 주머니에 보관해 보세요. 필요할 때 언제든 100% 그대로 꺼낼 수 있어요.</p>
        <div class="finsoc-inline-actions">
          ${[50, 100, 300]
            .map(
              amt =>
                `<button type="button" class="primary" data-stash="${amt}" ${s.berries < amt ? 'disabled' : ''}>+ ${n(amt)}베리 챙기기</button>`,
            )
            .join('')}
          <button type="button" class="secondary" id="seed-withdraw-all" ${fin.emergencyBerries <= 0 ? 'disabled' : ''}>
            지갑으로 모두 꺼내기 (${n(fin.emergencyBerries)}베리)
          </button>
        </div>
        <details class="finsoc-clue">
          <summary>✍️ 나만의 비상금 다짐 메모 적기 (선택)</summary>
          <label class="finsoc-note-field" for="seed-note">
            <span>비상금을 왜 따로 챙기나요?</span>
            <input id="seed-note" type="text" maxlength="60" placeholder="예: 갑자기 물약이나 수리비가 필요할 때 쓰려고요!">
          </label>
        </details>
      </article>

      <section class="finsoc-event-box">
        <h3>☔ 돌발 소나기 대비 시험 (우산 수리비 100베리)</h3>
        <p>비상금 주머니에 <b>100베리 이상</b> 넣어 둔 뒤 준비성을 확인해 보세요. (첫 준비 성공 +50베리)</p>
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

/** 부스 2: 🎯 내 꿈 저금통 · 토끼 목수 (실제 상점 물건·가격과 연결된 저축 흐름) */
export function showBudgetLedger(s: Save, h: FinSocViewHooks): void {
  const fin = ensureFinanceSociology(s);
  const goal = fin.dreamGoal;

  if (!goal) {
    const cards = DREAM_GOALS.map(g => {
      const doneBefore = fin.completedGoals.includes(g.id);
      const owned = isDreamGoalItemOwned(s, g);
      const thumb = g.artPath
        ? `<img class="finsoc-goal-art" src="${assetUrl(g.artPath)}" alt="" width="56" height="56" decoding="async">`
        : `<span class="finsoc-card-icon" aria-hidden="true">${g.icon}</span>`;
      return `
        <button type="button" class="finsoc-card-btn finsoc-goal-card" data-dream-goal="${g.id}">
          <div class="finsoc-goal-head">
            ${thumb}
            <div>
              <strong>${esc(g.name)}</strong>
              <span class="finsoc-pill">실제 상점가 🍓 ${n(g.targetBerries)}베리</span>
            </div>
          </div>
          <small>${esc(g.desc)}</small>
          <span class="finsoc-goal-tag">${owned ? '✓ 이미 보유한 물건' : doneBefore ? '목표 달성 기록 있음 ✓' : '첫 달성 +10% 응원 보너스'}</span>
        </button>
      `;
    }).join('');

    h.open(
      `<section class="finsoc-paper finsoc-goals">
        <header class="finsoc-head">
          <div class="finsoc-header-art">${financeResident('goal')}</div>
          <span class="finsoc-kicker">금융의 숲 · 토끼 목수네</span>
          <h2>🎯 갖고 싶은 실제 물건 정하기</h2>
          <p>상점거리에서 실제로 살 수 있는 탈것·펫·옷 중 하나를 고르고, 장사와 모험으로 번 베리를 차곡차곡 모아 보세요! (내 지갑: 🍓 ${n(s.berries)}베리)</p>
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
          h.toast('🎯 새 꿈 저금통을 만들었어요! 주스 가게나 모험으로 베리를 모아 채워 볼까요?');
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
  const remaining = Math.max(0, goal.targetBerries - goal.savedBerries);
  const reached = goal.savedBerries >= goal.targetBerries;
  const tpl = findDreamGoalTemplate(goal.goalId);
  const itemId = goal.itemId ?? tpl?.itemId;
  const firstBonus = !fin.completedGoals.includes(goal.goalId) ? Math.min(200, Math.floor(goal.targetBerries * 0.1)) : 0;
  const thumb = tpl?.artPath
    ? `<img class="finsoc-goal-art is-lg" src="${assetUrl(tpl.artPath)}" alt="" width="68" height="68" decoding="async">`
    : `<span class="finsoc-card-icon" aria-hidden="true">${tpl?.icon ?? '🎯'}</span>`;

  h.open(
    `<section class="finsoc-paper finsoc-saving">
      <header class="finsoc-head finsoc-goal-hero">
        <div class="finsoc-saving-art">${financeArt('goal', pct, 'saving')}</div>
        ${thumb}
        <div class="finsoc-goal-hero-body">
          <span class="finsoc-kicker">내 꿈 저금통 · 실제 구매 목표</span>
          <h2>${esc(goal.targetName)}</h2>
          <p>모은 금액 <b>🍓 ${n(goal.savedBerries)} / ${n(goal.targetBerries)}베리</b> (${pct}%) · 남은 금액 <b>${n(remaining)}베리</b></p>
          <div class="finsoc-progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}">
            <i style="width:${pct}%"></i>
          </div>
        </div>
      </header>

      <div class="finsoc-wallet">
        <div><span>내 지갑 베리</span><strong>🍓 ${n(s.berries)}<small>베리</small></strong></div>
        <div><span>저금통에 모은 베리</span><strong>${n(goal.savedBerries)}<small>베리</small></strong></div>
        <div><span>구매까지 남은 베리</span><strong>${n(remaining)}<small>베리</small></strong></div>
      </div>

      ${
        reached
          ? `<section class="finsoc-event-box">
              <h3>🎉 드디어 ${esc(goal.targetName)} 가격을 다 모았어요!</h3>
              <p>저금통을 열면 내가 모은 <b>${n(goal.savedBerries)}베리</b>${firstBonus ? ` + 첫 달성 응원 보너스 <b>${n(firstBonus)}베리</b>` : ''}를 받아 바로 상점으로 이동해요!</p>
              <button type="button" class="primary" id="dream-claim">🎉 저금통 열고 실제 물건 사러 가기!</button>
            </section>`
          : `<article class="finsoc-case-detail">
              <h3>🍓 오늘 얼마를 저금할까요?</h3>
              <div class="finsoc-inline-actions">
                ${[50, 100, 300, 500]
                  .map(
                    amt =>
                      `<button type="button" class="primary" data-dream-save="${amt}" ${s.berries < Math.min(amt, remaining) ? 'disabled' : ''}>+ ${n(Math.min(amt, remaining))}베리 넣기</button>`,
                  )
                  .join('')}
                ${
                  h.openJuice && s.berries < remaining
                    ? '<button type="button" class="secondary" id="dream-go-juice">🧃 주스 가게에서 베리 벌어 오기</button>'
                    : ''
                }
              </div>
              <details class="finsoc-clue">
                <summary>✍️ 어떻게 모은 베리인지 한 줄 적기 (선택)</summary>
                <label class="finsoc-note-field" for="dream-note">
                  <span>저금 메모</span>
                  <input id="dream-note" type="text" maxlength="60" placeholder="예: 주스 가게 이익을 바로 저금했어요!">
                </label>
              </details>
            </article>`
      }

      ${
        goal.notes.length
          ? `<section class="finsoc-section"><h3>✍️ 나의 저금 메모</h3><ul class="finsoc-entry-list">${goal.notes.slice(0, 5).map(memo => `<li><span>💬 ${esc(memo)}</span></li>`).join('')}</ul></section>`
          : ''
      }

      <div class="finsoc-footer-actions">
        ${h.goShop ? `<button type="button" class="secondary" id="dream-preview-shop">🛍️ 상점에서 실제 물건 미리 보기</button>` : ''}
        <button type="button" class="secondary" id="dream-cancel">다른 물건으로 바꾸기 (원금 100% 반환)</button>
        ${h.back ? '<button type="button" class="secondary" data-finsoc-back>← 안내판으로</button>' : ''}
        <button type="button" class="secondary" data-close>닫기</button>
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
        h.toast(res.reached ? '🎉 목표 금액 달성! 저금통을 열어 바로 사러 가 보세요!' : `🎯 꿈 저금통에 베리를 넣었어요! (${n(res.saved)}/${n(res.target)})`);
        showBudgetLedger(s, h);
      } catch (e) {
        h.toast((e as Error).message);
      }
    };
  });

  const goJuiceBtn = document.querySelector<HTMLButtonElement>('#dream-go-juice');
  if (goJuiceBtn && h.openJuice) goJuiceBtn.onclick = h.openJuice;

  const previewShopBtn = document.querySelector<HTMLButtonElement>('#dream-preview-shop');
  if (previewShopBtn && h.goShop) previewShopBtn.onclick = () => h.goShop!(goal.shopTarget, itemId);

  const claimBtn = document.querySelector<HTMLButtonElement>('#dream-claim');
  if (claimBtn) {
    claimBtn.onclick = () => {
      try {
        const res = claimDreamGoal(s);
        h.persist();
        h.refresh();
        h.toast(`🎉 원금 ${n(res.principal)}베리${res.bonus ? ` + 응원 보너스 ${n(res.bonus)}베리` : ''}를 받았어요! 이제 직접 구매해 보세요!`);
        if (h.goShop) h.goShop(res.shopTarget, res.itemId);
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
