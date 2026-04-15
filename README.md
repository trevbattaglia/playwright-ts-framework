# Playwright + TypeScript Test Automation Framework

[![Playwright Tests](https://github.com/trevbattaglia/playwright-ts-framework/actions/workflows/playwright.yml/badge.svg)](https://github.com/trevbattaglia/playwright-ts-framework/actions/workflows/playwright.yml)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.5-blue.svg)](https://www.typescriptlang.org/)
[![Playwright](https://img.shields.io/badge/Playwright-1.45-green.svg)](https://playwright.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

A production-ready test automation framework built with **Playwright** and **TypeScript**, demonstrating industry best practices for UI and API testing. Tests run against the [Sauce Labs Demo App](https://www.saucedemo.com/) and [JSONPlaceholder API](https://jsonplaceholder.typicode.com/).

---

## Architecture

```
playwright-ts-framework/
├── src/
│   ├── pages/              # Page Object Model classes
│   │   ├── BasePage.ts     # Abstract base with shared utilities
│   │   ├── LoginPage.ts    # Login screen interactions
│   │   ├── InventoryPage.ts# Product listing & sorting
│   │   ├── CartPage.ts     # Shopping cart management
│   │   └── CheckoutPage.ts # Two-step checkout flow
│   ├── fixtures/           # Custom Playwright test fixtures
│   │   └── pageFixtures.ts # Pre-initialized page objects & auth
│   ├── helpers/            # Reusable utilities
│   │   └── apiHelper.ts    # API client with schema validation
│   └── data/               # Test data & constants
│       └── testData.ts     # Centralized test data
├── tests/
│   ├── ui/                 # UI test suites
│   │   ├── login.spec.ts   # Authentication flows (9 tests)
│   │   ├── inventory.spec.ts# Product listing & sorting (11 tests)
│   │   ├── cart.spec.ts    # Cart operations (7 tests)
│   │   └── checkout.spec.ts# Checkout & E2E flow (9 tests)
│   └── api/                # API test suites
│       └── jsonplaceholder.spec.ts  # REST API + schema validation (14 tests)
├── .github/workflows/
│   └── playwright.yml      # CI pipeline with parallel execution
├── playwright.config.ts    # Multi-browser config with reporting
├── tsconfig.json
└── package.json
```

## Key Features

**Framework Design**
- **Page Object Model** — Clean separation between test logic and page interactions, with an abstract `BasePage` class
- **Custom Fixtures** — Pre-authenticated test contexts and auto-initialized page objects via Playwright's fixture system
- **Centralized Test Data** — Single source of truth for credentials, products, and expected messages
- **Type Safety** — Full TypeScript with strict mode, interfaces, and typed helpers

**Test Coverage**
- **36 UI tests** covering login, inventory, cart, and checkout flows
- **14 API tests** with CRUD operations, schema validation, and performance checks
- **Positive & negative** test cases, boundary conditions, and edge cases
- **Data-driven tests** using parameterized patterns
- **End-to-end happy path** from login through order confirmation

**Infrastructure**
- **Multi-browser** execution (Chromium, Firefox, WebKit, Mobile Chrome)
- **GitHub Actions CI** with parallel UI/API test jobs
- **HTML reporting** with automatic artifact upload
- **Screenshot & video** capture on test failure
- **Trace collection** on first retry for debugging
- **Configurable retries** (2x on CI for flaky resilience)

## Getting Started

### Prerequisites

- Node.js 18+ (recommended: 20 LTS)
- npm 9+

### Installation

```bash
# Clone the repository
git clone https://github.com/trevbattaglia/playwright-ts-framework.git
cd playwright-ts-framework

# Install dependencies
npm install

# Install Playwright browsers
npx playwright install --with-deps
```

### Running Tests

```bash
# Run all tests
npm test

# Run only UI tests
npm run test:ui

# Run only API tests
npm run test:api

# Run in headed mode (watch the browser)
npm run test:headed

# Run with Playwright debugger
npm run test:debug

# Run on a specific browser
npm run test:chromium
npm run test:firefox
npm run test:webkit

# View the HTML report
npm run report
```

### Environment Configuration

Copy `.env.example` to `.env` for local overrides:

```bash
cp .env.example .env
```

The framework uses `https://www.saucedemo.com` by default. Override with the `BASE_URL` environment variable:

```bash
BASE_URL=https://your-staging-env.com npm test
```

## Design Decisions

**Why Page Object Model?**
Each page class encapsulates selectors and actions in one place. When the UI changes, you update a single file — not every test that touches that page. The `BasePage` abstract class ensures consistent patterns (navigation, waits, screenshots) across all pages.

**Why Custom Fixtures?**
Playwright fixtures handle setup/teardown lifecycle automatically. The `authenticatedPage` fixture logs in once and hands tests a ready-to-use inventory page — no repeated login boilerplate. This also means authentication changes only need updating in one place.

**Why AJV for API Schema Validation?**
AJV is the industry standard for JSON Schema validation in Node.js. The `ApiHelper` class wraps Playwright's request context with typed methods, response timing, and schema validation — the same patterns used in production API test suites.

**Why Parallel CI Jobs?**
UI and API tests have different dependencies (browsers vs. network). Running them in parallel matrix jobs cuts CI time nearly in half while keeping failure isolation clear.

## CI/CD

The GitHub Actions workflow runs automatically on:
- Push to `main` or `develop`
- Pull requests targeting `main`
- Manual trigger via the Actions tab

Each run produces:
- **HTML test report** (uploaded as artifact, retained 30 days)
- **Test results** with screenshots/videos on failure (retained 14 days)

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/add-visual-tests`)
3. Write tests for your changes
4. Ensure all tests pass (`npm test`)
5. Submit a pull request

## License

MIT — see [LICENSE](LICENSE) for details.
