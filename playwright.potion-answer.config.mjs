import { defineConfig } from '@playwright/test';
export default defineConfig({
 testDir:'./e2e', testMatch:"potion-answer-hidden.spec.mjs", timeout:150000, workers:1, retries:0, reporter:'line',
 use:{baseURL:'http://127.0.0.1:4183',channel:'chromium',headless:true,launchOptions:{args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}},
 projects:[{name:'desktop',use:{viewport:{width:1280,height:800}}},{name:'mobile',use:{viewport:{width:390,height:844},isMobile:true,hasTouch:true}}],
 webServer:[{command:'pnpm run build:browser && pnpm exec vite preview --host 127.0.0.1 --port 4183 --strictPort',url:'http://127.0.0.1:4183',reuseExistingServer:true,timeout:300000}]
});
