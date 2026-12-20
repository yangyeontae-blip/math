/** 반 아이디 일괄 만들기(운영자 도구). 기존 register API만 부르고, 실명 칸은 없다.
 *  2026-12-20부터 서버는 운영자 토큰이 확인될 때만 새 아이디를 만든다(아이 스스로 만들기는 닫음).
 *  비밀번호·복구코드는 이 모듈의 반환값(메모리)에만 있고 저장소·로그에 남기지 않는다. */
import {AdventureAccount,AccountError} from './account-client';

export const CLASS_ACCOUNT_MAX=40; // 서버가 10분에 가입 60번까지만 받아서 한 번에 40개로 제한
const PASSWORD_ALPHABET='abcdefghjkmnpqrstuvwxyz23456789'; // 헷갈리는 글자(0 o 1 l i) 뺌
export const CLASS_ACCOUNT_PASSWORD_LENGTH=10;

export type ClassAccountRow={no:number;username:string;password:string;recoveryCode:string};
export type ClassAccountFailure={no:number;username:string;reason:string};
export type ClassAccountResult={rows:ClassAccountRow[];failures:ClassAccountFailure[];stopped?:string};

/** 반 코드: 영문 소문자로 시작, 영문·숫자 1~14자(예: b32). 아이디는 "코드_번호" */
export function normalizeClassCode(v:string){const c=v.trim().toLowerCase();return /^[a-z][a-z0-9]{0,13}$/.test(c)?c:null;}
export function classUsername(code:string,no:number){return code+'_'+String(no).padStart(2,'0');}

export function randomPassword(random:(n:number)=>Uint8Array=n=>crypto.getRandomValues(new Uint8Array(n))){
 // 31글자 중에서 편향 없이 고르려고 248(=31*8) 이상은 버리고 다시 뽑는다.
 let out='';while(out.length<CLASS_ACCOUNT_PASSWORD_LENGTH){for(const b of random(32)){if(b<248&&out.length<CLASS_ACCOUNT_PASSWORD_LENGTH)out+=PASSWORD_ALPHABET[b%PASSWORD_ALPHABET.length];}}
 return out;
}

export function formatRecoveryCode(code:string){return (code.match(/.{1,8}/g)||[code]).join('-');}

/** 번호식 아이디를 차례로 만든다. 한 번에 하나씩 가입하고 바로 로그아웃해서 세션이 남지 않는다. */
export async function createClassAccounts(opts:{code:string;count:number;start?:number;consent:boolean;fetcher?:typeof fetch;password?:()=>string;onProgress?:(done:number,total:number)=>void;operatorToken?:string}):Promise<ClassAccountResult>{
 const code=normalizeClassCode(opts.code);
 if(!code)throw new Error('반 코드는 영문 소문자로 시작하는 영문·숫자 14자 이하로 적어 주세요. (예: b32)');
 if(!Number.isInteger(opts.count)||opts.count<1||opts.count>CLASS_ACCOUNT_MAX)throw new Error('인원은 1~'+CLASS_ACCOUNT_MAX+'명으로 적어 주세요.');
 const start=opts.start??1;if(!Number.isInteger(start)||start<1||start+opts.count-1>99)throw new Error('번호는 1~99 안에서 시작해 주세요.');
 if(!opts.consent)throw new Error('보호자 안내를 마쳤는지 먼저 확인해 주세요.');
 const result:ClassAccountResult={rows:[],failures:[]};
 for(let i=0;i<opts.count;i++){
  const no=start+i,username=classUsername(code,no),password=(opts.password??randomPassword)();
  const api=new AdventureAccount(opts.fetcher);
  try{
   const r=await api.enter('register',username,password,true,true,opts.operatorToken??'');
   result.rows.push({no,username:r.username,password,recoveryCode:formatRecoveryCode(String(r.recoveryCode))});
   await api.logout();
  }catch(e){
   const status=e instanceof AccountError?e.status:0,reason=e instanceof Error?e.message:'알 수 없는 오류';
   result.failures.push({no,username,reason});
   if(status===429||status===503){result.stopped=status===429?'가입 요청이 많아 잠시 쉬어야 해요. 10분 뒤 남은 번호부터 이어서 만들어 주세요.':'서버가 준비 중이에요. 잠시 뒤 다시 해 주세요.';break;}
  }
  opts.onProgress?.(i+1,opts.count);
 }
 return result;
}

const csvCell=(v:string|number)=>{const s=String(v);return /^[=+\-@\t\r]/.test(s)||/[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s;};
/** 실명 칸 없음. 엑셀에서 한글이 깨지지 않게 맨 앞에 BOM을 붙인다. */
export function classAccountsCsv(rows:ClassAccountRow[]){
 return '\ufeff'+['번호,아이디,비밀번호,복구코드',...rows.map(r=>[r.no,r.username,r.password,r.recoveryCode].map(csvCell).join(','))].join('\r\n')+'\r\n';
}

const esc=(v:unknown)=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
/** 인쇄용 표: 한 줄이 한 아이 몫이라 가위로 잘라 나눠 줄 수 있다. 실명 칸 없음. */
export function classAccountsPrintHtml(rows:ClassAccountRow[],when=new Date()){
 const date=when.getFullYear()+'.'+(when.getMonth()+1)+'.'+when.getDate();
 return '<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>베리숲 반 아이디</title><style>body{font:15px/1.6 "Apple SD Gothic Neo","Malgun Gothic",sans-serif;margin:24px;color:#222}h1{font-size:20px;margin:0 0 4px}p{margin:4px 0 14px}table{border-collapse:collapse;width:100%}th,td{border:1px solid #888;padding:8px 10px;text-align:left}th{background:#eee}td.mono{font-family:Menlo,Consolas,monospace;font-size:15px}tr{page-break-inside:avoid}tr:not(:first-child) td{border-top:1px dashed #555}.warn{border:2px solid #b5503a;padding:8px 12px;border-radius:8px}@media print{body{margin:10mm}}</style></head><body>'
 +'<h1>베리숲 모험 아이디 · '+esc(date)+'</h1>'
 +'<p class="warn">이 종이는 선생님이 보관하고, 한 줄씩 잘라 아이 몫만 나눠 주세요. 복구코드는 다시 볼 수 없어요. 아이에게는 아이디와 비밀번호만 주고 복구코드는 선생님이 맡아요. 잊으면 선생님께 물어요.</p>'
 +'<table><thead><tr><th>번호</th><th>아이디</th><th>비밀번호</th><th>복구코드(선생님 보관)</th></tr></thead><tbody>'
 +rows.map(r=>'<tr><td>'+r.no+'</td><td class="mono">'+esc(r.username)+'</td><td class="mono">'+esc(r.password)+'</td><td class="mono">'+esc(r.recoveryCode)+'</td></tr>').join('')
 +'</tbody></table></body></html>';
}
