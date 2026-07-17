import { baseApi } from '@/shared/api/baseApi';
import type { CalendarEventsResponse, GetCalendarEventsQueryParams } from '../model/types';

export const calendarEventApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getCalendarEvents: build.query<CalendarEventsResponse, GetCalendarEventsQueryParams | void>({
      query: (params) => ({
        url: '/api/calendar/events',
        method: 'GET',
        params: params || {},
      }),
      providesTags: ['CalendarEvent'],
    }),
  }),
});

export const { useGetCalendarEventsQuery } = calendarEventApi;
