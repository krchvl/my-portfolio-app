import type { HistoricalPricePoint } from '@/entities/asset';

export interface MarketNewsItem {
  id: string;
  title: string;
  source: string;
  sourceUrl: string;
  timeAgo: string;
  assetId: string;
  imageUrl: string;

  ticker?: string;
  companyName?: string;
}

export interface MarketReportItem {
  id: string;
  assetId: string;
  date: string;
  url: string;

  companyName?: string;
  logoUrl?: string;
  invertOnDark?: boolean;
}

export interface MarketSentiment {
  value: number;
  status: string;
  description: string;
  yesterdayValue: number;
}

export interface MarketLeaderItem {
  id: string;
  name: string;
  ticker: string;
  iconUrl: string;
  currentPrice: number;
  changePercent: number;
  invertOnDark?: boolean;
}

export interface MarketIndicatorItem {
  id: string;
  name: string;
  currentPrice: number;
  changePercent: number;
  sparklineData: HistoricalPricePoint[];
}
