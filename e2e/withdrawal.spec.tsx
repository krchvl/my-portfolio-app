import { test, expect } from '@playwright/test';
import { gotoDashboard, openWithdrawModal, fillWithdrawCardForm } from './helpers';

test.describe('Account withdrawal flow', () => {
  test.beforeEach(async ({ page }) => {
    await gotoDashboard(page);
  });

  test('successfully processes withdrawal using "All" preset', async ({ page }) => {
    const modal = await openWithdrawModal(page);

    await modal.getByRole('button', { name: 'Все', exact: true }).click();
    await fillWithdrawCardForm(modal);

    const withdrawResponse = page.waitForResponse(
      (res) => res.url().includes('/api/accounts/withdraw') && res.status() === 200,
    );
    await modal.getByRole('button', { name: 'Вывести' }).click();
    await withdrawResponse;

    await expect(modal.getByText('Подтверждение операции')).toBeVisible();
  });

  test('displays validation error when withdrawal amount exceeds account balance', async ({
    page,
  }) => {
    const modal = await openWithdrawModal(page);

    await fillWithdrawCardForm(modal, 999999);

    await modal.getByRole('button', { name: 'Вывести' }).click();

    await expect(modal.getByText('Недостаточно средств')).toBeVisible();
  });
});
