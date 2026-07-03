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
  TradeAssetArgs,
  AssetCategory,
} from '../model/types';

import amazonLogo from '/logos/amazon.png';
import appleLogo from '/logos/apple.svg';
import gazpromLogo from '/logos/gazprom.png';
import lukoilLogo from '/logos/lukoil.svg';
import microsoftLogo from '/logos/microsoft.png';
import mtcLogo from '/logos/mtc.png';
import nvidiaLogo from '/logos/nvidia.png';
import sberLogo from '/logos/sber.png';
import vtbLogo from '/logos/vtb.png';
import yandexLogo from '/logos/yandex.svg';
import minfinLogo from '/logos/minfin.svg';

import { addMockOperation } from '@/entities/operation';
import { mockAccounts, updateAccountBalance } from '@/entities/account';

export const TRADING_COMMISSION_RATE = 0.001;

let mockPortfolioAssets: PortfolioAsset[] = [
  {
    id: '4',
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
    name: 'ВТБ',
    amount: '20 шт.',
    avgPrice: 95.6,
    currentPrice: 102.45,
    totalValue: 2049.0,
    changePercent: 7.17,
  },
  {
    id: '11',
    category: 'etf',
    name: 'SPDR S&P 500 ETF',
    amount: '3 шт.',
    avgPrice: 49000.0,
    currentPrice: 50123.5,
    totalValue: 150370.5,
    changePercent: 2.29,
  },
  {
    id: '7',
    category: 'bonds',
    name: 'ОФЗ 26241',
    iconUrl: minfinLogo,
    amount: '15 шт.',
    avgPrice: 1050.0,
    currentPrice: 1024.35,
    totalValue: 15365.25,
    changePercent: -2.44,
  },
  {
    id: '13',
    category: 'currency',
    name: 'USD',
    amount: '1 000 $',
    avgPrice: 90.5,
    currentPrice: 92.3,
    totalValue: 92300.0,
    changePercent: 1.99,
  },
];

