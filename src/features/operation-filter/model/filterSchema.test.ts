import { describe, it, expect } from 'vitest';
import { operationFiltersSchema, defaultFilters } from './filterSchema';

describe('operationFiltersSchema', () => {
  const validFormValues = {
    search: 'AAPL',
    periodType: 'month' as const,
    dateFrom: '2024-01-01',
    dateTo: '2024-01-31',
    types: ['buy', 'sell'] as const,
    instruments: ['shares', 'etf'] as const,
    amountFrom: '100',
    amountTo: '500',
  };

  it('should validate and transform valid filter values', () => {
    const result = operationFiltersSchema.safeParse(validFormValues);

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toEqual({
        search: 'AAPL',
        periodType: 'month',
        dateFrom: '2024-01-01',
        dateTo: '2024-01-31',
        types: ['buy', 'sell'],
        instruments: ['shares', 'etf'],
        amountFrom: 100,
        amountTo: 500,
      });
    }
  });

  it('should transform empty string values for dates and amounts to undefined', () => {
    const input = {
      ...defaultFilters,
      dateFrom: '',
      dateTo: '',
      amountFrom: '',
      amountTo: '',
    };

    const result = operationFiltersSchema.safeParse(input);

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.dateFrom).toBeUndefined();
      expect(result.data.dateTo).toBeUndefined();
      expect(result.data.amountFrom).toBeUndefined();
      expect(result.data.amountTo).toBeUndefined();
    }
  });

  it('should fail when amountFrom is greater than amountTo', () => {
    const input = {
      ...validFormValues,
      amountFrom: '1000',
      amountTo: '500',
    };

    const result = operationFiltersSchema.safeParse(input);

    expect(result.success).toBe(false);
    if (!result.success) {
      const issue = result.error.issues.find((i) => i.path.includes('amountTo'));
      expect(issue?.message).toBe('Минимальная сумма не может быть больше максимальной');
    }
  });

  it('should fail when dateFrom is later than dateTo', () => {
    const input = {
      ...validFormValues,
      dateFrom: '2024-02-01',
      dateTo: '2024-01-01',
    };

    const result = operationFiltersSchema.safeParse(input);

    expect(result.success).toBe(false);
    if (!result.success) {
      const issue = result.error.issues.find((i) => i.path.includes('dateTo'));
      expect(issue?.message).toBe('Дата начала не может быть позже даты окончания');
    }
  });

  it('should fail when negative amount values are provided', () => {
    const input = {
      ...validFormValues,
      amountFrom: '-50',
    };

    const result = operationFiltersSchema.safeParse(input);

    expect(result.success).toBe(false);
    if (!result.success) {
      const issue = result.error.issues.find((i) => i.path.includes('amountFrom'));
      expect(issue).toBeDefined();
    }
  });

  it('should fail on invalid enum values for types or instruments', () => {
    const invalidInput = {
      ...validFormValues,
      types: ['invalid_type'],
      instruments: ['invalid_instrument'],
    };

    const result = operationFiltersSchema.safeParse(invalidInput);

    expect(result.success).toBe(false);
    if (!result.success) {
      const paths = result.error.issues.map((i) => i.path[0]);
      expect(paths).toContain('types');
      expect(paths).toContain('instruments');
    }
  });

  it('should verify defaultFilters contains expected defaults', () => {
    expect(defaultFilters).toEqual({
      periodType: undefined,
      dateFrom: '',
      dateTo: '',
      types: ['buy', 'sell', 'dividend', 'topUp', 'withdrawal', 'transfer'],
      instruments: ['shares', 'bonds', 'etf', 'currency'],
      amountFrom: '',
      amountTo: '',
    });
  });
});
