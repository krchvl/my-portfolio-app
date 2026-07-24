import { describe, it, expect, beforeAll, afterEach, afterAll } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { setupServer } from 'msw/node';
import { http, HttpResponse } from 'msw';
import { configureStore } from '@reduxjs/toolkit';
import { type ReactNode } from 'react';
import { Provider } from 'react-redux';
import { baseApi } from '@/shared/api/baseApi';
import { useGetOperationsQuery, useGetOperationStatsQuery } from './operationApi';
import type { Operation, OperationStatsType } from '../model/types';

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

describe('operationApi', () => {
  it('should fetch operations with default empty params successfully', async () => {
    const mockOperations: Operation[] = [
      {
        id: 'op-1',
        accountId: 'acc-1',
        type: 'buy',
        title: 'Buy AAPL',
        totalAmount: 1500,
        date: '2026-07-20T10:00:00Z',
      },
    ];
    const mockResponse = {
      data: mockOperations,
      totalCount: 1,
    };

    server.use(
      http.get(`${BASE_URL}/api/operations`, () => {
        return HttpResponse.json(mockResponse);
      }),
    );

    const { Wrapper } = createWrapper();
    const { result } = renderHook(() => useGetOperationsQuery(), { wrapper: Wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(mockResponse);
  });

  it('should fetch operations with query filter parameters', async () => {
    const intercepted = { params: null as URLSearchParams | null };
    const mockOperations: Operation[] = [
      {
        id: 'op-2',
        accountId: 'acc-1',
        type: 'sell',
        title: 'Sell TSLA',
        totalAmount: 800,
        date: '2026-07-21T11:00:00Z',
      },
    ];
    const mockResponse = {
      data: mockOperations,
      totalCount: 1,
    };

    server.use(
      http.get(`${BASE_URL}/api/operations`, ({ request }) => {
        intercepted.params = new URL(request.url).searchParams;
        return HttpResponse.json(mockResponse);
      }),
    );

    const { Wrapper } = createWrapper();
    const { result } = renderHook(
      () =>
        useGetOperationsQuery({
          search: 'TSLA',
          page: 1,
          limit: 10,
        }),
      { wrapper: Wrapper },
    );

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(intercepted.params?.get('search')).toBe('TSLA');
    expect(intercepted.params?.get('page')).toBe('1');
    expect(intercepted.params?.get('limit')).toBe('10');
    expect(result.current.data).toEqual(mockResponse);
  });

  it('should fetch operation stats successfully', async () => {
    const mockStats: OperationStatsType = {
      totalCount: 10,
      buyCount: 6,
      buySum: 5000,
      sellCount: 4,
      sellSum: 3000,
      feeSum: 50,
    };

    server.use(
      http.get(`${BASE_URL}/api/operations/stats`, () => {
        return HttpResponse.json(mockStats);
      }),
    );

    const { Wrapper } = createWrapper();
    const { result } = renderHook(() => useGetOperationStatsQuery(), { wrapper: Wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(mockStats);
  });

  it('should handle server error response for getOperations', async () => {
    server.use(
      http.get(`${BASE_URL}/api/operations`, () => {
        return new HttpResponse(null, { status: 500 });
      }),
    );

    const { Wrapper } = createWrapper();
    const { result } = renderHook(() => useGetOperationsQuery(), { wrapper: Wrapper });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error).toBeDefined();
  });

  it('should handle server error response for getOperationStats', async () => {
    server.use(
      http.get(`${BASE_URL}/api/operations/stats`, () => {
        return new HttpResponse(null, { status: 500 });
      }),
    );

    const { Wrapper } = createWrapper();
    const { result } = renderHook(() => useGetOperationStatsQuery(), { wrapper: Wrapper });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error).toBeDefined();
  });
});
