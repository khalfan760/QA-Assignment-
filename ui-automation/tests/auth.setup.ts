import { test as setup, expect } from '../src/fixtures/test';
import { env } from '../src/config/env';
import { STORAGE_STATE } from '../src/config/constants';

/**
 * Runs once before the browser projects.
 * Logs in through the UI and saves the session (cookies + local storage),
 * so the other tests start already logged in and run faster.
 */
setup('authenticate as standard user', async ({ page, loginPage, inventoryPage }) => {
  await loginPage.goto();
  await loginPage.login(env.users.standard, env.password);
  await expect(page).toHaveURL(inventoryPage.urlPattern);
  await page.context().storageState({ path: STORAGE_STATE });
});
