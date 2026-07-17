import { baseApi } from '@/shared/api/baseApi';
import type { DailyChanges, FinancialAccount } from '../model/types';

export const accountApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getAccounts: build.query<FinancialAccount[], void>({
      query: () => '/api/accounts',
      providesTags: ['Account'],
    }),
    getDailyChanges: build.query<DailyChanges, void>({
      query: () => '/api/daily-changes',
      providesTags: ['Account'],
    }),
  }),
});

export const { useGetAccountsQuery, useGetDailyChangesQuery } = accountApi;
