import {cleanPlus} from './home-plus';
import {validateSave,type Save} from './rules';
export const ACCOUNT_URL=(import.meta.env?.VITE_ACCOUNT_URL as string|undefined)||'https://berry-forest-school.yangyeontae.chatgpt.site/api/account/';
export const ACCOUNT_SESSION_KEY='berry-forest-account-session-v1';
type SessionStorage=Pick<Storage,'getItem'|'setItem'|'removeItem'>;
export class AccountError extends Error {constructor(message:string,readonly status:number){super(message);}}
export class AdventureAccount {
 token='';username='';revision=0;remember=true;expiresAt=0;
 /** storage를 주면 로그인 토큰(비밀번호는 절대 아님)만 이 기기에 기억해요. 주지 않으면 지금처럼 메모리에만 있어요. */
 constructor(private fetcher:typeof fetch=(...args)=>fetch(...args),private storage?:SessionStorage){}
 private keep(){try{if(this.storage&&this.remember&&this.token)this.storage.setItem(ACCOUNT_SESSION_KEY,JSON.stringify({token:this.token,username:this.username,expiresAt:this.expiresAt}));else this.storage?.removeItem(ACCOUNT_SESSION_KEY);}catch{/* 기억하지 못해도 이번 접속은 계속돼요. */}}
 /** 기기에 기억된 로그인을 되살려요. 만료됐거나 모양이 이상하면 지우고 false. */
 restore(now=Date.now()){if(!this.storage)return false;try{const v=JSON.parse(this.storage.getItem(ACCOUNT_SESSION_KEY)||'null');if(v&&/^[a-f0-9]{64}$/.test(v.token)&&typeof v.username==='string'&&v.username&&Number.isFinite(v.expiresAt)&&v.expiresAt>now){this.token=v.token;this.username=v.username;this.expiresAt=v.expiresAt;this.remember=true;return true;}this.storage.removeItem(ACCOUNT_SESSION_KEY);}catch{try{this.storage.removeItem(ACCOUNT_SESSION_KEY);}catch{/* 무시 */}}return false;}
 async request(action:string,data:unknown={},keepalive=false){
  let response:Response;try{response=await this.fetcher(new URL(action,ACCOUNT_URL),{method:'POST',credentials:'omit',headers:{'content-type':'application/json',...(this.token?{authorization:'Bearer '+this.token}:{})},body:JSON.stringify(data),keepalive,signal:AbortSignal.timeout(15000)});}catch{throw new AccountError('연결이 불안정해요. 이 기기 기록은 그대로 남아 있어요. 잠시 후 다시 시도해 주세요.',503);}
  const result=await response.json().catch(()=>null);
  if(!response.ok)throw new AccountError(result?.error||'보관함에 연결하지 못했어요. 기기 기록은 그대로예요.',response.status);
  if(!result?.ok)throw new AccountError('보관 결과를 확인하지 못했어요.',503);return result;
 }
 async enter(action:'register'|'login',username:string,password:string,consent=false,remember=true,operatorToken=''){const r=await this.request(action,{username,password,consent,remember,...(operatorToken?{operatorToken}:{})});this.token=r.token;this.username=r.username;this.remember=remember;this.expiresAt=Number.isFinite(r.expiresAt)?r.expiresAt:Date.now()+8*60*60*1000;/* 서버가 만료 시각을 안 주면 가장 짧은 8시간으로 봐요. */this.keep();return r;}
 async load():Promise<{snapshot:Save|null;revision:number;updatedAt:number}>{const token=this.token,r=await this.request('load');if(this.token!==token)throw new AccountError('다시 로그인해 주세요.',401);const snapshot=r.snapshot?validateSave(r.snapshot):null;if(!Number.isSafeInteger(r.revision)||r.revision<0)throw Error('보관 버전을 확인하지 못했어요.');this.revision=r.revision;return {...r,snapshot};}
 async save(snapshot:Save,keepalive=false){const token=this.token,body=JSON.stringify(snapshot).length<60000,r=await this.request('save',{snapshot,revision:this.revision},keepalive&&body);if(this.token!==token)throw new AccountError('다시 로그인해 주세요.',401);this.revision=r.revision;return r;}
 async remove(password:string){const r=await this.request('delete',{password});this.token='';this.username='';this.revision=0;this.keep();return r;}
 async logout(){const token=this.token;this.token='';this.username='';this.revision=0;this.keep();if(token)try{await this.fetcher(new URL('logout',ACCOUNT_URL),{method:'POST',credentials:'omit',headers:{'content-type':'application/json',authorization:'Bearer '+token},body:'{}',signal:AbortSignal.timeout(5000)});}catch{}}
}
/** 계정 서버가 아직 옛 판이면 보관할 때 농장 칸을 버려요. 같은 모험을 다시 가져올 때 이 기기의 농장을 지켜요(2026-12-22). */
export function keepLocalFarm(remote:Save|null,local:Save|null){if(remote&&!remote.homePlus&&local?.homePlus&&local.profileId===remote.profileId){remote.homePlus=structuredClone(local.homePlus);cleanPlus(remote);}if(remote&&!remote.farm&&local?.farm&&local.profileId===remote.profileId)remote.farm=structuredClone(local.farm);return remote;}
export const LOCAL_ACCOUNT_BACKUPS='berry-forest-account-local-backups-v1';
/** Never remove a local adventure when replacement cannot first be archived. */
export function archiveAccountLocal(storage:Pick<Storage,'getItem'|'setItem'>,save:Save){
 let old:unknown;try{old=JSON.parse(storage.getItem(LOCAL_ACCOUNT_BACKUPS)||'[]');}catch{throw Error('이전 보관 사본을 읽지 못했어요. 먼저 저장 파일을 내려받아 주세요.');}
 if(!Array.isArray(old))throw Error('보관 사본을 확인해 주세요.');
 const reports=Object.fromEntries(['berry-forest-learning-resolutions-v1','berry-forest-report-history-v1'].map(k=>[k,storage.getItem(k)]));
 const next=JSON.stringify([{savedAt:Date.now(),snapshot:save,reports},...old].slice(0,3));storage.setItem(LOCAL_ACCOUNT_BACKUPS,next);
 if(storage.getItem(LOCAL_ACCOUNT_BACKUPS)!==next)throw Error('기기 기록을 보관하지 못했어요. 먼저 파일을 내려받아 주세요.');
}
