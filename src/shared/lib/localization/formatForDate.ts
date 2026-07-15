import type { Language } from './dicts';

export function formatForDate(locale: Language) {
  switch (locale) {
    case 'ru':
      return 'ru-RU';
    case 'en':
      return 'en-US';
  }
}
