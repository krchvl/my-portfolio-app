import { describe, it, expect } from 'vitest';
import { getNotificationStyles } from './getNotificationStyles';
import { DollarSign, Briefcase, TrendingUp, Settings, type LucideIcon } from 'lucide-react';
import type { NotificationCategory } from '../model/types';
import type { Dictionary } from '@/shared/lib/localization';

const mockDict = {
  notifications: {
    tabs: {
      finance: 'Finance',
      portfolio: 'Portfolio',
      market: 'Market',
      system: 'System',
    },
  },
} as unknown as Dictionary;

describe('getNotificationStyles', () => {
  const cases: Array<[NotificationCategory, LucideIcon, string]> = [
    ['finance', DollarSign, 'Finance'],
    ['portfolio', Briefcase, 'Portfolio'],
    ['market', TrendingUp, 'Market'],
    ['system', Settings, 'System'],
  ];

  it.each(cases)(
    'returns correct icon and label for "%s" category',
    (category, expectedIcon, expectedLabel) => {
      const result = getNotificationStyles(category, mockDict);

      expect(result.icon).toBe(expectedIcon);
      expect(result.label).toBe(expectedLabel);
    },
  );

  it('returns default system styles for unknown category', () => {
    const result = getNotificationStyles('unknown' as NotificationCategory, mockDict);

    expect(result.icon).toBe(Settings);
    expect(result.label).toBe('System');
  });
});
