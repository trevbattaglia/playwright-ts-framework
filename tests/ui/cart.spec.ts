import { test, expect } from '../../src/fixtures/pageFixtures';
import { Products } from '../../src/data/testData';
import { CartPage } from '../../src/pages/CartPage';

/**
 * Cart Test Suite
 *
 * Validates shopping cart behavior:
 * - Items persist after adding from inventory
 * - Remove items from cart
 * - Continue shopping navigation
 * - Cart state consistency
 */
test.describe('Cart Page', () => {
  test.describe('Cart Contents', () => {
    test('should show added item in cart', async ({
      authenticatedPage,
      page,
    }) => {
      await authenticatedPage.addItemToCartByName(Products.backpack);
      await authenticatedPage.goToCart();

      const cartPage = new CartPage(page);
      await cartPage.expectPageLoaded();
      await cartPage.expectItemInCart(Products.backpack);
      await cartPage.expectCartItemCount(1);
    });

    test('should show multiple added items in cart', async ({
      authenticatedPage,
      page,
    }) => {
      await authenticatedPage.addItemToCartByName(Products.backpack);
      await authenticatedPage.addItemToCartByName(Products.bikeLight);
      await authenticatedPage.addItemToCartByName(Products.fleeceJacket);
      await authenticatedPage.goToCart();

      const cartPage = new CartPage(page);
      await cartPage.expectCartItemCount(3);
      await cartPage.expectItemInCart(Products.backpack);
      await cartPage.expectItemInCart(Products.bikeLight);
      await cartPage.expectItemInCart(Products.fleeceJacket);
    });

    test('should display correct prices in cart', async ({
      authenticatedPage,
      page,
    }) => {
      await authenticatedPage.addItemToCartByName(Products.backpack);
      await authenticatedPage.goToCart();

      const cartPage = new CartPage(page);
      const prices = await cartPage.getCartItemPrices();
      expect(prices.length).toBe(1);
      expect(prices[0]).toContain('$');
    });
  });

  test.describe('Remove Items', () => {
    test('should remove a single item from cart', async ({
      authenticatedPage,
      page,
    }) => {
      await authenticatedPage.addItemToCartByName(Products.backpack);
      await authenticatedPage.addItemToCartByName(Products.bikeLight);
      await authenticatedPage.goToCart();

      const cartPage = new CartPage(page);
      await cartPage.removeItemByName(Products.backpack);
      await cartPage.expectCartItemCount(1);
      await cartPage.expectItemNotInCart(Products.backpack);
      await cartPage.expectItemInCart(Products.bikeLight);
    });

    test('should show empty cart after removing all items', async ({
      authenticatedPage,
      page,
    }) => {
      await authenticatedPage.addItemToCartByName(Products.backpack);
      await authenticatedPage.goToCart();

      const cartPage = new CartPage(page);
      await cartPage.removeItemByName(Products.backpack);
      await cartPage.expectEmptyCart();
    });
  });

  test.describe('Navigation', () => {
    test('should return to inventory when clicking Continue Shopping', async ({
      authenticatedPage,
      page,
    }) => {
      await authenticatedPage.goToCart();
      const cartPage = new CartPage(page);
      await cartPage.continueShopping();
      expect(page.url()).toContain('/inventory.html');
    });

    test('should navigate to checkout', async ({
      authenticatedPage,
      page,
    }) => {
      await authenticatedPage.addItemToCartByName(Products.backpack);
      await authenticatedPage.goToCart();

      const cartPage = new CartPage(page);
      await cartPage.proceedToCheckout();
      expect(page.url()).toContain('/checkout-step-one.html');
    });
  });
});
