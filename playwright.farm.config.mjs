import { defineConfig } from '@playwright/test';
// 내 농장 화면 시험. 실제 서비스에는 접속하지 않아요(주소를 모두 이 컴퓨터 안으로 돌리고, 바깥 요청은 시험에서 막아요).
const port = Number(process.env.BERRY_FARM_PORT || 4197), url = `http://127.0.0.1:${port}`;
const env = { VITE_RANKING_API: `${url}/__api`, VITE_PLAZA_URL: 'ws://127.0.0.1:9', VITE_COMMUNITY_URL: 'http://127.0.0.1:9', VITE_E2E_NO_BURNING: '1', VITE_BROWSER_TEST: '1' };
export default defineConfig({
  testDir: './e2e', testMatch: ['farm.spec.mjs', 'fish-shop.spec.mjs'], timeout: 180000, workers: 2, retries: 0, reporter: 'line',
  use: { baseURL: url, actionTimeout: 15000, channel: 'chromium', headless: true, launchOptions: { args: ['--use-gl=angle', '--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] } },
  projects: [{ name: 'desktop', use: { viewport: { width: 1280, height: 800 } } }, { name: 'mobile', use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } }],
  webServer: [{ command: process.env.BERRY_FARM_DEV ? `pnpm exec vite --host 127.0.0.1 --port ${port} --strictPort` : `pnpm run build:browser && pnpm exec vite preview --host 127.0.0.1 --port ${port} --strictPort`, url, env, reuseExistingServer: true, timeout: 300000 }],
});
