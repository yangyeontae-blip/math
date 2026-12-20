// 운영자(선생님) 확인(2026-12-20). 운영자 로그인은 광장 서버(berry-forest-plaza)에만 있어서, 이 서버는 받은 운영자 토큰을
// 광장 서버의 GET /operator/session에 그대로 물어봐요. 토큰은 저장·기록하지 않아요.
// 배포 때 서비스 연결(env.PLAZA_SERVICE)이 있으면 그 길로, 없으면 공개 주소로 물어요(env.PLAZA_OPERATOR_URL로 바꿀 수 있어요).
export const PLAZA_OPERATOR_URL='https://berry-forest-plaza.yangyeontae.workers.dev/operator/session';
const ASKING_ORIGIN='https://berry-forest.yangyeontae.workers.dev';
/** 운영자 토큰이 지금 살아 있는 운영자 로그인인지. 연결이 안 되거나 모양이 틀리면 false(닫힌 쪽으로). */
export async function operatorVerified(env,token){
 if(typeof token!=='string'||!/^[a-f0-9]{64}$/.test(token))return false;
 try{
  const url=typeof env?.PLAZA_OPERATOR_URL==='string'&&env.PLAZA_OPERATOR_URL?env.PLAZA_OPERATOR_URL:PLAZA_OPERATOR_URL;
  const ask=env?.PLAZA_SERVICE&&typeof env.PLAZA_SERVICE.fetch==='function'?(u,i)=>env.PLAZA_SERVICE.fetch(u,i):(u,i)=>fetch(u,i);
  const response=await ask(url,{method:'GET',headers:{authorization:'Bearer '+token,origin:ASKING_ORIGIN},signal:AbortSignal.timeout(5000)});
  if(!response.ok)return false;
  const data=await response.json().catch(()=>null);
  return data?.ok===true&&data.role==='operator';
 }catch{return false;}
}
