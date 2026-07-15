import { getEventStyles } from '@/entities/calendar-event/lib/getEventStyles';
import { CALENDAR_TYPES } from './filterSchema';
import type { Dictionary } from '@/shared/lib/localization';

export function getEventCategories(t: Dictionary) {
  return CALENDAR_TYPES.map((id) => ({
    id,
    ...getEventStyles(id, t),
  }));
}
