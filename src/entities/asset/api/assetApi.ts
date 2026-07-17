import { baseApi } from '@/shared/api/baseApi';
import type {
  AssetGroup,
  ChartPeriod,
  HistoricalPricePoint,
  PortfolioAsset,
  AssetDetails,
  AssetHistoryArgs,
  MarketAsset,
  TradeAssetArgs,
  MarketAssetsArgs,
} from '../model/types';

export const TRADING_COMMISSION_RATE = 0.001;

export const assetApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getAssetDistribution: build.query<AssetGroup[], void>({
      query: () => '/api/assets/distribution',
      providesTags: ['AssetDistribution'],
    }),

    getPortfolioHistory: build.query<HistoricalPricePoint[], ChartPeriod>({
      query: (period = '1М') => ({
        url: '/api/assets/portfolio/history',
        params: { period },
      }),
      providesTags: ['PortfolioHistory'],
    }),

    getPortfolioAssets: build.query<
      { data: PortfolioAsset[]; totalCount: number },
      MarketAssetsArgs | void
    >({
      query: (args) => ({
        url: '/api/assets/portfolio',
        params: {
          search: args?.search ?? '',
          tab: args?.tab ?? 'all',
          page: args?.page ?? 1,
          limit: args?.limit ?? 10,
        },
      }),
      providesTags: ['PortfolioAssets'],
    }),

    getAssetDetails: build.query<AssetDetails, string>({
      query: (assetId) => `/api/assets/${assetId}`,
      providesTags: (_, __, id) => [{ type: 'AssetDetails', id }],
    }),

    getAssetHistory: build.query<HistoricalPricePoint[], AssetHistoryArgs>({
      query: ({ assetId, period = '1М' }) => ({
        url: `/api/assets/${assetId}/history`,
        params: { period },
      }),
      providesTags: (_, __, arg) => [{ type: 'AssetDetails', id: `HISTORY-${arg.assetId}` }],
    }),

    getMarketAssets: build.query<
      { data: MarketAsset[]; totalCount: number },
      MarketAssetsArgs | void
    >({
      query: (args) => ({
        url: '/api/assets/market',
        params: {
          search: args?.search ?? '',
          tab: args?.tab ?? 'all',
          page: args?.page ?? 1,
          limit: args?.limit ?? 10,
        },
      }),
      providesTags: ['MarketAssets'],
    }),

    toggleFavorite: build.mutation<AssetDetails, string>({
      query: (assetId) => ({
        url: `/api/assets/${assetId}/favorite`,
        method: 'POST',
      }),
      async onQueryStarted(assetId, { dispatch, queryFulfilled }) {
        const patchMarket = dispatch(
          assetApi.util.updateQueryData('getMarketAssets', undefined, (draft) => {
            const asset = draft?.data?.find((a) => a.id === assetId);
            if (asset) {
              asset.isFavorite = !asset.isFavorite;
            }
          }),
        );

        const patchDetails = dispatch(
          assetApi.util.updateQueryData('getAssetDetails', assetId, (draft) => {
            if (draft) {
              draft.isFavorite = !draft.isFavorite;
            }
          }),
        );

        try {
          await queryFulfilled;
        } catch {
          patchMarket.undo();
          patchDetails.undo();
        }
      },
    }),

    tradeAsset: build.mutation<AssetDetails, TradeAssetArgs>({
      query: (args) => ({
        url: '/api/assets/trade',
        method: 'POST',
        body: args,
      }),
      invalidatesTags: (_, __, { assetId }) => [
        'Account',
        'Operation',
        'AssetDistribution',
        'PortfolioAssets',
        'PortfolioHistory',
        { type: 'AssetDetails', id: assetId },
      ],
    }),
  }),
});

export const {
  useGetAssetDistributionQuery,
  useGetPortfolioHistoryQuery,
  useGetPortfolioAssetsQuery,
  useGetAssetDetailsQuery,
  useGetAssetHistoryQuery,
  useToggleFavoriteMutation,
  useGetMarketAssetsQuery,
  useTradeAssetMutation,
} = assetApi;
