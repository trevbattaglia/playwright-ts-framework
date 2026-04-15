/**
 * Test Data — Centralized test data for Sauce Labs Demo app.
 *
 * Using a single source of truth for test data keeps tests DRY
 * and makes maintenance easier when the app under test changes.
 */

export const Users = {
  standard: {
    username: 'standard_user',
    password: 'secret_sauce',
  },
  lockedOut: {
    username: 'locked_out_user',
    password: 'secret_sauce',
  },
  problem: {
    username: 'problem_user',
    password: 'secret_sauce',
  },
  performanceGlitch: {
    username: 'performance_glitch_user',
    password: 'secret_sauce',
  },
  error: {
    username: 'error_user',
    password: 'secret_sauce',
  },
  visual: {
    username: 'visual_user',
    password: 'secret_sauce',
  },
  invalid: {
    username: 'invalid_user',
    password: 'wrong_password',
  },
} as const;

export const Products = {
  backpack: 'Sauce Labs Backpack',
  bikeLight: 'Sauce Labs Bike Light',
  boltTShirt: 'Sauce Labs Bolt T-Shirt',
  fleeceJacket: 'Sauce Labs Fleece Jacket',
  onesie: 'Sauce Labs Onesie',
  allTheThings: 'Test.allTheThings() T-Shirt (Red)',
} as const;

export const CheckoutData = {
  valid: {
    firstName: 'John',
    lastName: 'Doe',
    postalCode: '90210',
  },
  anotherValid: {
    firstName: 'Jane',
    lastName: 'Smith',
    postalCode: '10001',
  },
  missingFirstName: {
    firstName: '',
    lastName: 'Doe',
    postalCode: '90210',
  },
  missingLastName: {
    firstName: 'John',
    lastName: '',
    postalCode: '90210',
  },
  missingPostalCode: {
    firstName: 'John',
    lastName: 'Doe',
    postalCode: '',
  },
} as const;

export const ErrorMessages = {
  loginRequired: 'Username is required',
  passwordRequired: 'Password is required',
  invalidCredentials:
    'Username and password do not match any user in this service',
  lockedOut: 'Sorry, this user has been locked out.',
  firstNameRequired: 'Error: First Name is required',
  lastNameRequired: 'Error: Last Name is required',
  postalCodeRequired: 'Error: Postal Code is required',
} as const;

export const SortOptions = {
  nameAscending: 'az',
  nameDescending: 'za',
  priceLowToHigh: 'lohi',
  priceHighToLow: 'hilo',
} as const;
