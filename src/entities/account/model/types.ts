export type AccountType = 'investment' | 'regular';

export interface FinancialAccount {
  id: string;
  type: AccountType;
  title: string;
  balance: number;
  changeAmount: number;
  changePercent: number;
}
