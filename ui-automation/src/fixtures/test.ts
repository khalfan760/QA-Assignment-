import { test as base, expect, selectors, type BrowserContext } from '@playwright/test';
import { env } from '../config/env';
import type { WorkerOptions } from '../config/constants';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';
import { ProductDetailsPage } from '../pages/ProductDetailsPage';
import { CartPage } from '../pages/CartPage';
import { CheckoutInfoPage } from '../pages/CheckoutInfoPage';
import { CheckoutOverviewPage } from '../pages/CheckoutOverviewPage';
import { CheckoutCompletePage } from '../pages/CheckoutCompletePage';

type StorageState = Awaited<ReturnType<BrowserContext['storageState']>>;

type Pages = {
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
  productDetailsPage: ProductDetailsPage;
  cartPage: CartPage;
  checkoutInfoPage: CheckoutInfoPage;
  checkoutOverviewPage: CheckoutOverviewPage;
  checkoutCompletePage: CheckoutCompletePage;
};

type WorkerFixtures = WorkerOptions & {
  workerStorageState: StorageState;
};

export const test = base.extend<Pages, WorkerFixtures>({
  /** The user for the current project (set in playwright.config.ts). */
  username: ['standard_user', { scope: 'worker', option: true }],

  /**
   * Logs in once per worker as the project's user and keeps the session in memory.
   * Tests then start already logged in, which is faster than logging in every time.
   * If login fails, every test that needs a session fails with a clear message.
   */
  workerStorageState: [
    async ({ browser, username }, use) => {
      selectors.setTestIdAttribute('data-test');
      const context = await browser.newContext({ baseURL: env.baseUrl });
      const page = await context.newPage();
      const loginPage = new LoginPage(page);

      await loginPage.goto();
      await loginPage.login(username, env.password);
      try {
        await page.waitForURL(/inventory\.html/, { timeout: 15_000 });
      } catch {
        const shownError = await loginPage.errorMessage
          .textContent({ timeout: 1_000 })
          .catch(() => null);
        await context.close();
        throw new Error(
          `Login failed for "${username}": ${shownError ?? 'products page did not open'}`,
        );
      }

      const state = await context.storageState();
      await context.close();
      await use(state);
    },
    { scope: 'worker' },
  ],

  // Every test gets a fresh browser context with the logged-in session (empty cart).
  storageState: async ({ workerStorageState }, use) => use(workerStorageState),

  // Page objects, created for each test.
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  inventoryPage: async ({ page }, use) => use(new InventoryPage(page)),
  productDetailsPage: async ({ page }, use) => use(new ProductDetailsPage(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
  checkoutInfoPage: async ({ page }, use) => use(new CheckoutInfoPage(page)),
  checkoutOverviewPage: async ({ page }, use) => use(new CheckoutOverviewPage(page)),
  checkoutCompletePage: async ({ page }, use) => use(new CheckoutCompletePage(page)),
});

export { expect };
