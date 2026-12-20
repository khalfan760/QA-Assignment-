import { test, expect } from '../src/fixtures/test';
import { env } from '../src/config/env';
import { LOGGED_OUT_STATE } from '../src/config/constants';
import checkout from '../test-data/checkout.json';
import products from '../test-data/products.json';

/**
 * saucedemo.com has deliberate bugs for "problem_user".
 * These tests describe the CORRECT behaviour and are marked with test.fail(),
 * which means: "this test is expected to fail because of a known bug".
 * - While the bug exists, the test fails and Playwright reports it as passed (expected).
 * - If the bug is ever fixed, Playwright flags the test so we know to remove test.fail().
 */
test.use({ storageState: LOGGED_OUT_STATE });

test.describe('Known issues: problem_user', { tag: '@known-issue' }, () => {
  test.beforeEach(async ({ page, loginPage, inventoryPage }) => {
    await loginPage.goto();
    await loginPage.login(env.users.problem, env.password);
    await expect(page).toHaveURL(inventoryPage.urlPattern);
  });

  test('BUG-01: every product should have its own image', async ({ inventoryPage }) => {
    test.fail(true, 'Known bug: problem_user sees the same image for every product');

    const sources = await inventoryPage.itemImages.evaluateAll((imgs) =>
      imgs.map((img) => (img as HTMLImageElement).src),
    );
    expect(new Set(sources).size).toBe(sources.length);
  });

  test('BUG-02: sorting by price (low to high) should reorder products', async ({
    inventoryPage,
  }) => {
    test.fail(true, 'Known bug: sorting does not work for problem_user');

    await inventoryPage.sortBy('lohi');

    const prices = await inventoryPage.getPrices();
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });

  test('BUG-03: last name field should accept input on checkout', async ({
    inventoryPage,
    cartPage,
    checkoutInfoPage,
  }) => {
    test.fail(true, 'Known bug: typing in Last Name overwrites First Name for problem_user');

    await inventoryPage.addToCart(products.backpack.name);
    await inventoryPage.header.openCart();
    await cartPage.checkout();

    await checkoutInfoPage.fillInfo(checkout.validCustomer);

    await expect(checkoutInfoPage.lastNameInput).toHaveValue(checkout.validCustomer.lastName, {
      timeout: 2_000,
    });
  });
});
