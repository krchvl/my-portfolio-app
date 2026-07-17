import { useState } from 'react';
import { useGetPortfolioHistoryQuery, type ChartPeriod } from '@/entities/asset';
import { useGetAccountsQuery } from '@/entities/account';
import { BaseLineChart } from '@/shared/ui/data-display/BaseLineChart';
import { Skeleton } from '@/shared/ui/feedback';
import { Card } from '@/shared/ui/layout';
import { isCustomError } from '@/shared/lib/api';
import { useLang } from '@/shared/lib/localization';

export default function PortfolioChart() {
  const { t } = useLang();

  const [period, setPeriod] = useState<ChartPeriod>('1Д');

  const { data: accounts = [], error: accError, refetch: accRefetch } = useGetAccountsQuery();
  const {
    data: points = [],
    isLoading,
    isFetching,
    error,
    refetch,
  } = useGetPortfolioHistoryQuery(period);

  const mainAccount = accounts?.[0];

  if (!mainAccount || isLoading) {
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

  const errorMessage = isCustomError(error)
    ? error.error
    : isCustomError(accError)
      ? accError.error
      : null;
  const handleRetry = error ? refetch : accRefetch;

  return (
    <BaseLineChart
      title={t.dashboard.portfolioValue}
      value={points?.[points.length - 1]?.value ?? 0}
      changePercent={mainAccount?.changePercent ?? 0}
      period={period}
      onPeriodChange={setPeriod}
      points={points}
      isLoading={isLoading}
      isFetching={isFetching}
      error={errorMessage}
      onRetry={handleRetry}
    />
  );
}
