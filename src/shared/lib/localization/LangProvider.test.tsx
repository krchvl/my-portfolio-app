import type { ReactNode } from 'react';
import { describe, it, expect, vi } from 'vitest';
import { renderHook } from '@testing-library/react';
import { LangProvider } from './LangProvider';
import { useLang } from './hooks/useLang';
import type { Language } from './dicts';
import { formatForDate } from '@/shared/lib/localization/formatForDate';

vi.mock('./dicts', () => ({
  dicts: {
    ru: { title: 'Привет' },
    en: { title: 'Hello' },
  },
}));

describe('LangProvider & useLang', () => {
  const createWrapper = (lang: Language) => {
    return ({ children }: { children: ReactNode }) => (
      <LangProvider lang={lang}>{children}</LangProvider>
    );
  };

  describe('useLang hook guard', () => {
    it('should throw an error if used outside of LangProvider', () => {
      expect(() => renderHook(() => useLang())).toThrow(
        'useLang must be used within a LangProvider',
      );
    });
  });

  describe('context value delivery', () => {
    it('should return correct language and dictionary for "ru"', () => {
      const { result } = renderHook(() => useLang(), {
        wrapper: createWrapper('ru' as Language),
      });

      expect(result.current.lang).toBe('ru');
      expect(result.current.t).toEqual({ title: 'Привет' });
    });

    it('should return correct language and dictionary for "en"', () => {
      const { result } = renderHook(() => useLang(), {
        wrapper: createWrapper('en' as Language),
      });

      expect(result.current.lang).toBe('en');
      expect(result.current.t).toEqual({ title: 'Hello' });
    });
  });
});

describe('formatForDate', () => {
  it('should return "ru-RU" when locale is "ru"', () => {
    const result = formatForDate('ru' as Language);
    expect(result).toBe('ru-RU');
  });

  it('should return "en-US" when locale is "en"', () => {
    const result = formatForDate('en' as Language);
    expect(result).toBe('en-US');
  });
});
