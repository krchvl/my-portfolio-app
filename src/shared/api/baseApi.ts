import { fetchBaseQuery } from '@reduxjs/toolkit/query';
import { createApi } from '@reduxjs/toolkit/query/react';

export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl: '/',
    paramsSerializer: (params) => {
      const searchParams = new URLSearchParams();

      Object.entries(params).forEach(([key, value]) => {
        if (value === undefined || value === null) return;

        if (Array.isArray(value)) {
          value.forEach((v) => {
            if (v !== undefined && v !== null) {
              searchParams.append(key, String(v));
            }
          });
        } else {
          searchParams.append(key, String(value));
        }
      });

      return searchParams.toString();
    },
  }),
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
