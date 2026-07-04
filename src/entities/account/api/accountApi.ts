import { baseApi } from '@/shared/api/baseApi';
import delay from '@/shared/lib/delay';
import type { DailyChanges, FinancialAccount } from '../model/types';
import { mockAccounts, mockDailyChanges } from '../model/mocks';

export const accountApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getAccounts: build.query<FinancialAccount[], void>({
      queryFn: async () => {
        await delay(750);
        return { data: mockAccounts };
      },
      providesTags: ['Account'],
    }),
    getDailyChanges: build.query<DailyChanges, void>({
      queryFn: async () => {
        await delay(750);
        return { data: mockDailyChanges };
      },
      providesTags: ['Account'],
    }),
  }),
});

export const { useGetAccountsQuery, useGetDailyChangesQuery } = accountApi;
