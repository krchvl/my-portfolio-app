import type { HistoricalPricePoint } from '@/entities/asset/model/types';

export function generateSparkline(
  _: number,
  changePercent: number,
  points = 8,
): HistoricalPricePoint[] {
  const result: HistoricalPricePoint[] = [];

  const clampedPercent = Math.max(-15, Math.min(15, changePercent));

  const maxVisualSpan = 30;
  const currentSpan = (clampedPercent / 15) * maxVisualSpan;

  const startValue = 50 - currentSpan;
  const endValue = 50 + currentSpan;

  for (let i = 0; i < points; i++) {
    const t = i / (points - 1);

    const trend = startValue + (endValue - startValue) * t;

    const waveIntensity = Math.max(Math.abs(currentSpan) * 0.25, 2);
    const wave = Math.sin(t * Math.PI) * waveIntensity;

    const noise = (Math.random() - 0.5) * 3;

    let finalValue = trend + wave + noise;

    if (i === 0) finalValue = startValue;
    if (i === points - 1) finalValue = endValue;

    result.push({
      timestamp: String(i + 1),
      value: Number(finalValue.toFixed(2)),
    });
  }

  return result;
}
