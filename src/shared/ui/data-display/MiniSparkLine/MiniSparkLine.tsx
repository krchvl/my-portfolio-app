import { memo } from 'react';
import { AreaChart, Area, ResponsiveContainer, YAxis } from 'recharts';
import type { HistoricalPricePoint } from '@/entities/asset';

interface MiniSparkLineProps {
  points: HistoricalPricePoint[];
  isPositive: boolean;
  needDividers?: boolean;
}

export const MiniSparkLine = memo(function MiniSparkline({
  points = [],
  isPositive,
  needDividers = false,
}: MiniSparkLineProps) {
  const strokeColor = isPositive ? 'var(--color-success)' : 'var(--color-danger)';
  const gradientId = `sparklineGradient-${isPositive ? 'pos' : 'neg'}`;

  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart
        data={points}
        margin={{ top: 2, right: 2, left: 2, bottom: 2 }}
        tabIndex={-1}
        style={{ outline: 'none' }}
        className="pointer-events-none"
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={strokeColor} stopOpacity={0.15} />
            <stop offset="95%" stopColor={strokeColor} stopOpacity={0.0} />
          </linearGradient>
        </defs>
        {needDividers && <YAxis type="number" domain={['dataMin', 'dataMax']} hide />}
        <Area
          type="monotone"
          dataKey="value"
          stroke={strokeColor}
          strokeWidth={1.5}
          fillOpacity={1}
          fill={`url(#${gradientId})`}
          isAnimationActive={false}
          dot={false}
          activeDot={false}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
});
