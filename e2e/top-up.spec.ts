import { test, expect } from '@playwright/test';
import { CARD, gotoDashboard, openTopUpModal } from './helpers';

test.describe('Account top-up', () => {
  test.beforeEach(async ({ page }) => {
    await gotoDashboard(page);
  });

  test('successfully tops up account via card', async ({ page }) => {
    const modal = await openTopUpModal(page);
    await expect(modal.getByText('Пополнение счета')).toBeVisible();

    await modal.getByPlaceholder('•••• •••• •••• ••••').fill(CARD.number);
    await modal.getByPlaceholder('ММ/ГГ').fill(CARD.expiry);
    await modal.getByPlaceholder('CVC').fill(CARD.cvc);
    await modal.locator('input[name="amount"]').fill('10000');

    const topUpResponse = page.waitForResponse(
      (res) => res.url().includes('/api/accounts/top-up') && res.status() === 201,
    );
    await modal.getByRole('button', { name: 'Пополнить' }).click();
    await topUpResponse;

    await expect(modal).toBeHidden();
    await expect(page.getByText('Успешно', { exact: true })).toBeVisible();
  });

  test('quick amount selection presets fill in the value', async ({ page }) => {
    const modal = await openTopUpModal(page);

    await modal.getByRole('button', { name: /2\s*500/ }).click();
    await expect(modal.locator('input[name="amount"]')).toHaveValue('2500');
  });

  test('shows error when card details are missing', async ({ page }) => {
    const modal = await openTopUpModal(page);

    await modal.getByRole('button', { name: 'Пополнить' }).click();

    await expect(modal.getByText('Проверьте правильность введенных данных')).toBeVisible();
    await expect(modal).toBeVisible();
  });
});
