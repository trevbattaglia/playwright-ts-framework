import { Page, Locator } from '@playwright/test';

/**
 * BasePage — Abstract base class for all Page Objects.
 *
 * Encapsulates common navigation, wait, and interaction patterns
 * so individual page classes stay focused on their own selectors and flows.
 */
export abstract class BasePage {
  constructor(protected readonly page: Page) {}

  /** Every page subclass must declare its expected URL path */
  abstract readonly path: string;

  /** Navigate directly to this page */
  async navigate(): Promise<void> {
    await this.page.goto(this.path);
  }

  /** Wait for a specific element to be visible */
  async waitForElement(locator: Locator, timeout = 5_000): Promise<void> {
    await locator.waitFor({ state: 'visible', timeout });
  }

  /** Get the current page URL */
  get currentURL(): string {
    return this.page.url();
  }

  /** Get page title */
  async getTitle(): Promise<string> {
    return this.page.title();
  }

  /** Take a screenshot with a descriptive name */
  async takeScreenshot(name: string): Promise<Buffer> {
    return this.page.screenshot({
      path: `test-results/screenshots/${name}.png`,
      fullPage: true,
    });
  }

  /** Wait for navigation to complete */
  async waitForNavigation(): Promise<void> {
    await this.page.waitForLoadState('networkidle');
  }
}
