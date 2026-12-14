import { expect, type Page } from '@playwright/test';

/** One response the page must receive, and what it must look like. */
export interface ExpectedJsonResponse {
  url: string | RegExp;
  status: number;
  body: unknown;
}

const RESPONSE_WAIT_TIMEOUT_MS = 10_000;

/**
 * Runs `trigger` and asserts status, content type and JSON body of every expected
 * response it causes, in any order. The listeners are registered before `trigger`
 * runs, so a fast response can't be missed; a missing one fails after a bounded wait.
 */
export async function expectJsonResponses(
  page: Page,
  expected: readonly ExpectedJsonResponse[],
  trigger: () => Promise<unknown>,
): Promise<void> {
  const [responses] = await Promise.all([
    Promise.all(expected.map(({ url }) => page.waitForResponse(url, { timeout: RESPONSE_WAIT_TIMEOUT_MS }))),
    trigger(),
  ]);
  for (const [index, response] of responses.entries()) {
    const want = expected[index];
    expect(response.status(), response.url()).toBe(want?.status);
    expect(response.headers()['content-type'], response.url()).toContain('application/json');
    expect(await response.json(), response.url()).toEqual(want?.body);
  }
}
