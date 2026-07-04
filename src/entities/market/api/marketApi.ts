import { mockAssetDetails } from '@/entities/asset';
import type {
  MarketIndicatorItem,
  MarketLeaderItem,
  MarketNewsItem,
  MarketReportItem,
  MarketSentiment,
} from '../model/types';
import {
  marketNews,
  marketReports,
  marketSentimentMock,
  rawMarketIndicators,
} from '../model/mocks';
import { baseApi } from '@/shared/api/baseApi';
import delay from '@/shared/lib/delay';

function getMockMarketNews(): MarketNewsItem[] {
  return marketNews.map((news) => {
    const asset = mockAssetDetails[news.assetId];

    return {
      ...news,
      ticker: asset?.ticker || 'MARKET',
      companyName: asset?.name || 'Рыночный контекст',
    };
  });
}

function getMockMarketReports(): MarketReportItem[] {
  return marketReports.map((report) => {
    const asset = mockAssetDetails[report.assetId];

    return {
      ...report,
      companyName: asset?.name || 'Неизвестная компания',
      logoUrl: asset?.iconUrl || '',
      invertOnDark: asset?.invertOnDark,
    };
  });
}

function getMockMarketLeaders(): MarketLeaderItem[] {
  return Object.values(mockAssetDetails)
    .sort((a, b) => b.changePercent - a.changePercent)
    .slice(0, 5)
    .map((asset) => ({
      id: asset.id,
      name: asset.name,
      ticker: asset.ticker,
      iconUrl: asset.iconUrl || '',
      currentPrice: asset.currentPrice,
      changePercent: asset.changePercent,
      invertOnDark: asset.invertOnDark,
    }));
}

function getMockMarketIndicators(): MarketIndicatorItem[] {
  return rawMarketIndicators.map((indicator) => {
    const asset = mockAssetDetails[indicator.id];

    return {
      id: indicator.id,
      name: indicator.name,
      currentPrice: asset ? asset.currentPrice : (indicator.currentPrice ?? 0),
      changePercent: asset ? asset.changePercent : (indicator.changePercent ?? 0),
      sparklineData: indicator.sparklineData,
    };
  });
}

export const marketApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAnalyticsNews: builder.query<MarketNewsItem[], void>({
      queryFn: async () => {
        await delay(700);

        return { data: getMockMarketNews() };
      },
      providesTags: ['MarketNews'],
    }),
    getCompanyReports: builder.query<MarketReportItem[], void>({
      queryFn: async () => {
        await delay(500);
        return { data: getMockMarketReports() };
      },
      providesTags: ['MarketReports'],
    }),
    getMarketSentiment: builder.query<MarketSentiment, void>({
      queryFn: async () => {
        await delay(500);
        return { data: marketSentimentMock };
      },
      providesTags: ['MarketSentiment'],
    }),
    getMarketLeaders: builder.query<MarketLeaderItem[], void>({
      queryFn: async () => {
        await delay(900);
        return { data: getMockMarketLeaders() };
      },
      providesTags: ['MarketLeaders'],
    }),
    getMarketIndicators: builder.query<MarketIndicatorItem[], void>({
      queryFn: async () => {
        await delay(500);
        return { data: getMockMarketIndicators() };
      },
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
