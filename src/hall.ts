import {isBlockedNickname} from './nickname';import {sha256Hex} from './sha256';
import type {ChampionAppearance} from './champion';import type {ReceiptBatch} from './answer-receipts';
export type HallMetric='level'|'berries';
/** seal: 이 기기 저장의 무결성 표시 결과('edited'는 게임 밖에서 크게 바뀐 흔적). 옛 서버는 무시해요. */
export type HallSeal='ok'|'edited'|'unsealed';
export type HallReport={id:string;nickname:string;level:number;berries:number;eligible:boolean;appearance?:ChampionAppearance;seal?:HallSeal;receipts?:ReceiptBatch};
export type HallEntry={nickname:string;level:number;berries:number;rank:number;updatedAt:number;appearance?:ChampionAppearance};
export type HallBoard={metric:HallMetric;entries:HallEntry[];mine:HallEntry|null;updatedAt:number};
export const hallId=(id:string)=>sha256Hex('berry-hall:'+id);
/** 명예의 전당에 보여 주는 최대 인원. 서버가 옛 버전이면 50명만 와도 그대로 보여요. */
export const HALL_BOARD_SIZE=200;
/** Old clients reject lists above fifty; enlarged boards are explicitly requested. */
export function hallResponseLimit(raw:string|null):number|null{if(raw===null)return 50;if(!/^[1-9][0-9]*$/.test(raw))return null;const n=Number(raw);return Number.isSafeInteger(n)&&n<=HALL_BOARD_SIZE?n:null;}
/** 내 기록이 목록에 없을 때 아이가 이유를 알 수 있게 알려 줘요. */
export type HallReportProblem=''|'network'|'invalid'|'full'|'held';
/** 게임 속 레벨·베리가 서버 천장보다 높아 순위에는 천장만큼만 올라갔을 때 아이에게 보이는 말(꾸짖지 않아요, 선생님 승인 2026-12-18). */
export const HALL_CEILING_NOTICE='순위에는 숲에서 실제로 푼 문제만큼 올라가요.';
export function hallMissingReason(nickname:string,excluded:boolean,problem:HallReportProblem=''):string{
 if(excluded)return '선생님 모드(교사용 코드)를 쓴 캐릭터와 운영자는 순위에서 제외돼요.';
 if(problem==='invalid'||isBlockedNickname(nickname))return '지금 닉네임은 명예의 전당에 올릴 수 없어요. 상점거리의 비밀상인에게 닉네임을 바꾸면 올라가요.';
 if(problem==='network')return '기록 서버에 연결하지 못해 내 기록을 올리지 못했어요. 인터넷이 막혀 있을 수 있어요. 잠시 뒤 새로고침해 주세요.';
 if(problem==='full')return '명예의 전당 자리가 가득 찼어요. 선생님께 알려 주세요.';
 if(problem==='held')return '기록이 갑자기 많이 바뀌어서 선생님 확인을 기다리고 있어요. 모험과 내 기록은 그대로 안전해요.';
 return '아직 내 기록이 올라가지 않았어요. 숲이나 광장을 잠깐 돌아다닌 뒤 새로고침해 주세요.';
}
// 표 숨기기용 응급 상한(2026-12-18): 이미 들어간 조작 기록(9,999레벨 등)을 표에서 숨겨요. 새 신고는 격리 로직(hall.mjs)이 처리해요. 정상 기록(레벨 2천대·베리 1억 안팎)은 그대로 보여요.
export const HALL_LEVEL_SANE=5000,HALL_BERRIES_SANE=5e8;
// 선생님이 표에서 빼라고 한 닉네임(2026-12-18). 기록은 지우지 않고 보이지만 않게 해요. 이름은 공백·기호를 빼고 소문자로 비교해요.
export const HALL_HIDDEN_NICKNAMES=['파일뜯기고쳐라','이븐하게익은꼬냥'];
export const hallNameHidden=(n:string)=>HALL_HIDDEN_NICKNAMES.includes(String(n).toLowerCase().replace(/[^\p{L}\p{N}]/gu,''));
export function validHallReport(v:unknown):v is HallReport{const r=v as HallReport;return !!r&&typeof r.id==='string'&&/^[a-f0-9-]{36}$/.test(r.id)&&typeof r.nickname==='string'&&r.nickname===r.nickname.trim()&&[...r.nickname].length>=1&&[...r.nickname].length<=10&&!/[<>\u0000-\u001f\u007f]/.test(r.nickname)&&!isBlockedNickname(r.nickname)&&Number.isSafeInteger(r.level)&&r.level>=1&&r.level<=100000&&Number.isSafeInteger(r.berries)&&r.berries>=0&&r.berries<=1e9&&typeof r.eligible==='boolean'&&(r.seal===undefined||r.seal==='ok'||r.seal==='edited'||r.seal==='unsealed');}
// 명예의 전당 기록은 2분 30초에 한 번까지만 보내요(Cloudflare 무료 요청 한도 절약).
// 서버가 막혔을 때는 30초, 1분, 2분 … 최대 10분까지 기다렸다가 다시 보내요.
export const HALL_REPORT_MS=150000;
export const hallRetryDelay=(failures:number)=>Math.min(600000,30000*2**Math.min(failures,5));

/** 랭킹 서버가 쉬거나(무료 한도·점검) 인터넷이 끊겼을 때 아이에게 보여 주는 쉬운 안내예요. 서버 오류는 브라우저에서 '연결 끊김'과 똑같이 보여서 한 문장으로 안내해요. */
export function hallLoadErrorMessage(_status:number|null):string{
 return '랭킹을 준비하고 있어요. 조금 뒤에 새로고침을 눌러 주세요. 인터넷이 끊겼을 때도 이렇게 보여요. 모험과 내 기록은 그대로 안전해요.';
}
