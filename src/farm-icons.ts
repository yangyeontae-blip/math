// 내 농장 열매·씨앗 그림(코드로 그린 수채 느낌 아이콘). 번호는 farm.ts의 FARM_CROPS 순서예요.
const INK = '#5c3a22';
const wrap = (body: string) => `<svg class="farm-icon" viewBox="0 0 48 48" aria-hidden="true" focusable="false"><g stroke="${INK}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`;
const leaf = (x: number, y: number, turn = 0) => `<path transform="translate(${x} ${y}) rotate(${turn})" d="M0 0C4-7 12-7 15-3 11 3 4 4 0 0Z" fill="#7fae57"/>`;
const FRUITS = [
  // 호두: 울퉁불퉁한 껍데기와 가운데 줄
  `<path d="M24 9C35 9 41 17 41 26S34 42 24 42 7 35 7 26 13 9 24 9Z" fill="#c8975c"/><path d="M24 9c-2 6 2 10 0 16s2 11 0 17" fill="none"/><path d="M14 18c4 1 5 4 3 7M12 29c4-1 7 1 7 5M34 18c-4 1-5 4-3 7M36 29c-4-1-7 1-7 5" fill="none" stroke="#96653a"/><path d="M15 14c2-2 4-2 6-3" fill="none" stroke="#f1d3a3"/>`,
  // 사과
  `<path d="M24 15C31 9 42 13 41 25 40 36 32 43 24 40 16 43 8 36 7 25 6 13 17 9 24 15Z" fill="#dd5548"/><path d="M24 15c0-4 1-7 4-9" fill="none"/>${leaf(27, 9, 8)}<path d="M13 19c-2 3-2 6-1 9" fill="none" stroke="#ffc4b0" stroke-width="3"/>`,
  // 체리 두 알
  `<path d="M16 28C17 18 22 11 30 6M33 27C33 19 32 12 30 6" fill="none" stroke="#6d8a3e"/>${leaf(30, 7, 14)}<circle cx="15" cy="33" r="9" fill="#c22a4e"/><circle cx="34" cy="32" r="9" fill="#d23a5a"/><path d="M10 31c0-2 2-4 4-4M29 30c0-2 2-4 4-4" fill="none" stroke="#ffc0cc" stroke-width="2.5"/>`,
  // 황금 배
  `<path d="M24 11C29 11 30 17 32 21 40 26 40 42 24 42S8 26 16 21C18 17 19 11 24 11Z" fill="#f3c23c"/><path d="M24 11c0-3 1-5 3-7" fill="none"/>${leaf(26, 8, 6)}<path d="M15 28c-1 3 0 6 2 8" fill="none" stroke="#fff0b0" stroke-width="3"/><path d="M38 9l1.6 3.4L43 14l-3.400 1.600L38 19l-1.600-3.400L33 14l3.400-1.600Z" fill="#fff3b8" stroke-width="1.500"/>`,
];
const TAGS = ['#c8975c', '#dd5548', '#d23a5a', '#f3c23c'];
export const fruitIcon = (kind: number) => wrap(FRUITS[kind] ?? '');
/** 씨앗 주머니: 묶은 천 주머니에 그 열매 그림을 붙였어요. */
export const seedIcon = (kind: number) => wrap(`<path d="M15 14C8 21 5 30 8 38c1 4 31 4 32 0 3-8 0-17-7-24Z" fill="#ecd9ae"/><path d="M14 7c3 2 17 2 20 0l-2 7H16Z" fill="#f7ebcb"/><path d="M14 14h20" stroke="${TAGS[kind]}" stroke-width="4"/>`) .replace('</g></svg>', `</g><g transform="translate(13 19) scale(.46)" stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${FRUITS[kind] ?? ''}</g></svg>`);
