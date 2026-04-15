import { test, expect } from '../../src/fixtures/pageFixtures';
import { Users, ErrorMessages } from '../../src/data/testData';

/**
 * Login Test Suite
 *
 * Validates authentication flows for the Sauce Labs Demo app:
 * - Successful login with valid credentials
 * - Error handling for invalid inputs
 * - Edge cases (locked-out user, empty fields)
 * - UI state after login/logout
 */
test.describe('Login Page', () => {
  test.describe('Successful Login', () => {
    test('should login with standard user credentials', async ({
      loginPage,
      inventoryPage,
    }) => {
      await loginPage.login(
        Users.standard.username,
        Users.standard.password
      );
      await inventoryPage.expectPageLoaded();
      expect(loginPage.currentURL).toContain('/inventory.html');
    });

    test('should login with performance glitch user', async ({
      loginPage,
      inventoryPage,
    }) => {
      await loginPage.login(
        Users.performanceGlitch.username,
        Users.performanceGlitch.password
      );
      await inventoryPage.expectPageLoaded();
    });
  });

  test.describe('Failed Login', () => {
    test('should show error for invalid credentials', async ({
      loginPage,
    }) => {
      await loginPage.login(
        Users.invalid.username,
        Users.invalid.password
      );
      await loginPage.expectErrorMessage(ErrorMessages.invalidCredentials);
    });

    test('should show error for locked out user', async ({ loginPage }) => {
      await loginPage.login(
        Users.lockedOut.username,
        Users.lockedOut.password
      );
      await loginPage.expectErrorMessage(ErrorMessages.lockedOut);
    });

    test('should show error when username is empty', async ({
      loginPage,
    }) => {
      await loginPage.login('', Users.standard.password);
      await loginPage.expectErrorMessage(ErrorMessages.loginRequired);
    });

    test('should show error when password is empty', async ({
      loginPage,
    }) => {
      await loginPage.login(Users.standard.username, '');
      await loginPage.expectErrorMessage(ErrorMessages.passwordRequired);
    });

    test('should show error when both fields are empty', async ({
      loginPage,
    }) => {
      await loginPage.login('', '');
      await loginPage.expectErrorMessage(ErrorMessages.loginRequired);
    });
  });

  test.describe('Login Page UI', () => {
    test('should display all login form elements', async ({ loginPage }) => {
      await loginPage.expectLoginPageVisible();
    });

    test('should clear error message when X button is clicked', async ({
      loginPage,
    }) => {
      await loginPage.login('', '');
      await loginPage.expectErrorMessage(ErrorMessages.loginRequired);
      await loginPage.clearErrorMessage();
      await loginPage.expectNoErrorMessage();
    });
  });

  test.describe('Logout', () => {
    test('should redirect to login page after logout', async ({
      authenticatedPage,
      loginPage,
      page,
    }) => {
      await authenticatedPage.logout();
      await loginPage.expectLoginPageVisible();
      expect(page.url()).toBe('https://www.saucedemo.com/');
    });
  });
});
