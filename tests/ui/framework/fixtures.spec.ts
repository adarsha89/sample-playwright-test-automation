import { test, expect } from '../../../fixtures';
import { STATE_PROBE_ORIGIN } from '../../../data/framework/shared-browser.data';
import { buildLoginCredentials, buildUserPayload } from '../../../data/builders/example.builder';
import { ProductsPage } from '../../../pages/shopflow/products.page';
import { expectJsonResponses } from '../../../utils/network';

/** Framework verification for the general fixtures and helpers (not application coverage). */
test.describe('General fixtures', () => {
  test(
    'testData holds generated data and builders accept overrides',
    { tag: ['@p3', '@regression', '@framework', '@test-data-generation'] },
    async ({ testData }) => {
      expect(testData.user.name).not.toBe('');
      expect(testData.user.email).toContain('@');
      expect(testData.loginCredentials.username).not.toBe('');
      expect(testData.loginCredentials.password).toHaveLength(12);
      expect(buildUserPayload({ name: 'Fixed Name' }).name).toBe('Fixed Name');
      expect(buildLoginCredentials().password).not.toBe(testData.loginCredentials.password);
    },
  );

  test(
    'authenticatedPage starts on the products page',
    { tag: ['@p3', '@regression', '@framework', '@authenticated-page-fixture'] },
    async ({ authenticatedPage }) => {
      await expect(new ProductsPage(authenticatedPage).heading).toBeVisible();
    },
  );

  test(
    'expectJsonResponses checks the responses an action causes',
    { tag: ['@p3', '@regression', '@framework', '@network-json-responses'] },
    async ({ context, page }) => {
      const body = { status: 'ok' };
      await context.route(STATE_PROBE_ORIGIN, (route) => route.fulfill({ status: 200, json: body }));

      await expectJsonResponses(page, [{ url: STATE_PROBE_ORIGIN, status: 200, body }], () =>
        page.goto(STATE_PROBE_ORIGIN),
      );
      await expect(
        expectJsonResponses(page, [{ url: STATE_PROBE_ORIGIN, status: 500, body }], () =>
          page.goto(STATE_PROBE_ORIGIN),
        ),
      ).rejects.toThrow();
    },
  );
});
