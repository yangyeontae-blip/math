import { defineConfig } from '@playwright/test';
export default defineConfig({
 // The expanded desktop/mobile suite includes 88 integration cases in its largest batch.
 // Keep individual action/assertion limits unchanged while allowing the whole suite to finish.
 testDir:'./e2e', timeout:process.env.CI?180000:90000, expect:{timeout:process.env.CI?30000:5000}, globalTimeout:3600000, maxFailures:1, workers:1, retries:0, reporter:'list',
 use:{baseURL:'http://127.0.0.1:4173',channel:process.env.BERRY_TEST_BROWSER_CHANNEL||'chromium',headless:true,actionTimeout:process.env.CI?60000:15000,trace:{mode:'retain-on-failure',screenshots:false,snapshots:true,sources:true},launchOptions:{args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}},
 projects:[{name:'desktop',use:{viewport:{width:1280,height:800}}},{name:'mobile',use:{viewport:{width:390,height:844},isMobile:true,hasTouch:true}}],
 webServer:[{command:'node --import tsx e2e/community-server.mjs',url:'http://127.0.0.1:5190/health',reuseExistingServer:false,timeout:30000},{command:'node e2e/plaza-server.mjs',url:'http://127.0.0.1:5189/health',reuseExistingServer:false,timeout:120000},{command:'pnpm run build:browser && pnpm exec vite preview --host 127.0.0.1 --port 4173 --strictPort',url:'http://127.0.0.1:4173',env:{...process.env,VITE_E2E_NO_BURNING:'1',VITE_PLAZA_URL:'ws://127.0.0.1:5189',VITE_COMMUNITY_URL:'http://127.0.0.1:5190/api/community'},reuseExistingServer:false,timeout:120000}]
});
