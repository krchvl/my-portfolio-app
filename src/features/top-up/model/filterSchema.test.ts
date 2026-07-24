import { describe, it, expect } from 'vitest';
import { topUpSchema } from './filterSchema';
import type { Dictionary } from '@/shared/lib/localization';

const mockDictionary = {
  portfolio: {
    topUpModal: {
      errors: {
        minAmount: 'Custom min amount error',
        cardNumberInvalid: 'Custom card number error',
        expiryInvalid: 'Custom expiry error',
        cvcInvalid: 'Custom cvc error',
      },
    },
  },
} as unknown as Dictionary;

const mockEmptyDictionary = {} as unknown as Dictionary;

describe('topUpSchema', () => {
  describe('card method', () => {
    it('should validate correct card values', () => {
      const validCard = {
        method: 'card',
        amount: 1000,
        cardNumber: '1234567812345678',
        expiry: '12/26',
        cvc: '123',
        saveCard: true,
      };

      const result = topUpSchema(mockDictionary).safeParse(validCard);
      expect(result.success).toBe(true);
    });

    it('should allow optional saveCard field', () => {
      const validCardWithoutSave = {
        method: 'card',
        amount: 500,
        cardNumber: '1234567812345678',
        expiry: '05/25',
        cvc: '999',
      };

      const result = topUpSchema(mockDictionary).safeParse(validCardWithoutSave);
      expect(result.success).toBe(true);
    });

    it('should reject non-positive amount', () => {
      const invalidCard = {
        method: 'card',
        amount: 0,
        cardNumber: '1234567812345678',
        expiry: '12/26',
        cvc: '123',
      };

      const result = topUpSchema(mockDictionary).safeParse(invalidCard);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe('Custom min amount error');
      }
    });

    it('should reject short card number', () => {
      const invalidCard = {
        method: 'card',
        amount: 100,
        cardNumber: '12345678',
        expiry: '12/26',
        cvc: '123',
      };

      const result = topUpSchema(mockDictionary).safeParse(invalidCard);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe('Custom card number error');
      }
    });

    it('should reject invalid expiry date format', () => {
      const invalidCard = {
        method: 'card',
        amount: 100,
        cardNumber: '1234567812345678',
        expiry: '13/26',
        cvc: '123',
      };

      const result = topUpSchema(mockDictionary).safeParse(invalidCard);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe('Custom expiry error');
      }
    });

    it('should reject cvc with invalid length', () => {
      const invalidCard = {
        method: 'card',
        amount: 100,
        cardNumber: '1234567812345678',
        expiry: '12/26',
        cvc: '12',
      };

      const result = topUpSchema(mockDictionary).safeParse(invalidCard);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe('Custom cvc error');
      }
    });
  });

  describe('sbp method', () => {
    it('should validate correct sbp values', () => {
      const validSbp = {
        method: 'sbp',
        amount: 500,
      };

      const result = topUpSchema(mockDictionary).safeParse(validSbp);
      expect(result.success).toBe(true);
    });

    it('should reject non-positive amount for sbp', () => {
      const invalidSbp = {
        method: 'sbp',
        amount: -10,
      };

      const result = topUpSchema(mockDictionary).safeParse(invalidSbp);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe('Custom min amount error');
      }
    });
  });

  describe('accountNumber method', () => {
    it('should validate correct accountNumber values', () => {
      const validAccount = {
        method: 'accountNumber',
        amount: 1500,
      };

      const result = topUpSchema(mockDictionary).safeParse(validAccount);
      expect(result.success).toBe(true);
    });

    it('should reject non-positive amount for accountNumber', () => {
      const invalidAccount = {
        method: 'accountNumber',
        amount: 0,
      };

      const result = topUpSchema(mockDictionary).safeParse(invalidAccount);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe('Custom min amount error');
      }
    });
  });

  describe('default fallback error messages', () => {
    it('should use fallback error messages when dictionary messages are missing', () => {
      const invalidCard = {
        method: 'card',
        amount: 0,
        cardNumber: '123',
        expiry: 'invalid',
        cvc: '1',
      };

      const result = topUpSchema(mockEmptyDictionary).safeParse(invalidCard);
      expect(result.success).toBe(false);
      if (!result.success) {
        const messages = result.error.issues.map((issue) => issue.message);
        expect(messages).toContain('Сумма должна быть больше 0');
        expect(messages).toContain('Введите полный номер карты');
        expect(messages).toContain('Укажите срок в формате ММ/ГГ');
        expect(messages).toContain('CVC должен состоять из 3 цифр');
      }
    });
  });

  describe('invalid method', () => {
    it('should reject unsupported method', () => {
      const invalidMethod = {
        method: 'unsupported_method',
        amount: 100,
      };

      const result = topUpSchema(mockDictionary).safeParse(invalidMethod);
      expect(result.success).toBe(false);
    });
  });
});
