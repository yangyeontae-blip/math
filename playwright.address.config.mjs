import { defineConfig } from '@playwright/test';
// 주소 하나로 모으기 시험만 따로(서버 없이, 다른 시험과 포트가 겹치지 않게).
export default defineConfig({
 testDir:'./e2e', testMatch:/home-address\.spec\.mjs/, timeout:180000, workers:1, retries:0, reporter:'list',
 use:{baseURL:'http://127.0.0.1:4417',channel:process.env.BERRY_TEST_BROWSER_CHANNEL||'chromium',headless:true,launchOptions:{args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}},
 projects:[{name:'desktop',use:{viewport:{width:1280,height:800}}},{name:'mobile',use:{viewport:{width:390,height:844},isMobile:true,hasTouch:true}}],
 webServer:[{command:'pnpm run build:browser && pnpm exec vite preview --host 127.0.0.1 --port 4417 --strictPort',url:'http://127.0.0.1:4417',env:{...process.env,VITE_E2E_NO_BURNING:'1'},reuseExistingServer:false,timeout:300000}]
});
