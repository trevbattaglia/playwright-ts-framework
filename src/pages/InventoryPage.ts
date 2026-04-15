import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export interface InventoryItem {
  name: string;
  description: string;
  price: string;
}

/**
 * InventoryPage — Page Object for the product listing / inventory screen.
 *
 * Covers:
 * - Product listing and sorting
 * - Add/remove items from cart
 * - Cart badge count validation
 * - Navigation to product details
 */
export class InventoryPage extends BasePage {
  readonly path = '/inventory.html';

  // --- Locators ---
  readonly pageTitle: Locator;
  readonly inventoryItems: Locator;
  readonly sortDropdown: Locator;
  readonly cartBadge: Locator;
  readonly cartLink: Locator;
  readonly burgerMenu: Locator;
  readonly logoutLink: Locator;

  constructor(page: Page) {
    super(page);
    this.pageTitle = page.locator('[data-test="title"]');
    this.inventoryItems = page.locator('[data-test="inventory-item"]');
    this.sortDropdown = page.locator('[data-test="product-sort-container"]');
    this.cartBadge = page.locator('[data-test="shopping-cart-badge"]');
    this.cartLink = page.locator('[data-test="shopping-cart-link"]');
    this.burgerMenu = page.locator('#react-burger-menu-btn');
    this.logoutLink = page.locator('[data-test="logout-sidebar-link"]');
  }

  // --- Actions ---

  async addItemToCartByName(itemName: string): Promise<void> {
    const item = this.page.locator('[data-test="inventory-item"]', {
      has: this.page.locator(`text=${itemName}`),
    });
    await item.locator('button:has-text("Add to cart")').click();
  }

  async removeItemFromCartByName(itemName: string): Promise<void> {
    const item = this.page.locator('[data-test="inventory-item"]', {
      has: this.page.locator(`text=${itemName}`),
    });
    await item.locator('button:has-text("Remove")').click();
  }

  async addItemToCartByIndex(index: number): Promise<void> {
    await this.inventoryItems
      .nth(index)
      .locator('button:has-text("Add to cart")')
      .click();
  }

  async sortBy(
    option: 'az' | 'za' | 'lohi' | 'hilo'
  ): Promise<void> {
    await this.sortDropdown.selectOption(option);
  }

  async goToCart(): Promise<void> {
    await this.cartLink.click();
  }

  async logout(): Promise<void> {
    await this.burgerMenu.click();
    await this.logoutLink.waitFor({ state: 'visible' });
    await this.logoutLink.click();
  }

  async clickProductByName(itemName: string): Promise<void> {
    await this.page
      .locator('[data-test="inventory-item-name"]', { hasText: itemName })
      .click();
  }

  // --- Getters ---

  async getItemCount(): Promise<number> {
    return this.inventoryItems.count();
  }

  async getCartBadgeCount(): Promise<number> {
    const isVisible = await this.cartBadge.isVisible();
    if (!isVisible) return 0;
    const text = await this.cartBadge.textContent();
    return parseInt(text || '0', 10);
  }

  async getAllItemNames(): Promise<string[]> {
    return this.page
      .locator('[data-test="inventory-item-name"]')
      .allTextContents();
  }

  async getAllItemPrices(): Promise<number[]> {
    const priceTexts = await this.page
      .locator('[data-test="inventory-item-price"]')
      .allTextContents();
    return priceTexts.map((p) => parseFloat(p.replace('$', '')));
  }

  // --- Assertions ---

  async expectPageLoaded(): Promise<void> {
    await expect(this.pageTitle).toHaveText('Products');
    await expect(this.inventoryItems.first()).toBeVisible();
  }

  async expectCartBadgeCount(count: number): Promise<void> {
    if (count === 0) {
      await expect(this.cartBadge).not.toBeVisible();
    } else {
      await expect(this.cartBadge).toHaveText(String(count));
    }
  }

  async expectItemsSortedByNameAsc(): Promise<void> {
    const names = await this.getAllItemNames();
    const sorted = [...names].sort((a, b) => a.localeCompare(b));
    expect(names).toEqual(sorted);
  }

  async expectItemsSortedByNameDesc(): Promise<void> {
    const names = await this.getAllItemNames();
    const sorted = [...names].sort((a, b) => b.localeCompare(a));
    expect(names).toEqual(sorted);
  }

  async expectItemsSortedByPriceLowToHigh(): Promise<void> {
    const prices = await this.getAllItemPrices();
    const sorted = [...prices].sort((a, b) => a - b);
    expect(prices).toEqual(sorted);
  }

  async expectItemsSortedByPriceHighToLow(): Promise<void> {
    const prices = await this.getAllItemPrices();
    const sorted = [...prices].sort((a, b) => b - a);
    expect(prices).toEqual(sorted);
  }
}
