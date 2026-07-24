import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  appSettingsReducer,
  setTheme,
  setLanguage,
  setPrimaryCurrency,
  setTimeZone,
  initAppTheme,
  initAppLang,
  type AppSettingsState,
} from './appSettingsSlice';
import type { Language } from '@/shared/lib/localization/dicts';
import type { PrimaryCurrency } from '@/shared/lib/currency';
import type { TimeZone } from '@/shared/lib/timezone';

const mockMatchMedia = (matches: boolean) => {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: typeof matches === 'boolean' ? matches : query.includes('dark'),
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
};

describe('appSettingsSlice', () => {
  const initialState: AppSettingsState = {
    theme: 'system',
    language: 'ru',
    primaryCurrency: 'RUB',
    timeZone: 'Europe/Moscow',
  };

  beforeEach(() => {
    localStorage.clear();
    document.documentElement.className = '';
    document.documentElement.lang = '';
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  describe('Reducers', () => {
    it('should return default state when passed empty action', () => {
      const result = appSettingsReducer(undefined, { type: '' });
      expect(result).toEqual(initialState);
    });

    it('should load initial state from localStorage', async () => {
      localStorage.setItem('app-theme', 'dark');
      localStorage.setItem('app-lang', 'en');
      localStorage.setItem('app-currency', 'USD');
      localStorage.setItem('app-timezone', 'America/New_York');
      vi.resetModules();
      const { appSettingsReducer: freshReducer } = await import('./appSettingsSlice');
      const state = freshReducer(undefined, { type: '' });
      expect(state.theme).toBe('dark');
      expect(state.language).toBe('en');
      expect(state.primaryCurrency).toBe('USD');
      expect(state.timeZone).toBe('America/New_York');
    });

    it('should handle setTheme with explicit light theme', () => {
      const nextState = appSettingsReducer(initialState, setTheme('light'));

      expect(nextState.theme).toBe('light');
      expect(localStorage.getItem('app-theme')).toBe('light');
      expect(document.documentElement.classList.contains('light')).toBe(true);
      expect(document.documentElement.classList.contains('dark')).toBe(false);
    });

    it('should handle setTheme with explicit dark theme', () => {
      const nextState = appSettingsReducer(initialState, setTheme('dark'));

      expect(nextState.theme).toBe('dark');
      expect(localStorage.getItem('app-theme')).toBe('dark');
      expect(document.documentElement.classList.contains('dark')).toBe(true);
      expect(document.documentElement.classList.contains('light')).toBe(false);
    });

    it('should handle setTheme with system theme and dark matchMedia', () => {
      mockMatchMedia(true);

      const nextState = appSettingsReducer(initialState, setTheme('system'));

      expect(nextState.theme).toBe('system');
      expect(localStorage.getItem('app-theme')).toBe('system');
      expect(document.documentElement.classList.contains('dark')).toBe(true);
    });

    it('should handle setTheme with system theme and light matchMedia', () => {
      mockMatchMedia(false);

      const nextState = appSettingsReducer(initialState, setTheme('system'));

      expect(nextState.theme).toBe('system');
      expect(localStorage.getItem('app-theme')).toBe('system');
      expect(document.documentElement.classList.contains('light')).toBe(true);
    });

    it('should handle setLanguage', () => {
      const newLang: Language = 'en' as Language;
      const nextState = appSettingsReducer(initialState, setLanguage(newLang));

      expect(nextState.language).toBe(newLang);
      expect(localStorage.getItem('app-lang')).toBe(newLang);
      expect(document.documentElement.lang).toBe(newLang);
    });

    it('should handle setPrimaryCurrency', () => {
      const newCurrency: PrimaryCurrency = 'USD';
      const nextState = appSettingsReducer(initialState, setPrimaryCurrency(newCurrency));

      expect(nextState.primaryCurrency).toBe(newCurrency);
      expect(localStorage.getItem('app-currency')).toBe(newCurrency);
    });

    it('should handle setTimeZone', () => {
      const newTimeZone: TimeZone = 'America/New_York';
      const nextState = appSettingsReducer(initialState, setTimeZone(newTimeZone));

      expect(nextState.timeZone).toBe(newTimeZone);
      expect(localStorage.getItem('app-timezone')).toBe(newTimeZone);
    });
  });

  describe('Init Helpers', () => {
    describe('initAppTheme', () => {
      it('should apply saved light theme from localStorage', () => {
        localStorage.setItem('app-theme', 'light');

        initAppTheme();

        expect(document.documentElement.classList.contains('light')).toBe(true);
      });

      it('should apply fallback system theme with dark mode when localStorage is empty', () => {
        mockMatchMedia(true);

        initAppTheme();

        expect(document.documentElement.classList.contains('dark')).toBe(true);
      });

      it('should apply fallback system theme with light mode when localStorage is empty', () => {
        mockMatchMedia(false);

        initAppTheme();

        expect(document.documentElement.classList.contains('light')).toBe(true);
      });

      it('should handle undefined window in initAppTheme', async () => {
        vi.stubGlobal('window', undefined);
        vi.resetModules();
        const { initAppTheme: freshInitTheme } = await import('./appSettingsSlice');
        expect(() => freshInitTheme()).not.toThrow();
      });
    });

    describe('initAppLang', () => {
      it('should apply saved language from localStorage', () => {
        localStorage.setItem('app-lang', 'en');

        initAppLang();

        expect(document.documentElement.lang).toBe('en');
      });

      it('should apply default "ru" language when localStorage is empty', () => {
        initAppLang();

        expect(document.documentElement.lang).toBe('ru');
      });

      it('should handle undefined window in initAppLang', async () => {
        vi.stubGlobal('window', undefined);
        vi.resetModules();
        const { initAppLang: freshInitLang } = await import('./appSettingsSlice');
        expect(() => freshInitLang()).not.toThrow();
      });
    });
  });
});
