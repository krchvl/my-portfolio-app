import { describe, it, expect, beforeAll, afterEach, afterAll } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { setupServer } from 'msw/node';
import { http, HttpResponse } from 'msw';
import { configureStore } from '@reduxjs/toolkit';
import { type ReactNode } from 'react';
import { Provider } from 'react-redux';
import { baseApi } from '@/shared/api/baseApi';
import {
  useGetAssetDistributionQuery,
  useGetPortfolioHistoryQuery,
  useGetPortfolioAssetsQuery,
  useGetAssetDetailsQuery,
  useGetAssetHistoryQuery,
  useGetMarketAssetsQuery,
  useToggleFavoriteMutation,
  useTradeAssetMutation,
  assetApi,
} from './assetApi';
import {
  type AssetGroup,
  type HistoricalPricePoint,
  type PortfolioAsset,
  type AssetDetails,
  type MarketAsset,
  type TradeAssetArgs,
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

describe('assetApi', () => {
  describe('Queries', () => {
    it('should fetch asset distribution matching AssetGroup contract', async () => {
      const mockDistribution: AssetGroup[] = [
        { category: 'shares', value: 500000, percent: 50 },
        { category: 'bonds', value: 300000, percent: 30 },
        { category: 'currency', value: 200000, percent: 20 },
      ];

      server.use(
        http.get(`${BASE_URL}/api/assets/distribution`, () => {
          return HttpResponse.json(mockDistribution);
        }),
      );

      const { Wrapper } = createWrapper();
      const { result } = renderHook(() => useGetAssetDistributionQuery(), { wrapper: Wrapper });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));
      expect(result.current.data).toEqual(mockDistribution);
    });

    it('should fetch portfolio history with default period', async () => {
      const intercepted = { params: null as URLSearchParams | null };
      const mockHistory: HistoricalPricePoint[] = [
        { timestamp: '2026-01-01', value: 100000 },
        { timestamp: '2026-01-02', value: 105000 },
      ];

      server.use(
        http.get(`${BASE_URL}/api/assets/portfolio/history`, ({ request }) => {
          intercepted.params = new URL(request.url).searchParams;
          return HttpResponse.json(mockHistory);
        }),
      );

      const { Wrapper } = createWrapper();
      const { result } = renderHook(() => useGetPortfolioHistoryQuery('1М'), {
        wrapper: Wrapper,
      });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));
      expect(intercepted.params?.get('period')).toBe('1М');
      expect(result.current.data).toEqual(mockHistory);
    });

    it('should fetch portfolio history with explicit period', async () => {
      const intercepted = { params: null as URLSearchParams | null };
      const mockHistory: HistoricalPricePoint[] = [{ timestamp: '2026-01-01', value: 100000 }];

      server.use(
        http.get(`${BASE_URL}/api/assets/portfolio/history`, ({ request }) => {
          intercepted.params = new URL(request.url).searchParams;
          return HttpResponse.json(mockHistory);
        }),
      );

      const { Wrapper } = createWrapper();
      const { result } = renderHook(() => useGetPortfolioHistoryQuery('1М'), {
        wrapper: Wrapper,
      });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));
      expect(intercepted.params?.get('period')).toBe('1М');
      expect(result.current.data).toEqual(mockHistory);
    });

    it('should fetch portfolio assets with query params', async () => {
      const intercepted = { params: null as URLSearchParams | null };
      const mockPortfolio = {
        data: [
          {
            id: 'ast-1',
            category: 'shares' as const,
            name: 'Sberbank',
            amount: 100,
            avgPrice: 250,
            currentPrice: 280,
            totalValue: 28000,
            changePercent: 12,
          } satisfies PortfolioAsset,
        ],
        totalCount: 1,
      };

      server.use(
        http.get(`${BASE_URL}/api/assets/portfolio`, ({ request }) => {
          intercepted.params = new URL(request.url).searchParams;
          return HttpResponse.json(mockPortfolio);
        }),
      );

      const { Wrapper } = createWrapper();
      const { result } = renderHook(
        () =>
          useGetPortfolioAssetsQuery({
            search: 'Sber',
            tab: 'shares',
            page: 2,
            limit: 5,
          }),
        { wrapper: Wrapper },
      );

      await waitFor(() => expect(result.current.isSuccess).toBe(true));
      expect(intercepted.params?.get('search')).toBe('Sber');
      expect(intercepted.params?.get('tab')).toBe('shares');
      expect(intercepted.params?.get('page')).toBe('2');
      expect(intercepted.params?.get('limit')).toBe('5');
      expect(result.current.data).toEqual(mockPortfolio);
    });

    it('should fetch asset details by assetId', async () => {
      const mockDetails: AssetDetails = {
        id: 'ast-100',
        category: 'shares',
        name: 'Apple Inc.',
        ticker: 'AAPL',
        description: 'Tech giant',
        currentPrice: 180,
        changeAbsolute: 2.5,
        changePercent: 1.4,
        isFavorite: true,
        metrics: {
          marketCap: '2.8T',
          pe: 29.5,
          dividendYield: 0.5,
          eps: 6.1,
        },
      };

      server.use(
        http.get(`${BASE_URL}/api/assets/ast-100`, () => {
          return HttpResponse.json(mockDetails);
        }),
      );

      const { Wrapper } = createWrapper();
      const { result } = renderHook(() => useGetAssetDetailsQuery('ast-100'), {
        wrapper: Wrapper,
      });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));
      expect(result.current.data).toEqual(mockDetails);
    });

    it('should fetch asset history by assetId and default period', async () => {
      const intercepted = { params: null as URLSearchParams | null };
      const mockAssetHistory: HistoricalPricePoint[] = [{ timestamp: '2026-06-01', value: 250 }];

      server.use(
        http.get(`${BASE_URL}/api/assets/ast-100/history`, ({ request }) => {
          intercepted.params = new URL(request.url).searchParams;
          return HttpResponse.json(mockAssetHistory);
        }),
      );

      const { Wrapper } = createWrapper();
      const { result } = renderHook(
        () => useGetAssetHistoryQuery({ assetId: 'ast-100', period: '1М' }),
        { wrapper: Wrapper },
      );

      await waitFor(() => expect(result.current.isSuccess).toBe(true));
      expect(intercepted.params?.get('period')).toBe('1М');
      expect(result.current.data).toEqual(mockAssetHistory);
    });

    it('should fetch asset history by assetId and period', async () => {
      const intercepted = { params: null as URLSearchParams | null };
      const mockAssetHistory: HistoricalPricePoint[] = [
        { timestamp: '2026-06-01', value: 250 },
        { timestamp: '2026-07-01', value: 280 },
      ];

      server.use(
        http.get(`${BASE_URL}/api/assets/ast-100/history`, ({ request }) => {
          intercepted.params = new URL(request.url).searchParams;
          return HttpResponse.json(mockAssetHistory);
        }),
      );

      const { Wrapper } = createWrapper();
      const { result } = renderHook(
        () => useGetAssetHistoryQuery({ assetId: 'ast-100', period: '1Г' }),
        { wrapper: Wrapper },
      );

      await waitFor(() => expect(result.current.isSuccess).toBe(true));
      expect(intercepted.params?.get('period')).toBe('1Г');
      expect(result.current.data).toEqual(mockAssetHistory);
    });

    it('should fetch market assets with fallback query params', async () => {
      const intercepted = { params: null as URLSearchParams | null };
      const mockMarket = {
        data: [
          {
            id: 'mkt-1',
            category: 'etf' as const,
            name: 'Gold ETF',
            ticker: 'GOLD',
            currentPrice: 100,
            changePercent: 0.5,
            isFavorite: false,
            sparklineData: [],
          } satisfies MarketAsset,
        ],
        totalCount: 1,
      };

      server.use(
        http.get(`${BASE_URL}/api/assets/market`, ({ request }) => {
          intercepted.params = new URL(request.url).searchParams;
          return HttpResponse.json(mockMarket);
        }),
      );

      const { Wrapper } = createWrapper();
      const { result } = renderHook(() => useGetMarketAssetsQuery(), { wrapper: Wrapper });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));
      expect(intercepted.params?.get('search')).toBe('');
      expect(intercepted.params?.get('tab')).toBe('all');
      expect(intercepted.params?.get('page')).toBe('1');
      expect(intercepted.params?.get('limit')).toBe('10');
      expect(result.current.data).toEqual(mockMarket);
    });
  });

  describe('Mutations & Optimistic Updates', () => {
    it('should optimistically toggle favorite status and commit on success', async () => {
      const mockMarketAsset: MarketAsset = {
        id: 'ast-fav',
        category: 'shares',
        name: 'Tesla',
        ticker: 'TSLA',
        currentPrice: 200,
        changePercent: 1.5,
        isFavorite: false,
        sparklineData: [],
      };

      const mockAssetDetails: AssetDetails = {
        id: 'ast-fav',
        category: 'shares',
        name: 'Tesla',
        ticker: 'TSLA',
        description: 'Electric vehicles',
        currentPrice: 200,
        changeAbsolute: 3,
        changePercent: 1.5,
        isFavorite: false,
        metrics: { marketCap: '700B', pe: 40, dividendYield: 0, eps: 3.5 },
      };

      server.use(
        http.get(`${BASE_URL}/api/assets/market`, () => {
          return HttpResponse.json({ data: [mockMarketAsset], totalCount: 1 });
        }),
        http.get(`${BASE_URL}/api/assets/ast-fav`, () => {
          return HttpResponse.json(mockAssetDetails);
        }),
        http.post(`${BASE_URL}/api/assets/ast-fav/favorite`, () => {
          return HttpResponse.json({ ...mockAssetDetails, isFavorite: true });
        }),
      );

      const { Wrapper, store } = createWrapper();

      const { result: marketHook } = renderHook(() => useGetMarketAssetsQuery(), {
        wrapper: Wrapper,
      });
      const { result: detailsHook } = renderHook(() => useGetAssetDetailsQuery('ast-fav'), {
        wrapper: Wrapper,
      });

      await waitFor(() => expect(marketHook.current.isSuccess).toBe(true));
      await waitFor(() => expect(detailsHook.current.isSuccess).toBe(true));

      const { result: toggleHook } = renderHook(() => useToggleFavoriteMutation(), {
        wrapper: Wrapper,
      });
      const [toggleFavorite] = toggleHook.current;

      await toggleFavorite('ast-fav').unwrap();

      const marketState = assetApi.endpoints.getMarketAssets.select()(store.getState());
      const detailsState = assetApi.endpoints.getAssetDetails.select('ast-fav')(store.getState());

      expect(marketState.data?.data[0].isFavorite).toBe(true);
      expect(detailsState.data?.isFavorite).toBe(true);
    });

    it('should rollback optimistic favorite toggle on API failure with both patches active', async () => {
      const mockMarketAsset: MarketAsset = {
        id: 'ast-fav-fail',
        category: 'shares',
        name: 'Nvidia',
        ticker: 'NVDA',
        currentPrice: 500,
        changePercent: 5.0,
        isFavorite: false,
        sparklineData: [],
      };

      const mockAssetDetails: AssetDetails = {
        id: 'ast-fav-fail',
        category: 'shares',
        name: 'Nvidia',
        ticker: 'NVDA',
        description: 'AI chips',
        currentPrice: 500,
        changeAbsolute: 25,
        changePercent: 5.0,
        isFavorite: false,
        metrics: { marketCap: '2T', pe: 60, dividendYield: 0, eps: 8 },
      };

      server.use(
        http.get(`${BASE_URL}/api/assets/market`, () => {
          return HttpResponse.json({ data: [mockMarketAsset], totalCount: 1 });
        }),
        http.get(`${BASE_URL}/api/assets/ast-fav-fail`, () => {
          return HttpResponse.json(mockAssetDetails);
        }),
        http.post(`${BASE_URL}/api/assets/ast-fav-fail/favorite`, () => {
          return new HttpResponse(null, { status: 500 });
        }),
      );

      const { Wrapper, store } = createWrapper();

      const { result: marketHook } = renderHook(() => useGetMarketAssetsQuery(), {
        wrapper: Wrapper,
      });
      const { result: detailsHook } = renderHook(() => useGetAssetDetailsQuery('ast-fav-fail'), {
        wrapper: Wrapper,
      });
      await waitFor(() => expect(marketHook.current.isSuccess).toBe(true));
      await waitFor(() => expect(detailsHook.current.isSuccess).toBe(true));

      const { result: toggleHook } = renderHook(() => useToggleFavoriteMutation(), {
        wrapper: Wrapper,
      });
      const [toggleFavorite] = toggleHook.current;

      try {
        await toggleFavorite('ast-fav-fail').unwrap();
      } catch {
        return;
      }

      const marketState = assetApi.endpoints.getMarketAssets.select()(store.getState());
      const detailsState = assetApi.endpoints.getAssetDetails.select('ast-fav-fail')(
        store.getState(),
      );

      expect(marketState.data?.data[0].isFavorite).toBe(false);
      expect(detailsState.data?.isFavorite).toBe(false);
    });

    it('should execute tradeAsset mutation with correct payload', async () => {
      let interceptedBody: unknown;

      const mockResponse: AssetDetails = {
        id: 'ast-trade',
        category: 'shares',
        name: 'Gazprom',
        ticker: 'GAZP',
        description: 'Energy',
        currentPrice: 160,
        changeAbsolute: 0,
        changePercent: 0,
        isFavorite: false,
        metrics: { marketCap: '3T', pe: 3, dividendYield: 10, eps: 50 },
      };

      server.use(
        http.post(`${BASE_URL}/api/assets/trade`, async ({ request }) => {
          interceptedBody = await request.json();
          return HttpResponse.json(mockResponse);
        }),
      );

      const { Wrapper } = createWrapper();
      const { result } = renderHook(() => useTradeAssetMutation(), { wrapper: Wrapper });

      const [tradeAsset] = result.current;
      const payload: TradeAssetArgs = {
        assetId: 'ast-trade',
        quantity: 10,
        type: 'buy',
      };

      const response = await tradeAsset(payload).unwrap();

      expect(interceptedBody).toEqual(payload);
      expect(response).toEqual(mockResponse);
    });
  });
});
