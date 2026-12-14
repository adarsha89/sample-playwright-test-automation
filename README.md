# sample-playwright-test-automation

A sample Playwright + TypeScript framework for UI and API tests. The ShopFlow demo store
(`projects/agentic-test-automation/target_app` in learn-building-python-framework) is the example
app. It uses the same framework as `playwright-test-automation`.

`tests/ui/shopflow/login.spec.ts` is a **sample testcase** (tag `@sample`): copy its structure for
new specs. `tests/api/example.spec.ts` is the same for API tests.

## Layout

| Folder                     | What it holds                                                                                                          |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `config/env.ts`            | The only place that reads `process.env` (zod-validated).                                                               |
| `pages/`                   | Page objects. Every page object extends `BasePage` (`pages/base.page.ts`); ShopFlow pages live in `pages/shopflow/`.   |
| `fixtures/index.ts`        | All custom fixtures, declared once. Specs import `test` and `expect` from here, never from `@playwright/test`.         |
| `fixtures/shared-browser/` | Execution model: one shared browser server per engine, started by `setup_<engine>` and stopped by `teardown_<engine>`. |
| `api/clients/`             | Typed API clients. Each resource client extends `BaseClient`.                                                          |
| `api/helpers/`             | API auth, request building and response/schema assertions.                                                             |
| `data/builders/`           | Faker-backed test data builders.                                                                                       |
| `data/framework/`          | Static data for the framework's own tests.                                                                             |
| `data/shopflow/`           | Test data. Credentials come from the environment.                                                                      |
| `tests/ui/shopflow/`       | ShopFlow UI specs (`*.spec.ts`).                                                                                       |
| `tests/ui/framework/`      | Tests of the framework itself: shared browser, isolation, fixtures (`@framework`).                                     |
| `tests/api/`               | API specs. Run only when `API_BASE_URL` is set.                                                                        |
| `tests/setup/`             | Shared-browser setup and teardown projects.                                                                            |
| `utils/`                   | Cross-cutting helpers: logger, URL joining, network assertions, browser state, mutation testing.                       |

## Fixtures

| Fixture             | What it gives a test                                                         |
| ------------------- | ---------------------------------------------------------------------------- |
| `testData`          | New Faker data for every test: `testData.user`, `testData.loginCredentials`. |
| `authenticatedPage` | A page already logged into ShopFlow, on the products page.                   |
| `exampleClient`     | Typed API client for the sample "users" resource, with auth.                 |
| `authToken`         | API token, fetched once per worker.                                          |

```ts
test('rejects unknown users', { tag: ['@p1', '@login-unknown-user'] }, async ({ page, testData }) => {
  const loginPage = new LoginPage(page);
  await loginPage.open();
  await loginPage.login(testData.loginCredentials.username, testData.loginCredentials.password);
  await expect(loginPage.errorMessage).toBeVisible();
});
```

API tests are optional. Set `API_BASE_URL`, `API_AUTH_USERNAME` and `API_AUTH_PASSWORD` to add the
`api` project; without them the suite is UI-only.

## Conventions

- `@sample` marks example testcases, not product coverage.
- Tags: one priority tag (`@p0`..`@p3`), `@smoke`/`@regression` for suites, a kebab-case tag per scenario, and `@mutation-target` for tests that mutation runs check.
- Locators use accessible names (`getByRole`, `getByLabel`), not CSS.
- File names: `<name>.page.ts`, `<feature>.spec.ts`, `<name>.data.ts`.

## Run

```bash
npm ci
npx playwright install
cp .env.example .env   # then set SHOPFLOW_PASSWORD
npm test               # needs ShopFlow running at BASE_URL
npx playwright test --grep @sample      # only the sample testcases
npx playwright test --grep @framework   # only the framework's own tests
npm run typecheck && npm run lint && npm run format:check
```

## CI

The `Jenkinsfile` runs lint, typecheck and format checks, then the tests (with optional sharding).
Keep its image tag equal to the `@playwright/test` version in `package-lock.json`. It needs two
Jenkins secret-text credentials: `shopflow-base-url` and `shopflow-password`.
