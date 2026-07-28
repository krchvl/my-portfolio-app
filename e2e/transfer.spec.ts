import { test, expect } from '@playwright/test';
import { gotoDashboard, openTransferModal } from './helpers';

test.describe('Transfer between accounts', () => {
  test.beforeEach(async ({ page }) => {
    await gotoDashboard(page);
  });

  test('successfully transfers funds between different accounts', async ({ page }) => {
    const modal = await openTransferModal(page);
    await expect(modal.getByText('Перевод между вашими счетами')).toBeVisible();

    await modal.locator('#amount').fill('5000');

    const transferResponse = page.waitForResponse(
      (res) => res.url().includes('/api/accounts/transfer') && res.status() === 200,
    );
    await modal.getByRole('button', { name: 'Перевести' }).click();
    await transferResponse;

    await expect(modal).toBeHidden();
    await expect(page.getByText('Успешно', { exact: true })).toBeVisible();
  });

  test('disallows transfer to the same account', async ({ page }) => {
    const modal = await openTransferModal(page);

    await modal.getByRole('combobox').nth(1).selectOption('acc-1');
    await modal.locator('#amount').fill('1000');

    await expect(modal.getByText('Выберите разные счета для перевода')).toBeVisible();
    await expect(modal.getByRole('button', { name: 'Перевести' })).toBeDisabled();
  });

  test('disallows transfer of an amount exceeding available balance', async ({ page }) => {
    const modal = await openTransferModal(page);

    await modal.locator('#amount').fill('99999999');

    await expect(modal.getByText('Недостаточно средств на счете списания')).toBeVisible();
    await expect(modal.getByRole('button', { name: 'Перевести' })).toBeDisabled();
  });

  test('"All" preset fills in the entire available balance', async ({ page }) => {
    const modal = await openTransferModal(page);

    const amount = modal.locator('#amount');
    await expect(amount).toHaveValue('');

    await modal.getByRole('button', { name: 'Всё', exact: true }).click();

    await expect.poll(async () => Number(await amount.inputValue())).toBeGreaterThan(0);
  });
});
