import { test, expect } from '@playwright/test';
import { dialog, gotoAsset } from './helpers';

test.describe('Asset sale', () => {
  test('opens sale modal in "Sale" mode', async ({ page }) => {
    await gotoAsset(page, '2', 'ВТБ');

    await page.getByRole('button', { name: 'Продажа', exact: true }).first().click();

    const modal = dialog(page);
    await expect(modal).toBeVisible();
    await expect(modal.getByText('Продажа актива')).toBeVisible();
    await expect(modal.getByRole('tab', { name: 'Продажа' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    await expect(modal.getByRole('button', { name: 'Продать' })).toBeVisible();
  });

  test('successfully sells 1 lot and shows notification', async ({ page }) => {
    await gotoAsset(page, '2', 'ВТБ');
    await page.getByRole('button', { name: 'Продажа', exact: true }).first().click();

    const modal = dialog(page);
    await expect(modal).toBeVisible();
    await modal.locator('#quantity').fill('1');

    const tradeResponse = page.waitForResponse(
      (res) => res.url().includes('/api/assets/trade') && res.status() === 200,
    );
    await modal.getByRole('button', { name: 'Продать' }).click();
    await tradeResponse;

    await expect(modal).toBeHidden();
    await expect(page.getByText('Активы ВТБ проданы')).toBeVisible();
  });

  test('blocks selling more items than available in portfolio', async ({ page }) => {
    await gotoAsset(page, '2', 'ВТБ');
    await page.getByRole('button', { name: 'Продажа', exact: true }).first().click();

    const modal = dialog(page);
    await modal.locator('#quantity').fill('999');

    await expect(modal.getByText('Недостаточно активов для продажи')).toBeVisible();
    await expect(modal.getByRole('button', { name: 'Продать' })).toBeDisabled();
  });

  test('allows switching between buy and sell tabs', async ({ page }) => {
    await gotoAsset(page, '2', 'ВТБ');
    await page.getByRole('button', { name: 'Покупка', exact: true }).first().click();

    const modal = dialog(page);
    await expect(modal.getByRole('button', { name: 'Купить' })).toBeVisible();

    await modal.getByRole('tab', { name: 'Продажа' }).click();
    await expect(modal.getByRole('tab', { name: 'Продажа' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    await expect(modal.getByRole('button', { name: 'Продать' })).toBeVisible();
  });
});
