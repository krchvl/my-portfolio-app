export type TimeZone = 'Europe/Moscow' | 'Europe/London' | 'America/New_York';

export interface TimeZoneInfo {
  name: TimeZone;
  offset: string;
  label: string;
}

export const TIME_ZONES: Record<TimeZone, TimeZoneInfo> = {
  'Europe/Moscow': {
    name: 'Europe/Moscow',
    offset: 'UTC+3',
    label: '(UTC+3) Москва',
  },
  'Europe/London': {
    name: 'Europe/London',
    offset: 'UTC+0',
    label: '(UTC+0) Лондон',
  },
  'America/New_York': {
    name: 'America/New_York',
    offset: 'UTC-5',
    label: '(UTC-5) Нью-Йорк',
  },
};
