import { baseApi } from '@/shared/api/baseApi';
import delay from '@/shared/lib/delay';
import type { DailyChanges, FinancialAccount } from '../model/types';

const mockAccounts: FinancialAccount[] = [
  {
    id: 'acc-1',
    type: 'investment',
    title: 'Инвестиционный счет',
    balance: 1234567,
    changeAmount: 136607,
    changePercent: 12.45,
  },
  {
    id: 'acc-2',
    type: 'regular',
    title: 'Обычный счет',
    balance: 245890,
    changeAmount: 3020,
    changePercent: 1.24,
  },
];

const mockDailyChanges: DailyChanges = {
  profitPercent: 12.45,
  profitCurrency: 136607,
  income: 15320,
  loss: -3287,
  dividends: 1250,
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
