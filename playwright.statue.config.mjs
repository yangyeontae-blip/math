import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: './e2e', testMatch: 'champion-statue.spec.mjs', timeout: 240000, expect: { timeout: 30000 }, workers: 1, retries: 0, reporter: 'list', outputDir: 'test-results/statue',
  use: { baseURL: 'http://127.0.0.1:4191', channel: process.env.BERRY_TEST_BROWSER_CHANNEL || 'msedge', headless: true, actionTimeout: 20000, launchOptions: { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] } },
  projects: [{ name: 'wide', use: { viewport: { width: 1440, height: 1000 } } }, { name: 'phone', use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } }],
  webServer: process.env.BERRY_STATUE_EXTERNAL_SERVER === '1' ? undefined : { command: 'node node_modules/vite/bin/vite.js preview --configLoader runner --host 127.0.0.1 --port 4191 --strictPort', url: 'http://127.0.0.1:4191', timeout: 30000, reuseExistingServer: false },
});
