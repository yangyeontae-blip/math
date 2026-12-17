import {PARTY_REWARD_TTL} from '../src/forest-party.ts';
// 친구 모험 방 정리 알람(2026-12-18 광장 비용 고침).
// 예전: 저장할 때마다 1분 뒤 알람, 알람이 또 1분 뒤 알람 → 방 하나가 하루 1,440번 깨어났어요(12월 청구 요청의 대부분).
// 이제: 마지막 변화 24시간 뒤 한 번만 봐요. 아무도 없으면 지우고, 아니면 다음 정리 시각(최소 1시간 뒤)을 돌려줘요.
export const PARTY_IDLE_RECHECK_MS=60*60*1000;
export function partyCleanupPlan(now,updated,openSockets){
 const idleUntil=updated+PARTY_REWARD_TTL;
 if(openSockets===0&&now>=idleUntil)return {remove:true};
 return {remove:false,at:Math.max(idleUntil,now+PARTY_IDLE_RECHECK_MS)};
}
