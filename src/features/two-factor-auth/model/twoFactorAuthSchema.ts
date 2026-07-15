import { z } from 'zod';
import type { Dictionary } from '@/shared/lib/localization';

export const authenticatorAppSchema = (t: Dictionary) =>
  z.object({
    code: z
      .string()
      .length(
        6,
        t.settings.security.twoFactorAuth.methods.app.errors?.codeLength ||
          'Код должен состоять из 6 цифр',
      )
      .regex(
        /^\d+$/,
        t.settings.security.twoFactorAuth.methods.app.errors?.codeDigits ||
          'Код должен содержать только цифры',
      ),
  });

export const smsCodesSchema = (t: Dictionary) =>
  z.object({
    phone: z
      .string()
      .min(
        10,
        t.settings.security.twoFactorAuth.methods.smsCode.errors?.phoneTooShort ||
          'Введите корректный номер телефона',
      )
      .regex(
        /^\+?[1-9]\d{1,14}$/,
        t.settings.security.twoFactorAuth.methods.smsCode.errors?.phoneInvalid ||
          'Неверный формат номера телефона',
      ),
    code: z
      .string()
      .length(
        6,
        t.settings.security.twoFactorAuth.methods.smsCode.errors?.codeLength ||
          'Код должен состоять из 6 цифр',
      )
      .regex(
        /^\d+$/,
        t.settings.security.twoFactorAuth.methods.smsCode.errors?.codeDigits ||
          'Код должен содержать только цифры',
      )
      .optional()
      .or(z.literal('')),
  });

export type AuthenticatorAppFormValues = z.infer<ReturnType<typeof authenticatorAppSchema>>;
export type SmsCodesFormValues = z.infer<ReturnType<typeof smsCodesSchema>>;
