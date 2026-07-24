import { describe, expect, it } from 'vitest';
import type { Dictionary } from '@/shared/lib/localization';
import { updateProfileSchema } from './filterSchema';

const mockT = {
  settings: {
    profile: {
      edit: {
        errors: {
          nameRequired: 'Введите имя',
          nameTooLong: 'Имя слишком длинное',
          emailInvalid: 'Некорректный формат email',
          fileSize: 'Максимальный размер фото — 5MB',
          fileType: 'Поддерживаются только форматы .jpg, .jpeg, .png и .webp',
        },
      },
    },
  },
} as unknown as Dictionary;

const emptyMockT = {
  settings: {
    profile: {
      edit: {},
    },
  },
} as unknown as Dictionary;

const createMockFileList = (files: File[]): FileList => {
  const fileList = Object.create(FileList.prototype);

  Object.defineProperty(fileList, 'length', {
    value: files.length,
    writable: false,
    enumerable: true,
    configurable: true,
  });

  files.forEach((file, index) => {
    Object.defineProperty(fileList, index, {
      value: file,
      writable: false,
      enumerable: true,
      configurable: true,
    });
  });

  Object.defineProperty(fileList, 'item', {
    value: (index: number) => files[index] || null,
    writable: false,
    enumerable: false,
    configurable: true,
  });

  return fileList as FileList;
};

describe('updateProfileSchema', () => {
  const schema = updateProfileSchema(mockT);

  it('validates successfully with correct required data without avatar', () => {
    const validData = {
      name: 'Иван Иванов',
      email: 'ivan@example.com',
    };

    const result = schema.safeParse(validData);

    expect(result.success).toBe(true);
  });

  it('validates successfully with empty FileList for avatarFile', () => {
    const emptyFileList = createMockFileList([]);

    const result = schema.safeParse({
      name: 'Иван Иванов',
      email: 'ivan@example.com',
      avatarFile: emptyFileList,
    });

    expect(result.success).toBe(true);
  });

  it('validates successfully with a valid avatar file', () => {
    const validFile = new File(['avatar content'], 'avatar.png', { type: 'image/png' });
    const fileList = createMockFileList([validFile]);

    const validData = {
      name: 'Иван Иванов',
      email: 'ivan@example.com',
      avatarFile: fileList,
    };

    const result = schema.safeParse(validData);

    expect(result.success).toBe(true);
  });

  describe('name validation', () => {
    it('returns error when name is empty', () => {
      const result = schema.safeParse({
        name: '',
        email: 'ivan@example.com',
      });

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.flatten().fieldErrors.name).toContain('Введите имя');
      }
    });

    it('returns error when name exceeds 50 characters', () => {
      const result = schema.safeParse({
        name: 'a'.repeat(51),
        email: 'ivan@example.com',
      });

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.flatten().fieldErrors.name).toContain('Имя слишком длинное');
      }
    });
  });

  describe('email validation', () => {
    it('returns error when email format is invalid', () => {
      const result = schema.safeParse({
        name: 'Иван',
        email: 'invalid-email',
      });

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.flatten().fieldErrors.email).toContain('Некорректный формат email');
      }
    });
  });

  describe('avatarFile validation', () => {
    it('returns error when file size exceeds 5MB', () => {
      const overSizedFile = new File([new ArrayBuffer(5 * 1024 * 1024 + 1)], 'big.jpg', {
        type: 'image/jpeg',
      });
      const fileList = createMockFileList([overSizedFile]);

      const result = schema.safeParse({
        name: 'Иван',
        email: 'ivan@example.com',
        avatarFile: fileList,
      });

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.flatten().fieldErrors.avatarFile).toContain(
          'Максимальный размер фото — 5MB',
        );
      }
    });

    it('returns error when file format is unsupported', () => {
      const pdfFile = new File(['dummy content'], 'doc.pdf', { type: 'application/pdf' });
      const fileList = createMockFileList([pdfFile]);

      const result = schema.safeParse({
        name: 'Иван',
        email: 'ivan@example.com',
        avatarFile: fileList,
      });

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.flatten().fieldErrors.avatarFile).toContain(
          'Поддерживаются только форматы .jpg, .jpeg, .png и .webp',
        );
      }
    });
  });

  describe('fallback error messages when localization strings are missing', () => {
    const fallbackSchema = updateProfileSchema(emptyMockT);

    it('uses default fallback error messages', () => {
      const overSizedFile = new File([new ArrayBuffer(5 * 1024 * 1024 + 1)], 'big.jpg', {
        type: 'image/jpeg',
      });
      const pdfFile = new File(['dummy content'], 'doc.pdf', { type: 'application/pdf' });

      const nameResult = fallbackSchema.safeParse({ name: '', email: 'invalid' });
      expect(nameResult.success).toBe(false);
      if (!nameResult.success) {
        expect(nameResult.error.flatten().fieldErrors.name).toContain('Введите имя');
        expect(nameResult.error.flatten().fieldErrors.email).toContain('Некорректный формат email');
      }

      const longNameResult = fallbackSchema.safeParse({ name: 'a'.repeat(51), email: 'a@b.com' });
      expect(longNameResult.success).toBe(false);
      if (!longNameResult.success) {
        expect(longNameResult.error.flatten().fieldErrors.name).toContain('Имя слишком длинное');
      }

      const sizeResult = fallbackSchema.safeParse({
        name: 'Val',
        email: 'a@b.com',
        avatarFile: createMockFileList([overSizedFile]),
      });
      expect(sizeResult.success).toBe(false);
      if (!sizeResult.success) {
        expect(sizeResult.error.flatten().fieldErrors.avatarFile).toContain(
          'Максимальный размер фото — 5MB',
        );
      }

      const typeResult = fallbackSchema.safeParse({
        name: 'Val',
        email: 'a@b.com',
        avatarFile: createMockFileList([pdfFile]),
      });
      expect(typeResult.success).toBe(false);
      if (!typeResult.success) {
        expect(typeResult.error.flatten().fieldErrors.avatarFile).toContain(
          'Поддерживаются только форматы .jpg, .jpeg, .png и .webp',
        );
      }
    });
  });
});
