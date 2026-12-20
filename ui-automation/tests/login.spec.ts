import { test, expect } from '../src/fixtures/test';
import { env } from '../src/config/env';
import { LOGGED_OUT_STATE } from '../src/config/constants';
import messages from '../test-data/messages.json';

// Login tests must start without a saved session.
test.use({ storageState: LOGGED_OUT_STATE });

test.describe('Login', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test(
    'TC-LOGIN-01: user can log in with valid credentials',
    {
      tag: ['@smoke', '@regression'],
    },
    async ({ page, loginPage, inventoryPage, username }) => {
      await loginPage.login(username, env.password);

      await expect(page).toHaveURL(inventoryPage.urlPattern);
      await expect(inventoryPage.title).toHaveText(messages.pageTitles.products);
      await expect(inventoryPage.items.first()).toBeVisible();
    },
  );

  test(
    'TC-LOGIN-02: wrong password shows an error',
    { tag: '@regression' },
    async ({ loginPage, username }) => {
      await loginPage.login(username, 'wrong_password');

      await expect(loginPage.errorMessage).toHaveText(messages.login.invalidCredentials);
    },
  );

  test(
    'TC-LOGIN-03: empty username shows an error',
    { tag: '@regression' },
    async ({ loginPage }) => {
      await loginPage.login('', env.password);

      await expect(loginPage.errorMessage).toHaveText(messages.login.usernameRequired);
    },
  );

  test(
    'TC-LOGIN-04: empty password shows an error',
    { tag: '@regression' },
    async ({ loginPage, username }) => {
      await loginPage.login(username, '');

      await expect(loginPage.errorMessage).toHaveText(messages.login.passwordRequired);
    },
  );

  test(
    'TC-LOGIN-05: user can log out',
    { tag: ['@smoke', '@regression'] },
    async ({ page, loginPage, inventoryPage, username }) => {
      await loginPage.login(username, env.password);
      await expect(page).toHaveURL(inventoryPage.urlPattern);

      await inventoryPage.header.logout();

      await expect(page).toHaveURL(loginPage.urlPattern);
      await expect(loginPage.loginButton).toBeVisible();
    },
  );

  test(
    'TC-LOGIN-06: products page cannot be opened without logging in',
    {
      tag: '@regression',
    },
    async ({ page, loginPage, inventoryPage }) => {
      await inventoryPage.goto();

      await expect(page).toHaveURL(loginPage.urlPattern);
      await expect(loginPage.errorMessage).toHaveText(messages.login.notLoggedIn);
    },
  );
});
