import { defineConfig } from '@playwright/test';
export default defineConfig({testDir:'.',timeout:240000,workers:1,reporter:'list',
 use:{baseURL:'http://127.0.0.1:4195',channel:'chromium',headless:true,launchOptions:{args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}},
 projects:[{name:'pc',use:{viewport:{width:1280,height:800}}},{name:'phone',use:{viewport:{width:390,height:844},isMobile:true,hasTouch:true}}],
 webServer:{command:'pnpm exec vite preview --host 127.0.0.1 --port 4195 --strictPort',cwd:'/Users/yeontae/뽀짝/베리숲 앱만들기/math-font-art-1215',url:'http://127.0.0.1:4195',reuseExistingServer:true,timeout:60000}});
