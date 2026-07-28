import { type Page, type Locator, expect } from '@playwright/test';

export const CARD = {
  number: '4111222233334444',
  expiry: '12/29',
  cvc: '222',
} as const;

export const MOCK_PIN = '123456';
export const MOCK_2FA = '654321';

export const HIGH_AMOUNT = 150000;

export const ACCOUNT = {
  investment: 'account-card-acc-1',
  regular: 'account-card-acc-2',
} as const;

export async function gotoDashboard(page: Page): Promise<void> {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1, name: 'Дашборд' })).toBeVisible();
  await expect(page.getByTestId(ACCOUNT.regular)).toBeVisible();
}

export function dialog(page: Page): Locator {
  return page.getByRole('dialog');
}

export async function openWithdrawModal(page: Page): Promise<Locator> {
  const card = page.getByTestId(ACCOUNT.regular);
  await expect(card).toBeVisible();
  await card.getByRole('button', { name: 'Вывод средств' }).click();
  const modal = dialog(page);
  await expect(modal).toBeVisible();
  await expect(modal.getByRole('button', { name: 'Вывести' })).toBeVisible();
  return modal;
}

export async function openTopUpModal(page: Page): Promise<Locator> {
  const card = page.getByTestId(ACCOUNT.regular);
  await expect(card).toBeVisible();
  await card.getByRole('button', { name: 'Пополнение счета' }).click();
  const modal = dialog(page);
  await expect(modal).toBeVisible();
  return modal;
}

export async function openTransferModal(page: Page): Promise<Locator> {
  const card = page.getByTestId(ACCOUNT.investment);
  await expect(card).toBeVisible();
  await card.getByRole('button', { name: 'Перевод' }).click();
  const modal = dialog(page);
  await expect(modal).toBeVisible();
  return modal;
}

export async function fillWithdrawCardForm(modal: Locator, amount?: number): Promise<void> {
  if (amount !== undefined) {
    await modal.locator('input[name="amount"]').fill(String(amount));
  }
  await modal.getByPlaceholder('0000 0000 0000 0000').fill(CARD.number);
  await modal.getByPlaceholder('ММ/ГГ').fill(CARD.expiry);
  await modal.getByPlaceholder('CVC').fill(CARD.cvc);
}

export async function passVerification(
  modal: Locator,
  method: 'pin' | '2fa',
  code: string,
): Promise<void> {
  await expect(modal.getByText('Подтверждение операции')).toBeVisible();
  if (method === '2fa') {
    await modal.getByText('Двухфакторная аутентификация').click();
  }
  await modal.getByRole('button', { name: 'Продолжить' }).click();

  const codeInput = modal.getByPlaceholder('••••••');
  await expect(codeInput).toBeVisible();
  await codeInput.fill(code);
  await modal.getByRole('button', { name: 'Подтвердить' }).click();
}

export async function gotoAsset(page: Page, id: string, name: string): Promise<void> {
  await page.goto(`/portfolio/${id}`);
  await expect(page.getByRole('heading', { level: 1, name })).toBeVisible();
}
