import { describe, it, expect } from 'vitest';
import { formatPercent } from './formatPercent';

describe('formatPercent', () => {
  it('should format positive percentage with plus sign by default', () => {
    expect(formatPercent(5)).toBe('+5%');
    expect(formatPercent(12.34)).toBe('+12.34%');
  });

  it('should format positive percentage without plus sign when showSign is false', () => {
    expect(formatPercent(5, false)).toBe('5%');
    expect(formatPercent(12.34, false)).toBe('12.34%');
  });

  it('should format negative percentage without plus sign regardless of showSign', () => {
    expect(formatPercent(-5, true)).toBe('-5%');
    expect(formatPercent(-5, false)).toBe('-5%');
  });

  it('should format zero without plus sign', () => {
    expect(formatPercent(0, true)).toBe('0%');
    expect(formatPercent(0, false)).toBe('0%');
  });

  it('should respect maximumFractionDigits parameter', () => {
    expect(formatPercent(12.3456, true, 2)).toBe('+12.35%');
    expect(formatPercent(12.3456, true, 0)).toBe('+12%');
    expect(formatPercent(12.3, true, 2)).toBe('+12.3%');
  });
});
