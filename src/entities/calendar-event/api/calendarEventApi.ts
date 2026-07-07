import { baseApi } from '@/shared/api/baseApi';
import delay from '@/shared/lib/delay';
import { type CalendarEventsResponse, type GetCalendarEventsQueryParams } from '../model/types';
import { getMockCalendarEvents } from '../model/mocks';

export const calendarEventApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getCalendarEvents: build.query<CalendarEventsResponse, GetCalendarEventsQueryParams>({
      queryFn: async (rawParams) => {
        try {
          await delay(750);
          let result = getMockCalendarEvents();

          if (rawParams) {
            const { dateFrom, dateTo, types } = rawParams;
            const fromTime = dateFrom ? new Date(dateFrom).getTime() : -Infinity;
            const toTime = dateTo ? new Date(dateTo).getTime() : Infinity;

            if (types && types.length === 0) {
              return { data: { data: [] } };
            }

            result = result.filter((event) => {
              const eventTime = new Date(event.date).getTime();
              const isWithinDate = eventTime >= fromTime && eventTime <= toTime;
              const isMatchingType = !types || types.includes(event.type);

              return isWithinDate && isMatchingType;
            });
          }

          return { data: { data: result } };
        } catch {
          return { error: 'Не удалось загрузить события календаря' };
        }
      },
      providesTags: ['CalendarEvent'],
    }),
  }),
});

export const { useGetCalendarEventsQuery } = calendarEventApi;
