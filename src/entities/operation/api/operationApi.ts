import { baseApi } from '@/shared/api/baseApi';
import { type OperationStatsType, type Operation } from '../model/types';
import delay from '@/shared/lib/delay';
import { getMockOperations } from '../model/mocks';
import { TRADING_COMMISSION_RATE } from '@/entities/asset';
import {
  operationFiltersSchema,
  type OperationFiltersFormValues,
} from '@/features/operation-filter';

export const getMockOperationStats = () => {
  const operations = getMockOperations();

  let buyCount = 0;
  let buySum = 0;
  let sellCount = 0;
  let sellSum = 0;
  let feeSum = 0;

  operations.forEach((op) => {
    if (op.type === 'buy') {
      buyCount++;
      buySum += op.totalAmount;
      feeSum += op.totalAmount * TRADING_COMMISSION_RATE;
    } else if (op.type === 'sell') {
      sellCount++;
      sellSum += op.totalAmount;
      feeSum += op.totalAmount * TRADING_COMMISSION_RATE;
    }
  });

  return {
    totalCount: operations.length,
    buyCount,
    buySum,
    sellCount,
    sellSum,
    feeSum,
  };
};

export const operationApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getOperations: build.query<
      { data: Operation[]; totalCount: number },
      (OperationFiltersFormValues & { search?: string; page?: number; limit?: number }) | void
    >({
      queryFn: async (rawFilters) => {
        try {
          await delay(750);
          let result = getMockOperations();

          if (rawFilters) {
            const parsed = operationFiltersSchema.safeParse(rawFilters);
            if (!parsed.success) {
              return { data: { data: result, totalCount: result.length } };
            }

            const filters = parsed.data;
            const { types, instruments, dateFrom, dateTo, amountFrom, amountTo, periodType } =
              filters;

            const search = rawFilters.search;

            if (search && search.trim() !== '') {
              const query = search.toLowerCase().trim();
              result = result.filter((op) => op.title.toLowerCase().includes(query));
            }

            if (types !== undefined) {
              if (Array.isArray(types) && types.length === 0) {
                return { data: { data: [], totalCount: 0 } };
              }
              if (types.length > 0) {
                result = result.filter((op) => types.includes(op.type));
              }
            }

            if (instruments && instruments.length > 0 && instruments.length < 4) {
              result = result.filter(
                (op) => !op.categoryAsset || instruments.includes(op.categoryAsset),
              );
            } else if (instruments && instruments.length === 0) {
              result = result.filter((op) => !op.categoryAsset);
            }

            let startMs = 0;
            const now = new Date();

            if (periodType && periodType !== 'custom') {
              const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());

              if (periodType === 'today') {
                startMs = todayStart.getTime();
              } else if (periodType === 'yesterday') {
                startMs = todayStart.getTime() - 24 * 60 * 60 * 1000;
                const endMs = todayStart.getTime();
                result = result.filter((op) => {
                  const t = new Date(op.date).getTime();
                  return t >= startMs && t < endMs;
                });
                startMs = 0;
              } else if (periodType === 'week') {
                startMs = todayStart.getTime() - 7 * 24 * 60 * 60 * 1000;
              } else if (periodType === 'month') {
                const targetDate = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
                startMs = targetDate.getTime();
              } else if (periodType === 'quarter') {
                const targetDate = new Date(now.getFullYear(), now.getMonth() - 3, now.getDate());
                startMs = targetDate.getTime();
              } else if (periodType === 'year') {
                const targetDate = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate());
                startMs = targetDate.getTime();
              }

              if (startMs > 0) {
                result = result.filter((op) => new Date(op.date).getTime() >= startMs);
              }
            }

            if (periodType === 'custom' || !periodType) {
              if (dateFrom) {
                const fromTime = new Date(dateFrom).getTime();
                result = result.filter((op) => new Date(op.date).getTime() >= fromTime);
              }
              if (dateTo) {
                const toTime = new Date(dateTo).getTime();
                result = result.filter((op) => new Date(op.date).getTime() <= toTime);
              }
            }

            if (amountFrom !== undefined && amountFrom !== null) {
              result = result.filter((op) => op.totalAmount >= amountFrom);
            }
            if (amountTo !== undefined && amountTo !== null) {
              result = result.filter((op) => op.totalAmount <= amountTo);
            }
          }

          const totalCount = result.length;
          const page = rawFilters?.page || 1;
          const limit = rawFilters?.limit || 10;

          const startIndex = (page - 1) * limit;
          const endIndex = startIndex + limit;
          const paginatedData = result.slice(startIndex, endIndex);

          return { data: { data: paginatedData, totalCount } };
        } catch {
          return { error: 'Не удалось загрузить историю операций' };
        }
      },
      providesTags: ['Operation'],
    }),
    getOperationStats: build.query<OperationStatsType, void>({
      queryFn: async () => {
        await delay(300);
        return { data: getMockOperationStats() };
      },
      providesTags: ['Operation'],
    }),
  }),
});

export const { useGetOperationsQuery, useGetOperationStatsQuery } = operationApi;
