export type AssetCategory = 'shares' | 'etf' | 'bonds' | 'currency';

export type ChartPeriod = '1Д' | '1Н' | '1М' | '1Г';

export interface AssetGroup {
  category: AssetCategory;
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
  amount: number;
  avgPrice: number;
  currentPrice: number;
  totalValue: number;
  changePercent: number;

  ticker?: string;
  invertOnDark?: boolean;
  isFavorite?: boolean;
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
  invertOnDark?: boolean;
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

export interface MarketAsset {
  id: string;
  category: 'shares' | 'etf' | 'bonds' | 'currency';
  name: string;
  ticker: string;
  currentPrice: number;
  changePercent: number;
  isFavorite: boolean;
  iconUrl?: string;
  invertOnDark?: boolean;
  sparklineData: HistoricalPricePoint[];
}

export interface TradeAssetArgs {
  assetId: string;
  quantity: number;
  type: 'buy' | 'sell';
}

export interface MarketAssetsArgs {
  search?: string;
  tab?: string;
  page?: number;
  limit?: number;
}
