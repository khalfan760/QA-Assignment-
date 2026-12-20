import { type Locator, type Page } from '@playwright/test';
import { Header } from './components/Header';

/**
 * Parent class for all page objects.
 * Holds what every page shares: the Playwright page, the page title and the header.
 */
export abstract class BasePage {
  readonly header: Header;
  readonly title: Locator;

  /** Path of the page relative to baseURL, e.g. "/inventory.html". */
  protected abstract readonly path: string;

  constructor(protected readonly page: Page) {
    this.header = new Header(page);
    this.title = page.getByTestId('title');
  }

  async goto(): Promise<void> {
    await this.page.goto(this.path);
  }

  /** URL pattern that identifies this page, used in assertions. */
  get urlPattern(): RegExp {
    return new RegExp(`${this.path.replace('.', '\\.')}$`);
  }
}
