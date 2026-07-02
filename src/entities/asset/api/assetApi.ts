import { baseApi } from '@/shared/api/baseApi';
import delay from '@/shared/lib/delay';
import type {
  AssetGroup,
  ChartPeriod,
  HistoricalPricePoint,
  PortfolioAsset,
  AssetDetails,
  AssetHistoryArgs,
  MarketAsset,
} from '../model/types';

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

const mockAssetDetails: Record<string, AssetDetails> = {
  '1': {
    id: '1',
    category: 'shares',
    name: 'Сбербанк',
    ticker: 'SBER',
    description:
      'Сбербанк — крупнейший банк России, один из ведущих финансовых институтов в Восточной Европе и ключевой кредитор российской экономики.',
    currentPrice: 327.45,
    changeAbsolute: 36.15,
    changePercent: 12.45,
    isFavorite: false,
    metrics: {
      marketCap: '7,21 трлн ₽',
      pe: 5.21,
      dividendYield: 10.2,
      eps: 62.75,
    },
    myPosition: {
      amount: 10,
      avgPrice: 300.5,
      totalValue: 3274.5,
      totalChangeAbsolute: 269.5,
      totalChangePercent: 8.96,
    },
  },
  '2': {
    id: '2',
    category: 'shares',
    name: 'Apple Inc.',
    ticker: 'AAPL',
    description:
      'Apple Inc. — американская корпорация, один из мировых лидеров в области производства потребительской электроники, программного обеспечения и цифровых услуг.',
    currentPrice: 17884.2,
    changeAbsolute: 875.5,
    changePercent: 5.2,
    isFavorite: true,
    metrics: {
      marketCap: '2.95 трлн $',
      pe: 28.4,
      dividendYield: 0.55,
      eps: 6.13,
    },
    myPosition: {
      amount: 5,
      avgPrice: 17000.0,
      totalValue: 89421.0,
      totalChangeAbsolute: 4421.0,
      totalChangePercent: 5.2,
    },
  },
  '3': {
    id: '3',
    category: 'shares',
    name: 'ВТБ',
    ticker: 'VTBR',
    description:
      'Банк ВТБ — системообразующий российский банк, головная компания финансовой группы ВТБ, один из крупнейших участников рынка банковских услуг.',
    currentPrice: 102.45,
    changeAbsolute: 6.85,
    changePercent: 7.17,
    isFavorite: false,
    metrics: {
      marketCap: '1.33 трлн ₽',
      pe: 4.12,
      dividendYield: 0.0,
      eps: 24.85,
    },
    myPosition: {
      amount: 20,
      avgPrice: 95.6,
      totalValue: 2049.0,
      totalChangeAbsolute: 137.0,
      totalChangePercent: 7.17,
    },
  },
  '4': {
    id: '4',
    category: 'etf',
    name: 'SPDR S&P 500 ETF',
    ticker: 'SPY',
    description:
      'SPDR S&P 500 ETF Trust — старейший и один из самых ликвидных биржевых фондов в мире, который с высокой точностью отслеживает индекс S&P 500, включающий акции 500 крупнейших компаний США.',
    currentPrice: 50123.5,
    changeAbsolute: 1120.0,
    changePercent: 2.29,
    isFavorite: false,
    metrics: {
      marketCap: '502 млрд $',
      pe: 24.1,
      dividendYield: 1.32,
      eps: 0.0,
    },
    myPosition: {
      amount: 3,
      avgPrice: 49000.0,
      totalValue: 150370.5,
      totalChangeAbsolute: 3370.5,
      totalChangePercent: 2.29,
    },
  },
  '5': {
    id: '5',
    category: 'bonds',
    name: 'ОФЗ 26241',
    ticker: 'SU26241RMFS8',
    description:
      'Облигации Федерального Займа (ОФЗ) с постоянным купонным доходом. Эмитентом выступает Министерство финансов РФ, что делает данный актив одним из самых низкорисковых инструментов в рублевой зоне.',
    currentPrice: 1024.35,
    changeAbsolute: -25.6,
    changePercent: -2.44,
    isFavorite: false,
    metrics: {
      marketCap: '750 млрд ₽',
      pe: 0.0,
      dividendYield: 9.5,
      eps: 0.0,
    },
    myPosition: {
      amount: 15,
      avgPrice: 1050.0,
      totalValue: 15365.25,
      totalChangeAbsolute: -384.75,
      totalChangePercent: -2.44,
    },
  },
  '6': {
    id: '6',
    category: 'currency',
    name: 'USD',
    ticker: 'USD/RUB',
    description:
      'Доллар США по отношению к российскому рублю на Московской бирже. Ключевой валютный инструмент для диверсификации портфеля и защиты от девальвационных рисков.',
    currentPrice: 92.3,
    changeAbsolute: 1.26,
    changePercent: 1.39,
    isFavorite: true,
    metrics: {
      marketCap: '—',
      pe: 0.0,
      dividendYield: 0.0,
      eps: 0.0,
    },
    myPosition: {
      amount: 1000,
      avgPrice: 90.5,
      totalValue: 92300.0,
      totalChangeAbsolute: 1800.0,
      totalChangePercent: 1.39,
    },
  },
  '7': {
    id: '7',
    category: 'shares',
    name: 'Яндекс',
    ticker: 'YDEX',
    description:
      'Яндекс — ведущая российская IT-компания, развивающая поисковую систему, экосистему сервисов (Такси, Доставка, Маркет, Плюс) и технологии искусственного интеллекта.',
    currentPrice: 4120.5,
    changeAbsolute: 145.2,
    changePercent: 3.65,
    isFavorite: false,
    metrics: {
      marketCap: '1.48 трлн ₽',
      pe: 18.3,
      dividendYield: 1.9,
      eps: 225.1,
    },
    myPosition: {
      amount: 8,
      avgPrice: 3850.0,
      totalValue: 32964.0,
      totalChangeAbsolute: 2164.0,
      totalChangePercent: 7.02,
    },
  },
  '8': {
    id: '8',
    category: 'bonds',
    name: 'Золото',
    ticker: 'GLDRUB_TOM',
    description:
      'Биржевое золото на Московской бирсе с расчетами «завтра». Традиционный защитный актив, стоимость которого привязана к мировым ценам на тройскую унцию драгоценного металла.',
    currentPrice: 6840.2,
    changeAbsolute: -54.3,
    changePercent: -0.79,
    isFavorite: false,
    metrics: {
      marketCap: '—',
      pe: 0.0,
      dividendYield: 0.0,
      eps: 0.0,
    },
    myPosition: {
      amount: 5,
      avgPrice: 6500.0,
      totalValue: 34201.0,
      totalChangeAbsolute: 1701.0,
      totalChangePercent: 5.23,
    },
  },
};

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
    getAssetDetails: build.query<AssetDetails, string>({
      queryFn: async (assetId) => {
        try {
          await delay(600);
          const asset = mockAssetDetails[assetId];
          if (!asset) return { error: 'Актив не найден' };
          return { data: asset };
        } catch {
          return { error: 'Не удалось загрузить детали актива' };
        }
      },
      providesTags: (_, __, id) => [{ type: 'Asset', id }],
    }),
    getAssetHistory: build.query<HistoricalPricePoint[], AssetHistoryArgs>({
      queryFn: async ({ assetId, period }) => {
        try {
          await delay(500);

          const asset = mockAssetDetails[assetId];
          const basePrice = asset ? asset.currentPrice : 300;

          switch (period) {
            case '1Д':
              return {
                data: [
                  { timestamp: '00:00', value: basePrice * 0.92 },
                  { timestamp: '04:00', value: basePrice * 0.95 },
                  { timestamp: '08:00', value: basePrice * 0.98 },
                  { timestamp: '12:00', value: basePrice * 0.97 },
                  { timestamp: '16:00', value: basePrice * 1.01 },
                  { timestamp: '20:00', value: basePrice },
                ],
              };
            case '1Н':
              return {
                data: [
                  { timestamp: 'Пн', value: basePrice * 0.95 },
                  { timestamp: 'Вт', value: basePrice * 0.97 },
                  { timestamp: 'Ср', value: basePrice * 0.96 },
                  { timestamp: 'Чт', value: basePrice * 0.99 },
                  { timestamp: 'Пт', value: basePrice * 0.98 },
                  { timestamp: 'Сб', value: basePrice * 1.02 },
                  { timestamp: 'Вс', value: basePrice },
                ],
              };
            case '1М':
              return {
                data: [
                  { timestamp: 'Неделя 1', value: basePrice * 0.88 },
                  { timestamp: 'Неделя 2', value: basePrice * 0.94 },
                  { timestamp: 'Неделя 3', value: basePrice * 1.03 },
                  { timestamp: 'Неделя 4', value: basePrice },
                ],
              };
            case '1Г':
              return {
                data: [
                  { timestamp: 'Зима', value: basePrice * 0.75 },
                  { timestamp: 'Весна', value: basePrice * 0.85 },
                  { timestamp: 'Лето', value: basePrice * 0.95 },
                  { timestamp: 'Осень', value: basePrice },
                ],
              };
            default:
              return { data: [] };
          }
        } catch {
          return { error: 'Не удалось загрузить историю цен актива' };
        }
      },
      providesTags: (_, __, arg) => [{ type: 'Asset', id: `HISTORY-${arg.assetId}-${arg.period}` }],
    }),
    getMarketAssets: build.query<MarketAsset[], void>({
      queryFn: async () => {
        try {
          await delay(600);

          const marketAssets: MarketAsset[] = Object.values(mockAssetDetails).map((asset) => {
            const basePrice = asset.currentPrice;
            const sparklineData: HistoricalPricePoint[] = [
              { timestamp: '1', value: basePrice * 0.96 },
              { timestamp: '2', value: basePrice * 0.98 },
              { timestamp: '3', value: basePrice * 0.95 },
              { timestamp: '4', value: basePrice * 0.99 },
              { timestamp: '5', value: basePrice * 0.97 },
              { timestamp: '6', value: basePrice * 1.01 },
              { timestamp: '7', value: basePrice },
            ];

            return {
              id: asset.id,
              category: asset.category,
              name: asset.name,
              ticker: asset.ticker,
              currentPrice: basePrice,
              changePercent: asset.changePercent,
              isFavorite: asset.isFavorite,
              sparklineData,
            };
          });

          return { data: marketAssets };
        } catch {
          return { error: 'Не удалось загрузить данные рынка' };
        }
      },
      providesTags: ['Asset'],
    }),
    toggleFavorite: build.mutation<AssetDetails, string>({
      queryFn: async (assetId) => {
        await delay(400);
        const asset = mockAssetDetails[assetId];
        if (!asset) return { error: 'Актив не найден' };

        const updatedAsset = {
          ...asset,
          isFavorite: !asset.isFavorite,
        };

        mockAssetDetails[assetId] = updatedAsset;
        return { data: updatedAsset };
      },

      async onQueryStarted(assetId, { dispatch, queryFulfilled }) {
        const patchResult = dispatch(
          assetApi.util.updateQueryData('getAssetDetails', assetId, (draft) => {
            if (draft) {
              draft.isFavorite = !draft.isFavorite;
            }
          }),
        );

        const patchMarketList = dispatch(
          assetApi.util.updateQueryData('getMarketAssets', undefined, (draft) => {
            const asset = draft?.find((a) => a.id === assetId);
            if (asset) {
              asset.isFavorite = !asset.isFavorite;
            }
          }),
        );
        try {
          await queryFulfilled;
        } catch {
          patchResult.undo();
          patchMarketList.undo();
        }
      },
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
} = assetApi;
