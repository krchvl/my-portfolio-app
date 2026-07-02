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

export interface AssetMetrics {
  marketCap: string;
  pe: number;
  dividendYield: number;
  eps: number;
}

export interface AssetDetails {
  id: string;
  category: AssetCategory;
  name: string;
  iconUrl?: string;
  ticker: string;
  description: string;
  currentPrice: number;
  changeAbsolute: number;
  changePercent: number;
  isFavorite: boolean;
  metrics: AssetMetrics;
  myPosition?: {
    amount: number;
    totalValue: number;
    avgPrice: number;
    totalChangeAbsolute: number;
    totalChangePercent: number;
  };
}

export interface AssetHistoryArgs {
  assetId: string;
  period: ChartPeriod;
}
