import { test, expect } from '../src/fixtures/test';
import type { SortOption } from '../src/pages/InventoryPage';
import products from '../test-data/products.json';
import messages from '../test-data/messages.json';

const allProducts = Object.values(products);

test.describe('Products', () => {
  test.beforeEach(async ({ inventoryPage }) => {
    await inventoryPage.goto();
  });

  test(
    'TC-PROD-01: all products are listed with name and price',
    {
      tag: ['@smoke', '@regression'],
    },
    async ({ inventoryPage }) => {
      await expect(inventoryPage.title).toHaveText(messages.pageTitles.products);
      await expect(inventoryPage.items).toHaveCount(allProducts.length);

      // Every product from the test data is shown with the right price.
      for (const product of allProducts) {
        const card = inventoryPage.item(product.name);
        await expect(card).toBeVisible();
        await expect(card.getByTestId('inventory-item-price')).toHaveText(`$${product.price}`);
      }
    },
  );

  test(
    'TC-PROD-02: default sort is Name (A to Z)',
    { tag: '@regression' },
    async ({ inventoryPage }) => {
      await expect(inventoryPage.activeSortOption).toHaveText('Name (A to Z)');
      const names = await inventoryPage.getNames();
      expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
    },
  );

  const nameSorts: { option: SortOption; label: string; direction: 1 | -1 }[] = [
    { option: 'az', label: 'Name (A to Z)', direction: 1 },
    { option: 'za', label: 'Name (Z to A)', direction: -1 },
  ];
  for (const { option, label, direction } of nameSorts) {
    test(`TC-PROD-03: sort by ${label}`, { tag: '@regression' }, async ({ inventoryPage }) => {
      await inventoryPage.sortBy(option);

      await expect(inventoryPage.activeSortOption).toHaveText(label);
      const names = await inventoryPage.getNames();
      const expected = [...names].sort((a, b) => direction * a.localeCompare(b));
      expect(names).toEqual(expected);
    });
  }

  const priceSorts: { option: SortOption; label: string; direction: 1 | -1 }[] = [
    { option: 'lohi', label: 'Price (low to high)', direction: 1 },
    { option: 'hilo', label: 'Price (high to low)', direction: -1 },
  ];
  for (const { option, label, direction } of priceSorts) {
    test(`TC-PROD-04: sort by ${label}`, { tag: '@regression' }, async ({ inventoryPage }) => {
      await inventoryPage.sortBy(option);

      await expect(inventoryPage.activeSortOption).toHaveText(label);
      const prices = await inventoryPage.getPrices();
      const expected = [...prices].sort((a, b) => direction * (a - b));
      expect(prices).toEqual(expected);
    });
  }

  test(
    'TC-PROD-05: product details page shows the correct product',
    {
      tag: ['@smoke', '@regression'],
    },
    async ({ page, inventoryPage, productDetailsPage }) => {
      const product = products.backpack;

      await inventoryPage.openProduct(product.name);

      await expect(page).toHaveURL(productDetailsPage.urlPattern);
      await expect(productDetailsPage.name).toHaveText(product.name);
      await expect(productDetailsPage.price).toHaveText(`$${product.price}`);
      await expect(productDetailsPage.description).not.toBeEmpty();
    },
  );

  test(
    'TC-PROD-06: add to cart from product details and go back',
    {
      tag: '@regression',
    },
    async ({ page, inventoryPage, productDetailsPage }) => {
      await inventoryPage.openProduct(products.bikeLight.name);

      await productDetailsPage.addToCartButton.click();
      await expect(productDetailsPage.removeButton).toBeVisible();
      await expect(productDetailsPage.header.cartBadge).toHaveText('1');

      await productDetailsPage.backButton.click();
      await expect(page).toHaveURL(inventoryPage.urlPattern);
      await expect(inventoryPage.removeButton(products.bikeLight.name)).toBeVisible();
    },
  );
});
