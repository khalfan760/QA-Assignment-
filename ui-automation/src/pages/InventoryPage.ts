import { type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { parsePrice, toSlug } from '../utils/helpers';

export type SortOption = 'az' | 'za' | 'lohi' | 'hilo';

/** Products page (shown right after login). */
export class InventoryPage extends BasePage {
  protected readonly path = '/inventory.html';

  readonly inventoryList: Locator;
  readonly items: Locator;
  readonly itemNames: Locator;
  readonly itemPrices: Locator;
  readonly itemImages: Locator;
  readonly sortDropdown: Locator;
  readonly activeSortOption: Locator;

  constructor(page: Page) {
    super(page);
    this.inventoryList = page.getByTestId('inventory-list');
    this.items = page.getByTestId('inventory-item');
    this.itemNames = page.getByTestId('inventory-item-name');
    this.itemPrices = page.getByTestId('inventory-item-price');
    this.itemImages = this.items.locator('img.inventory_item_img');
    this.sortDropdown = page.getByTestId('product-sort-container');
    this.activeSortOption = page.getByTestId('active-option');
  }

  /** A single product card, found by its visible name. */
  item(productName: string): Locator {
    return this.items.filter({ has: this.page.getByText(productName, { exact: true }) });
  }

  addToCartButton(productName: string): Locator {
    return this.page.getByTestId(`add-to-cart-${toSlug(productName)}`);
  }

  removeButton(productName: string): Locator {
    return this.page.getByTestId(`remove-${toSlug(productName)}`);
  }

  async addToCart(...productNames: string[]): Promise<void> {
    for (const name of productNames) {
      await this.addToCartButton(name).click();
    }
  }

  async removeFromCart(...productNames: string[]): Promise<void> {
    for (const name of productNames) {
      await this.removeButton(name).click();
    }
  }

  async sortBy(option: SortOption): Promise<void> {
    await this.sortDropdown.selectOption(option);
  }

  async openProduct(productName: string): Promise<void> {
    await this.itemNames.getByText(productName, { exact: true }).click();
  }

  async getNames(): Promise<string[]> {
    return this.itemNames.allInnerTexts();
  }

  async getPrices(): Promise<number[]> {
    const texts = await this.itemPrices.allInnerTexts();
    return texts.map(parsePrice);
  }
}
