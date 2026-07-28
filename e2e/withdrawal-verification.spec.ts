import { test, expect } from '@playwright/test';
import {
  MOCK_PIN,
  MOCK_2FA,
  HIGH_AMOUNT,
  gotoDashboard,
  openWithdrawModal,
  fillWithdrawCardForm,
  passVerification,
} from './helpers';

test.describe.serial('Withdrawal security verification', () => {
  test('rate limit rule: verification required starting from the 4th request', async ({
    request,
  }) => {
    const statuses: string[] = [];
    let fourthChallengeId: string | undefined;

    for (let i = 0; i < 5; i++) {
      const res = await request.post('/api/accounts/withdraw', {
        data: { method: 'card', amount: 100 },
      });
      expect(res.status()).toBe(200);
      const body = await res.json();
      statuses.push(body.status);
      if (i === 3) fourthChallengeId = body.challengeId;
    }

    expect(statuses[0]).toBe('SUCCESS');
    expect(statuses[1]).toBe('SUCCESS');
    expect(statuses[2]).toBe('SUCCESS');
    expect(statuses[3]).toBe('REQUIRES_VERIFICATION');
    expect(fourthChallengeId).toBeTruthy();
    expect(statuses[4]).toBe('REQUIRES_VERIFICATION');
  });

  test('large amount (> 100,000) opens the confirmation modal', async ({ page }) => {
    await gotoDashboard(page);
    const modal = await openWithdrawModal(page);

    await fillWithdrawCardForm(modal, HIGH_AMOUNT);
    await modal.getByRole('button', { name: 'Вывести' }).click();

    await expect(modal.getByText('Подтверждение операции')).toBeVisible();
    await expect(modal.getByText('PIN-код', { exact: true })).toBeVisible();
    await expect(modal.getByText('Двухфакторная аутентификация')).toBeVisible();

    await modal.getByRole('button', { name: 'Отмена' }).click();
    await expect(modal).toBeHidden();
  });

  test('invalid code decreases remaining attempts count', async ({ page }) => {
    await gotoDashboard(page);
    const modal = await openWithdrawModal(page);

    await fillWithdrawCardForm(modal, HIGH_AMOUNT);
    await modal.getByRole('button', { name: 'Вывести' }).click();

    await passVerification(modal, 'pin', '000000');

    await expect(modal.getByText('Неверный PIN-код')).toBeVisible();
    await expect(modal.getByText(/Осталось попыток:\s*2/)).toBeVisible();
  });

  test('three invalid code attempts reject operation and return to form', async ({ page }) => {
    await gotoDashboard(page);
    const modal = await openWithdrawModal(page);

    await fillWithdrawCardForm(modal, HIGH_AMOUNT);
    await modal.getByRole('button', { name: 'Вывести' }).click();

    await expect(modal.getByText('Подтверждение операции')).toBeVisible();
    await modal.getByRole('button', { name: 'Продолжить' }).click();

    const codeInput = modal.getByPlaceholder('••••••');
    await expect(codeInput).toBeVisible();

    for (let attempt = 0; attempt < 3; attempt++) {
      const resp = page.waitForResponse((r) => r.url().includes('/api/accounts/withdraw'));
      await codeInput.fill('000000');
      await modal.getByRole('button', { name: 'Подтвердить' }).click();
      await resp;
    }

    await expect(page.getByText('Для безопасности операция отклонена.')).toBeVisible();
    await expect(modal.getByRole('button', { name: 'Вывести' })).toBeVisible();
  });

  test('valid PIN code confirms withdrawal', async ({ page }) => {
    await gotoDashboard(page);
    const modal = await openWithdrawModal(page);

    await fillWithdrawCardForm(modal, 120000);
    await modal.getByRole('button', { name: 'Вывести' }).click();

    await passVerification(modal, 'pin', MOCK_PIN);

    await expect(modal).toBeHidden();
    await expect(page.getByText('Заявка на вывод создана')).toBeVisible();
  });

  test('valid 2FA code confirms withdrawal', async ({ page }) => {
    await gotoDashboard(page);
    const modal = await openWithdrawModal(page);

    await fillWithdrawCardForm(modal, 110000);
    await modal.getByRole('button', { name: 'Вывести' }).click();

    await passVerification(modal, '2fa', MOCK_2FA);

    await expect(modal).toBeHidden();
    await expect(page.getByText('Заявка на вывод создана')).toBeVisible();
  });
});
