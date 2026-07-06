import type { AssetCategory } from '@/entities/asset';

export type OperationType = 'buy' | 'sell' | 'topUp' | 'withdrawal' | 'dividend';

export interface Operation {
  id: string;
  accountId: string;
  accountTitle: string;
  categoryAsset?: AssetCategory;
  type: OperationType;
  title: string;
  iconUrl?: string;
  invertOnDark?: boolean;
  quantity?: number;
  price?: number;
  totalAmount: number;
  date: string;
}

export interface OperationStatsType {
  totalCount: number;
  buyCount: number;
  buySum: number;
  sellCount: number;
  sellSum: number;
  feeSum: number;
}

export interface OperationFilters {
  search?: string;
  types?: OperationType[];
  periodType?: 'today' | 'yesterday' | 'week' | 'month' | 'quarter' | 'year' | 'custom';
  dateFrom?: string;
  dateTo?: string;
  instruments?: AssetCategory[];
  amountFrom?: number;
  amountTo?: number;
  limit?: number;
}
