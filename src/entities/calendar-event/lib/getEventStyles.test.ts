import { describe, it, expect } from 'vitest';
import { getEventStyles } from './getEventStyles';
import type { Dictionary } from '@/shared/lib/localization';

describe('getEventStyles', () => {
  const mockDict = {
    calendar: {
      categories: {
        items: {
          dividends: 'Dividends',
          coupons: 'Coupons',
          reports: 'Reports',
          meetings: 'Meetings',
          ipo: 'IPO',
        },
      },
    },
  } as unknown as Dictionary;

  it('should return correct styles and label for dividend', () => {
    const result = getEventStyles('dividend', mockDict);
    expect(result).toEqual({
      color: 'primary',
      bgClass: 'bg-primary/10 dark:bg-primary/30',
      label: 'Dividends',
    });
  });

  it('should return correct styles and label for coupon', () => {
    const result = getEventStyles('coupon', mockDict);
    expect(result).toEqual({
      color: 'success',
      bgClass: 'bg-success/10 dark:bg-success/30',
      label: 'Coupons',
    });
  });

  it('should return correct styles and label for report', () => {
    const result = getEventStyles('report', mockDict);
    expect(result).toEqual({
      color: 'purple-500',
      bgClass: 'bg-purple-500/10 dark:bg-purple-500/30',
      label: 'Reports',
    });
  });

  it('should return correct styles and label for meeting', () => {
    const result = getEventStyles('meeting', mockDict);
    expect(result).toEqual({
      color: 'danger',
      bgClass: 'bg-danger/10 dark:bg-danger/30',
      label: 'Meetings',
    });
  });

  it('should return correct styles and label for ipo', () => {
    const result = getEventStyles('ipo', mockDict);
    expect(result).toEqual({
      color: 'info',
      bgClass: 'bg-info/10 dark:bg-info/30',
      label: 'IPO',
    });
  });
});
