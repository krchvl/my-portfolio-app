import { test, expect } from '@playwright/test';

test.describe('Dashboard and REST API integration', () => {
  test('dashboard loads account data via REST API (/api/accounts)', async ({ page }) => {
    const accountsResponse = page.waitForResponse(
      (res) => res.url().includes('/api/accounts') && res.status() === 200,
    );

    await page.goto('/');

    const response = await accountsResponse;
    const data = await response.json();

    expect(Array.isArray(data)).toBeTruthy();
    expect(data.length).toBeGreaterThan(0);

    await expect(page.getByRole('heading', { level: 1, name: 'Дашборд' })).toBeVisible();
  });

  test('displays main content after loading (not spinner)', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByRole('heading', { level: 1, name: 'Дашборд' })).toBeVisible();

    await expect(page.locator('main')).toBeVisible();
    await expect(page.getByRole('status', { name: 'Загрузка' })).toHaveCount(0);
  });
});
