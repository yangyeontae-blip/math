import { defineConfig } from '@playwright/test';
export default defineConfig({
 testDir:'./e2e',testMatch:'finance-sociology.spec.mjs',timeout:180000,workers:1,retries:0,reporter:'list',outputDir:'test-results/finance2',
 use:{baseURL:'http://127.0.0.1:4184',channel:process.env.BERRY_TEST_BROWSER_CHANNEL||'msedge',headless:true,actionTimeout:15000,trace:{mode:'retain-on-failure',screenshots:false,snapshots:true,sources:true},launchOptions:{args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}},
 projects:[{name:'desktop',use:{viewport:{width:1440,height:1000}}},{name:'mobile',use:{viewport:{width:390,height:844},isMobile:true,hasTouch:true}}],
});
