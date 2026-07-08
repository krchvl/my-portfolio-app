import { createApi, fakeBaseQuery } from '@reduxjs/toolkit/query/react';

export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: fakeBaseQuery(),
  tagTypes: [
    'Account',
    'Operation',
    'User',
    'AssetDetails',
    'AssetDistribution',
    'PortfolioAssets',
    'PortfolioHistory',
    'MarketAssets',
    'MarketNews',
    'MarketReports',
    'MarketSentiment',
    'MarketLeaders',
    'MarketIndicators',
    'CalendarEvent',
    'Notification',
    'NotificationStats',
  ],
  endpoints: () => ({}),
});