export let mockAssetDetails: Record<string, AssetDetails> = {
  '1': {
    id: '1',
    category: 'shares',
    name: 'NVIDIA',
    ticker: 'NVDA',
    iconUrl: nvidiaLogo,
    description: 'NVIDIA — лидер в области графических процессоров и инфраструктуры ИИ.',
    currentPrice: 160.5,
    changeAbsolute: 4.2,
    changePercent: 2.69,
    isFavorite: true,
    metrics: {
      marketCap: '3.9 трлн $',
      pe: 65.4,
      dividendYield: 0.03,
      eps: 2.45,
    },
    myPosition: undefined,
  },
  '2': {
    id: '2',
    category: 'shares',
    name: 'ВТБ',
    ticker: 'VTBR',
    iconUrl: vtbLogo,
    description:
      'Банк ВТБ — системообразующий российский банк, головная компания financial группы ВТБ, один из крупнейших участников рынка банковских услуг.',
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
  '3': {
    id: '3',
    category: 'shares',
    name: 'Газпром',
    ticker: 'GAZP',
    iconUrl: gazpromLogo,
    description:
      'Газпром — крупнейшая энергетическая компания России и один из крупнейших в мире производителей и экспортеров природного газа.',
    currentPrice: 145.3,
    changeAbsolute: 3.8,
    changePercent: 2.68,
    isFavorite: false,
    metrics: {
      marketCap: '3.2 трлн ₽',
      pe: 3.9,
      dividendYield: 11.5,
      eps: 37.2,
    },
    myPosition: undefined,
  },
  '4': {
    id: '4',
    category: 'shares',
    name: 'Сбербанк',
    ticker: 'SBER',
    iconUrl: sberLogo,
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
  '5': {
    id: '5',
    category: 'shares',
    name: 'МТС',
    ticker: 'MTSS',
    iconUrl: mtcLogo,
    description: 'МТС — крупнейший телеком-оператор России.',
    currentPrice: 310,
    changeAbsolute: 4.5,
    changePercent: 1.47,
    isFavorite: false,
    metrics: {
      marketCap: '620 млрд ₽',
      pe: 10.5,
      dividendYield: 9.1,
      eps: 29.4,
    },
    myPosition: undefined,
  },
  '6': {
    id: '6',
    category: 'currency',
    name: 'CNY',
    ticker: 'CNY/RUB',
    description:
      'Китайский юань к российскому рублю. Один из ключевых валютных инструментов в структуре торгов РФ–КНР.',
    currentPrice: 12.85,
    changeAbsolute: 0.14,
    changePercent: 1.1,
    isFavorite: false,
    metrics: {
      marketCap: '—',
      pe: 0.0,
      dividendYield: 0.0,
      eps: 0.0,
    },
    myPosition: undefined,
  },
  '7': {
    id: '7',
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
  '8': {
    id: '8',
    category: 'bonds',
    name: 'Золото',
    ticker: 'GLDRUB_TOM',
    description:
      'Биржевое золото на Московской бирже с расчетами «завтра». Традиционный защитный актив, стоимость которого привязана к мировым ценам на тройскую унцию драгоценного металла.',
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
    myPosition: undefined,
  },
  '9': {
    id: '9',
    category: 'shares',
    name: 'Apple Inc.',
    ticker: 'AAPL',
    iconUrl: appleLogo,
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
    myPosition: undefined,
  },
  '10': {
    id: '10',
    category: 'shares',
    name: 'Лукойл',
    ticker: 'LKOH',
    iconUrl: lukoilLogo,
    description: 'Лукойл — одна из крупнейших частных нефтяных компаний России.',
    currentPrice: 7600,
    changeAbsolute: 120,
    changePercent: 1.6,
    isFavorite: false,
    metrics: {
      marketCap: '5.6 трлн ₽',
      pe: 6.2,
      dividendYield: 11.2,
      eps: 1225,
    },
    myPosition: undefined,
  },
  '11': {
    id: '11',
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
  '12': {
    id: '12',
    category: 'shares',
    name: 'Amazon',
    ticker: 'AMZN',
    iconUrl: amazonLogo,
    description: 'Amazon — крупнейший в мире e-commerce и облачный провайдер (AWS).',
    currentPrice: 225.3,
    changeAbsolute: 3.5,
    changePercent: 1.58,
    isFavorite: false,
    metrics: {
      marketCap: '2.3 трлн $',
      pe: 40.2,
      dividendYield: 0,
      eps: 5.6,
    },
    myPosition: undefined,
  },
  '13': {
    id: '13',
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
  '14': {
    id: '14',
    category: 'shares',
    name: 'Яндекс',
    ticker: 'YDEX',
    iconUrl: yandexLogo,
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
    myPosition: undefined,
  },
  '15': {
    id: '15',
    category: 'shares',
    name: 'Microsoft',
    ticker: 'MSFT',
    iconUrl: microsoftLogo,
    description:
      'Microsoft — глобальная технологическая компания, лидер в области облачных вычислений, ПО и корпоративных сервисов.',
    currentPrice: 505.2,
    changeAbsolute: 6.8,
    changePercent: 1.36,
    isFavorite: true,
    metrics: {
      marketCap: '3.75 трлн $',
      pe: 32.1,
      dividendYield: 0.7,
      eps: 15.8,
    },
    myPosition: undefined,
  },
};

function generateSparkline(basePrice: number, changePercent: number, points = 7) {
  const result: HistoricalPricePoint[] = [];
  const startPrice = basePrice / (1 + changePercent / 100);
  const targetPrice = basePrice;
  const volatility =
    Math.abs(changePercent) < 2 ? 0.004 : Math.abs(changePercent) < 10 ? 0.01 : 0.02;
  let prevNoise = 0;

  for (let i = 0; i < points; i++) {
    const t = i / (points - 1);
    const smoothTrend = t * t * (3 - 2 * t);
    const trendValue = startPrice + (targetPrice - startPrice) * smoothTrend;
    const noise = (Math.random() - 0.5) * volatility;
    const smoothedNoise = prevNoise * 0.6 + noise * 0.4;
    prevNoise = smoothedNoise;
    const value = trendValue * (1 + smoothedNoise);

    result.push({
      timestamp: String(i + 1),
      value: Number(value.toFixed(2)),
    });
  }

  return result;
}

function updateMockAssetDetails(assetId: string, updatedAsset: AssetDetails) {
  mockAssetDetails = {
    ...mockAssetDetails,
    [assetId]: updatedAsset,
  };
}

function updateMockPortfolioAssets(
  assetId: string,
  updatedPosition: AssetDetails['myPosition'],
  updatedAsset: AssetDetails,
) {
  if (updatedPosition) {
    const updatedPortfolioAsset: PortfolioAsset = {
      id: updatedAsset.id,
      category: updatedAsset.category,
      name: updatedAsset.name,
      amount: `${updatedPosition.amount} шт.`,
      avgPrice: updatedPosition.avgPrice,
      currentPrice: updatedAsset.currentPrice,
      totalValue: updatedPosition.totalValue,
      changePercent: updatedPosition.totalChangePercent,
    };

    const exists = mockPortfolioAssets.some((a) => a.id === assetId);
    if (exists) {
      mockPortfolioAssets = mockPortfolioAssets.map((a) =>
        a.id === assetId ? updatedPortfolioAsset : a,
      );
    } else {
      mockPortfolioAssets = [...mockPortfolioAssets, updatedPortfolioAsset];
    }
  } else {
    mockPortfolioAssets = mockPortfolioAssets.filter((a) => a.id !== assetId);
  }
}

function getLiveTotalPortfolioValue() {
  const totalAssetsValue = mockPortfolioAssets.reduce((sum, asset) => sum + asset.totalValue, 0);

  return Number(totalAssetsValue.toFixed(2));
}

export const assetApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getAssetDistribution: build.query<AssetGroup[], void>({
      queryFn: async () => {
        await delay(1000);

        const totalAssetsValue = mockPortfolioAssets.reduce(
          (sum, asset) => sum + asset.totalValue,
          0,
        );
        const investmentAccount = mockAccounts.find((acc) => acc.type === 'investment');
        const cash = investmentAccount ? investmentAccount.balance : 0;
        const totalPortfolioValue = totalAssetsValue + cash;

        const categories: Record<string, { title: string; value: number }> = {
          shares: { title: 'Акции', value: 0 },
          etf: { title: 'ETF', value: 0 },
          bonds: { title: 'Облигации', value: 0 },
          currency: { title: 'Валюта', value: 0 },
        };

        mockPortfolioAssets.forEach((asset) => {
          if (categories[asset.category]) {
            categories[asset.category].value += asset.totalValue;
          }
        });

        const data: AssetGroup[] = Object.entries(categories).map(([category, item]) => ({
          category: category as AssetCategory,
          title: item.title,
          value: Number(item.value.toFixed(2)),
          percent:
            totalPortfolioValue > 0
              ? Number(((item.value / totalPortfolioValue) * 100).toFixed(2))
              : 0,
        }));

        return { data };
      },
      providesTags: ['Asset', 'Account'],
    }),
    getPortfolioHistory: build.query<HistoricalPricePoint[], ChartPeriod>({
      queryFn: async (period) => {
        try {
          await delay(1000);
          const currentPortfolioValue = getLiveTotalPortfolioValue();

          switch (period) {
            case '1Д':
              return {
                data: [
                  { timestamp: '00:00', value: 239000 },
                  { timestamp: '04:00', value: 234500 },
                  { timestamp: '08:00', value: 245000 },
                  { timestamp: '12:00', value: 241000 },
                  { timestamp: '16:00', value: 258000 },
                  { timestamp: '20:00', value: currentPortfolioValue },
                ],
              };
            case '1Н':
              return {
                data: [
                  { timestamp: 'Пн', value: 251500 },
                  { timestamp: 'Вт', value: 254800 },
                  { timestamp: 'Ср', value: 249500 },
                  { timestamp: 'Чт', value: 258000 },
                  { timestamp: 'Пт', value: 257000 },
                  { timestamp: 'Сб', value: 261300 },
                  { timestamp: 'Вс', value: currentPortfolioValue },
                ],
              };
            case '1М':
              return {
                data: [
                  { timestamp: 'Неделя 1', value: 224000 },
                  { timestamp: 'Неделя 2', value: 239000 },
                  { timestamp: 'Неделя 3', value: 254000 },
                  { timestamp: 'Неделя 4', value: currentPortfolioValue },
                ],
              };
            case '1Г':
              return {
                data: [
                  { timestamp: 'Зима', value: 181000 },
                  { timestamp: 'Весна', value: 209000 },
                  { timestamp: 'Лето', value: 234500 },
                  { timestamp: 'Осень', value: currentPortfolioValue },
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
          return { error: 'Не удалось загрузить историю цену актива' };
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
            const sparklineData: HistoricalPricePoint[] = generateSparkline(
              basePrice,
              asset.changePercent,
            );

            return {
              id: asset.id,
              category: asset.category,
              name: asset.name,
              ticker: asset.ticker,
              currentPrice: basePrice,
              changePercent: asset.changePercent,
              isFavorite: asset.isFavorite,
              iconUrl: asset.iconUrl,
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
    tradeAsset: build.mutation<AssetDetails, TradeAssetArgs>({
      queryFn: async ({ assetId, quantity, type }) => {
        try {
          await delay(600);

          const originalAsset = mockAssetDetails[assetId];
          if (!originalAsset) return { error: 'Актив не найден' };

          const investmentAccount = mockAccounts.find((acc) => acc.type === 'investment');
          if (!investmentAccount) return { error: 'Инвестиционный счет не найден' };

          const rawCost = originalAsset.currentPrice * quantity;
          const commission = Number((rawCost * TRADING_COMMISSION_RATE).toFixed(2));
          let finalAccountDeduction = rawCost;
          let nextBalance = investmentAccount.balance;

          if (type === 'buy') {
            finalAccountDeduction = rawCost + commission;
            if (investmentAccount.balance < finalAccountDeduction) {
              return { error: 'Недостаточно средств на инвестиционном счете' };
            }
            nextBalance = Number((investmentAccount.balance - finalAccountDeduction).toFixed(2));
          } else {
            finalAccountDeduction = rawCost - commission;
            if (!originalAsset.myPosition || originalAsset.myPosition.amount < quantity) {
              return { error: 'Недостаточно активов для продажи' };
            }
            nextBalance = Number((investmentAccount.balance + finalAccountDeduction).toFixed(2));
          }

          const currentPosition = originalAsset.myPosition || {
            amount: 0,
            avgPrice: 0,
            totalValue: 0,
            totalChangeAbsolute: 0,
            totalChangePercent: 0,
          };

          let updatedPosition: AssetDetails['myPosition'] = undefined;
          const currentAmount = currentPosition.amount;
          const currentAvgPrice = currentPosition.avgPrice;

          if (type === 'buy') {
            const newAmount = currentAmount + quantity;
            const avgPrice = Number(
              ((currentAmount * currentAvgPrice + rawCost) / newAmount).toFixed(2),
            );
            const totalValue = Number((newAmount * originalAsset.currentPrice).toFixed(2));

            updatedPosition = {
              amount: newAmount,
              avgPrice,
              totalValue,
              totalChangeAbsolute: Number((totalValue - newAmount * avgPrice).toFixed(2)),
              totalChangePercent: Number(
                (((originalAsset.currentPrice - avgPrice) / avgPrice) * 100).toFixed(2),
              ),
            };
          } else {
            const newAmount = currentAmount - quantity;
            if (newAmount > 0) {
              const totalValue = Number((newAmount * originalAsset.currentPrice).toFixed(2));
              updatedPosition = {
                amount: newAmount,
                avgPrice: currentAvgPrice,
                totalValue,
                totalChangeAbsolute: Number((totalValue - newAmount * currentAvgPrice).toFixed(2)),
                totalChangePercent: Number(
                  (
                    ((originalAsset.currentPrice - currentAvgPrice) / currentAvgPrice) *
                    100
                  ).toFixed(2),
                ),
              };
            }
          }

          const updatedAsset: AssetDetails = {
            ...originalAsset,
            myPosition: updatedPosition,
          };

          updateAccountBalance(investmentAccount.id, nextBalance);
          updateMockAssetDetails(assetId, updatedAsset);
          updateMockPortfolioAssets(assetId, updatedPosition, updatedAsset);

          addMockOperation({
            id: `op-${Date.now()}`,
            accountId: investmentAccount.id,
            accountTitle: investmentAccount.title,
            type: type,
            title: updatedAsset.name,
            quantity: quantity,
            price: updatedAsset.currentPrice,
            totalAmount: Number(finalAccountDeduction.toFixed(2)),
            currency: updatedAsset.category === 'currency' ? 'USD' : 'RUB',
            date: new Date().toISOString(),
          });

          return { data: updatedAsset };
        } catch {
          return { error: 'Ошибка при проведении торговой операции' };
        }
      },
      invalidatesTags: () => ['Account', 'Operation', 'Asset'],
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
