import { test, expect } from '../../../fixtures';
import { LoginPage } from '../../../pages/shopflow/login.page';
import { ProductsPage } from '../../../pages/shopflow/products.page';
import { SHOPFLOW_USERS } from '../../../data/shopflow/shopflow-users.data';
import { applyUiMutation } from '../../../utils/mutation-testing';

/**
 * SAMPLE TESTCASE (`@sample`): shows how a spec uses this framework (page objects,
 * environment-backed users, tags, mutation check). Copy its structure for new specs.
 */
test.describe('ShopFlow login', () => {
  test(
    'logs in with valid credentials and lands on the products page',
    { tag: ['@p0', '@sample', '@smoke', '@mutation-target', '@login-valid-credentials'] },
    async ({ page }) => {
      const loginPage = new LoginPage(page);
      const productsPage = new ProductsPage(page);
      await loginPage.open();

      await loginPage.login(SHOPFLOW_USERS.standard.username, SHOPFLOW_USERS.standard.password);

      await applyUiMutation(productsPage.heading, 'hide');

      await expect(page).toHaveURL(/\/inventory$/);
      await expect(productsPage.heading).toBeVisible();
      await expect(productsPage.productList).toBeVisible();
    },
  );
});
