import type { Save } from './rules';
import type { FinSocViewHooks } from './budget-ledger-view';
import { ensureFinanceSociology, type ForestResident } from './finance-sociology';
import './forest-view.css';

export const art = (name:string) => `${import.meta.env.BASE_URL}finance-art/${name}.webp`;
export const esc = (s:string) => s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
export const icon = (name:string, label='') => `<img class="ff-icon" src="${art('icon-'+name)}" alt="${esc(label)}">`;
const special:Record<ForestResident,string>={bear:'네가 오면 가게가 반짝반짝해져요, 음~',squirrel:'이제 너는 우리 숲의 저금 대장이에요!',fox:'찾았다! 역시 내 조수예요.',rabbit:'짠! 이제 친구들도 여기서 쉴 수 있어요.',owl:'부엉! 약속을 지켰네요. 별 하나 받아요!'};
export function frame(s:Save, title:string, scene:string, who:ForestResident, speech:string, body:string, happy=false) {
  const f=ensureFinanceSociology(s), hearts=f.hearts?.[who]?.n??0;
  const names={bear:'곰돌이 사장',squirrel:'다람쥐 촌장',fox:'여우 탐정',rabbit:'토끼 목수',owl:'부엉이 의장'};
  return `<section class="finsoc-paper ff2"><header class="ff-top"><b>${icon('berry-coin')} 지갑 <span data-ff-wallet>${s.berries.toLocaleString('ko-KR')}</span></b><b>${icon('star-sticker')} 별 <span data-ff-stars>${f.forestStars??0}</span></b></header><div class="ff-scene"><img src="${art(scene)}" alt="${esc(title)}"><h2>${title}</h2></div><div class="ff-chat"><button class="ff-resident" data-resident="${who}" aria-label="${names[who]} 인사하기"><img src="${art(who+(happy||hearts>=3?'-happy':'-default'))}" alt="${names[who]}"><span>${names[who]}${hearts>=5?' ❀':''}</span><span class="ff-hearts" aria-label="하트 ${hearts}개">${'♥'.repeat(hearts)}${'♡'.repeat(5-hearts)}</span></button><p class="ff-bubble" role="status" aria-live="polite">${speech}</p></div><div class="ff-play">${body}</div><footer class="ff-footer"><button type="button" class="secondary" data-finsoc-back>숲 안내판으로</button><button type="button" class="secondary" data-close>닫기</button></footer></section>`;
}
export function bindFrame(s:Save,h:FinSocViewHooks) {
  document.querySelector<HTMLButtonElement>('[data-finsoc-back]')?.addEventListener('click',()=>h.back?.());
  document.querySelector<HTMLButtonElement>('[data-resident]')?.addEventListener('click',e=>{
    const b=e.currentTarget as HTMLButtonElement, img=b.querySelector('img')!;
    const who=b.dataset.resident as ForestResident; if((ensureFinanceSociology(s).hearts?.[who]?.n??0)>=5) document.querySelector('.ff-bubble')!.textContent=special[who]; img.src=art(who+'-happy'); b.classList.remove('ff-bounce'); void b.offsetWidth; b.classList.add('ff-bounce'); burst(b,'♥');
  });
  updateWallet(s);
}
export function updateWallet(s:Save) {
  const f=ensureFinanceSociology(s);
  const wallet=document.querySelector('[data-ff-wallet]'), stars=document.querySelector('[data-ff-stars]');
  if(wallet) wallet.textContent=s.berries.toLocaleString('ko-KR'); if(stars) stars.textContent=String(f.forestStars??0);
}
export function burst(target:Element|null, glyph='★') {
  if(!target) return;
  const wrap=document.createElement('span'); wrap.className='ff-burst'; wrap.setAttribute('aria-hidden','true');
  for(let i=0;i<7;i++) { const el=document.createElement('i'); el.textContent=glyph; el.style.setProperty('--dx',`${(i-3)*22}px`); el.style.setProperty('--delay',`${i*35}ms`); wrap.append(el); }
  target.append(wrap); setTimeout(()=>wrap.remove(),1400);
}
export function commit(s:Save,h:FinSocViewHooks) { h.persist(); h.refresh(); updateWallet(s); }
export function act(h:FinSocViewHooks,fn:()=>void) { try { fn(); } catch(e) { h.toast((e as Error).message); } }
let soundContext:AudioContext|undefined;
export function ding(s:Save) {
  if(!s.settings.sound)return;
  try {
    soundContext??=new AudioContext();
    const ctx=soundContext;void ctx.resume();
    const wave=ctx.createOscillator(), gain=ctx.createGain();
    wave.type='sine';wave.frequency.setValueAtTime(880,ctx.currentTime);wave.frequency.exponentialRampToValueAtTime(1320,ctx.currentTime+.08);
    gain.gain.setValueAtTime(.08,ctx.currentTime);gain.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.22);
    wave.connect(gain);gain.connect(ctx.destination);wave.start();wave.stop(ctx.currentTime+.25);
    wave.onended=()=>{wave.disconnect();gain.disconnect();};
  } catch { /* 소리를 사용할 수 없어도 가게 놀이는 계속됩니다. */ }
}

