import { z } from 'zod';

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

export const updateProfileSchema = z.object({
  name: z.string().min(1, 'Введите имя').max(50, 'Имя слишком длинное'),
  email: z.email({ message: 'Некорректный формат email' }),
  avatarFile: z
    .instanceof(FileList)
    .optional()
    .refine(
      (files) => !files || files.length === 0 || files[0].size <= MAX_FILE_SIZE,
      'Максимальный размер фото — 5MB',
    )
    .refine(
      (files) => !files || files.length === 0 || ACCEPTED_IMAGE_TYPES.includes(files[0].type),
      'Поддерживаются только форматы .jpg, .jpeg, .png и .webp',
    ),
});

export type ProfileFormValues = z.infer<typeof updateProfileSchema>;
