import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * CartPage — Page Object for the shopping cart.
 *
 * Covers:
 * - Viewing cart items
 * - Removing items
 * - Continuing shopping vs. proceeding to checkout
 */
export class CartPage extends BasePage {
  readonly path = '/cart.html';

  // --- Locators ---
  readonly pageTitle: Locator;
  readonly cartItems: Locator;
  readonly continueShoppingButton: Locator;
  readonly checkoutButton: Locator;

  constructor(page: Page) {
    super(page);
    this.pageTitle = page.locator('[data-test="title"]');
    this.cartItems = page.locator('[data-test="inventory-item"]');
    this.continueShoppingButton = page.locator(
      '[data-test="continue-shopping"]'
    );
    this.checkoutButton = page.locator('[data-test="checkout"]');
  }

  // --- Actions ---

  async removeItemByName(itemName: string): Promise<void> {
    const item = this.page.locator('[data-test="inventory-item"]', {
      has: this.page.locator(`text=${itemName}`),
    });
    await item.locator('button:has-text("Remove")').click();
  }

  async continueShopping(): Promise<void> {
    await this.continueShoppingButton.click();
  }

  async proceedToCheckout(): Promise<void> {
    await this.checkoutButton.click();
  }

  // --- Getters ---

  async getCartItemCount(): Promise<number> {
    return this.cartItems.count();
  }

  async getCartItemNames(): Promise<string[]> {
    return this.page
      .locator('[data-test="inventory-item-name"]')
      .allTextContents();
  }

  async getCartItemPrices(): Promise<string[]> {
    return this.page
      .locator('[data-test="inventory-item-price"]')
      .allTextContents();
  }

  // --- Assertions ---

  async expectPageLoaded(): Promise<void> {
    await expect(this.pageTitle).toHaveText('Your Cart');
  }

  async expectItemInCart(itemName: string): Promise<void> {
    const item = this.page.locator('[data-test="inventory-item-name"]', {
      hasText: itemName,
    });
    await expect(item).toBeVisible();
  }

  async expectItemNotInCart(itemName: string): Promise<void> {
    const item = this.page.locator('[data-test="inventory-item-name"]', {
      hasText: itemName,
    });
    await expect(item).not.toBeVisible();
  }

  async expectCartItemCount(count: number): Promise<void> {
    await expect(this.cartItems).toHaveCount(count);
  }

  async expectEmptyCart(): Promise<void> {
    await expect(this.cartItems).toHaveCount(0);
  }
}
