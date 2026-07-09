import { z } from 'zod';
import { isSimplePin } from '../lib/isSimplePin';

export const changePinSchema = z
  .object({
    currentPin: z
      .string()
      .min(1, 'Введите текущий PIN-код')
      .regex(/^\d+$/, 'PIN-код должен состоять только из цифр'),
    newPin: z
      .string()
      .min(4, 'Минимум 4 символа')
      .max(6, 'Максимум 6 символов')
      .regex(/^\d+$/, 'PIN-код должен состоять только из цифр')
      .refine((val) => !isSimplePin(val), {
        message: 'PIN-код слишком простой',
      }),
    confirmPin: z.string().min(1, 'Повторите новый PIN-код'),
  })
  .refine((data) => data.newPin === data.confirmPin, {
    message: 'PIN-коды не совпадают',
    path: ['confirmPin'],
  });

export type ChangePinFormValues = z.infer<typeof changePinSchema>;
