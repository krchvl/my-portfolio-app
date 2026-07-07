import { getEventStyles } from '@/entities/calendar-event/lib/getEventStyles';
import { CALENDAR_TYPES } from './filterSchema';

export const EVENT_CATEGORIES = CALENDAR_TYPES.map((id) => ({
  id,
  ...getEventStyles(id),
}));
