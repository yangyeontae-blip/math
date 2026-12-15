// 2026-12-14 폰 HUD 아이콘 한 벌(선생님: "B급 게임 냄새 난다").
// 규칙 하나로 그려요: 24칸 격자 · 선 1.8 · 끝과 모서리는 둥글게 · 선색은 먹색 하나 · 채움은 강조색 한 군데만.
// 강조색은 베리 숲 팔레트 셋(골드 · 숲 초록 · 딸기 레드)과 크림 하나뿐이에요. 외부 요청 없이 data: 주소로 써요.

export const PH_INK = '#3b2f1d';
export const PH_PALETTE = { gold: '#efcd7a', forest: '#8dbf9e', berry: '#e2606f', cream: '#fffaf0' } as const;
const { gold: G, forest: F, berry: R, cream: C } = PH_PALETTE;

/** 아이콘 몸통(선색·굵기는 감싸는 svg가 정해요). */
export const PHONE_ICONS = {
  bag: `<path d="M8.6 8V6.6a3.4 3.4 0 0 1 6.8 0V8"/><rect x="4.2" y="8" width="15.6" height="12.4" rx="3.6" fill="${G}"/><path d="M4.2 13.2h15.6"/><rect x="10.4" y="11.6" width="3.2" height="3.2" rx="1.1" fill="${C}"/>`,
  map: `<path d="M9 4.6l6 2.2v12.6l-6-2.2z" fill="${F}"/><path d="M3.6 6.8 9 4.6l6 2.2 5.4-2.2v12.6L15 19.4l-6-2.2-5.4 2.2z"/>`,
  compass: `<circle cx="12" cy="12" r="8.4"/><path d="m15.6 8.4-2 5.2-5.2 2 2-5.2z" fill="${R}"/>`,
  friends: `<circle cx="9.2" cy="8.6" r="3.1"/><path d="M3.6 19.4a5.6 5.6 0 0 1 11.2 0z" fill="${F}"/><circle cx="16.6" cy="9.2" r="2.5"/><path d="M16.2 13.8a4.4 4.4 0 0 1 4.2 5.6h-3"/>`,
  chat: `<path d="M12 4.6c4.6 0 8 2.9 8 6.6s-3.4 6.6-8 6.6c-1 0-2-.1-2.9-.4L5 19.2l1-3.4c-1.3-1.2-2-2.8-2-4.6 0-3.7 3.4-6.6 8-6.6z" fill="${G}"/><path d="M8.6 11.2h.01M12 11.2h.01M15.4 11.2h.01" stroke-width="2.4"/>`,
  gear: `<path d="M10.3 3.6h3.4l.5 2.4 1.6.9 2.3-.8 1.7 2.9-1.8 1.6v1.8l1.8 1.6-1.7 2.9-2.3-.8-1.6.9-.5 2.4h-3.4l-.5-2.4-1.6-.9-2.3.8-1.7-2.9 1.8-1.6v-1.8L4.2 9l1.7-2.9 2.3.8 1.6-.9z"/><circle cx="12" cy="12" r="2.8" fill="${G}"/>`,
  more: `<rect x="4.2" y="4.2" width="6.4" height="6.4" rx="2" fill="${G}"/><rect x="13.4" y="4.2" width="6.4" height="6.4" rx="2"/><rect x="4.2" y="13.4" width="6.4" height="6.4" rx="2"/><rect x="13.4" y="13.4" width="6.4" height="6.4" rx="2"/>`,
  calendar: `<rect x="4.2" y="5.6" width="15.6" height="14.2" rx="3.4" fill="${G}"/><path d="M4.2 10.2h15.6M8.6 3.8v3.4M15.4 3.8v3.4"/><path d="M8.6 14h.01M12 14h.01M15.4 14h.01M8.6 17h.01M12 17h.01" stroke-width="2.2"/>`,
  close: `<path d="M7 7l10 10M17 7 7 17"/>`,
  home: `<path d="M3.8 11 12 4.6l8.2 6.4"/><path d="M6 9.4v10.4h12V9.4"/><path d="M10 19.8v-4.6h4v4.6z" fill="${G}"/>`,
  view: `<circle cx="10.6" cy="10.6" r="6.2" fill="${C}"/><path d="m15.2 15.2 4.6 4.6"/><path d="M7.8 10.6a2.8 2.8 0 0 1 2.8-2.8"/>`,
  fold: `<rect x="4.2" y="4.2" width="15.6" height="15.6" rx="4.6"/><path d="M8.4 13.6 12 10l3.6 3.6"/>`,
  unfold: `<rect x="4.2" y="4.2" width="15.6" height="15.6" rx="4.6"/><path d="M8.4 10.4 12 14l3.6-3.6"/>`,
  talk: `<path d="M12 4.6c4.6 0 8 2.9 8 6.6s-3.4 6.6-8 6.6c-1 0-2-.1-2.9-.4L5 19.2l1-3.4c-1.3-1.2-2-2.8-2-4.6 0-3.7 3.4-6.6 8-6.6z"/><path d="M12 14.4s-3.3-1.9-3.3-4.1a1.7 1.7 0 0 1 3.3-.7 1.7 1.7 0 0 1 3.3.7c0 2.2-3.3 4.1-3.3 4.1z" fill="${R}"/>`,
  jump: `<path d="M12 17V6.4"/><path d="M7.4 11 12 6.4l4.6 4.6"/><path d="M5.4 19.8h13.2"/><path d="M15.6 16.2c0-2 1.4-3.4 3.6-3.6.2 2.2-1.4 3.8-3.6 3.6z" fill="${F}"/>`,
  attack: `<path d="M19.6 4.4 19 8.6l-8.4 8.4-3.6-3.6L15.4 5z" fill="${C}"/><path d="M5.6 12.2 11.8 18.4" stroke-width="2.2"/><path d="m8 16-3.6 3.6"/><path d="M12.6 11.4 16.6 7.4"/>`,
  berry: `<path d="M12 8.2c3.9 0 6.6 2 6.6 5 0 3.6-3.4 6.4-6.6 7.4-3.2-1-6.6-3.8-6.6-7.4 0-3 2.7-5 6.6-5z" fill="${R}"/><path d="M8.4 6.6 12 8.4l3.6-1.8-1.6-1.8L12 6l-2-1.2z" fill="${F}"/><path d="M12 6V3.6"/><path d="M9.6 12.4h.01M14.4 12.4h.01M12 15.4h.01M9.8 17h.01M14.2 17h.01" stroke="${C}" stroke-width="1.6"/>`,
  arrow: `<path d="M5 12h13.2M13.2 7 18.2 12l-5 5"/>`,
  heart: `<path d="M12 19.4s-7.4-4.4-7.4-9.4a4 4 0 0 1 7.4-2.2 4 4 0 0 1 7.4 2.2c0 5-7.4 9.4-7.4 9.4z" fill="${R}"/>`,
  leaf: `<path d="M19.6 4.4C11 4 5 8 5 13.6a5.4 5.4 0 0 0 5.4 5.4c5.6 0 9.6-5.4 9.2-14.6z" fill="${F}"/><path d="M4.4 19.6 13.6 10.4"/>`,
  star: `<path d="m12 3.8 2.5 5.2 5.7.8-4.1 4 1 5.6-5.1-2.7-5.1 2.7 1-5.6-4.1-4 5.7-.8z" fill="${G}"/>`,
  spark: `<path d="M12 3.6c.6 4.4 2.4 6.2 6.8 6.8-4.4.6-6.2 2.4-6.8 6.8-.6-4.4-2.4-6.2-6.8-6.8 4.4-.6 6.2-2.4 6.8-6.8z" fill="${G}"/>`,
  potion: `<path d="M9.8 3.8h4.4M10.4 3.8v4.4L6 15.4a3.6 3.6 0 0 0 3.1 5.4h5.8a3.6 3.6 0 0 0 3.1-5.4l-4.4-7.2V3.8"/><path d="M7.6 14h8.8l1.4 2.3a2.6 2.6 0 0 1-2.2 3.5H8.4a2.6 2.6 0 0 1-2.2-3.5z" fill="${F}" stroke="none"/>`,
} as const;
export type PhoneIcon = keyof typeof PHONE_ICONS;

/** 한 아이콘을 완성된 svg 글로 */
export function phoneIconSvg(name: PhoneIcon, ink: string = PH_INK) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="${ink}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${PHONE_ICONS[name]}</svg>`;
}
/** CSS url("data:...") 값 */
export function phoneIconUrl(name: PhoneIcon, ink?: string) {
  return `url("data:image/svg+xml,${encodeURIComponent(phoneIconSvg(name, ink))}")`;
}
/** html에 --ph-i-이름 변수로 한꺼번에 걸어요(밝은 판은 --ph-i-이름-on: 크림 선). */
export function applyPhoneIcons(root: HTMLElement) {
  for (const name of Object.keys(PHONE_ICONS) as PhoneIcon[]) {
    root.style.setProperty(`--ph-i-${name}`, phoneIconUrl(name));
  }
  root.style.setProperty('--ph-i-arrow-on', phoneIconUrl('arrow', PH_PALETTE.cream));
}
export function clearPhoneIcons(root: HTMLElement) {
  for (const name of Object.keys(PHONE_ICONS)) root.style.removeProperty(`--ph-i-${name}`);
  root.style.removeProperty('--ph-i-arrow-on');
}
