import { test as setup, expect } from '../../fixtures';
import { resetDatabase } from '../../utils/api';
import { env, STORAGE_STATE } from '../../utils/env';

// Resets the database to the seed and logs in once; the session is reused by the e2e project
setup('authenticate', async ({ page, request, loginPage, sideNav }) => {
  await resetDatabase(request);

  await loginPage.goto();
  await loginPage.login(env.username, env.password);

  await expect(page).toHaveURL('/');
  await expect(sideNav.username).toContainText(env.username);

  await page.context().storageState({ path: STORAGE_STATE });
});
