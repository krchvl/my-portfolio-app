import { test, expect } from '@playwright/test';

test.describe('Operations section', () => {
  test('opens operations page and requests data (/api/operations)', async ({ page }) => {
    const operationsResponse = page.waitForResponse(
      (res) => res.url().includes('/api/operations') && res.status() === 200,
    );

    await page.goto('/operations');

    const response = await operationsResponse;
    expect(response.status()).toBe(200);

    await expect(page.getByRole('heading', { level: 1, name: 'Операции' })).toBeVisible();
  });
});
