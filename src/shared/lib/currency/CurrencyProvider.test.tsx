import type { ReactNode } from 'react';
import { describe, it, expect, vi } from 'vitest';
import { renderHook } from '@testing-library/react';
import { CurrencyProvider } from './CurrencyProvider';
import { useCurrency } from './hooks/useCurrency';
import type { PrimaryCurrency } from './types';
import { type Dictionary, useLang } from '@/shared/lib/localization';

vi.mock('@/shared/lib/localization', () => ({
  useLang: vi.fn(() => ({
    lang: 'ru',
  })),
}));

describe('CurrencyProvider', () => {
  const createWrapper = (currency: PrimaryCurrency) => {
    return ({ children }: { children: ReactNode }) => (
      <CurrencyProvider currency={currency}>{children}</CurrencyProvider>
    );
  };

  describe('currency symbol', () => {
    it('should return correct symbol for active currency', () => {
      const { result } = renderHook(() => useCurrency(), {
        wrapper: createWrapper('USD'),
      });

      expect(result.current.symbol).toBe('$');
    });
  });

  describe('useCurrency hook guard', () => {
    it('should throw an error if used outside of CurrencyProvider', () => {
      expect(() => renderHook(() => useCurrency())).toThrow(
        'useCurrency must be used within a CurrencyProvider',
      );
    });
  });

  describe('conversions', () => {
    it('should not convert values when active currency is RUB', () => {
      const { result } = renderHook(() => useCurrency(), {
        wrapper: createWrapper('RUB'),
      });

      expect(result.current.toActiveCurrency(9050)).toBe(9050);
      expect(result.current.toBaseCurrency(9050)).toBe(9050);
    });

    it('should correctly convert values to active currency (USD)', () => {
      const { result } = renderHook(() => useCurrency(), {
        wrapper: createWrapper('USD'),
      });

      expect(result.current.toActiveCurrency(9050)).toBe(100);
    });

    it('should correctly convert values back to base currency from active (USD)', () => {
      const { result } = renderHook(() => useCurrency(), {
        wrapper: createWrapper('USD'),
      });

      expect(result.current.toBaseCurrency(100)).toBe(9050);
    });
  });

  describe('format', () => {
    it('should format money in active currency with conversion by default', () => {
      const { result } = renderHook(() => useCurrency(), {
        wrapper: createWrapper('USD'),
      });

      const formatted = result.current.format(9050);
      expect(formatted).toContain('100');
      expect(formatted).toContain('$');
    });

    it('should format money without conversion when convert option is false', () => {
      const { result } = renderHook(() => useCurrency(), {
        wrapper: createWrapper('USD'),
      });

      const formatted = result.current.format(100, { convert: false });
      expect(formatted).toContain('100');
      expect(formatted).toContain('$');
    });

    it('should prepend plus sign for positive values when showSign is true', () => {
      const { result } = renderHook(() => useCurrency(), {
        wrapper: createWrapper('RUB'),
      });

      expect(result.current.format(100, { showSign: true })).toMatch(/^\+/);
    });

    it('should not prepend plus sign for negative values even if showSign is true', () => {
      const { result } = renderHook(() => useCurrency(), {
        wrapper: createWrapper('RUB'),
      });

      expect(result.current.format(-100, { showSign: true })).not.toMatch(/^\+/);
    });

    it('should respect decimals option', () => {
      const { result } = renderHook(() => useCurrency(), {
        wrapper: createWrapper('RUB'),
      });

      const formatted = result.current.format(100.556, { decimals: 2 });
      expect(formatted).toContain('100,56');
    });

    it('should format using en-US locale formatting when lang is not ru', () => {
      vi.mocked(useLang).mockReturnValueOnce({ lang: 'en', t: {} as Dictionary });

      const { result } = renderHook(() => useCurrency(), {
        wrapper: createWrapper('USD'),
      });

      const formatted = result.current.format(100, { convert: false, decimals: 2 });
      expect(formatted).toContain('100.00');
    });
  });
});
