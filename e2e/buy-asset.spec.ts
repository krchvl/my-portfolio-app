import { test, expect } from '@playwright/test';
import { dialog, gotoAsset } from './helpers';

test.describe('Asset purchase', () => {
  test('opens purchase modal with asset details', async ({ page }) => {
    await gotoAsset(page, '1', 'NVIDIA');

    await page.getByRole('button', { name: 'Покупка', exact: true }).first().click();

    const modal = dialog(page);
    await expect(modal).toBeVisible();
    await expect(modal.getByText('Покупка актива')).toBeVisible();
    await expect(modal.getByRole('tab', { name: 'Покупка' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    await expect(modal.getByRole('button', { name: 'Купить' })).toBeVisible();
  });

  test('successfully purchases 1 lot and shows notification', async ({ page }) => {
    await gotoAsset(page, '1', 'NVIDIA');
    await page.getByRole('button', { name: 'Покупка', exact: true }).first().click();

    const modal = dialog(page);
    await expect(modal).toBeVisible();

    const quantity = modal.locator('#quantity');
    await quantity.fill('1');

    const tradeResponse = page.waitForResponse(
      (res) => res.url().includes('/api/assets/trade') && res.status() === 200,
    );
    await modal.getByRole('button', { name: 'Купить' }).click();
    await tradeResponse;

    await expect(modal).toBeHidden();
    await expect(page.getByText('Активы NVIDIA куплены')).toBeVisible();
  });

  test('"All" preset fills in the maximum available quantity', async ({ page }) => {
    await gotoAsset(page, '1', 'NVIDIA');
    await page.getByRole('button', { name: 'Покупка', exact: true }).first().click();

    const modal = dialog(page);
    const quantity = modal.locator('#quantity');
    await quantity.fill('1');

    await modal.getByRole('button', { name: 'Всё', exact: true }).click();

    await expect.poll(async () => Number(await quantity.inputValue())).toBeGreaterThan(1);
  });

  test('blocks purchase when funds are insufficient', async ({ page }) => {
    await gotoAsset(page, '1', 'NVIDIA');
    await page.getByRole('button', { name: 'Покупка', exact: true }).first().click();

    const modal = dialog(page);
    await modal.locator('#quantity').fill('999999');

    await expect(modal.getByText('Недостаточно средств на инвестиционном счете')).toBeVisible();
    await expect(modal.getByRole('button', { name: 'Купить' })).toBeDisabled();
  });

  test('blocks purchase when quantity is 0', async ({ page }) => {
    await gotoAsset(page, '1', 'NVIDIA');
    await page.getByRole('button', { name: 'Покупка', exact: true }).first().click();

    const modal = dialog(page);
    await modal.locator('#quantity').fill('0');

    await expect(modal.getByText('Введите количество больше 0')).toBeVisible();
    await expect(modal.getByRole('button', { name: 'Купить' })).toBeDisabled();
  });
});
