import { test, expect } from '@playwright/test';

const NAV_ITEMS = [
  { label: 'Дашборд', path: '/', title: 'Дашборд' },
  { label: 'Портфель', path: '/portfolio', title: 'Портфель' },
  { label: 'Рынки', path: '/markets', title: 'Рынки' },
  { label: 'Аналитика', path: '/analytics', title: 'Аналитика' },
  { label: 'Операции', path: '/operations', title: 'Операции' },
  { label: 'Календарь', path: '/calendar', title: 'Календарь' },
  { label: 'Уведомления', path: '/notifications', title: 'Уведомления' },
] as const;

test.describe('Navigation and routing', () => {
  test('app opens on dashboard and displays sidebar', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByRole('heading', { level: 1, name: 'Дашборд' })).toBeVisible();
    await expect(page.locator('aside')).toBeVisible();
  });

  test('client-side navigation across all sections loads required lazy chunk', async ({ page }) => {
    await page.goto('/');
    const sidebar = page.locator('aside');

    for (const item of NAV_ITEMS) {
      await sidebar.getByRole('link', { name: item.label, exact: true }).click();

      if (item.path !== '/') {
        await expect(page).toHaveURL(new RegExp(`${item.path}$`));
      }
      await expect(page.getByRole('heading', { level: 1, name: item.title })).toBeVisible();
    }
  });

  test('direct URL transition (deep link) to settings page', async ({ page }) => {
    await page.goto('/settings');

    await expect(page.getByRole('heading', { level: 1, name: 'Настройки' })).toBeVisible();
  });

  test('collapsing sidebar toggles its state', async ({ page }) => {
    await page.goto('/');

    const collapseBtn = page.getByRole('button', { name: 'Свернуть панель' });
    await expect(collapseBtn).toBeVisible();

    await collapseBtn.click();

    await expect(page.getByRole('button', { name: 'Развернуть панель' })).toBeVisible();
  });
});
