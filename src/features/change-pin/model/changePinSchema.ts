import { z } from 'zod';
import type { Dictionary } from '@/shared/lib/localization';
import { isSimplePin } from '../lib/isSimplePin';

export const changePinSchema = (t: Dictionary) =>
  z
    .object({
      currentPin: z
        .string()
        .min(1, t.settings.security.changePin.errors?.currentRequired || 'Введите текущий PIN-код')
        .regex(
          /^\d+$/,
          t.settings.security.changePin.errors?.digitsOnly ||
            'PIN-код должен состоять только из цифр',
        ),
      newPin: z
        .string()
        .min(4, t.settings.security.changePin.errors?.minSymbols || 'Минимум 4 символа')
        .max(6, t.settings.security.changePin.errors?.maxSymbols || 'Максимум 6 символов')
        .regex(
          /^\d+$/,
          t.settings.security.changePin.errors?.digitsOnly ||
            'PIN-код должен состоять только из цифр',
        )
        .refine((val) => !isSimplePin(val), {
          message: t.settings.security.changePin.errors?.tooSimple || 'PIN-код слишком простой',
        }),
      confirmPin: z
        .string()
        .min(1, t.settings.security.changePin.errors?.confirmRequired || 'Повторите новый PIN-код'),
    })
    .refine((data) => data.newPin === data.confirmPin, {
      message: t.settings.security.changePin.errors?.mismatch || 'PIN-коды не совпадают',
      path: ['confirmPin'],
    });

export type ChangePinFormValues = z.infer<ReturnType<typeof changePinSchema>>;
