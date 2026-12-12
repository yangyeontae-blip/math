export const classicLook = (search = globalThis.location?.search) =>
  new URLSearchParams(search).get('look') === 'classic';
export const classic = classicLook();
export type Look = 'normal' | 'weak' | 'classic';
export function readLook(): Look {
  if (classic) return 'classic';
  try {
    const value = localStorage.getItem('berry-look');
    if (value === 'weak' || value === 'classic') return value;
  } catch { /* Storage may be disabled. */ }
  return 'normal';
}

export function claimIntro() {
  try {
    if (readLook() === 'classic' || localStorage.getItem('berry-look-intro')) return false;
    localStorage.setItem('berry-look-intro','1');
    return true;
  } catch { return false; }
}
export function quietBackground(host:HTMLElement, quiet:boolean) {
  host.classList.toggle('wc-quiet',quiet);
}
