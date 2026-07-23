import type { Dictionary } from '@/shared/lib/localization';
import { z } from 'zod';

export const withdrawSchema = (t: Dictionary) => {
  const err = t.portfolio?.withdrawModal?.errors;

  return z.discriminatedUnion('method', [
    z.object({
      method: z.literal('card'),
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
      amount: z.number().gt(0, err?.minAmount || 'Сумма должна быть больше 0'),
      phone: z
        .string()
        .min(1, err?.phoneRequired || 'Введите номер телефона')
        .refine(
          (val) => val.replace(/\D/g, '').length === 11,
          err?.phoneInvalid || 'Введите корректный номер телефона',
        ),
      bank: z.string().min(1, err?.bankRequired || 'Выберите банк'),
    }),
    z.object({
      method: z.literal('accountNumber'),
      amount: z.number().gt(0, err?.minAmount || 'Сумма должна быть больше 0'),
    }),
  ]);
};

export type WithdrawFormValues = z.infer<ReturnType<typeof withdrawSchema>>;
