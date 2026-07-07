import { z } from 'zod';
import { type CalendarEventType } from '@/entities/calendar-event';
import { type CalendarViewMode } from '@/entities/calendar-event';

export const CALENDAR_TYPES: [CalendarEventType, ...CalendarEventType[]] = [
  'dividend',
  'coupon',
  'report',
  'meeting',
  'ipo',
];

export const CALENDAR_VIEW_MODES: [CalendarViewMode, ...CalendarViewMode[]] = ['month', 'week'];

export const defaultCalendarFilters = {
  view: 'month' as CalendarViewMode,
  date: new Date().toLocaleDateString('sv-SE'),
  types: CALENDAR_TYPES,
};

export const calendarFiltersSchema = z.object({
  view: z.enum(CALENDAR_VIEW_MODES).default('month'),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .default(() => new Date().toLocaleDateString('sv-SE')),
  types: z.array(z.enum(CALENDAR_TYPES)).default(CALENDAR_TYPES),
});

export type CalendarFiltersFormValues = z.input<typeof calendarFiltersSchema>;
