# sample-playwright-test-automation

A sample Playwright + TypeScript framework for UI and API tests. The framework is general; the
sample testcase in it was written for the **ShopFlow** application, a demo web shop. It uses the
same framework as `playwright-test-automation`.

## Sample testcase

`tests/ui/shopflow/login.spec.ts` (tag `@sample`) was written for the ShopFlow application. It logs
in with valid credentials and checks that the products page opens. It shows how a spec uses page
objects, users from the environment, tags and the mutation check: copy its structure for new specs.

ShopFlow lives in `projects/agentic-test-automation/target_app` of learn-building-python-framework
and must be running at `BASE_URL` for this test to pass.

`tests/api/example.spec.ts` is also tagged `@sample`, but is not for ShopFlow: it shows the API
layer against a generic `/users` resource.

### Use it for your own application

Replace the ShopFlow-specific parts:

- `tests/ui/shopflow/`, `pages/shopflow/` and `data/shopflow/`: your specs, page objects and users.
- `SHOPFLOW_USERNAME` and `SHOPFLOW_PASSWORD` in `config/env.ts`, `.env.example` and the `Jenkinsfile`.
- The `authenticatedPage` fixture in `fixtures/index.ts`, and its test in
  `tests/ui/framework/fixtures.spec.ts`: your login flow.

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
| `data/shopflow/`           | ShopFlow test users. Credentials come from the environment.                                                            |
| `tests/ui/shopflow/`       | The sample testcase, written for ShopFlow.                                                                             |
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

- `@sample` marks example testcases (the UI one is for ShopFlow), not product coverage.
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
npx playwright test --grep @framework   # only the framework's own tests (one logs into ShopFlow)
npm run typecheck && npm run lint && npm run format:check
```

## CI

The `Jenkinsfile` runs lint, typecheck and format checks, then the tests (with optional sharding).
Keep its image tag equal to the `@playwright/test` version in `package-lock.json`. It needs two
Jenkins secret-text credentials: `shopflow-base-url` and `shopflow-password`.
