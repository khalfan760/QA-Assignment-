import { test, expect } from '../src/fixtures/test';
import products from '../test-data/products.json';
import messages from '../test-data/messages.json';

const { backpack, bikeLight, onesie } = products;

test.describe('Cart', () => {
  test.beforeEach(async ({ inventoryPage }) => {
    await inventoryPage.goto();
  });

  test(
    'TC-CART-01: cart badge is hidden when the cart is empty',
    {
      tag: '@regression',
    },
    async ({ inventoryPage }) => {
      await expect(inventoryPage.header.cartBadge).toBeHidden();
    },
  );

  test(
    'TC-CART-02: adding products updates the cart badge',
    {
      tag: ['@smoke', '@regression'],
    },
    async ({ inventoryPage }) => {
      await inventoryPage.addToCart(backpack.name);
      await expect(inventoryPage.header.cartBadge).toHaveText('1');
      await expect(inventoryPage.removeButton(backpack.name)).toBeVisible();

      await inventoryPage.addToCart(bikeLight.name, onesie.name);
      await expect(inventoryPage.header.cartBadge).toHaveText('3');
    },
  );

  test(
    'TC-CART-03: removing a product from the products page updates the badge',
    {
      tag: '@regression',
    },
    async ({ inventoryPage }) => {
      await inventoryPage.addToCart(backpack.name, bikeLight.name);
      await expect(inventoryPage.header.cartBadge).toHaveText('2');

      await inventoryPage.removeFromCart(backpack.name);

      await expect(inventoryPage.header.cartBadge).toHaveText('1');
      await expect(inventoryPage.addToCartButton(backpack.name)).toBeVisible();
    },
  );

  test(
    'TC-CART-04: added products are shown in the cart',
    {
      tag: ['@smoke', '@regression'],
    },
    async ({ page, inventoryPage, cartPage }) => {
      await inventoryPage.addToCart(backpack.name, bikeLight.name);

      await inventoryPage.header.openCart();

      await expect(page).toHaveURL(cartPage.urlPattern);
      await expect(cartPage.title).toHaveText(messages.pageTitles.cart);
      await expect(cartPage.itemNames).toHaveText([backpack.name, bikeLight.name]);
      await expect(cartPage.itemQuantities).toHaveText(['1', '1']);
    },
  );

  test(
    'TC-CART-05: product can be removed inside the cart',
    { tag: '@regression' },
    async ({ inventoryPage, cartPage }) => {
      await inventoryPage.addToCart(backpack.name, bikeLight.name);
      await inventoryPage.header.openCart();

      await cartPage.removeItem(backpack.name);

      await expect(cartPage.itemNames).toHaveText([bikeLight.name]);
      await expect(cartPage.header.cartBadge).toHaveText('1');
    },
  );

  test(
    'TC-CART-06: cart keeps its items after a page reload',
    { tag: '@regression' },
    async ({ page, inventoryPage, cartPage }) => {
      await inventoryPage.addToCart(onesie.name);
      await inventoryPage.header.openCart();

      await page.reload();

      await expect(cartPage.itemNames).toHaveText([onesie.name]);
    },
  );

  test(
    'TC-CART-07: "Continue Shopping" returns to the products page',
    {
      tag: '@regression',
    },
    async ({ page, inventoryPage, cartPage }) => {
      await inventoryPage.header.openCart();

      await cartPage.continueShoppingButton.click();

      await expect(page).toHaveURL(inventoryPage.urlPattern);
    },
  );
});
