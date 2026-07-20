import type { ReactNode } from 'react';
import { useLang } from '@/shared/lib/localization';
import { TimeZoneContext } from './TimeZoneContext';
import { TIME_ZONES, type TimeZone } from './types';

interface TimeZoneProviderProps {
  children: ReactNode;
  timeZone: TimeZone;
}

const PRESETS: Record<string, Intl.DateTimeFormatOptions> = {
  datetime: {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  },
  date: { year: 'numeric', month: '2-digit', day: '2-digit' },
  time: { hour: '2-digit', minute: '2-digit', second: '2-digit' },
  short: { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' },
};

export function TimeZoneProvider({ children, timeZone }: TimeZoneProviderProps) {
  const { lang, t } = useLang();
  const locale = lang === 'ru' ? 'ru-RU' : 'en-US';

  const getNowInTimeZone = (): Date => {
    const now = new Date();
    const tzString = now.toLocaleString('en-US', { timeZone });
    return new Date(tzString);
  };

  const formatDate = (
    date: string | number | Date,
    options: { template?: 'datetime' | 'date' | 'time' | 'short' } = {},
  ) => {
    const { template = 'datetime' } = options;
    const dateObj = date instanceof Date ? date : new Date(date);
    if (isNaN(dateObj.getTime())) return '';

    return new Intl.DateTimeFormat(locale, { ...PRESETS[template], timeZone }).format(dateObj);
  };

  const formatDateTitle = (date: Date, noNeedTodayText?: boolean): string => {
    const today = getNowInTimeZone();
    const isToday = date.toDateString() === today.toDateString();

    const formatted = date.toLocaleDateString(locale, {
      day: 'numeric',
      month: 'long',
      timeZone,
    });

    return isToday && !noNeedTodayText
      ? `${t.operations.filters.period.today}, ${formatted}`
      : formatted;
  };

  const formatDateRelative = (dateString: string): string => {
    const date = new Date(dateString);
    const now = getNowInTimeZone();

    const targetDateTz = new Date(date.toLocaleString('en-US', { timeZone }));

    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfYesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
    const startOfOperationDay = new Date(
      targetDateTz.getFullYear(),
      targetDateTz.getMonth(),
      targetDateTz.getDate(),
    );

    const timeStr = date.toLocaleTimeString(locale, {
      hour: '2-digit',
      minute: '2-digit',
      timeZone,
    });

    if (
      startOfOperationDay.getTime() === startOfToday.getTime() ||
      startOfOperationDay.getTime() === startOfYesterday.getTime()
    ) {
      const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
      const diffDays = startOfOperationDay.getTime() === startOfToday.getTime() ? 0 : -1;
      const relativeDay = rtf.format(diffDays, 'day');
      const capitalizedDay = relativeDay.charAt(0).toUpperCase() + relativeDay.slice(1);

      return `${capitalizedDay}, ${timeStr}`;
    }

    const dateStr = date.toLocaleDateString(locale, {
      day: 'numeric',
      month: 'long',
      timeZone,
    });

    return `${dateStr}, ${timeStr}`;
  };

  const formatTimeRelative = (isoString: string): string => {
    const date = new Date(isoString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });

    if (diffInSeconds < 60) return rtf.format(0, 'second');

    const diffInMinutes = Math.floor(diffInSeconds / 60);
    if (diffInMinutes < 60) return rtf.format(-diffInMinutes, 'minute');

    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return rtf.format(-diffInHours, 'hour');

    const diffInDays = Math.floor(diffInHours / 24);
    return rtf.format(-diffInDays, 'day');
  };

  const formatEventTime = (isoString: string): string => {
    const date = new Date(isoString);
    if (isNaN(date.getTime())) return '';

    const now = getNowInTimeZone();

    const targetDateTz = new Date(date.toLocaleString('en-US', { timeZone }));

    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfTargetDay = new Date(
      targetDateTz.getFullYear(),
      targetDateTz.getMonth(),
      targetDateTz.getDate(),
    );

    if (startOfTargetDay.getTime() === startOfToday.getTime()) {
      return date.toLocaleTimeString(locale, {
        hour: '2-digit',
        minute: '2-digit',
        timeZone,
      });
    }

    const oneDayMs = 24 * 60 * 60 * 1000;

    const systemTodayMidnight = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    const systemTargetMidnight = Date.UTC(
      targetDateTz.getFullYear(),
      targetDateTz.getMonth(),
      targetDateTz.getDate(),
    );

    const diffDays = Math.round((systemTargetMidnight - systemTodayMidnight) / oneDayMs);

    const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });

    const relativeStr = rtf.format(diffDays, 'day');

    return relativeStr.charAt(0).toUpperCase() + relativeStr.slice(1);
  };

  return (
    <TimeZoneContext.Provider
      value={{
        timeZone,
        timeZones: TIME_ZONES,
        formatDate,
        formatDateTitle,
        formatDateRelative,
        formatTimeRelative,
        formatEventTime,
      }}
    >
      {children}
    </TimeZoneContext.Provider>
  );
}
