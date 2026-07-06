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
  MarketAssetsArgs,
} from '../model/types';

import { addMockOperation } from '@/entities/operation/model/mocks';
import { mockAccounts, updateAccountBalance } from '@/entities/account/model/mocks';
import { mockAssetDetails, getMockPortfolioAssets, updateMockAssetDetail } from '../model/mocks';
import { generateSparkline } from '../lib/generateSparkline';

export const TRADING_COMMISSION_RATE = 0.001;

const getLiveTotalPortfolioValue = () => {
  const assets = getMockPortfolioAssets();
  return Number(assets.reduce((sum, asset) => sum + asset.totalValue, 0).toFixed(2));
};

export const assetApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getAssetDistribution: build.query<AssetGroup[], void>({
      queryFn: async () => {
        await delay(800);

        const assets = getMockPortfolioAssets();
        const totalAssetsValue = getLiveTotalPortfolioValue();
        const investmentAccount = mockAccounts.find((acc) => acc.type === 'investment');
        const cash = investmentAccount ? investmentAccount.balance : 0;
        const totalPortfolioValue = totalAssetsValue + cash;

        const categories: Record<string, { title: string; value: number }> = {
          shares: { title: 'Акции', value: 0 },
          etf: { title: 'ETF', value: 0 },
          bonds: { title: 'Облигации', value: 0 },
          currency: { title: 'Валюта', value: 0 },
        };

        assets.forEach((asset) => {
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
      providesTags: ['AssetDistribution'],
    }),

    getPortfolioHistory: build.query<HistoricalPricePoint[], ChartPeriod>({
      queryFn: async () => {
        await delay(800);
        const currentPortfolioValue = getLiveTotalPortfolioValue();

        const generateMockHistory = (base: number) => [
          { timestamp: 'Точка 1', value: base * 0.9 },
          { timestamp: 'Точка 2', value: base * 0.95 },
          { timestamp: 'Сейчас', value: base },
        ];

        return { data: generateMockHistory(currentPortfolioValue) };
      },
      providesTags: ['PortfolioHistory'],
    }),

    getPortfolioAssets: build.query<
      {
        data: (PortfolioAsset & {
          isFavorite?: boolean;
          ticker?: string;
          invertOnDark?: boolean;
        })[];
        totalCount: number;
      },
      MarketAssetsArgs | void
    >({
      queryFn: async (args) => {
        try {
          await delay(600);
          const rawAssets = getMockPortfolioAssets();

          let result = rawAssets.map((asset) => {
            const detail = mockAssetDetails[asset.id];
            return {
              ...asset,
              ticker: detail?.ticker || '',
              isFavorite: detail?.isFavorite || false,
              invertOnDark: detail?.invertOnDark || false,
            };
          });

          const { search = '', tab = 'all', page = 1, limit = 10 } = args || {};

          if (tab !== 'all') {
            if (tab === 'favorite') {
              result = result.filter((asset) => asset.isFavorite);
            } else {
              result = result.filter((asset) => asset.category === tab);
            }
          }

          if (search.trim() !== '') {
            const query = search.toLowerCase().trim();
            result = result.filter(
              (asset) =>
                asset.name.toLowerCase().includes(query) ||
                (asset.ticker && asset.ticker.toLowerCase().includes(query)),
            );
          }

          const totalCount = result.length;
          const startIndex = (page - 1) * limit;
          const endIndex = startIndex + limit;
          const paginatedData = result.slice(startIndex, endIndex);

          return { data: { data: paginatedData, totalCount } };
        } catch {
          return { error: 'Не удалось загрузить активы портфеля' };
        }
      },
      providesTags: ['PortfolioAssets'],
    }),

    getAssetDetails: build.query<AssetDetails, string>({
      queryFn: async (assetId) => {
        await delay(500);
        const asset = mockAssetDetails[assetId];
        return asset ? { data: asset } : { error: 'Актив не найден' };
      },
      providesTags: (_, __, id) => [{ type: 'AssetDetails', id }],
    }),

    getAssetHistory: build.query<HistoricalPricePoint[], AssetHistoryArgs>({
      queryFn: async ({ assetId }) => {
        await delay(500);
        const asset = mockAssetDetails[assetId];
        const basePrice = asset ? asset.currentPrice : 300;

        return {
          data: generateSparkline(basePrice, asset?.changePercent ?? 0, 10),
        };
      },
      providesTags: (_, __, arg) => [{ type: 'AssetDetails', id: `HISTORY-${arg.assetId}` }],
    }),

    getMarketAssets: build.query<
      { data: MarketAsset[]; totalCount: number },
      MarketAssetsArgs | void
    >({
      queryFn: async (args) => {
        try {
          await delay(600);

          let result: MarketAsset[] = Object.values(mockAssetDetails).map((detail) => ({
            id: detail.id,
            name: detail.name,
            ticker: detail.ticker,
            category: detail.category,
            currentPrice: detail.currentPrice,
            changePercent: detail.changePercent,
            iconUrl: detail.iconUrl,
            invertOnDark: detail.invertOnDark,
            isFavorite: detail.isFavorite || false,
            sparklineData: generateSparkline(detail.currentPrice, detail.changePercent),
          }));

          const { search = '', tab = 'all', page = 1, limit = 10 } = args || {};

          if (tab !== 'all') {
            if (tab === 'favorite') {
              result = result.filter((asset) => asset.isFavorite);
            } else {
              result = result.filter((asset) => asset.category === tab);
            }
          }

          if (search.trim() !== '') {
            const query = search.toLowerCase().trim();
            result = result.filter(
              (asset) =>
                asset.name.toLowerCase().includes(query) ||
                asset.ticker.toLowerCase().includes(query),
            );
          }

          const totalCount = result.length;
          const startIndex = (page - 1) * limit;
          const endIndex = startIndex + limit;
          const paginatedData = result.slice(startIndex, endIndex);

          return { data: { data: paginatedData, totalCount } };
        } catch {
          return { error: 'Не удалось загрузить активы рынка' };
        }
      },
      providesTags: ['MarketAssets'],
    }),

    toggleFavorite: build.mutation<AssetDetails, string>({
      queryFn: async (assetId) => {
        await delay(300);
        const asset = mockAssetDetails[assetId];
        if (!asset) return { error: 'Актив не найден' };

        const updatedAsset = { ...asset, isFavorite: !asset.isFavorite };
        updateMockAssetDetail(assetId, updatedAsset);

        return { data: updatedAsset };
      },

      async onQueryStarted(assetId, { dispatch, queryFulfilled }) {
        const patchMarket = dispatch(
          assetApi.util.updateQueryData('getMarketAssets', undefined, (draft) => {
            const asset = draft.data.find((a) => a.id === assetId);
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

          const updatedAsset: AssetDetails = { ...originalAsset, myPosition: updatedPosition };
          updateMockAssetDetail(assetId, updatedAsset);

          updateAccountBalance(investmentAccount.id, nextBalance);

          addMockOperation({
            id: `op-${Date.now()}`,
            accountId: investmentAccount.id,
            accountTitle: investmentAccount.title,
            categoryAsset: updatedAsset.category,
            type: type,
            title: updatedAsset.name,
            iconUrl: updatedAsset.iconUrl,
            invertOnDark: updatedAsset.invertOnDark,
            quantity: quantity,
            price: updatedAsset.currentPrice,
            totalAmount: Number(finalAccountDeduction.toFixed(2)),
            date: new Date().toISOString(),
          });

          return { data: updatedAsset };
        } catch {
          return { error: 'Ошибка при проведении торговой операции' };
        }
      },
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
