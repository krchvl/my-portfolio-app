import { describe, it, expect } from 'vitest';
import type { Dictionary } from '@/shared/lib/localization';
import { changePasswordSchema } from './changePasswordSchema';

const mockDictionary = {
  settings: {
    security: {
      changePassword: {
        form: {
          currentPassword: {
            errorRequired: 'Current password required localized',
          },
          renewPassword: {
            errorRequired: 'Confirm password required localized',
            errorMismatch: 'Passwords do not match localized',
          },
        },
        requirements: {
          errors: [
            'Min 8 chars localized',
            'Digit required localized',
            'Uppercase required localized',
            'Lowercase required localized',
            'Special char required localized',
          ],
        },
      },
    },
  },
} as unknown as Dictionary;

describe('changePasswordSchema', () => {
  const validData = {
    currentPassword: 'oldPassword123!',
    newPassword: 'NewPassword123!',
    confirmPassword: 'NewPassword123!',
  };

  it('should pass validation with valid data', () => {
    const schema = changePasswordSchema(mockDictionary);
    const result = schema.safeParse(validData);

    expect(result.success).toBe(true);
  });

  it('should fail when current password is empty', () => {
    const schema = changePasswordSchema(mockDictionary);
    const result = schema.safeParse({
      ...validData,
      currentPassword: '',
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      const issue = result.error.issues.find((i) => i.path.includes('currentPassword'));
      expect(issue?.message).toBe('Current password required localized');
    }
  });

  it('should fail when new password violates complexity rules', () => {
    const schema = changePasswordSchema(mockDictionary);

    const testCases = [
      { newPassword: 'Short1!', expectedError: 'Min 8 chars localized' },
      { newPassword: 'NoDigitsHere!', expectedError: 'Digit required localized' },
      { newPassword: 'lowercase123!', expectedError: 'Uppercase required localized' },
      { newPassword: 'UPPERCASE123!', expectedError: 'Lowercase required localized' },
      { newPassword: 'NoSpecialChar123', expectedError: 'Special char required localized' },
    ];

    testCases.forEach(({ newPassword, expectedError }) => {
      const result = schema.safeParse({
        ...validData,
        newPassword,
        confirmPassword: newPassword,
      });

      expect(result.success).toBe(false);
      if (!result.success) {
        const issue = result.error.issues.find((i) => i.path.includes('newPassword'));
        expect(issue?.message).toBe(expectedError);
      }
    });
  });

  it('should fail when confirm password does not match new password', () => {
    const schema = changePasswordSchema(mockDictionary);
    const result = schema.safeParse({
      ...validData,
      confirmPassword: 'DifferentPassword123!',
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      const issue = result.error.issues.find((i) => i.path.includes('confirmPassword'));
      expect(issue?.message).toBe('Passwords do not match localized');
    }
  });

  it('should fallback to default Russian error messages when dictionary is empty', () => {
    const emptyDictionary = {} as Dictionary;
    const schema = changePasswordSchema(emptyDictionary);

    const emptyResult = schema.safeParse({
      currentPassword: '',
      newPassword: 'short',
      confirmPassword: 'mismatch',
    });

    expect(emptyResult.success).toBe(false);
    if (!emptyResult.success) {
      const messages = emptyResult.error.issues.map((i) => i.message);
      expect(messages).toContain('Введите текущий пароль');
      expect(messages).toContain('Минимум 8 символов');
      expect(messages).toContain('Пароли не совпадают');
    }
  });
});
