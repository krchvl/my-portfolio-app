import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { Card } from '@/shared/ui/layout';
import { ChartTooltip, Skeleton, ErrorState } from '@/shared/ui/feedback';
import { Badge } from '@/shared/ui/data-display';
import { formatPercent } from '@/shared/lib/format';
import PeriodSelector from './PeriodSelector';
import type { ChartPeriod, HistoricalPricePoint } from '@/entities/asset';
import { memo } from 'react';
import { useCurrency } from '@/shared/lib/currency';

const POS_Y_FIXED = 30;

export interface BaseLineChartProps {
  title: string;
  value: number;
  changePercent: number;
  period: ChartPeriod;
  onPeriodChange: (period: ChartPeriod) => void;
  points: HistoricalPricePoint[];
  isLoading?: boolean;
  isFetching?: boolean;
  error?: string | null;
  onRetry?: () => void;
}

export const BaseLineChart = memo(function ({
  title,
  value,
  changePercent,
  period,
  onPeriodChange,
  points = [],
  isLoading,
  isFetching,
  error,
  onRetry,
}: BaseLineChartProps) {
  const isPositive = changePercent >= 0;
  const firstPointValue = points && points.length > 0 ? points[0].value : 0;
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
  const { format } = useCurrency();

  const enrichedPoints = points?.map((point) => {
    const changeAbsolute = point.value - firstPointValue;
    const currentPointChangePercent =
      firstPointValue !== 0 ? (changeAbsolute / firstPointValue) * 100 : 0;

    return {
      ...point,
      changeAbsolute,
      changePercent: currentPointChangePercent,
      periodLabel: period.toUpperCase(),
    };
  });

  if (error) {
    return (
      <Card variant="default" className="flex min-h-96 w-full items-center justify-center">
        <ErrorState description={error} onRetry={onRetry} />
      </Card>
    );
  }

  return (
    <Card variant="raised" size="md" className="flex h-full w-full flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <span className="text-muted tracking-wide uppercase">{title}</span>
          <div className="flex items-baseline gap-2">
            <span className="text-display-numeric">{format(value)}</span>
            <Badge variant={isPositive ? 'success' : 'danger'} size="sm">
              {formatPercent(changePercent)}
            </Badge>
          </div>
        </div>
        <PeriodSelector selected={period} onChange={onPeriodChange} />
      </div>

      <div className="text-caption relative h-full w-full font-mono">
        {isLoading || isFetching ? (
          <Skeleton className="rounded-ui h-full w-full" />
        ) : (
          <ResponsiveContainer width="100%" height="100%" minHeight={256}>
            <AreaChart
              data={enrichedPoints}
              margin={{ top: 10, right: 4, left: 0, bottom: 0 }}
              tabIndex={-1}
              style={{ outline: 'none' }}
            >
              <defs>
                <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="var(--primary)" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="timestamp"
                stroke="var(--foreground-muted)"
                tickLine={false}
                axisLine={false}
                minTickGap={25}
                tick={(props) => {
                  const { x, y, payload, index } = props;
                  let textAnchor: 'start' | 'middle' | 'end' = 'middle';
                  if (index === 0) textAnchor = 'start';
                  if (index === points.length - 1) textAnchor = 'end';
                  return (
                    <text
                      x={x}
                      y={y}
                      dy={16}
                      fill="var(--foreground-muted)"
                      fontSize={12}
                      textAnchor={textAnchor}
                    >
                      {payload.value}
                    </text>
                  );
                }}
              />
              <YAxis
                stroke="var(--foreground-muted)"
                tickLine={false}
                axisLine={false}
                width={55}
                dx={-10}
                tickFormatter={(val: number) =>
                  val >= 1000 ? `${(val / 1000).toFixed(0)}К` : val.toString()
                }
              />
              {!isMobile && (
                <Tooltip
                  content={<ChartTooltip />}
                  cursor={{ stroke: 'var(--border)', strokeWidth: 1 }}
                  position={{ y: POS_Y_FIXED }}
                />
              )}
              <Area
                type="monotone"
                dataKey="value"
                stroke="var(--primary)"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#chartGradient)"
                isAnimationActive={true}
                animationBegin={0}
                animationDuration={1000}
                activeDot={!isMobile}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </Card>
  );
});
