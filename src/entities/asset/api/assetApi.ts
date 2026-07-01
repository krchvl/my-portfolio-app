import { baseApi } from '@/shared/api/baseApi';
import delay from '@/shared/lib/delay';
import type { AssetGroup, ChartPeriod, HistoricalPricePoint, PortfolioAsset } from '../model/types';

const mockAssetDistribution: AssetGroup[] = [
  { category: 'shares', title: 'Акции', value: 742810, percent: 60.2 },
  { category: 'etf', title: 'ETF', value: 248000, percent: 20.1 },
  { category: 'bonds', title: 'Облигации', value: 152930, percent: 12.4 },
  { category: 'currency', title: 'Валюта', value: 90827, percent: 7.3 },
];

const mockPortfolioAssets: PortfolioAsset[] = [
  {
    id: '1',
    category: 'shares',
    name: 'Сбербанк',
    amount: '10 шт.',
    avgPrice: 300.5,
    currentPrice: 327.45,
    totalValue: 3274.5,
    changePercent: 8.96,
  },
  {
    id: '2',
    category: 'shares',
    name: 'Apple Inc.',
    amount: '5 шт.',
    avgPrice: 17000.0,
    currentPrice: 17884.2,
    totalValue: 89421.0,
    changePercent: 5.2,
  },
  {
    id: '3',
    category: 'shares',
    name: 'ВТБ',
    amount: '20 шт.',
    avgPrice: 95.6,
    currentPrice: 102.45,
    totalValue: 2049.0,
    changePercent: 7.17,
  },
  {
    id: '4',
    category: 'etf',
    name: 'SPDR S&P 500 ETF',
    amount: '3 шт.',
    avgPrice: 49000.0,
    currentPrice: 50123.5,
    totalValue: 150370.5,
    changePercent: 2.29,
  },
  {
    id: '5',
    category: 'bonds',
    name: 'ОФЗ 26241',
    amount: '15 шт.',
    avgPrice: 1050.0,
    currentPrice: 1024.35,
    totalValue: 15365.25,
    changePercent: -2.44,
  },
  {
    id: '6',
    category: 'currency',
    name: 'USD',
    amount: '1 000 $',
    avgPrice: 90.5,
    currentPrice: 92.3,
    totalValue: 92300.0,
    changePercent: 1.39,
  },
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
    getPortfolioAssets: build.query<PortfolioAsset[], void>({
      queryFn: async () => {
        try {
          await delay(800);
          return { data: mockPortfolioAssets };
        } catch {
          return { error: 'Не удалось загрузить список активов портфеля' };
        }
      },
      providesTags: ['Asset'],
    }),
  }),
});

export const {
  useGetAssetDistributionQuery,
  useGetPortfolioHistoryQuery,
  useGetPortfolioAssetsQuery,
} = assetApi;
