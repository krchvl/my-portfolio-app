import { z } from 'zod';

export const authenticatorAppSchema = z.object({
  code: z
    .string()
    .length(6, 'Код должен состоять из 6 цифр')
    .regex(/^\d+$/, 'Код должен содержать только цифры'),
});

export const smsCodesSchema = z.object({
  phone: z
    .string()
    .min(10, 'Введите корректный номер телефона')
    .regex(/^\+?[1-9]\d{1,14}$/, 'Неверный формат номера телефона'),
  code: z
    .string()
    .length(6, 'Код должен состоять из 6 цифр')
    .regex(/^\d+$/, 'Код должен содержать только цифры')
    .optional(),
});

export type AuthenticatorAppFormValues = z.infer<typeof authenticatorAppSchema>;
export type SmsCodesFormValues = z.infer<typeof smsCodesSchema>;
