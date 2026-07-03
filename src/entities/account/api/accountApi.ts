import { baseApi } from '@/shared/api/baseApi';
import delay from '@/shared/lib/delay';
import type { DailyChanges, FinancialAccount } from '../model/types';

export let mockAccounts: FinancialAccount[] = [
  {
    id: 'acc-1',
    type: 'investment',
    title: 'Инвестиционный счет',
    balance: 352780.25,
    changeAmount: 11394.75,
    changePercent: 3.34,
  },
  {
    id: 'acc-2',
    type: 'regular',
    title: 'Обычный счет',
    balance: 245890,
    changeAmount: 2840,
    changePercent: 1.17,
  },
];

const mockDailyChanges: DailyChanges = {
  profitPercent: 0.86,
  profitCurrency: 3025,
  income: 2380,
  loss: -605,
  dividends: 1250,
};

export const updateAccountBalance = (id: string, newBalance: number) => {
  mockAccounts = mockAccounts.map((acc) => (acc.id === id ? { ...acc, balance: newBalance } : acc));
};

export const accountApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getAccounts: build.query<FinancialAccount[], void>({
      queryFn: async () => {
        try {
          await delay(750);
          return { data: mockAccounts };
        } catch {
          return { error: 'Не удалось загрузить данные счетов' };
        }
      },
      providesTags: ['Account'],
    }),

    getDailyChanges: build.query<DailyChanges, void>({
      queryFn: async () => {
        try {
          await delay(750);
          return { data: mockDailyChanges };
        } catch {
          return { error: 'Не удалось загрузить данные об изменениях за день' };
        }
      },
      providesTags: ['Account'],
    }),
  }),
});

export const { useGetAccountsQuery, useGetDailyChangesQuery } = accountApi;
