import { describe, expect, it } from 'vitest';
import type { Dictionary } from '@/shared/lib/localization';
import { withdrawSchema } from './filterSchema';

const mockDict = {
  portfolio: {
    withdrawModal: {
      errors: {
        minAmount: 'Amount must be greater than 0',
        cardNumberInvalid: 'Enter a valid 16-digit card number',
        expiryInvalid: 'Specify expiry date in MM/YY format',
        cvcInvalid: 'CVC must consist of 3 digits',
        phoneRequired: 'Enter a phone number',
        phoneInvalid: 'Enter a valid phone number',
        bankRequired: 'Select a bank',
      },
    },
  },
};

describe('withdrawSchema fallbacks (empty dictionary)', () => {
  const fallbackSchema = withdrawSchema({} as unknown as Dictionary);

  it('uses default fallback messages for card validation errors', () => {
    const result = fallbackSchema.safeParse({
      method: 'card',
      amount: -1,
      cardNumber: '123',
      expiry: '99/99',
      cvc: '1',
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      const messages = result.error.issues.map((i) => i.message);
      expect(messages).toContain('Сумма должна быть больше 0');
      expect(messages).toContain('Введите полный номер карты');
      expect(messages).toContain('Укажите срок в формате ММ/ГГ');
      expect(messages).toContain('CVC должен состоять из 3 цифр');
    }
  });

  it('uses default fallback messages for sbp validation errors', () => {
    const emptyPhoneResult = fallbackSchema.safeParse({
      method: 'sbp',
      amount: 100,
      phone: '',
      bank: '',
    });

    expect(emptyPhoneResult.success).toBe(false);
    if (!emptyPhoneResult.success) {
      const messages = emptyPhoneResult.error.issues.map((i) => i.message);
      expect(messages).toContain('Введите номер телефона');
      expect(messages).toContain('Выберите банк');
    }

    const invalidPhoneResult = fallbackSchema.safeParse({
      method: 'sbp',
      amount: 100,
      phone: '123',
      bank: 'Bank',
    });

    expect(invalidPhoneResult.success).toBe(false);
    if (!invalidPhoneResult.success) {
      expect(invalidPhoneResult.error.issues[0].message).toBe('Введите корректный номер телефона');
    }
  });
});

describe('withdrawSchema', () => {
  const schema = withdrawSchema(mockDict as unknown as Dictionary);

  describe('card method', () => {
    const validCardData = {
      method: 'card',
      amount: 100,
      cardNumber: '1234567890123456',
      expiry: '12/25',
      cvc: '123',
      saveCard: true,
    };

    it('validates a correct card withdrawal object', () => {
      const result = schema.safeParse(validCardData);
      expect(result.success).toBe(true);
    });

    it('fails when amount is less than or equal to 0', () => {
      const result = schema.safeParse({ ...validCardData, amount: 0 });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe('Amount must be greater than 0');
      }
    });

    it('fails when card number is invalid length', () => {
      const result = schema.safeParse({ ...validCardData, cardNumber: '123' });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe('Enter a valid 16-digit card number');
      }
    });

    it('fails when expiry format is invalid', () => {
      const result = schema.safeParse({ ...validCardData, expiry: '13/25' });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe('Specify expiry date in MM/YY format');
      }
    });

    it('fails when CVC length is incorrect', () => {
      const result = schema.safeParse({ ...validCardData, cvc: '12' });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe('CVC must consist of 3 digits');
      }
    });
  });

  describe('sbp method', () => {
    const validSbpData = {
      method: 'sbp',
      amount: 500,
      phone: '+7 (999) 123-45-67',
      bank: 'Sberbank',
    };

    it('validates a correct sbp withdrawal object', () => {
      const result = schema.safeParse(validSbpData);
      expect(result.success).toBe(true);
    });

    it('fails when phone is empty', () => {
      const result = schema.safeParse({ ...validSbpData, phone: '' });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe('Enter a phone number');
      }
    });

    it('fails when phone digit count is not 11', () => {
      const result = schema.safeParse({ ...validSbpData, phone: '999123' });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe('Enter a valid phone number');
      }
    });

    it('fails when bank is missing', () => {
      const result = schema.safeParse({ ...validSbpData, bank: '' });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe('Select a bank');
      }
    });
  });

  describe('accountNumber method', () => {
    const validAccountData = {
      method: 'accountNumber',
      amount: 1000,
    };

    it('validates a correct account number withdrawal object', () => {
      const result = schema.safeParse(validAccountData);
      expect(result.success).toBe(true);
    });

    it('fails when amount is invalid', () => {
      const result = schema.safeParse({ ...validAccountData, amount: -5 });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe('Amount must be greater than 0');
      }
    });
  });
});
