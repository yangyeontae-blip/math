import './finance-woodland.css';

/** Decorative art stays separate from live prices, interest and controls. */
export function financeHero(kind: 'market' | 'bank') {
  const bank = kind === 'bank';
  return `<header class="finance-hero ${bank ? 'finance-hero-bank' : 'finance-hero-market'}">
    <div class="finance-hero-copy"><span class="finance-eyebrow">${bank ? '상점거리 · 차곡차곡 베리 은행' : '상점거리 · 작은 가게들의 큰 꿈'}</span>
    <h2>${bank ? '작은 습관이<br>목돈이 돼요' : '숲속 주식 거래소'}</h2>
    <p>${bank ? '오늘의 베리를 차곡차곡.<br>나만의 통장에 작은 약속을 담아요.' : '가게의 꿈을 읽고, 내일을 응원해요.<br>세 가게의 소식과 가격을 만나 보세요.'}</p></div>
    <img class="finance-hero-art" src="${import.meta.env.BASE_URL}art/${bank ? 'finance/bank-v1.webp' : 'plaza-guide/place-shops.webp'}" alt="" aria-hidden="true" ${bank ? 'width="1536" height="1024"' : 'width="200" height="207"'}>
  </header>`;
}

export function financeIcon(kind: 'deposit' | 'savings') {
  const shape = kind === 'deposit'
    ? '<path d="M19 30h26c0 17-6 24-13 24S19 47 19 30Z" fill="#d7a267"/><path d="M17 29c0-8 7-13 15-13s15 5 15 13v4H17Z" fill="#886444"/><path d="M32 16v-6m0 2c8-8 16-5 16-5-2 8-8 10-16 5" fill="#8baf7e"/><path d="m22 24 5 5 5-5 5 5 5-5" fill="none" stroke="#c4a16f" stroke-width="2"/>'
    : '<path d="M32 49V26" stroke="#678b62" stroke-width="4" stroke-linecap="round"/><path d="M32 32C15 33 12 22 13 15c15-1 22 7 19 17Z" fill="#a8bf87"/><path d="M32 27C31 12 42 9 52 10c-1 15-10 21-20 17Z" fill="#749c73"/><path d="M16 52c8-9 24-9 32 0" stroke="#c19b6d" stroke-width="4" stroke-linecap="round" fill="none"/>';
  return `<svg class="finance-product-icon" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="#fff9e8"/>${shape}</svg>`;
}
