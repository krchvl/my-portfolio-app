import { describe, it, expect } from 'vitest';
import { getPeriodLabel } from './getPeriodLabel';
import type { Dictionary } from '@/shared/lib/localization';

const mockDictionary = {
  dashboard: {
    periods: {
      day: '1 Day',
      week: '1 Week',
      month: '1 Month',
      year: '1 Year',
    },
  },
} as unknown as Dictionary;

describe('getPeriodLabel', () => {
  it('should return correct translation label for each ChartPeriod', () => {
    expect(getPeriodLabel('1Д', mockDictionary)).toBe('1 Day');
    expect(getPeriodLabel('1Н', mockDictionary)).toBe('1 Week');
    expect(getPeriodLabel('1М', mockDictionary)).toBe('1 Month');
    expect(getPeriodLabel('1Г', mockDictionary)).toBe('1 Year');
  });
});
