# test-shopflow-playwright

Playwright + TypeScript UI tests for the ShopFlow demo store
(`projects/agentic-test-automation/target_app` in learn-building-python-framework).
It uses the same framework as `playwright-test-automation`, cut down to the login flow.

## Layout

| Folder                     | What it holds                                                                                                          |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `config/env.ts`            | The only place that reads `process.env` (zod-validated).                                                               |
| `pages/`                   | Page objects. Every page object extends `BasePage` (`pages/base.page.ts`); ShopFlow pages live in `pages/shopflow/`.   |
| `fixtures/index.ts`        | All custom fixtures, declared once. Specs import `test` and `expect` from here, never from `@playwright/test`.         |
| `fixtures/shared-browser/` | Execution model: one shared browser server per engine, started by `setup_<engine>` and stopped by `teardown_<engine>`. |
| `data/shopflow/`           | Test data. Credentials come from the environment.                                                                      |
| `tests/ui/shopflow/`       | ShopFlow UI specs (`*.spec.ts`).                                                                                       |
| `tests/setup/`             | Shared-browser setup and teardown projects.                                                                            |
| `utils/`                   | Cross-cutting helpers: logger, URL joining, mutation testing.                                                          |

## Conventions

- Tags: one priority tag (`@p0`..`@p3`), `@smoke`/`@regression` for suites, a kebab-case tag per scenario, and `@mutation-target` for tests that mutation runs check.
- Locators use accessible names (`getByRole`, `getByLabel`), not CSS.
- File names: `<name>.page.ts`, `<feature>.spec.ts`, `<name>.data.ts`.

## Run

```bash
npm ci
npx playwright install
cp .env.example .env   # then set SHOPFLOW_PASSWORD
npm test               # needs ShopFlow running at BASE_URL
npm run typecheck && npm run lint && npm run format:check
```
