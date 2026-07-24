import { describe, it, expect } from 'vitest';
import {
  notificationFiltersSchema,
  defaultNotificationFilters,
  NOTIFICATION_FILTER_TYPES,
  NOTIFICATION_STATUSES,
} from './filterSchema';

describe('notificationFiltersSchema', () => {
  it('should validate valid filter categories and statuses', () => {
    const validInputs = [
      { category: 'finance', status: 'unread' },
      { category: 'portfolio', status: 'read' },
      { category: 'market', status: 'all' },
      { category: 'system', status: 'unread' },
      { category: 'all', status: 'all' },
    ];

    validInputs.forEach((input) => {
      const result = notificationFiltersSchema.safeParse(input);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toEqual(input);
      }
    });
  });

  it('should apply default values when fields are undefined or empty object is passed', () => {
    const result = notificationFiltersSchema.safeParse({});

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toEqual(defaultNotificationFilters);
    }
  });

  it('should fail validation when invalid category is provided', () => {
    const result = notificationFiltersSchema.safeParse({
      category: 'invalid_category',
      status: 'all',
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      const issue = result.error.issues.find((i) => i.path.includes('category'));
      expect(issue).toBeDefined();
    }
  });

  it('should fail validation when invalid status is provided', () => {
    const result = notificationFiltersSchema.safeParse({
      category: 'all',
      status: 'invalid_status',
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      const issue = result.error.issues.find((i) => i.path.includes('status'));
      expect(issue).toBeDefined();
    }
  });

  it('should export correct filter constants array elements', () => {
    expect(NOTIFICATION_FILTER_TYPES).toEqual(['all', 'finance', 'portfolio', 'market', 'system']);

    expect(NOTIFICATION_STATUSES).toEqual(['all', 'unread', 'read']);
  });
});
