import { defineConfig, devices } from '@playwright/test';
import { env } from './config/env';
import { sharedBrowserProjects } from './fixtures/shared-browser/projects';

if (process.env.CI && env.MUTATION_ENABLED) {
  throw new Error('MUTATION_ENABLED=true is not allowed in CI. Set it to false or unset it.');
}

// Filter at the UI/API project level so shared-browser setup/teardown projects still run.
const mutationGrep = env.MUTATION_ENABLED ? /@mutation-target/ : undefined;
const uiProjects = [
  { name: 'chromium', testMatch: 'ui/**/*.spec.ts', grep: mutationGrep, use: { ...devices['Desktop Chrome'] } },
  { name: 'firefox', testMatch: 'ui/**/*.spec.ts', grep: mutationGrep, use: { ...devices['Desktop Firefox'] } },
  { name: 'webkit', testMatch: 'ui/**/*.spec.ts', grep: mutationGrep, use: { ...devices['Desktop Safari'] } },
];
// Only when an API is configured: without it the suite is UI-only and needs no API variables.
const apiProjects = env.API_BASE_URL
  ? [{ name: 'api', testMatch: 'api/**/*.spec.ts', grep: mutationGrep, use: { baseURL: env.API_BASE_URL } }]
  : [];

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
  testDir: './tests',
  fullyParallel: true,

  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only (framework-guidelines principle g). */
  retries: process.env.CI ? 1 : 0,
  /* Opt out of parallel tests on CI. */
  workers: process.env.CI ? 2 : undefined,
  /* HTML for local review, JUnit for CI. */
  reporter: [
    ['html', { open: 'never' }],
    ['junit', { outputFile: 'reports/junit-results.xml' }],
  ],
  use: {
    baseURL: env.BASE_URL,
    /* Local runs have no retries, so keep traces for any failure there; on CI, record on the first retry. */
    trace: process.env.CI ? 'on-first-retry' : 'retain-on-failure',
    video: 'retain-on-failure',
    screenshot: 'only-on-failure',
    headless: true,
  },

  /* Mutation runs omit shared-browser lifecycle projects and use per-worker browsers. */
  projects: [...(env.MUTATION_ENABLED ? uiProjects : sharedBrowserProjects(uiProjects)), ...apiProjects],
});
