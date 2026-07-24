import { describe, expect, it } from 'vitest';
import { authenticatorAppSchema, smsCodesSchema } from './twoFactorAuthSchema';
import type { Dictionary } from '@/shared/lib/localization';

const mockDictionary = {
  settings: {
    security: {
      twoFactorAuth: {
        methods: {
          app: {
            errors: {
              codeLength: 'Code must be 6 digits',
              codeDigits: 'Code must contain only digits',
            },
          },
          smsCode: {
            errors: {
              phoneTooShort: 'Enter a valid phone number',
              phoneInvalid: 'Invalid phone format',
              codeLength: 'Code must be 6 digits',
              codeDigits: 'Code must contain only digits',
            },
          },
        },
      },
    },
  },
} as unknown as Dictionary;

const mockDictionaryWithoutErrors = {
  settings: {
    security: {
      twoFactorAuth: {
        methods: {
          app: {},
          smsCode: {},
        },
      },
    },
  },
} as unknown as Dictionary;

describe('authenticatorAppSchema', () => {
  const schema = authenticatorAppSchema(mockDictionary);

  it('validates a correct 6-digit code', () => {
    const result = schema.safeParse({ code: '123456' });
    expect(result.success).toBe(true);
  });

  it('fails when code length is not 6', () => {
    const result = schema.safeParse({ code: '12345' });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('Code must be 6 digits');
    }
  });

  it('fails when code contains non-digit characters', () => {
    const result = schema.safeParse({ code: '12345a' });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('Code must contain only digits');
    }
  });

  describe('fallback messages', () => {
    const fallbackSchema = authenticatorAppSchema(mockDictionaryWithoutErrors);

    it('uses fallback message for invalid code length when translations are missing', () => {
      const result = fallbackSchema.safeParse({ code: '123' });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe('Код должен состоять из 6 цифр');
      }
    });

    it('uses fallback message for non-digit characters when translations are missing', () => {
      const result = fallbackSchema.safeParse({ code: '12345a' });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe('Код должен содержать только цифры');
      }
    });
  });
});

describe('smsCodesSchema', () => {
  const schema = smsCodesSchema(mockDictionary);

  it('validates correct phone and code', () => {
    const result = schema.safeParse({ phone: '+12345678901', code: '123456' });
    expect(result.success).toBe(true);
  });

  it('allows empty or omitted code', () => {
    const resultWithEmpty = schema.safeParse({ phone: '+12345678901', code: '' });
    const resultWithOmitted = schema.safeParse({ phone: '+12345678901' });

    expect(resultWithEmpty.success).toBe(true);
    expect(resultWithOmitted.success).toBe(true);
  });

  it('fails when phone number is too short', () => {
    const result = schema.safeParse({ phone: '123', code: '123456' });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('Enter a valid phone number');
    }
  });

  it('fails when phone number format is invalid', () => {
    const result = schema.safeParse({ phone: 'abcdefghijk', code: '123456' });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('Invalid phone format');
    }
  });

  it('fails when code length is invalid', () => {
    const result = schema.safeParse({ phone: '+12345678901', code: '123' });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('Code must be 6 digits');
    }
  });

  it('fails when code contains non-digits', () => {
    const result = schema.safeParse({ phone: '+12345678901', code: '12345a' });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('Code must contain only digits');
    }
  });

  describe('fallback messages', () => {
    const fallbackSchema = smsCodesSchema(mockDictionaryWithoutErrors);

    it('uses fallback message for short phone number when translations are missing', () => {
      const result = fallbackSchema.safeParse({ phone: '123', code: '123456' });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe('Введите корректный номер телефона');
      }
    });

    it('uses fallback message for invalid phone format when translations are missing', () => {
      const result = fallbackSchema.safeParse({ phone: 'abcdefghijk', code: '123456' });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe('Неверный формат номера телефона');
      }
    });

    it('uses fallback message for invalid code length when translations are missing', () => {
      const result = fallbackSchema.safeParse({ phone: '+12345678901', code: '123' });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe('Код должен состоять из 6 цифр');
      }
    });

    it('uses fallback message for non-digit code when translations are missing', () => {
      const result = fallbackSchema.safeParse({ phone: '+12345678901', code: '12345a' });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe('Код должен содержать только цифры');
      }
    });
  });
});
