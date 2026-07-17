import type { AssetDetails } from '@/entities/asset';
import type { CalendarEvent, CalendarEventType } from '../';
import type { Dictionary } from '@/shared/lib/localization';

export const getTitleOfEvent = (data: AssetDetails, t: Dictionary, event: CalendarEvent) => {
  if (!data) return '';

  const mapTypes: Record<CalendarEventType, string> = {
    coupon: t.calendar.typeNames.coupons,
    dividend: t.calendar.typeNames.dividends,
    report: t.calendar.typeNames.reports,
    meeting: t.calendar.typeNames.meetings,
    ipo: t.calendar.typeNames.ipo,
  };

  return `${mapTypes[event.type]} ${data.name}`;
};
