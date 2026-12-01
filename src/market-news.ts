/** Fictional events shared by price simulation, graph history and newspaper. */
export const SHOP_NEWS = [
 {up:[['단골 친구들이 빵을 예약했어요','매일 찾아오는 손님 덕분에 빵 판매가 조금 늘었어요.'],['새 오븐에서 빵이 잘 구워졌어요','한 번에 구울 수 있는 빵이 조금 늘었어요.']],down:[['밀가루 배달이 조금 늦었어요','오늘은 평소보다 적은 빵을 만들었어요.'],['비 때문에 배달이 줄었어요','손님들이 주문을 다음으로 미뤘어요.']],flat:[['오늘도 단골 친구들이 찾아왔어요','빵을 만드는 양과 손님의 수가 어제와 비슷해요.']]},
 {up:[['친구들이 꽃밭을 조금 더 넓혔어요','정성껏 기른 꽃을 찾는 손님이 조금 늘었어요.'],['꽃 축제에 꽃다발을 보내요','작은 주문이 차곡차곡 모이고 있어요.']],down:[['새 모종을 돌보는 시간이 필요해요','오늘은 꽃을 파는 일보다 모종을 기르는 데 힘을 썼어요.'],['비바람에 꽃 배달을 쉬었어요','꽃이 상하지 않도록 일부 주문을 다음 날로 미뤘어요.']],flat:[['작은 꽃밭을 차분히 돌봐요','새 꽃을 기다리며 평소처럼 가게를 열었어요.']]},
 {up:[['새 탐험길에서 장비가 큰 도움을 줬어요','튼튼한 가방과 등불 이야기가 퍼져 주문이 크게 늘었어요.'],['탐험대가 새 장비를 골랐어요','여러 탐험대의 큰 주문이 함께 들어왔어요.']],down:[['험한 길에서 장비 문제가 생겼어요','장비를 다시 고치느라 주문이 크게 줄었어요.'],['폭풍으로 탐험이 미뤄졌어요','탐험대가 출발을 늦추며 큰 주문을 미뤘어요.']],flat:[['다음 탐험을 준비하고 있어요','아직 새 주문이나 장비 소식은 없어요.']]},
] as const;
export type ShopNews={shop:number;headline:string;body:string;change:number;price:number};
export function shopNews(shop:number,change:number,price:number,variant:number):ShopNews{
 const pool=SHOP_NEWS[shop][change>0?'up':change<0?'down':'flat'];const [headline,body]=pool[Math.abs(variant)%pool.length];return {shop,headline,body,change,price};
}
