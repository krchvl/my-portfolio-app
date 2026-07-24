import { describe, it, expect } from 'vitest';
import { isCustomError } from './isCustomError';

describe('isCustomError', () => {
  it('should return true for valid CustomApiError objects', () => {
    const validError = { status: 'CUSTOM_ERROR', error: 'Unauthorized' };
    expect(isCustomError(validError)).toBe(true);
  });

  it('should return false for invalid payloads without throwing errors', () => {
    expect(isCustomError(null)).toBe(false);
    expect(isCustomError(undefined)).toBe(false);
    expect(isCustomError('string error')).toBe(false);
    expect(isCustomError({ status: 'OTHER_ERROR' })).toBe(false);
    expect(isCustomError({ status: 'CUSTOM_ERROR' })).toBe(false);
  });
});
