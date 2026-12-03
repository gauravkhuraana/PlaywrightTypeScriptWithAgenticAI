import { defineConfig, devices } from '@playwright/test';

// Load variables from a local `.env` file if one exists (built into Node, no dotenv needed).
try {
  process.loadEnvFile();
} catch {
  // No .env file - defaults below are used.
}

const isCI = !!process.env.CI;

/**
 * Playwright configuration.
 * Docs: https://playwright.dev/docs/test-configuration
 */
export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: isCI, // fail CI if someone left `test.only` in the code
  retries: isCI ? 2 : 0,
  workers: isCI ? 2 : undefined,
  timeout: 30_000,
  expect: { timeout: 5_000 },

  reporter: [
    ['list'],
    ['html', { open: 'never' }],
    ['allure-playwright'],
    // GitHub annotations + a JUnit file for CI dashboards.
    ...(isCI ? ([['github'], ['junit', { outputFile: 'test-results/junit.xml' }]] as const) : []),
  ],

  use: {
    baseURL: process.env.BASE_URL ?? 'https://demo.playwright.dev/todomvc/',
    testIdAttribute: 'data-testid',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  // UI tests run in every browser. API tests get their own project (no browser needed).
  // AI checks run in Chromium only, to keep API costs down.
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] }, testIgnore: /api\// },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] }, testIgnore: /(api|ai)\// },
    { name: 'webkit', use: { ...devices['Desktop Safari'] }, testIgnore: /(api|ai)\// },
    { name: 'mobile', use: { ...devices['Pixel 7'] }, testIgnore: /(api|ai)\// },
    {
      name: 'api',
      testMatch: /api\/.*\.spec\.ts/,
      use: { baseURL: process.env.API_BASE_URL ?? 'https://jsonplaceholder.typicode.com' },
    },
  ],
});
