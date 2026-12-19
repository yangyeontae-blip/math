// 물약 남은 시간 칩: 경험치·베리 물약이 켜져 있을 때만 위쪽 칩 줄에 보여요(버닝타임 칩 옆, 좁은 폰에서는 아래줄).
import {potionEffects, type Save} from './rules';
export function potionChipParts(s: Save | null, now = Date.now()) {
  if (!s) return [] as {label: string; times: number; seconds: number}[];
  const e = potionEffects(s, now), parts: {label: string; times: number; seconds: number}[] = [];
  if (e.xpSeconds > 0) parts.push({label: '경험치', times: e.xpPotion, seconds: e.xpSeconds});
  if (e.berrySeconds > 0) parts.push({label: '베리', times: e.berryPotion, seconds: e.berrySeconds});
  return parts;
}
export function clock(seconds: number) { const m = Math.floor(seconds / 60), r = Math.floor(seconds % 60); return `${m}:${String(r).padStart(2, '0')}`; }
export function mountPotionChip() {
  let stack = document.querySelector<HTMLElement>('#chip-stack');
  if (!stack) { stack = document.createElement('div'); stack.id = 'chip-stack'; stack.className = 'chip-stack'; document.body.appendChild(stack); }
  const chip = document.createElement('button');
  chip.type = 'button'; chip.id = 'potion-chip'; chip.className = 'potion-chip'; chip.hidden = true; chip.setAttribute('aria-expanded', 'false');
  chip.onclick = () => { const open = chip.classList.toggle('open'); chip.setAttribute('aria-expanded', String(open)); };
  stack.appendChild(chip);
  let last = '';
  return {update(s: Save | null) {
    const parts = potionChipParts(s);
    chip.hidden = parts.length === 0;
    if (!parts.length) { last = ''; chip.classList.remove('open'); return; }
    const html = parts.map((p, i) => `<span class="potion-part${i ? ' extra' : ''}">${p.label} ×${p.times} · ${clock(p.seconds)}</span>`).join('') + (parts.length > 1 ? '<span class="potion-more" aria-hidden="true">+1</span>' : '');
    if (html !== last) { chip.innerHTML = html; last = html; }
  }};
}
