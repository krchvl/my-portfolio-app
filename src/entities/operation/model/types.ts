export type OperationType = 'buy' | 'sell' | 'topUp' | 'withdrawal' | 'dividend';

export interface Operation {
  id: string;
  accountId: string;
  accountTitle: string;
  type: OperationType;
  title: string;
  quantity?: number;
  price?: number;
  totalAmount: number;
  currency: 'RUB' | 'USD';
  date: string;
}

export interface OperationState {
  items: Operation[];
  isLoading: boolean;
  error: string | null;
}
