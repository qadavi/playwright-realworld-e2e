import { defineConfig, devices } from '@playwright/test';
import { env, STORAGE_STATE } from './utils/env';

export default defineConfig({
  testDir: './tests',
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 1, // the app uses a shared JSON database, so tests run serially
  reporter: [['html', { open: 'never' }], ['list']],
  use: {
    baseURL: env.baseUrl,
    // Independent from the language of the machine running the tests
    locale: 'en-US',
    // The app uses the "data-test" attribute instead of "data-testid"
    testIdAttribute: 'data-test',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    // Resets the database and logs in once; the session is reused by the e2e project
    {
      name: 'setup',
      testMatch: /auth\.setup\.ts/,
    },
    {
      name: 'e2e',
      testDir: './tests/e2e',
      use: { ...devices['Desktop Chrome'], storageState: STORAGE_STATE },
      dependencies: ['setup'],
    },
  ],
});
