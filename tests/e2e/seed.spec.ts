import { test, expect } from '../../fixtures';

// Seed for the Playwright Test Agents (planner, generator and healer).
// The agents run this test to prepare the environment (database reset + saved session from the
// setup project) and use it as the style reference for generated tests: fixtures and Page Objects.
test.describe('Seed', () => {
  test('seed', async ({ transactionFeed, sideNav }) => {
    await transactionFeed.goto();
    await expect(sideNav.username).toBeVisible();
  });
});
