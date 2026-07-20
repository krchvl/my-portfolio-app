import { createContext } from 'react';
import type { TimeZone, TimeZoneInfo } from './types';

export interface CalendarDay {
  date: Date;
  isCurrentMonth: boolean;
  isToday: boolean;
  dateString: string;
}

interface FormatDateOptions {
  template?: 'datetime' | 'date' | 'time' | 'short';
}

interface TimeZoneContextType {
  timeZone: TimeZone;
  timeZones: Record<TimeZone, TimeZoneInfo>;
  formatDate: (date: string | number | Date, options?: FormatDateOptions) => string;
  formatDateTitle: (date: Date, noNeedTodayText?: boolean) => string;
  formatDateRelative: (dateString: string) => string;
  formatTimeRelative: (isoString: string) => string;
  formatEventTime: (isoString: string) => string;
}

export const TimeZoneContext = createContext<TimeZoneContextType | undefined>(undefined);
