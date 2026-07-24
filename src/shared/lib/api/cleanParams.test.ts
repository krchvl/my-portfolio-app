import { describe, it, expect } from 'vitest';
import { cleanParams } from './cleanParams';

describe('cleanParams', () => {
  it('should remove empty strings, null, and undefined values', () => {
    const input = {
      search: '',
      page: 1,
      filter: null,
      sort: undefined,
    };

    expect(cleanParams(input)).toEqual({ page: 1 });
  });

  it('should preserve falsy valid values like 0 and false', () => {
    const input = {
      count: 0,
      isActive: false,
    };

    expect(cleanParams(input)).toEqual({ count: 0, isActive: false });
  });

  it('should remove empty arrays and keep non-empty arrays', () => {
    const input = {
      tags: [],
      categories: ['news', 'tech'],
    };

    expect(cleanParams(input)).toEqual({ categories: ['news', 'tech'] });
  });
});
