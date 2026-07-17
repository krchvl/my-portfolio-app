import { baseApi } from '@/shared/api/baseApi';
import type {
  MarketIndicatorItem,
  MarketLeaderItem,
  MarketNewsItem,
  MarketReportItem,
  MarketSentiment,
} from '../model/types';

export const marketApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAnalyticsNews: builder.query<MarketNewsItem[], void>({
      query: () => '/api/market/news',
      providesTags: ['MarketNews'],
    }),

    getCompanyReports: builder.query<MarketReportItem[], void>({
      query: () => '/api/market/reports',
      providesTags: ['MarketReports'],
    }),

    getMarketSentiment: builder.query<MarketSentiment, void>({
      query: () => '/api/market/sentiment',
      providesTags: ['MarketSentiment'],
    }),

    getMarketLeaders: builder.query<MarketLeaderItem[], void>({
      query: () => '/api/market/leaders',
      providesTags: ['MarketLeaders'],
    }),

    getMarketIndicators: builder.query<MarketIndicatorItem[], void>({
      query: () => '/api/market/indicators',
      providesTags: ['MarketIndicators'],
    }),
  }),
});

export const {
  useGetAnalyticsNewsQuery,
  useGetCompanyReportsQuery,
  useGetMarketSentimentQuery,
  useGetMarketLeadersQuery,
  useGetMarketIndicatorsQuery,
} = marketApi;
