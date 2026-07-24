import { describe, it, expect } from 'vitest';
import type { Dictionary } from '@/shared/lib/localization';
import { getPasswordStrength } from './getPasswordStrength';

const mockDictionary = {
  settings: {
    security: {
      changePassword: {
        strength: {
          lowest: 'Lowest Localized',
          low: 'Low Localized',
          medium: 'Medium Localized',
          high: 'High Localized',
        },
      },
    },
  },
} as unknown as Dictionary;

describe('getPasswordStrength', () => {
  it('should return lowest strength for empty password string', () => {
    const result = getPasswordStrength('', mockDictionary);

    expect(result).toEqual({
      score: 0,
      strength: 'Lowest Localized',
      color: 'bg-info',
    });
  });

  it('should return low strength for weak passwords with score 2 or less', () => {
    const result = getPasswordStrength('abc1', mockDictionary);

    expect(result).toEqual({
      score: 2,
      strength: 'Low Localized',
      color: 'bg-danger',
    });
  });

  it('should return medium strength for passwords with score 3 or 4', () => {
    const result = getPasswordStrength('Pass123', mockDictionary);

    expect(result).toEqual({
      score: 3,
      strength: 'Medium Localized',
      color: 'bg-warning',
    });
  });

  it('should return high strength for passwords with max score 5', () => {
    const result = getPasswordStrength('Password123!', mockDictionary);

    expect(result).toEqual({
      score: 5,
      strength: 'High Localized',
      color: 'bg-success',
    });
  });

  it('should fallback to default Russian translations when dictionary values are missing', () => {
    const emptyDictionary = {} as Dictionary;

    expect(getPasswordStrength('', emptyDictionary)).toEqual({
      score: 0,
      strength: 'Низкая',
      color: 'bg-info',
    });

    expect(getPasswordStrength('a', emptyDictionary)).toEqual({
      score: 1,
      strength: 'Слабая',
      color: 'bg-danger',
    });

    expect(getPasswordStrength('Password123', emptyDictionary)).toEqual({
      score: 4,
      strength: 'Средняя',
      color: 'bg-warning',
    });

    expect(getPasswordStrength('Password123!', emptyDictionary)).toEqual({
      score: 5,
      strength: 'Высокая',
      color: 'bg-success',
    });
  });
});
