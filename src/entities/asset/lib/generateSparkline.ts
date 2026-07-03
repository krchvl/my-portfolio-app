import type { HistoricalPricePoint } from '../model/types';

export function generateSparkline(
  basePrice: number,
  changePercent: number,
  points = 7,
): HistoricalPricePoint[] {
  const result: HistoricalPricePoint[] = [];
  const startPrice = basePrice / (1 + changePercent / 100);
  const targetPrice = basePrice;
  const volatility =
    Math.abs(changePercent) < 2 ? 0.004 : Math.abs(changePercent) < 10 ? 0.01 : 0.02;
  let prevNoise = 0;

  for (let i = 0; i < points; i++) {
    const t = i / (points - 1);
    const smoothTrend = t * t * (3 - 2 * t);
    const trendValue = startPrice + (targetPrice - startPrice) * smoothTrend;
    const noise = (Math.random() - 0.5) * volatility;
    const smoothedNoise = prevNoise * 0.6 + noise * 0.4;
    prevNoise = smoothedNoise;
    const value = trendValue * (1 + smoothedNoise);

    result.push({
      timestamp: String(i + 1),
      value: Number(value.toFixed(2)),
    });
  }

  return result;
}
