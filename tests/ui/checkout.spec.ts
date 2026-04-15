import { test, expect } from '../../src/fixtures/pageFixtures';
import { Page } from '@playwright/test';
import { Products, CheckoutData, ErrorMessages } from '../../src/data/testData';
import { CartPage } from '../../src/pages/CartPage';
import { CheckoutPage } from '../../src/pages/CheckoutPage';
import { InventoryPage } from '../../src/pages/InventoryPage';

/**
 * Checkout Test Suite
 *
 * Validates the full checkout flow:
 * - Form validation (positive + negative)
 * - Order summary accuracy
 * - Price calculation (subtotal + tax = total)
 * - Order completion
 * - E2E happy path (login → add → cart → checkout → confirm)
 */
test.describe('Checkout Flow', () => {
  /** Helper: navigate from inventory to checkout step one */
  async function navigateToCheckout(
    authenticatedPage: InventoryPage,
    page: Page,
    items: string[] = [Products.backpack]
  ): Promise<{ cartPage: CartPage; checkoutPage: CheckoutPage }> {
    for (const item of items) {
      await authenticatedPage.addItemToCartByName(item);
    }
    await authenticatedPage.goToCart();
    const cartPage = new CartPage(page);
    await cartPage.proceedToCheckout();
    const checkoutPage = new CheckoutPage(page);
    return { cartPage, checkoutPage };
  }

  test.describe('Step 1: Customer Information', () => {
    test('should accept valid customer information', async ({
      authenticatedPage,
      page,
    }) => {
      const { checkoutPage } = await navigateToCheckout(
        authenticatedPage,
        page
      );
      await checkoutPage.expectStepOneVisible();
      await checkoutPage.fillAndSubmit(CheckoutData.valid);
      await checkoutPage.expectStepTwoVisible();
    });

    test('should show error when first name is missing', async ({
      authenticatedPage,
      page,
    }) => {
      const { checkoutPage } = await navigateToCheckout(
        authenticatedPage,
        page
      );
      await checkoutPage.fillAndSubmit(CheckoutData.missingFirstName);
      await checkoutPage.expectErrorMessage(ErrorMessages.firstNameRequired);
    });

    test('should show error when last name is missing', async ({
      authenticatedPage,
      page,
    }) => {
      const { checkoutPage } = await navigateToCheckout(
        authenticatedPage,
        page
      );
      await checkoutPage.fillAndSubmit(CheckoutData.missingLastName);
      await checkoutPage.expectErrorMessage(ErrorMessages.lastNameRequired);
    });

    test('should show error when postal code is missing', async ({
      authenticatedPage,
      page,
    }) => {
      const { checkoutPage } = await navigateToCheckout(
        authenticatedPage,
        page
      );
      await checkoutPage.fillAndSubmit(CheckoutData.missingPostalCode);
      await checkoutPage.expectErrorMessage(ErrorMessages.postalCodeRequired);
    });

    test('should return to cart when cancel is clicked', async ({
      authenticatedPage,
      page,
    }) => {
      const { checkoutPage } = await navigateToCheckout(
        authenticatedPage,
        page
      );
      await checkoutPage.cancelCheckout();
      expect(page.url()).toContain('/cart.html');
    });
  });

  test.describe('Step 2: Order Summary', () => {
    test('should display correct item count in summary', async ({
      authenticatedPage,
      page,
    }) => {
      const { checkoutPage } = await navigateToCheckout(
        authenticatedPage,
        page,
        [Products.backpack, Products.bikeLight]
      );
      await checkoutPage.fillAndSubmit(CheckoutData.valid);
      const count = await checkoutPage.getSummaryItemCount();
      expect(count).toBe(2);
    });

    test('should calculate total as subtotal + tax', async ({
      authenticatedPage,
      page,
    }) => {
      const { checkoutPage } = await navigateToCheckout(
        authenticatedPage,
        page,
        [Products.backpack, Products.onesie]
      );
      await checkoutPage.fillAndSubmit(CheckoutData.valid);
      await checkoutPage.expectTotalMatchesSubtotalPlusTax();
    });
  });

  test.describe('Order Completion', () => {
    test('should complete order successfully', async ({
      authenticatedPage,
      page,
    }) => {
      const { checkoutPage } = await navigateToCheckout(
        authenticatedPage,
        page
      );
      await checkoutPage.fillAndSubmit(CheckoutData.valid);
      await checkoutPage.finishOrder();
      await checkoutPage.expectOrderComplete();
    });

    test('should navigate back to products after order completion', async ({
      authenticatedPage,
      page,
    }) => {
      const { checkoutPage } = await navigateToCheckout(
        authenticatedPage,
        page
      );
      await checkoutPage.fillAndSubmit(CheckoutData.valid);
      await checkoutPage.finishOrder();
      await checkoutPage.expectOrderComplete();
      await checkoutPage.backToProducts();
      expect(page.url()).toContain('/inventory.html');
    });
  });

  test.describe('End-to-End Happy Path', () => {
    test('should complete full purchase flow from login to confirmation', async ({
      authenticatedPage,
      page,
    }) => {
      // Add items
      await authenticatedPage.addItemToCartByName(Products.backpack);
      await authenticatedPage.addItemToCartByName(Products.fleeceJacket);
      await authenticatedPage.expectCartBadgeCount(2);

      // Go to cart and verify
      await authenticatedPage.goToCart();
      const cartPage = new CartPage(page);
      await cartPage.expectCartItemCount(2);
      await cartPage.expectItemInCart(Products.backpack);
      await cartPage.expectItemInCart(Products.fleeceJacket);

      // Proceed to checkout
      await cartPage.proceedToCheckout();
      const checkoutPage = new CheckoutPage(page);
      await checkoutPage.expectStepOneVisible();

      // Fill customer info
      await checkoutPage.fillAndSubmit(CheckoutData.valid);
      await checkoutPage.expectStepTwoVisible();

      // Verify totals
      await checkoutPage.expectTotalMatchesSubtotalPlusTax();

      // Complete order
      await checkoutPage.finishOrder();
      await checkoutPage.expectOrderComplete();
    });
  });
});
