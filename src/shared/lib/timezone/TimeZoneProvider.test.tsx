import type { ReactNode } from 'react';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { renderHook } from '@testing-library/react';
import { TimeZoneProvider } from './TimeZoneProvider';
import { useTimeZone } from './hooks/useTimeZone';

let mockLang = 'ru';

vi.mock('@/shared/lib/localization', () => ({
  useLang: () => ({
    lang: mockLang,
    t: {
      operations: {
        filters: {
          period: {
            today: 'Сегодня',
          },
        },
      },
    },
  }),
}));

describe('TimeZoneProvider', () => {
  beforeEach(() => {
    mockLang = 'ru';
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-05-15T12:00:00Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  const createWrapper = (timeZone: 'Europe/Moscow' | 'America/New_York') => {
    return ({ children }: { children: ReactNode }) => (
      <TimeZoneProvider timeZone={timeZone}>{children}</TimeZoneProvider>
    );
  };

  describe('useTimeZone hook guard', () => {
    it('should throw an error if used outside of TimeZoneProvider', () => {
      expect(() => renderHook(() => useTimeZone())).toThrow(
        'useTimeZone must be used within a TimeZoneProvider',
      );
    });
  });

  describe('Locale & English Language', () => {
    it('should fallback to en-US locale when lang is not ru', () => {
      mockLang = 'en';
      const { result } = renderHook(() => useTimeZone(), {
        wrapper: createWrapper('Europe/Moscow'),
      });

      const formatted = result.current.formatDate('2026-05-15T09:00:00Z', { template: 'date' });
      expect(formatted).toBe('05/15/2026');
    });
  });

  describe('formatDate', () => {
    it('should format date with default template and Moscow timeZone', () => {
      const { result } = renderHook(() => useTimeZone(), {
        wrapper: createWrapper('Europe/Moscow'),
      });

      const formatted = result.current.formatDate('2026-05-15T09:00:00Z');
      expect(formatted).toContain('15.05.2026');
      expect(formatted).toContain('12:00');
    });

    it('should handle different preset templates', () => {
      const { result } = renderHook(() => useTimeZone(), {
        wrapper: createWrapper('Europe/Moscow'),
      });

      const targetDate = new Date('2026-05-15T09:00:00Z');

      expect(result.current.formatDate(targetDate, { template: 'date' })).toBe('15.05.2026');
      expect(result.current.formatDate(targetDate, { template: 'time' })).toBe('12:00:00');
      expect(result.current.formatDate(targetDate, { template: 'short' })).toContain('15 мая');
    });

    it('should handle number (timestamp) input correctly', () => {
      const { result } = renderHook(() => useTimeZone(), {
        wrapper: createWrapper('Europe/Moscow'),
      });

      const timestamp = new Date('2026-05-15T09:00:00Z').getTime();
      expect(result.current.formatDate(timestamp, { template: 'date' })).toBe('15.05.2026');
    });

    it('should return empty string for invalid date', () => {
      const { result } = renderHook(() => useTimeZone(), {
        wrapper: createWrapper('Europe/Moscow'),
      });

      expect(result.current.formatDate('invalid-date')).toBe('');
    });
  });

  describe('formatDateTitle', () => {
    it('should append "Today" text if date is today in the selected timeZone', () => {
      const { result } = renderHook(() => useTimeZone(), {
        wrapper: createWrapper('Europe/Moscow'),
      });

      const todayDate = new Date('2026-05-15T10:00:00Z');
      expect(result.current.formatDateTitle(todayDate)).toBe('Сегодня, 15 мая');
    });

    it('should omit "Today" text when noNeedTodayText is true', () => {
      const { result } = renderHook(() => useTimeZone(), {
        wrapper: createWrapper('Europe/Moscow'),
      });

      const todayDate = new Date('2026-05-15T10:00:00Z');
      expect(result.current.formatDateTitle(todayDate, true)).toBe('15 мая');
    });

    it('should return formatted date without "Today" for past or future dates', () => {
      const { result } = renderHook(() => useTimeZone(), {
        wrapper: createWrapper('Europe/Moscow'),
      });

      const pastDate = new Date('2026-05-10T10:00:00Z');
      expect(result.current.formatDateTitle(pastDate)).toBe('10 мая');
    });
  });

  describe('formatDateRelative', () => {
    it('should format date for today', () => {
      const { result } = renderHook(() => useTimeZone(), {
        wrapper: createWrapper('Europe/Moscow'),
      });

      const todayIso = '2026-05-15T09:00:00Z';
      expect(result.current.formatDateRelative(todayIso)).toBe('Сегодня, 12:00');
    });

    it('should format date for yesterday', () => {
      const { result } = renderHook(() => useTimeZone(), {
        wrapper: createWrapper('Europe/Moscow'),
      });

      const yesterdayIso = '2026-05-14T09:00:00Z';
      expect(result.current.formatDateRelative(yesterdayIso)).toBe('Вчера, 12:00');
    });

    it('should format full date for older dates', () => {
      const { result } = renderHook(() => useTimeZone(), {
        wrapper: createWrapper('Europe/Moscow'),
      });

      const olderIso = '2026-05-10T09:00:00Z';
      expect(result.current.formatDateRelative(olderIso)).toBe('10 мая, 12:00');
    });

    it('should calculate target date relative to different timeZone (America/New_York)', () => {
      const { result } = renderHook(() => useTimeZone(), {
        wrapper: createWrapper('America/New_York'),
      });

      const dateIso = '2026-05-15T02:00:00Z'; // 14 мая 22:00 в New York
      expect(result.current.formatDateRelative(dateIso)).toBe('Вчера, 22:00');
    });
  });

  describe('formatTimeRelative', () => {
    it('should return relative time for seconds, minutes, hours and days', () => {
      const { result } = renderHook(() => useTimeZone(), {
        wrapper: createWrapper('Europe/Moscow'),
      });

      const thirtySecondsAgo = '2026-05-15T11:59:30Z';
      expect(result.current.formatTimeRelative(thirtySecondsAgo)).toBe('сейчас');

      const tenMinutesAgo = '2026-05-15T11:50:00Z';
      expect(result.current.formatTimeRelative(tenMinutesAgo)).toBe('10 минут назад');

      const twoHoursAgo = '2026-05-15T10:00:00Z';
      expect(result.current.formatTimeRelative(twoHoursAgo)).toBe('2 часа назад');

      const threeDaysAgo = '2026-05-12T12:00:00Z';
      expect(result.current.formatTimeRelative(threeDaysAgo)).toBe('3 дня назад');
    });
  });

  describe('formatEventTime', () => {
    it('should return empty string for invalid ISO string', () => {
      const { result } = renderHook(() => useTimeZone(), {
        wrapper: createWrapper('Europe/Moscow'),
      });

      expect(result.current.formatEventTime('invalid-date')).toBe('');
    });

    it('should format time string if event is today', () => {
      const { result } = renderHook(() => useTimeZone(), {
        wrapper: createWrapper('Europe/Moscow'),
      });

      const todayEvent = '2026-05-15T09:00:00Z';
      expect(result.current.formatEventTime(todayEvent)).toBe('12:00');
    });

    it('should format capitalized relative day for yesterday, tomorrow, or other days', () => {
      const { result } = renderHook(() => useTimeZone(), {
        wrapper: createWrapper('Europe/Moscow'),
      });

      const yesterdayEvent = '2026-05-14T09:00:00Z';
      expect(result.current.formatEventTime(yesterdayEvent)).toBe('Вчера');

      const tomorrowEvent = '2026-05-16T09:00:00Z';
      expect(result.current.formatEventTime(tomorrowEvent)).toBe('Завтра');

      const futureEvent = '2026-05-20T09:00:00Z';
      expect(result.current.formatEventTime(futureEvent)).toBe('Через 5 дней');
    });
  });
});
