import './finance-woodland.css';

/** The same native facilities appear in the village and the finance windows. */
export function financeHero(kind: 'market' | 'bank') {
 const bank=kind==='bank';
 return `<header class="finance-hero ${bank?'finance-hero-bank':'finance-hero-market'}"><div class="finance-hero-copy"><span class="finance-eyebrow">${bank?'차곡차곡, 나만의 통장':'작은 가게와 함께 자라요'}</span><h2>${bank?'베리 은행':'숲속 주식 거래소'}</h2><p>${bank?'작은 습관이 목돈이 돼요.<br>오늘의 베리를 통장에 담아 보세요.':'세 가게의 소식을 살펴보고,<br>나의 베리로 응원해요.'}</p></div><img class="finance-hero-art" src="${import.meta.env.BASE_URL}art/finance/${bank?'bank':'exchange'}-facility.png" alt="" aria-hidden="true" width="768" height="640"></header>`;
}
export function financeIcon(kind: 'deposit' | 'savings') {
 const shape=kind==='deposit'
  ? '<path d="M16 32h32v17c-6 7-26 7-32 0Z" fill="#d6a45c"/><ellipse cx="32" cy="32" rx="16" ry="7" fill="#f5d58a"/><path d="M18 41c7 5 21 5 28 0m-28 7c7 5 21 5 28 0" fill="none" stroke="#b8894a" stroke-width="2"/><circle cx="32" cy="20" r="12" fill="#e5b45d" stroke="#fff1be" stroke-width="3"/><path d="M27 19c-5 7 2 11 5 8 3 3 10-1 5-8Z" fill="#dd8490"/><path d="M31 18c0-5 6-6 9-5-1 5-5 7-9 5" fill="#749b77"/>'
  : '<rect x="13" y="13" width="38" height="40" rx="7" fill="#629e8a"/><path d="M19 13v40" stroke="#c3dfbb" stroke-width="3"/><rect x="25" y="21" width="18" height="12" rx="3" fill="#fff4d0"/><path d="m30 27 3 3 5-6" fill="none" stroke="#6a9d7f" stroke-width="2.5" stroke-linecap="round"/><circle cx="28" cy="42" r="3" fill="#eac47e"/><circle cx="39" cy="42" r="3" fill="#c8dfba"/>';
 return `<svg class="finance-product-icon" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="31" fill="${kind==='deposit'?'#fff4cf':'#e5f0df'}"/>${shape}</svg>`;
}
