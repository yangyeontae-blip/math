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

/** Why a price moved: the exact rule the market model used in that slot (recorded by worker/market.js). */
export type ReasonCode='start'|'steady'|'rest'|'grow'|'dip'|'trend'|'turn'|'limit';
export const REASON_CODES:readonly ReasonCode[]=['start','steady','rest','grow','dip','trend','turn','limit'];
export type ReasonText={cause:string;basis:string;lesson:string};
const LESSON={
 wait:'작게 움직이는 가게는 서두르지 않고 기다려 보는 연습에 좋아요.',
 split:'크게 움직이는 가게는 한 번에 다 사지 말고 나누어 사면 놀라지 않아요.',
 news:'소식을 읽고 왜 바뀌었는지 생각해 보면 다음 날이 덜 무서워요.',
 rest:'값이 많이 오르면 쉬어 가기도 해요. 높을 때 욕심내지 말고 소식을 읽어요.',
 spread:'한 가게만 고르지 말고 여러 가게에 나누어 담으면 더 든든해요.',
};
/** Child-friendly explanation that is always consistent with the model rule behind the code. */
export function reasonText(shop:number,code:ReasonCode|undefined,change:number):ReasonText{
 const dir=change>0?'up':change<0?'down':'flat';
 if(code==='start'||code===undefined)return {cause:'이 날은 가게가 문을 열고 처음 값을 정한 날이에요.',basis:'처음 값은 모두 100베리로 시작해요.',lesson:LESSON.news};
 if(code==='limit')return {cause:change===0?'가게 값이 더 움직일 수 없는 끝에 닿아 있어요.':'가게 값이 이 가게의 가장 높거나 낮은 값 근처에 닿았어요.',basis:'가게마다 값이 움직이는 범위가 정해져 있어요. 그 끝에서는 더 못 가요.',lesson:LESSON.spread};
 if(shop===0)return {cause:dir==='up'?'단골 손님이 조금 늘어서 빵이 더 잘 팔렸어요.':dir==='down'?'손님이 조금 줄어서 빵이 덜 팔렸어요.':'손님과 빵의 양이 어제와 비슷했어요.',basis:'수요: 단골 손님 수가 조금 바뀌어요. 이 가게는 한 번에 최대 2베리까지만 움직여요.',lesson:LESSON.wait};
 if(shop===1){
  if(code==='rest')return {cause:'꽃값이 많이 올라서 이번에는 쉬어 가요.',basis:'공급: 꽃값이 128베리 이상이면 가게가 값을 조금 내려요.',lesson:LESSON.rest};
  return {cause:dir==='up'?'꽃밭이 자라서 꽃을 찾는 손님이 조금 늘었어요.':dir==='down'?'모종을 돌보느라 꽃을 파는 일이 조금 줄었어요.':'꽃 소식이 어제와 비슷했어요.',basis:'수요: 꽃을 사는 손님이 조금 늘 때가 많아서 조금씩 오르는 날이 더 자주 와요.',lesson:LESSON.news};
 }
 if(code==='turn')return {cause:dir==='up'?'값이 너무 낮아져서 이제 다시 오르기 시작했어요.':'값이 너무 높아져서 이제 내려가기 시작했어요.',basis:'수요·공급: 148베리 이상이면 내려가고 52베리 이하면 오르는 쪽으로 방향이 바뀌어요.',lesson:LESSON.split};
 return {cause:dir==='up'?'탐험이 잘 풀려서 장비 주문이 크게 늘었어요.':dir==='down'?'탐험이 어려워서 장비 주문이 크게 줄었어요.':'탐험 소식이 어제와 비슷했어요.',basis:'소식: 탐험 소식이 3~6번 이어서 같은 쪽으로 크게 움직여요.',lesson:LESSON.split};
}
