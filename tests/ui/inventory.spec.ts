import { test, expect } from '../../src/fixtures/pageFixtures';
import { Products } from '../../src/data/testData';

/**
 * Inventory / Product Listing Test Suite
 *
 * Validates product browsing functionality:
 * - Product display and count
 * - Sorting (name A-Z, Z-A, price low-high, high-low)
 * - Add/remove items from cart
 * - Cart badge behavior
 * - Navigation to product details
 */
test.describe('Inventory Page', () => {
  test.describe('Product Display', () => {
    test('should display 6 inventory items', async ({ authenticatedPage }) => {
      const count = await authenticatedPage.getItemCount();
      expect(count).toBe(6);
    });

    test('should display correct product names', async ({
      authenticatedPage,
    }) => {
      const names = await authenticatedPage.getAllItemNames();
      expect(names).toContain(Products.backpack);
      expect(names).toContain(Products.bikeLight);
      expect(names).toContain(Products.boltTShirt);
      expect(names).toContain(Products.fleeceJacket);
      expect(names).toContain(Products.onesie);
      expect(names).toContain(Products.allTheThings);
    });

    test('should have valid prices for all items', async ({
      authenticatedPage,
    }) => {
      const prices = await authenticatedPage.getAllItemPrices();
      prices.forEach((price) => {
        expect(price).toBeGreaterThan(0);
      });
    });
  });

  test.describe('Sorting', () => {
    test('should sort products by name A to Z', async ({
      authenticatedPage,
    }) => {
      await authenticatedPage.sortBy('az');
      await authenticatedPage.expectItemsSortedByNameAsc();
    });

    test('should sort products by name Z to A', async ({
      authenticatedPage,
    }) => {
      await authenticatedPage.sortBy('za');
      await authenticatedPage.expectItemsSortedByNameDesc();
    });

    test('should sort products by price low to high', async ({
      authenticatedPage,
    }) => {
      await authenticatedPage.sortBy('lohi');
      await authenticatedPage.expectItemsSortedByPriceLowToHigh();
    });

    test('should sort products by price high to low', async ({
      authenticatedPage,
    }) => {
      await authenticatedPage.sortBy('hilo');
      await authenticatedPage.expectItemsSortedByPriceHighToLow();
    });
  });

  test.describe('Cart Operations', () => {
    test('should add a single item to cart and show badge', async ({
      authenticatedPage,
    }) => {
      await authenticatedPage.addItemToCartByName(Products.backpack);
      await authenticatedPage.expectCartBadgeCount(1);
    });

    test('should add multiple items to cart', async ({
      authenticatedPage,
    }) => {
      await authenticatedPage.addItemToCartByName(Products.backpack);
      await authenticatedPage.addItemToCartByName(Products.bikeLight);
      await authenticatedPage.addItemToCartByName(Products.onesie);
      await authenticatedPage.expectCartBadgeCount(3);
    });

    test('should remove item from cart and update badge', async ({
      authenticatedPage,
    }) => {
      await authenticatedPage.addItemToCartByName(Products.backpack);
      await authenticatedPage.addItemToCartByName(Products.bikeLight);
      await authenticatedPage.expectCartBadgeCount(2);

      await authenticatedPage.removeItemFromCartByName(Products.backpack);
      await authenticatedPage.expectCartBadgeCount(1);
    });

    test('should hide badge when cart is empty', async ({
      authenticatedPage,
    }) => {
      await authenticatedPage.addItemToCartByName(Products.backpack);
      await authenticatedPage.expectCartBadgeCount(1);

      await authenticatedPage.removeItemFromCartByName(Products.backpack);
      await authenticatedPage.expectCartBadgeCount(0);
    });

    test('should navigate to cart page', async ({ authenticatedPage }) => {
      await authenticatedPage.addItemToCartByName(Products.backpack);
      await authenticatedPage.goToCart();
      expect(authenticatedPage.currentURL).toContain('/cart.html');
    });
  });

  test.describe('Product Details', () => {
    test('should navigate to product detail page on click', async ({
      authenticatedPage,
      page,
    }) => {
      await authenticatedPage.clickProductByName(Products.backpack);
      expect(page.url()).toContain('/inventory-item.html');
    });
  });
});
