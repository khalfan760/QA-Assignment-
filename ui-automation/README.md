# SauceDemo UI Automation (Playwright + TypeScript)

Black-box automated UI tests for [saucedemo.com](https://www.saucedemo.com/) covering login, products, cart and checkout.

**Every user listed on the login page runs the same test suite.** The tests describe the expected behaviour of the site; whatever passes is reported as passed, and whatever fails is reported as failed, per user. Tests run on Chromium by default, and on Firefox and WebKit (Safari engine) as well with one command.

## Tech stack and why

| Choice                      | Reason                                                                                                                                                                    |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Playwright**              | Built-in auto-waiting (no manual sleeps), cross-browser support, parallel runs, and screenshots, video and traces on failure out of the box.                              |
| **TypeScript**              | Type safety catches mistakes in page objects and test data before the tests run.                                                                                          |
| **Page Object Model**       | Locators and page actions live in one place, so a UI change is fixed once, not in every test.                                                                             |
| **Custom fixtures**         | Page objects are given to each test automatically, which keeps tests short and readable.                                                                                  |
| **One project per user**    | Each user from the login page is a Playwright project, so the report shows results per user side by side.                                                                 |
| **Login once per worker**   | Each worker logs in once as its user and reuses the session, instead of logging in through the UI before every test. If login fails, the tests fail with a clear message. |
| **`.env` + JSON test data** | Configuration and data are kept out of the test code.                                                                                                                     |
| **ESLint + Prettier**       | Consistent code style, plus Playwright-specific lint rules (for example, no hard waits).                                                                                  |
| **GitHub Actions**          | Runs lint, type-check and all tests on every push and uploads the HTML report.                                                                                            |

## Project structure

```
ui-automation/
├── src/
│   ├── config/
│   │   ├── env.ts              # Reads and validates .env values (users, browsers)
│   │   └── constants.ts        # Logged-out state, project option types
│   ├── fixtures/
│   │   └── test.ts             # Custom `test`: page objects + login per user
│   ├── pages/                  # Page Object Model
│   │   ├── components/Header.ts
│   │   ├── BasePage.ts
│   │   ├── LoginPage.ts
│   │   ├── InventoryPage.ts
│   │   ├── ProductDetailsPage.ts
│   │   ├── CartPage.ts
│   │   ├── CheckoutInfoPage.ts
│   │   ├── CheckoutOverviewPage.ts
│   │   └── CheckoutCompletePage.ts
│   └── utils/helpers.ts        # Price parsing, money rounding, slugs
├── test-data/                  # products, checkout data, expected messages
├── tests/
│   ├── login.spec.ts
│   ├── products.spec.ts
│   ├── cart.spec.ts
│   └── checkout.spec.ts
├── playwright.config.ts
├── .env.example
└── package.json
```

## Test coverage

| Area         | Tests                                                                                                                                                |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Login**    | Valid login, wrong password, empty username, empty password, logout, products page blocked when logged out                                           |
| **Products** | All products listed with correct prices, default sort, sort A–Z / Z–A / price low–high / high–low, product details page, add to cart from details    |
| **Cart**     | Badge hidden when empty, badge updates on add/remove, items shown in cart, remove inside cart, cart kept after reload, continue shopping             |
| **Checkout** | Full end-to-end purchase, subtotal / 8% tax / total calculation, required-field validation (first name, last name, postal code), cancel on each step |

28 tests per user. Users (set in `.env`): `standard_user`, `locked_out_user`, `problem_user`, `performance_glitch_user`, `error_user`, `visual_user`, which gives 168 tests on Chromium, or 504 on all three browsers.

Tests are tagged so subsets can be run: `@smoke` (critical paths) and `@regression` (everything).

### Reading the results

Expected results (prices, messages, totals) were taken from the site's normal behaviour as seen by `standard_user`. Every other user is tested against the same expectations, so a failure for a user means that user does not get the expected behaviour. Each failed test in the report has a screenshot, a video and a trace showing exactly what happened.

## Setup (Windows)

1. **Install Node.js** (LTS version) from <https://nodejs.org/>. Accept the defaults.
2. **Install Git** from <https://git-scm.com/download/win>. Accept the defaults.
3. Open a **new** terminal (in VS Code: _Terminal → New Terminal_) and check:
   ```bash
   node -v
   git --version
   ```
4. Clone the repository and open the UI project:
   ```bash
   git clone https://github.com/<your-username>/qa-assignment.git
   cd qa-assignment/ui-automation
   ```
5. Install dependencies and browsers:
   ```bash
   npm install
   npx playwright install
   ```
6. Create your `.env` file from the example:
   ```bash
   copy .env.example .env
   ```
   (On Mac/Linux: `cp .env.example .env`)

## Running the tests

| Command                                               | What it does                                          |
| ----------------------------------------------------- | ----------------------------------------------------- |
| `npm test`                                            | All tests, all users, on Chromium                     |
| `npm run test:all-browsers`                           | All tests, all users, on Chromium, Firefox and WebKit |
| `npm run test:standard-user`                          | All tests for `standard_user` only (Chromium)         |
| `npx playwright test --project=chromium-problem_user` | All tests for one user (replace the user name)        |
| `npm run test:headed`                                 | `standard_user` on Chromium with the browser visible  |
| `npm run test:smoke`                                  | Only `@smoke` tests, all users                        |
| `npm run test:regression`                             | Only `@regression` tests, all users                   |
| `npx playwright test tests/cart.spec.ts`              | One spec file                                         |
| `npx playwright test --ui`                            | Playwright UI mode (good for debugging)               |

## Reports

- **HTML report**: after a run, open it with `npm run report`. Use the project filter to see results per user. Failed tests include a screenshot, a video and a trace (click the trace to replay the test step by step).
- **JUnit XML**: `test-results/junit-results.xml`, for CI tools.
- **CI**: each GitHub Actions run uploads the HTML report as a downloadable artifact. The run is marked failed when any test fails.

## Code quality

```bash
npm run lint         # ESLint
npm run typecheck    # TypeScript check
npm run format       # Prettier (auto-fix formatting)
```

## Best practices followed

- **Locators**: `data-test` attributes through `getByTestId` (set via `testIdAttribute` in config), and role-based locators where there is no test id. No XPath or brittle CSS chains.
- **Waits**: only Playwright's auto-waiting and web-first assertions (`toHaveText`, `toBeVisible`, ...). No `waitForTimeout`; a lint rule blocks it.
- **Independent tests**: each test gets a fresh browser context with an empty cart, so tests can run in parallel and in any order.
- **Same tests for every user**: no user-specific expectations in the tests; users are configuration, not code.
- **Assertions**: check what the user sees (page title, URL, messages, badge count, prices), with expected values coming from test data rather than hard-coded in tests.
- **Data-driven tests**: checkout validation and sorting are generated from data arrays.
- **Retries** only on CI; `test.only` is blocked on CI.

## Assumptions

- saucedemo.com is a public demo site; its credentials are public, so `.env.example` contains real values.
- `standard_user` is treated as the reference for expected behaviour (prices, messages, totals).
- Tax rate is 8%, as shown on the checkout overview for `standard_user`.
- Timeouts are the same for every user (actions 10 s, page loads 15 s, assertions 5 s).
