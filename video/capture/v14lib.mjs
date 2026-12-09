// 과정 영상 v14 녹화 공용: v10_lib2 와 같고 시험 서버 포트만 과정 영상용(5182~)으로 나눔(트레일러 5181과 겹치지 않게)
import { readFileSync } from 'node:fs';
import { newPage as np, launch, record } from './live2b_lib.mjs';
export { launch, record };
export { btns, cont, pos, walkGuide, walkPts } from './v10_lib2.mjs';
export const PORT = { now: 5182, bc26f3b: 5183, '7ab0e51': 5184, f2bcb2e: 5185, '2aff548': 5186, ce00b21: 5187 };
export const SEEDJS = (seed) => `(()=>{let a=${seed}>>>0;Math.random=function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}})()`;
export async function openDemo(browser, name, { seed = 1208, zoom = 1, vw = 1920, vh = 1080 } = {}) {
  const save = readFileSync(`/tmp/v10save/${name}.json`, 'utf8');
  const init = `(()=>{try{if(!sessionStorage.getItem('__v10')){localStorage.clear();localStorage.setItem('berry-forest-save-v1',${JSON.stringify(save)});localStorage.setItem('berry-forest-ambience-v1','off');sessionStorage.setItem('__v10','1')}}catch(e){}})();` + SEEDJS(seed);
  const { ctx, page } = await np(browser, `http://127.0.0.1:${PORT[name]}/`, vw, vh, { zoom, noWS: true, init });
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{}' }));
  return { ctx, page };
}
