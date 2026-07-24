import { describe, it, expect, beforeAll, afterEach, afterAll } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { setupServer } from 'msw/node';
import { http, HttpResponse } from 'msw';
import { configureStore } from '@reduxjs/toolkit';
import { type ReactNode } from 'react';
import { Provider } from 'react-redux';
import { baseApi } from '@/shared/api/baseApi';
import {
  useGetAnalyticsNewsQuery,
  useGetCompanyReportsQuery,
  useGetMarketSentimentQuery,
  useGetMarketLeadersQuery,
  useGetMarketIndicatorsQuery,
} from './marketApi';
import type {
  MarketNewsItem,
  MarketReportItem,
  MarketSentiment,
  MarketLeaderItem,
  MarketIndicatorItem,
} from '../model/types';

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

describe('marketApi', () => {
  it('should fetch analytics news successfully', async () => {
    const mockNews: MarketNewsItem[] = [
      {
        id: 'news-1',
        title: 'Market Rally',
        source: 'Financial Times',
        sourceUrl: 'https://example.com/news/1',
        publishedAt: '2026-07-23T10:00:00Z',
        assetId: 'ast-1',
        imageUrl: 'https://example.com/image.jpg',
      },
    ];

    server.use(
      http.get(`${BASE_URL}/api/market/news`, () => {
        return HttpResponse.json(mockNews);
      }),
    );

    const { Wrapper } = createWrapper();
    const { result } = renderHook(() => useGetAnalyticsNewsQuery(), { wrapper: Wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(mockNews);
  });

  it('should fetch company reports successfully', async () => {
    const mockReports: MarketReportItem[] = [
      {
        id: 'rep-1',
        assetId: 'ast-1',
        date: '2026-07-20',
        url: 'https://example.com/report.pdf',
        companyName: 'Tech Corp',
      },
    ];

    server.use(
      http.get(`${BASE_URL}/api/market/reports`, () => {
        return HttpResponse.json(mockReports);
      }),
    );

    const { Wrapper } = createWrapper();
    const { result } = renderHook(() => useGetCompanyReportsQuery(), { wrapper: Wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(mockReports);
  });

  it('should fetch market sentiment successfully', async () => {
    const mockSentiment: MarketSentiment = {
      value: 75,
      yesterdayValue: 68,
    };

    server.use(
      http.get(`${BASE_URL}/api/market/sentiment`, () => {
        return HttpResponse.json(mockSentiment);
      }),
    );

    const { Wrapper } = createWrapper();
    const { result } = renderHook(() => useGetMarketSentimentQuery(), { wrapper: Wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(mockSentiment);
  });

  it('should fetch market leaders successfully', async () => {
    const mockLeaders: MarketLeaderItem[] = [
      {
        id: 'ldr-1',
        name: 'Apple',
        ticker: 'AAPL',
        iconUrl: 'https://example.com/aapl.png',
        currentPrice: 220.5,
        changePercent: 3.2,
      },
    ];

    server.use(
      http.get(`${BASE_URL}/api/market/leaders`, () => {
        return HttpResponse.json(mockLeaders);
      }),
    );

    const { Wrapper } = createWrapper();
    const { result } = renderHook(() => useGetMarketLeadersQuery(), { wrapper: Wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(mockLeaders);
  });

  it('should fetch market indicators successfully', async () => {
    const mockIndicators: MarketIndicatorItem[] = [
      {
        id: 'ind-1',
        name: 'S&P 500',
        currentPrice: 5500,
        changePercent: 1.5,
        sparklineData: [
          { timestamp: '1700000000', value: 5450 },
          { timestamp: '1700086400', value: 5500 },
        ],
      },
    ];

    server.use(
      http.get(`${BASE_URL}/api/market/indicators`, () => {
        return HttpResponse.json(mockIndicators);
      }),
    );

    const { Wrapper } = createWrapper();
    const { result } = renderHook(() => useGetMarketIndicatorsQuery(), { wrapper: Wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(mockIndicators);
  });

  it('should handle server error response', async () => {
    server.use(
      http.get(`${BASE_URL}/api/market/news`, () => {
        return new HttpResponse(null, { status: 500 });
      }),
    );

    const { Wrapper } = createWrapper();
    const { result } = renderHook(() => useGetAnalyticsNewsQuery(), { wrapper: Wrapper });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error).toBeDefined();
  });
});
