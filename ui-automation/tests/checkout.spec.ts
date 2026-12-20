import { test, expect } from '../src/fixtures/test';
import { roundMoney } from '../src/utils/helpers';
import products from '../test-data/products.json';
import checkout from '../test-data/checkout.json';
import messages from '../test-data/messages.json';

const { backpack, boltTShirt, fleeceJacket } = products;
const cartProducts = [backpack, boltTShirt, fleeceJacket];

test.describe('Checkout', () => {
  // Every checkout test starts with items in the cart and opens the cart page.
  test.beforeEach(async ({ inventoryPage }) => {
    await inventoryPage.goto();
    await inventoryPage.addToCart(...cartProducts.map((p) => p.name));
    await inventoryPage.header.openCart();
  });

  test(
    'TC-CHK-01: user can complete a purchase end to end',
    {
      tag: ['@smoke', '@regression'],
    },
    async ({
      page,
      cartPage,
      checkoutInfoPage,
      checkoutOverviewPage,
      checkoutCompletePage,
      inventoryPage,
    }) => {
      await cartPage.checkout();
      await expect(page).toHaveURL(checkoutInfoPage.urlPattern);
      await expect(checkoutInfoPage.title).toHaveText(messages.pageTitles.checkoutInfo);

      await checkoutInfoPage.submit(checkout.validCustomer);
      await expect(page).toHaveURL(checkoutOverviewPage.urlPattern);
      await expect(checkoutOverviewPage.title).toHaveText(messages.pageTitles.checkoutOverview);
      await expect(checkoutOverviewPage.itemNames).toHaveText(cartProducts.map((p) => p.name));
      await expect(checkoutOverviewPage.paymentInfo).toHaveText(messages.checkout.paymentInfo);
      await expect(checkoutOverviewPage.shippingInfo).toHaveText(messages.checkout.shippingInfo);

      await checkoutOverviewPage.finishButton.click();
      await expect(page).toHaveURL(checkoutCompletePage.urlPattern);
      await expect(checkoutCompletePage.completeHeader).toHaveText(
        messages.checkout.completeHeader,
      );
      // After the order, the cart is empty.
      await expect(checkoutCompletePage.header.cartBadge).toBeHidden();

      await checkoutCompletePage.backHomeButton.click();
      await expect(page).toHaveURL(inventoryPage.urlPattern);
    },
  );

  test(
    'TC-CHK-02: item total, tax and total are calculated correctly',
    {
      tag: ['@smoke', '@regression'],
    },
    async ({ cartPage, checkoutInfoPage, checkoutOverviewPage }) => {
      await cartPage.checkout();
      await checkoutInfoPage.submit(checkout.validCustomer);

      const expectedSubtotal = roundMoney(cartProducts.reduce((sum, p) => sum + p.price, 0));
      const expectedTax = roundMoney(expectedSubtotal * checkout.taxRate);
      const expectedTotal = roundMoney(expectedSubtotal + expectedTax);

      // Item prices on the overview match the test data.
      expect(await checkoutOverviewPage.getItemPrices()).toEqual(cartProducts.map((p) => p.price));
      expect(await checkoutOverviewPage.getSubtotal()).toBe(expectedSubtotal);
      expect(await checkoutOverviewPage.getTax()).toBe(expectedTax);
      expect(await checkoutOverviewPage.getTotal()).toBe(expectedTotal);
    },
  );

  for (const { case: field, customer, error } of checkout.missingFieldCases) {
    test(
      `TC-CHK-03: missing ${field} shows a validation error`,
      {
        tag: '@regression',
      },
      async ({ page, cartPage, checkoutInfoPage }) => {
        await cartPage.checkout();

        await checkoutInfoPage.submit(customer);

        await expect(checkoutInfoPage.errorMessage).toHaveText(error);
        await expect(page).toHaveURL(checkoutInfoPage.urlPattern);
      },
    );
  }

  test(
    'TC-CHK-04: cancel on "Your Information" returns to the cart',
    {
      tag: '@regression',
    },
    async ({ page, cartPage, checkoutInfoPage }) => {
      await cartPage.checkout();

      await checkoutInfoPage.cancelButton.click();

      await expect(page).toHaveURL(cartPage.urlPattern);
      await expect(cartPage.itemNames).toHaveCount(cartProducts.length);
    },
  );

  test(
    'TC-CHK-05: cancel on "Overview" returns to products and keeps the cart',
    {
      tag: '@regression',
    },
    async ({ page, cartPage, checkoutInfoPage, checkoutOverviewPage, inventoryPage }) => {
      await cartPage.checkout();
      await checkoutInfoPage.submit(checkout.validCustomer);

      await checkoutOverviewPage.cancelButton.click();

      await expect(page).toHaveURL(inventoryPage.urlPattern);
      await expect(inventoryPage.header.cartBadge).toHaveText(String(cartProducts.length));
    },
  );
});
