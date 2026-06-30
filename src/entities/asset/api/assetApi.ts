import { baseApi } from '@/shared/api/baseApi';
import delay from '@/shared/lib/delay';
import type { AssetGroup, ChartPeriod, HistoricalPricePoint } from '../model/types';

const mockAssetDistribution: AssetGroup[] = [
  { category: 'shares', title: 'Акции', value: 742810, percent: 60.2 },
  { category: 'etf', title: 'ETF', value: 248000, percent: 20.1 },
  { category: 'bonds', title: 'Облигации', value: 152930, percent: 12.4 },
  { category: 'currency', title: 'Валюта', value: 90827, percent: 7.3 },
];

export const assetApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getAssetDistribution: build.query<AssetGroup[], void>({
      queryFn: async () => {
        try {
          await delay(1500);
          return { data: mockAssetDistribution };
        } catch {
          return { error: 'Не удалось загрузить распределение активов' };
        }
      },
      providesTags: ['Asset'],
    }),
    getPortfolioHistory: build.query<HistoricalPricePoint[], ChartPeriod>({
      queryFn: async (period) => {
        try {
          await delay(1000);

          switch (period) {
            case '1Д':
              return {
                data: [
                  { timestamp: '00:00', value: 1120000 },
                  { timestamp: '04:00', value: 1100000 },
                  { timestamp: '08:00', value: 1150000 },
                  { timestamp: '12:00', value: 1130000 },
                  { timestamp: '16:00', value: 1210000 },
                  { timestamp: '20:00', value: 1234567 },
                ],
              };
            case '1Н':
              return {
                data: [
                  { timestamp: 'Пн', value: 1180000 },
                  { timestamp: 'Вт', value: 1195000 },
                  { timestamp: 'Ср', value: 1170000 },
                  { timestamp: 'Чт', value: 1210000 },
                  { timestamp: 'Пт', value: 1205000 },
                  { timestamp: 'Сб', value: 1225000 },
                  { timestamp: 'Вс', value: 1234567 },
                ],
              };
            case '1М':
              return {
                data: [
                  { timestamp: 'Неделя 1', value: 1050000 },
                  { timestamp: 'Неделя 2', value: 1120000 },
                  { timestamp: 'Неделя 3', value: 1190000 },
                  { timestamp: 'Неделя 4', value: 1234567 },
                ],
              };
            case '1Г':
              return {
                data: [
                  { timestamp: 'Зима', value: 850000 },
                  { timestamp: 'Весна', value: 980000 },
                  { timestamp: 'Лето', value: 1100000 },
                  { timestamp: 'Осень', value: 1234567 },
                ],
              };
            default:
              return { data: [] };
          }
        } catch {
          return { error: 'Не удалось загрузить историю портфеля' };
        }
      },
      providesTags: ['Asset'],
    }),
  }),
});

export const { useGetAssetDistributionQuery, useGetPortfolioHistoryQuery } = assetApi;
