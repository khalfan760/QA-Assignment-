import { defineConfig, devices, type Project } from '@playwright/test';
import { env } from './src/config/env';
import type { WorkerOptions } from './src/config/constants';

/**
 * Playwright configuration.
 * Docs: https://playwright.dev/docs/test-configuration
 *
 * One project is created for every browser x user combination,
 * e.g. "chromium-standard_user", "chromium-problem_user".
 * Every user runs the same test suite; results are reported per project.
 */
const browserDevices: Record<string, Project['use']> = {
  chromium: devices['Desktop Chrome'],
  firefox: devices['Desktop Firefox'],
  webkit: devices['Desktop Safari'],
};

for (const browser of env.browsers) {
  if (!browserDevices[browser]) {
    throw new Error(`Unknown browser "${browser}". Use chromium, firefox or webkit.`);
  }
}

export default defineConfig<object, WorkerOptions>({
  testDir: './tests',
  fullyParallel: true,
  // Fail the CI build if test.only is left in the code by mistake.
  forbidOnly: !!process.env.CI,
  // Retry only on CI, where network flakiness is more likely.
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : undefined,
  timeout: 30_000,
  expect: { timeout: 5_000 },

  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
    ['junit', { outputFile: 'test-results/junit-results.xml' }],
  ],

  use: {
    baseURL: env.baseUrl,
    // saucedemo.com uses the `data-test` attribute on its elements.
    testIdAttribute: 'data-test',
    actionTimeout: 10_000,
    navigationTimeout: 15_000,
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'retain-on-failure',
  },

  projects: env.browsers.flatMap((browser) =>
    env.users.map((username) => ({
      name: `${browser}-${username}`,
      use: { ...browserDevices[browser], username },
    })),
  ),
});
