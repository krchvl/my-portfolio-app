import { describe, it, expect } from 'vitest';
import { isSimplePin } from '../lib/isSimplePin';

describe('isSimplePin', () => {
  it('should return true for repeating digits', () => {
    expect(isSimplePin('0000')).toBe(true);
    expect(isSimplePin('1111')).toBe(true);
    expect(isSimplePin('999999')).toBe(true);
  });

  it('should return true for forward sequential numbers', () => {
    expect(isSimplePin('1234')).toBe(true);
    expect(isSimplePin('0123')).toBe(true);
    expect(isSimplePin('56789')).toBe(true);
  });

  it('should return true for reverse sequential numbers', () => {
    expect(isSimplePin('4321')).toBe(true);
    expect(isSimplePin('9876')).toBe(true);
    expect(isSimplePin('3210')).toBe(true);
  });

  it('should return false for complex and non-sequential PINs', () => {
    expect(isSimplePin('1357')).toBe(false);
    expect(isSimplePin('9421')).toBe(false);
    expect(isSimplePin('1212')).toBe(false);
    expect(isSimplePin('849201')).toBe(false);
  });

  it('should handle current logic limitations for wrap-around sequences', () => {
    expect(isSimplePin('9012')).toBe(false);
    expect(isSimplePin('2109')).toBe(false);
  });
});
