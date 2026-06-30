import { useCallback, useEffect } from 'react';
import { PieChart, Pie, ResponsiveContainer } from 'recharts';
import cn from '@/shared/lib/clsx';
import { formatCurrency, formatPercent } from '@/shared/lib/format';
import { Card } from '@/shared/ui/layout';
import { getAssetDistributionThunk } from '@/entities/asset';
import type { AssetCategory, AssetGroup } from '@/entities/asset';
import { useAppDispatch, useAppSelector } from '@/app/store/store';
import { ErrorState, Skeleton } from '@/shared/ui/feedback';

const CATEGORY_CSS_VARS: Record<AssetCategory, string> = {
  shares: 'var(--warning)',
  etf: 'var(--info)',
  bonds: 'var(--success)',
  currency: 'var(--primary)',
};

const CATEGORY_BG_CLASSES: Record<AssetCategory, string> = {
  shares: 'bg-warning',
  etf: 'bg-info',
  bonds: 'bg-success',
  currency: 'bg-primary',
};

export default function AssetDistribution() {
  const dispatch = useAppDispatch();

  const {
    items: distribution,
    isLoading,
    error,
  } = useAppSelector((state) => state.asset.distribution);

  const handleFetch = useCallback(() => {
    dispatch(getAssetDistributionThunk());
  }, [dispatch]);

  useEffect(() => {
    const distributionPromise = dispatch(getAssetDistributionThunk());

    return () => {
      distributionPromise.abort();
    };
  }, [dispatch]);

  if (isLoading) {
    return (
      <Card variant="raised" className="flex h-full flex-col gap-5 p-6">
        <Skeleton className="h-6 w-1/4" />
        <div className="flex w-full flex-1 flex-col items-center justify-between gap-6 sm:flex-row">
          <div className="flex h-full w-full items-center justify-center sm:w-1/2">
            <Skeleton className="size-44 shrink-0 rounded-full" />
          </div>
          <div className="flex w-full flex-col gap-3 sm:w-1/2">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="grid grid-cols-[auto_1fr_auto] items-center gap-x-2.5">
                <Skeleton className="row-span-2 h-2.5 w-2.5 self-center rounded-full" />
                <Skeleton className="col-start-2 row-start-1 h-4 w-24" />
                <Skeleton className="col-start-2 row-start-2 mt-0.5 h-3.5 w-12" />
                <Skeleton className="col-start-3 row-start-2 mt-0.5 h-4 w-16 justify-self-end" />
              </div>
            ))}
          </div>
        </div>
      </Card>
    );
  }

  if (error) {
    return (
      <Card variant="raised" className="flex h-full items-center justify-center p-6">
        <ErrorState description={error} onRetry={handleFetch} />
      </Card>
    );
  }

  const totalValue = distribution.reduce((sum: number, item: AssetGroup) => sum + item.value, 0);

  const chartData = distribution.map((item: AssetGroup) => ({
    ...item,
    fill: CATEGORY_CSS_VARS[item.category],
    className:
      'transition-all duration-300 ease-out origin-center hover:scale-105 cursor-pointer outline-none [&_path]:outline-none',
  }));

  return (
    <Card variant="raised" className="flex h-full flex-col gap-5 p-6">
      <span className="text-muted tracking-wide uppercase">Распределение активов</span>

      <div className="flex w-full flex-1 flex-col items-center justify-between gap-6 sm:flex-row">
        <div className="relative flex h-full min-h-55 w-full items-center justify-center sm:w-1/2">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart accessibilityLayer={false} className="[&_path]:outline-none">
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={75}
                outerRadius={95}
                dataKey="value"
                stroke="var(--bg-surface)"
                strokeWidth={3}
                isAnimationActive={true}
                animationBegin={0}
                animationDuration={1000}
              />
            </PieChart>
          </ResponsiveContainer>

          <div className="absolute flex flex-col items-center justify-center text-center">
            <span className="text-foreground text-h2 font-sans font-bold tracking-tight">
              {formatCurrency(totalValue)}
            </span>
            <span className="text-caption tracking-wider lowercase">Всего</span>
          </div>
        </div>

        <div className="flex w-full flex-col justify-center gap-3 sm:w-1/2">
          {distribution.map(({ category, title, percent, value }: AssetGroup) => (
            <div
              key={category}
              className="grid w-full grid-cols-[auto_1fr_auto] items-center gap-x-2.5 text-sm"
            >
              <span
                className={cn(
                  'row-span-2 h-2.5 w-2.5 self-center rounded-full',
                  CATEGORY_BG_CLASSES[category as AssetCategory],
                )}
              />

              <span className="text-foreground text-body col-start-2 row-start-1 truncate font-medium">
                {title}
              </span>

              <span className="text-caption text-foreground-muted col-start-2 row-start-2 mt-0.5 text-xs font-medium">
                {formatPercent(percent, false)}
              </span>

              <span className="text-foreground col-start-3 row-span-2 row-start-1 self-center text-right font-sans font-semibold">
                {formatCurrency(value)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}
