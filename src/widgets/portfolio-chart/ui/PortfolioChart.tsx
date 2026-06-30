import { useGetPortfolioHistoryQuery } from '@/entities/asset';
import { Card } from '@/shared/ui/layout';
import { ChartTooltip, Skeleton } from '@/shared/ui/feedback';
import { ErrorState } from '@/shared/ui/feedback';
import { formatCurrency, formatPercent } from '@/shared/lib/format';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import PeriodSelector from './PeriodSelector';
import type { ChartPeriod } from '@/entities/asset';
import { useGetAccountsQuery } from '@/entities/account';
import { Badge } from '@/shared/ui/data-display';
import isCustomError from '@/shared/lib/api';
import { useState } from 'react';

const POS_Y_FIXED = 30;

export default function PortfolioChart() {
  const { data: accounts = [], error: accError, refetch: accRefetch } = useGetAccountsQuery();
  const accErrorMessage = isCustomError(accError)
    ? accError.error
    : 'Произошла непредвиденная ошибка';
  const mainAccount = accounts?.[0];

  const [period, setPeriod] = useState<ChartPeriod>('1Д');

  const {
    data: points = [],
    isLoading,
    isFetching,
    error,
    refetch,
  } = useGetPortfolioHistoryQuery(period);
  const errorMessage = isCustomError(error) ? error.error : 'Произошла непредвиденная ошибка';

  if (!mainAccount) {
    return (
      <Card variant="raised" size="md" className="flex min-h-96 w-full flex-col gap-6">
        <div className="flex items-start justify-between">
          <div className="flex w-1/3 flex-col gap-2">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="mt-1 h-8 w-full" />
          </div>
          <Skeleton className="rounded-ui h-8 w-32" />
        </div>
        <Skeleton className="rounded-ui min-h-64 w-full flex-1" />
      </Card>
    );
  }

  if (accError) {
    return (
      <Card variant="default" className="flex min-h-96 w-full items-center justify-center">
        <ErrorState description={accErrorMessage} onRetry={accRefetch} />
      </Card>
    );
  }

  if (error) {
    return (
      <Card variant="default" className="flex min-h-96 w-full items-center justify-center">
        <ErrorState description={errorMessage} onRetry={refetch} />
      </Card>
    );
  }

  const { balance, changePercent } = mainAccount;
  const isPositive = changePercent >= 0;

  const firstPointValue = points && points.length > 0 ? points[0].value : 0;

  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;

  const enrichedPoints = points?.map((point) => {
    const changeAbsolute = point.value - firstPointValue;
    const changePercent = firstPointValue !== 0 ? (changeAbsolute / firstPointValue) * 100 : 0;

    return {
      ...point,
      changeAbsolute,
      changePercent,
      periodLabel: period.toUpperCase(),
    };
  });

  return (
    <Card variant="raised" size="md" className="flex w-full flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <span className="text-muted tracking-wide uppercase">Стоимость портфеля</span>
          <div className="flex items-baseline gap-2">
            <span className="text-display-numeric">{formatCurrency(balance)}</span>
            <Badge variant={isPositive ? 'success' : 'danger'} size="sm">
              {formatPercent(changePercent)}
            </Badge>
          </div>
        </div>
        <PeriodSelector selected={period as ChartPeriod} onChange={setPeriod} />
      </div>

      <div className="text-caption relative h-64 w-full font-mono">
        {error ? (
          <div className="absolute inset-0 flex items-center justify-center">
            <ErrorState description={errorMessage} onRetry={refetch} />
          </div>
        ) : isLoading || isFetching ? (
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
                tickFormatter={(value: number) =>
                  value >= 1000 ? `${(value / 1000).toFixed(0)}К` : value.toString()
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
}
