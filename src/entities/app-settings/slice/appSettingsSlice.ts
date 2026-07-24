import type { PrimaryCurrency } from '@/shared/lib/currency';
import type { Language } from '@/shared/lib/localization/dicts';
import type { TimeZone } from '@/shared/lib/timezone';
import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export type AppTheme = 'light' | 'dark' | 'system';

export interface AppSettingsState {
  theme: AppTheme;
  language: Language;
  primaryCurrency: PrimaryCurrency;
  timeZone: TimeZone;
}

const getStorageItem = <T extends string>(key: string, fallback: T): T => {
  if (typeof window !== 'undefined') {
    const saved = localStorage.getItem(key);
    if (saved) return saved as T;
  }
  return fallback;
};

const initialState: AppSettingsState = {
  theme: getStorageItem<AppTheme>('app-theme', 'system'),
  language: getStorageItem<Language>('app-lang', 'ru'),
  primaryCurrency: getStorageItem<PrimaryCurrency>('app-currency', 'RUB'),
  timeZone: getStorageItem<TimeZone>('app-timezone', 'Europe/Moscow'),
};

export const appSettingsSlice = createSlice({
  name: 'appSettings',
  initialState,
  reducers: {
    setTheme: (state, action: PayloadAction<AppTheme>) => {
      state.theme = action.payload;
      localStorage.setItem('app-theme', action.payload);

      const root = window.document.documentElement;
      root.classList.remove('light', 'dark');

      if (action.payload === 'system') {
        const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches
          ? 'dark'
          : 'light';
        root.classList.add(systemTheme);
      } else {
        root.classList.add(action.payload);
      }
    },
    setLanguage: (state, action: PayloadAction<Language>) => {
      state.language = action.payload;
      localStorage.setItem('app-lang', action.payload);

      const root = window.document.documentElement;
      root.lang = action.payload;
    },
    setPrimaryCurrency: (state, action: PayloadAction<PrimaryCurrency>) => {
      state.primaryCurrency = action.payload;
      localStorage.setItem('app-currency', action.payload);
    },
    setTimeZone: (state, action: PayloadAction<TimeZone>) => {
      state.timeZone = action.payload;
      localStorage.setItem('app-timezone', action.payload);
    },
  },
});

export const { setTheme, setLanguage, setPrimaryCurrency, setTimeZone } = appSettingsSlice.actions;

export const appSettingsReducer = appSettingsSlice.reducer;

export const initAppTheme = () => {
  if (typeof window === 'undefined') return;

  const savedTheme = localStorage.getItem('app-theme') || 'system';
  const root = window.document.documentElement;
  root.classList.remove('light', 'dark');

  if (savedTheme === 'system') {
    const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
    root.classList.add(systemTheme);
  } else {
    root.classList.add(savedTheme);
  }
};

export const initAppLang = () => {
  if (typeof window === 'undefined') return;

  const savedLang = (localStorage.getItem('app-lang') as Language) || 'ru';

  const root = window.document.documentElement;
  root.lang = savedLang;
};
