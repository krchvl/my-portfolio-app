import type { Dictionary } from '@/shared/lib/localization';

export function formatDateTitle(
  date: Date,
  noNeedTodayText?: boolean,
  locale: string = 'ru-RU',
  t?: Dictionary,
): string {
  const today = new Date();
  const isToday = date.toDateString() === today.toDateString();

  const formatted = date.toLocaleDateString(locale, {
    day: 'numeric',
    month: 'long',
  });

  return isToday && !noNeedTodayText
    ? `${t?.operations.filters.period.today}, ${formatted}`
    : formatted;
}
