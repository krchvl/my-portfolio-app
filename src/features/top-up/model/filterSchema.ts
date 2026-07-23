import type { Dictionary } from '@/shared/lib/localization';
import { z } from 'zod';

export const topUpSchema = (t: Dictionary) => {
  const err = t.portfolio?.topUpModal?.errors;

  return z.discriminatedUnion('method', [
    z.object({
      method: z.literal('card'),
      accountId: z.string().min(1, err?.accountRequired || 'Выберите счет'),
      amount: z.number().gt(0, err?.minAmount || 'Сумма должна быть больше 0'),
      cardNumber: z.string().min(16, err?.cardNumberInvalid || 'Введите полный номер карты'),
      expiry: z
        .string()
        .regex(/^(0[1-9]|1[0-2])\/\d{2}$/, err?.expiryInvalid || 'Укажите срок в формате ММ/ГГ'),
      cvc: z.string().length(3, err?.cvcInvalid || 'CVC должен состоять из 3 цифр'),
      saveCard: z.boolean().optional(),
    }),
    z.object({
      method: z.literal('sbp'),
      accountId: z.string().min(1, err?.accountRequired || 'Выберите счет'),
      amount: z.number().gt(0, err?.minAmount || 'Сумма должна быть больше 0'),
    }),
    z.object({
      method: z.literal('accountNumber'),
      accountId: z.string().min(1, err?.accountRequired || 'Выберите счет'),
      amount: z.number().gt(0, err?.minAmount || 'Сумма должна быть больше 0'),
    }),
  ]);
};

export type TopUpFormValues = z.infer<ReturnType<typeof topUpSchema>>;
