export type CalendarEventType = 'dividend' | 'coupon' | 'report' | 'meeting' | 'ipo';

export type CalendarViewMode = 'month' | 'week';

export interface CalendarEvent {
  id: string;
  assetId?: string;
  title: string;
  type: CalendarEventType;
  date: string;
  time?: string;
  amount?: number;
}

export interface GetCalendarEventsQueryParams {
  dateFrom: string;
  dateTo: string;
  types?: CalendarEventType[];
}

export interface CalendarEventsResponse {
  data: CalendarEvent[];
}
