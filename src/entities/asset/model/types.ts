export type AssetCategory = 'shares' | 'etf' | 'bonds' | 'currency';

export type ChartPeriod = '1Д' | '1Н' | '1М' | '1Г';

export interface AssetGroup {
  category: AssetCategory;
  title: string;
  value: number;
  percent: number;
}

export interface HistoricalPricePoint {
  timestamp: string;
  value: number;
}

export interface PortfolioAsset {
  id: string;
  category: AssetCategory;
  name: string;
  iconUrl?: string;
  amount: string;
  avgPrice: number;
  currentPrice: number;
  totalValue: number;
  changePercent: number;
}
