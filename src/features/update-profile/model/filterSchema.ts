import type { Dictionary } from '@/shared/lib/localization';
import { z } from 'zod';

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

export const updateProfileSchema = (t: Dictionary) =>
  z.object({
    name: z
      .string()
      .min(1, t.settings.profile.edit.errors?.nameRequired || 'Введите имя')
      .max(50, t.settings.profile.edit.errors?.nameTooLong || 'Имя слишком длинное'),

    email: z.email({
      message: t.settings.profile.edit.errors?.emailInvalid || 'Некорректный формат email',
    }),

    avatarFile: z
      .instanceof(FileList)
      .optional()
      .refine(
        (files) => !files || files.length === 0 || files[0].size <= MAX_FILE_SIZE,
        t.settings.profile.edit.errors?.fileSize || 'Максимальный размер фото — 5MB',
      )
      .refine(
        (files) => !files || files.length === 0 || ACCEPTED_IMAGE_TYPES.includes(files[0].type),
        t.settings.profile.edit.errors?.fileType ||
          'Поддерживаются только форматы .jpg, .jpeg, .png и .webp',
      ),
  });

export type ProfileFormValues = z.infer<ReturnType<typeof updateProfileSchema>>;
