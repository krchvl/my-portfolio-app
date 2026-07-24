import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { calendarFiltersSchema, CALENDAR_TYPES } from './filterSchema';

describe('calendarFiltersSchema', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-07-23T12:00:00Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should parse valid input correctly', () => {
    const input = {
      view: 'week' as const,
      date: '2026-07-25',
      types: ['dividend', 'report'] as const,
    };

    const result = calendarFiltersSchema.safeParse(input);

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toEqual(input);
    }
  });

  it('should apply default values when input is empty or undefined fields are passed', () => {
    const result = calendarFiltersSchema.safeParse({});

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toEqual({
        view: 'month',
        date: '2026-07-23',
        types: CALENDAR_TYPES,
      });
    }
  });

  it('should fail validation when date format does not match YYYY-MM-DD', () => {
    const invalidDates = ['23-07-2026', '2026/07/23', 'invalid-date', '2026-7-23'];

    invalidDates.forEach((date) => {
      const result = calendarFiltersSchema.safeParse({ date });
      expect(result.success).toBe(false);
    });
  });

  it('should fail validation when invalid view mode or event type is passed', () => {
    const invalidViewResult = calendarFiltersSchema.safeParse({ view: 'year' });
    const invalidTypeResult = calendarFiltersSchema.safeParse({ types: ['unknown_type'] });

    expect(invalidViewResult.success).toBe(false);
    expect(invalidTypeResult.success).toBe(false);
  });
});
