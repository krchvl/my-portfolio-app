import type { FinancialAccount } from '../model/types';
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

export default async function fetchAccounts(): Promise<FinancialAccount[]> {
  await delay(750);

  return mockAccounts;
}
