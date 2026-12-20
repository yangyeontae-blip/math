import {createClassAccounts,classAccountsCsv,classAccountsPrintHtml,CLASS_ACCOUNT_MAX,type ClassAccountResult} from './class-accounts';
import './account.css';
type Hooks={open:(html:string,cls?:string)=>void;close:()=>void;toast:(m:string)=>void;operatorToken?:()=>string};
const esc=(v:unknown)=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
function download(text:string,name:string,type:string){const url=URL.createObjectURL(new Blob([text],{type}));const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
/** 운영자 인증이 된 기기에서만 부른다(호출하는 쪽이 operatorAccess()로 막는다). 결과는 화면 메모리에만 둔다. */
export function openClassAccounts(h:Hooks,run=createClassAccounts){
 const frame=(html:string)=>{h.open('<section class="account-sheet class-accounts"><header><span class="eyebrow">운영자 전용</span><button class="close" data-class-close aria-label="닫기">×</button><h2>반 아이디 한꺼번에 만들기</h2></header>'+html+'</section>','account-modal');document.querySelector<HTMLButtonElement>('[data-class-close]')!.onclick=h.close;};
 const form=(error='')=>{
  frame('<p>번호식 아이디(예: <b>b32_01</b>)와 비밀번호·복구코드를 만들어 인쇄용 표로 내려받아요. 실명은 받지 않아요.</p><form id="class-form"><label>반 코드<input name="code" value="b32" maxlength="14" autocomplete="off" autocapitalize="none" spellcheck="false" required></label><small>영문 소문자로 시작 · 영문·숫자 14자 이하</small><label>몇 명<input name="count" type="number" inputmode="numeric" min="1" max="'+CLASS_ACCOUNT_MAX+'" value="25" required></label><label>시작 번호<input name="start" type="number" inputmode="numeric" min="1" max="99" value="1" required></label><label class="account-consent"><input name="consent" type="checkbox" required>아이디 보관(게임 기록을 서버에 맡기는 것)을 보호자께 알렸어요. 실명·학교는 적지 않아요.</label><p id="class-message" class="error" role="alert">'+esc(error)+'</p><button type="submit" class="primary wide">아이디 만들기</button></form><p class="account-note">종이와 파일에는 비밀번호가 그대로 들어 있어요. 나눠 준 뒤 파일은 지워 주세요. 이 화면을 닫으면 비밀번호는 다시 볼 수 없어요.</p>');
  document.querySelector<HTMLFormElement>('#class-form')!.onsubmit=async e=>{e.preventDefault();const f=e.currentTarget as HTMLFormElement,d=new FormData(f),b=f.querySelector<HTMLButtonElement>('button[type=submit]')!,msg=document.querySelector<HTMLElement>('#class-message')!;b.disabled=true;
   try{const r=await run({operatorToken:h.operatorToken?.()??'',code:String(d.get('code')),count:Number(d.get('count')),start:Number(d.get('start')),consent:d.get('consent')==='on',onProgress:(n,t)=>{msg.textContent=n+' / '+t+' 만드는 중…';}});done(r);}
   catch(err){msg.textContent=err instanceof Error?err.message:'만들지 못했어요.';if(b.isConnected)b.disabled=false;}};
 };
 const done=(r:ClassAccountResult)=>{
  frame('<p role="status"><b>'+r.rows.length+'개</b>를 만들었어요.'+(r.failures.length?' 만들지 못한 것 <b>'+r.failures.length+'개</b>.':'')+'</p>'+(r.stopped?'<p class="error" role="alert">'+esc(r.stopped)+'</p>':'')+(r.failures.length?'<ul>'+r.failures.map(x=>'<li>'+esc(x.username)+' · '+esc(x.reason)+'</li>').join('')+'</ul>':'')+(r.rows.length?'<button class="primary wide" id="class-print">인쇄용 표 열기</button><button class="secondary wide" id="class-csv">CSV 파일 내려받기</button>':'')+'<button class="text-button wide" id="class-again">처음으로</button>');
  document.querySelector<HTMLButtonElement>('#class-again')!.onclick=()=>form();
  if(!r.rows.length)return;
  document.querySelector<HTMLButtonElement>('#class-csv')!.onclick=()=>download(classAccountsCsv(r.rows),'베리숲-반아이디.csv','text/csv;charset=utf-8');
  document.querySelector<HTMLButtonElement>('#class-print')!.onclick=()=>{const html=classAccountsPrintHtml(r.rows),w=window.open('','_blank');if(!w){download(html,'베리숲-반아이디.html','text/html;charset=utf-8');h.toast('팝업이 막혀서 파일로 내려받았어요. 열어서 인쇄해 주세요.');return;}w.document.open();w.document.write(html);w.document.close();w.focus();};
 };
 form();
}
