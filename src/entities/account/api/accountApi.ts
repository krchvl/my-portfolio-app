import type { DailyChanges, FinancialAccount } from '../model/types';
import delay from '@/shared/lib/delay';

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

export async function fetchAccounts(): Promise<FinancialAccount[]> {
  await delay(750);

  return mockAccounts;
}

export async function fetchDailyChanges(): Promise<DailyChanges> {
  await delay(750);

  return mockDailyChanges;
}
