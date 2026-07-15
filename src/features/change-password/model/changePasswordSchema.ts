import { z } from 'zod';
import type { Dictionary } from '@/shared/lib/localization';

export const changePasswordSchema = (t: Dictionary) =>
  z
    .object({
      currentPassword: z
        .string()
        .min(
          1,
          t?.settings?.security?.changePassword?.form?.currentPassword?.errorRequired ||
            'Введите текущий пароль',
        ),

      newPassword: z
        .string()
        .min(
          8,
          t?.settings?.security?.changePassword?.requirements?.errors?.[0] || 'Минимум 8 символов',
        )
        .regex(
          /[0-9]/,
          t?.settings?.security?.changePassword?.requirements?.errors?.[1] ||
            'Нужна хотя бы одна цифра',
        )
        .regex(
          /[A-Z]/,
          t?.settings?.security?.changePassword?.requirements?.errors?.[2] ||
            'Нужна хотя бы одна заглавная буква',
        )
        .regex(
          /[a-z]/,
          t?.settings?.security?.changePassword?.requirements?.errors?.[3] ||
            'Нужна хотя бы одна строчная буква',
        )
        .regex(
          /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/,
          t?.settings?.security?.changePassword?.requirements?.errors?.[4] || 'Нужен спецсимвол',
        ),

      confirmPassword: z
        .string()
        .min(
          1,
          t?.settings?.security?.changePassword?.form?.renewPassword?.errorRequired ||
            'Повторите новый пароль',
        ),
    })
    .refine((data) => data.newPassword === data.confirmPassword, {
      message:
        t?.settings?.security?.changePassword?.form?.renewPassword?.errorMismatch ||
        'Пароли не совпадают',
      path: ['confirmPassword'],
    });

export type ChangePasswordFormValues = z.infer<ReturnType<typeof changePasswordSchema>>;
