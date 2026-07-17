import { baseApi } from '@/shared/api/baseApi';
import { type OperationStatsType, type Operation } from '../model/types';
import { type OperationFiltersFormValues } from '@/features/operation-filter';

export const operationApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getOperations: build.query<
      { data: Operation[]; totalCount: number },
      (OperationFiltersFormValues & { search?: string; page?: number; limit?: number }) | void
    >({
      query: (filters) => ({
        url: '/api/operations',
        method: 'GET',
        params: filters ?? {},
      }),
      providesTags: ['Operation'],
    }),

    getOperationStats: build.query<OperationStatsType, void>({
      query: () => ({
        url: '/api/operations/stats',
        method: 'GET',
      }),
      providesTags: ['Operation'],
    }),
  }),
});

export const { useGetOperationsQuery, useGetOperationStatsQuery } = operationApi;
