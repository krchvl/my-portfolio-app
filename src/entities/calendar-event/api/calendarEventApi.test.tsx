import { describe, it, expect, beforeAll, afterEach, afterAll } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { setupServer } from 'msw/node';
import { http, HttpResponse } from 'msw';
import { configureStore } from '@reduxjs/toolkit';
import { type ReactNode } from 'react';
import { Provider } from 'react-redux';
import { baseApi } from '@/shared/api/baseApi';
import { useGetCalendarEventsQuery } from './calendarEventApi';
import { type CalendarEventsResponse, type CalendarEvent } from '../model/types';

const originalRequest = window.Request;
window.Request = class extends originalRequest {
  constructor(input: RequestInfo | URL, init?: RequestInit) {
    if (typeof input === 'string' && input.startsWith('/')) {
      super(`http://localhost${input}`, init);
    } else {
      super(input, init);
    }
  }
};

const BASE_URL = 'http://localhost';

const server = setupServer();

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

const createTestStore = () =>
  configureStore({
    reducer: {
      [baseApi.reducerPath]: baseApi.reducer,
    },
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(baseApi.middleware),
  });

const createWrapper = () => {
  const store = createTestStore();
  const Wrapper = ({ children }: { children: ReactNode }) => (
    <Provider store={store}>{children}</Provider>
  );
  return { Wrapper, store };
};

describe('calendarEventApi', () => {
  it('should fetch calendar events with default empty params', async () => {
    const mockEvents: CalendarEvent[] = [
      {
        id: 'evt-1',
        assetId: 'ast-1',
        type: 'dividend',
        datetime: '2026-08-01T10:00:00Z',
        amount: 15.5,
      },
    ];
    const mockResponse: CalendarEventsResponse = { data: mockEvents };

    server.use(
      http.get(`${BASE_URL}/api/calendar/events`, () => {
        return HttpResponse.json(mockResponse);
      }),
    );

    const { Wrapper } = createWrapper();
    const { result } = renderHook(() => useGetCalendarEventsQuery(), { wrapper: Wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(mockResponse);
  });

  it('should fetch calendar events with query parameters', async () => {
    const intercepted = { params: null as URLSearchParams | null };
    const mockEvents: CalendarEvent[] = [
      {
        id: 'evt-2',
        assetId: 'ast-2',
        type: 'report',
        datetime: '2026-08-15T12:00:00Z',
      },
    ];
    const mockResponse: CalendarEventsResponse = { data: mockEvents };

    server.use(
      http.get(`${BASE_URL}/api/calendar/events`, ({ request }) => {
        intercepted.params = new URL(request.url).searchParams;
        return HttpResponse.json(mockResponse);
      }),
    );

    const { Wrapper } = createWrapper();
    const { result } = renderHook(
      () =>
        useGetCalendarEventsQuery({
          dateFrom: '2026-08-01',
          dateTo: '2026-08-31',
          types: ['report', 'dividend'],
        }),
      { wrapper: Wrapper },
    );

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(intercepted.params?.get('dateFrom')).toBe('2026-08-01');
    expect(intercepted.params?.get('dateTo')).toBe('2026-08-31');
    expect(intercepted.params?.getAll('types')).toEqual(['report', 'dividend']);
    expect(result.current.data).toEqual(mockResponse);
  });

  it('should handle server error response', async () => {
    server.use(
      http.get(`${BASE_URL}/api/calendar/events`, () => {
        return new HttpResponse(null, { status: 500 });
      }),
    );

    const { Wrapper } = createWrapper();
    const { result } = renderHook(() => useGetCalendarEventsQuery(), { wrapper: Wrapper });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error).toBeDefined();
  });
});
