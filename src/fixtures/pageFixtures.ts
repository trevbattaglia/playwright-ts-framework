import { test as base } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { Users } from '../data/testData';

/**
 * Custom Test Fixtures
 *
 * Extends Playwright's base test with pre-initialized page objects.
 * This pattern keeps test files clean and ensures consistent setup.
 *
 * Usage in test files:
 *   import { test, expect } from '../fixtures/pageFixtures';
 *   test('my test', async ({ loginPage, inventoryPage }) => { ... });
 */

type PageFixtures = {
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
};

type AuthFixtures = {
  /** Pre-authenticated page — already logged in as standard_user */
  authenticatedPage: InventoryPage;
};

export const test = base.extend<PageFixtures & AuthFixtures>({
  loginPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await loginPage.navigate();
    await use(loginPage);
  },

  inventoryPage: async ({ page }, use) => {
    await use(new InventoryPage(page));
  },

  cartPage: async ({ page }, use) => {
    await use(new CartPage(page));
  },

  checkoutPage: async ({ page }, use) => {
    await use(new CheckoutPage(page));
  },

  authenticatedPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await loginPage.navigate();
    await loginPage.login(Users.standard.username, Users.standard.password);

    const inventoryPage = new InventoryPage(page);
    await inventoryPage.expectPageLoaded();
    await use(inventoryPage);
  },
});

export { expect } from '@playwright/test';
