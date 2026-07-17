import { PieChart, Pie, ResponsiveContainer } from 'recharts';
import cn from '@/shared/lib/clsx';
import { formatPercent } from '@/shared/lib/format';
import { Card } from '@/shared/ui/layout';
import { useGetAssetDistributionQuery } from '@/entities/asset';
import type { AssetCategory, AssetGroup } from '@/entities/asset';
import { ErrorState, Skeleton } from '@/shared/ui/feedback';
import { isCustomError } from '@/shared/lib/api';
import { useLang } from '@/shared/lib/localization';
import { useCurrency } from '@/shared/lib/currency';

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
  const { t } = useLang();
  const { format } = useCurrency();
  const { data: distribution = [], isLoading, error, refetch } = useGetAssetDistributionQuery();

  const errorMessage = isCustomError(error) ? error.error : t.shared.unknownError;

  if (isLoading) {
    return (
      <Card variant="raised" className="flex h-full flex-col gap-5 p-6">
        <Skeleton className="h-6 w-1/4" />
        <div className="flex w-full flex-1 flex-col items-center justify-between gap-6 md:flex-row">
          <div className="flex h-full w-full items-center justify-center md:w-1/2">
            <Skeleton className="size-44 shrink-0 rounded-full" />
          </div>
          <div className="flex w-full flex-col gap-3 md:w-1/2">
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
        <ErrorState description={errorMessage} onRetry={refetch} />
      </Card>
    );
  }

  const totalValue = distribution.reduce((sum: number, item: AssetGroup) => sum + item.value, 0);

  const chartData = distribution.map((item: AssetGroup) => ({
    ...item,
    fill: CATEGORY_CSS_VARS[item.category],
    className:
      'transition-all duration-300 ease-out origin-center hover:scale-102 cursor-pointer outline-none [&_path]:outline-none',
  }));

  const categoryTitles: Record<AssetCategory, string> = {
    shares: t.dashboard.assets.stocks,
    etf: t.dashboard.assets.etf,
    bonds: t.dashboard.assets.bonds,
    currency: t.dashboard.assets.currency,
  };

  return (
    <Card variant="raised" className="flex h-full flex-col gap-5 p-6">
      <span className="text-muted tracking-wide uppercase">{t.dashboard.assetAllocation}</span>

      <div className="flex w-full flex-1 flex-col items-center justify-between gap-6 md:flex-row lg:flex-col xl:flex-row">
        <div className="relative flex min-h-48 w-full max-w-60 items-center justify-center md:w-1/2 lg:w-full xl:w-1/2">
          <ResponsiveContainer width="100%" height={180}>
            <PieChart accessibilityLayer={false} className="[&_path]:outline-none">
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius="83%"
                outerRadius="95%"
                dataKey="value"
                stroke="var(--bg-surface)"
                strokeWidth={3}
                isAnimationActive={true}
                animationBegin={0}
                animationDuration={1000}
              />
            </PieChart>
          </ResponsiveContainer>

          <div className="absolute flex flex-col items-center justify-center p-4 text-center">
            <span className="text-foreground text-h3 md:text-h2 font-sans text-xl font-bold tracking-tight break-all">
              {format(totalValue)}
            </span>
            <span className="text-caption text-xs tracking-wider lowercase">
              {t.dashboard.total}
            </span>
          </div>
        </div>

        <div className="flex w-full flex-col justify-center gap-3 md:w-1/2 lg:w-full xl:w-1/2">
          {distribution.map(({ category, percent, value }: AssetGroup) => (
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

              <span className="text-foreground text-body col-start-2 row-start-1 max-w-30 truncate font-medium sm:max-w-none">
                {categoryTitles[category]}
              </span>

              <span className="text-caption text-foreground-muted col-start-2 row-start-2 mt-0.5 text-xs font-medium">
                {formatPercent(percent, false)}
              </span>

              <span className="text-foreground text-body col-start-3 row-span-2 row-start-1 self-center text-right font-sans font-semibold">
                {format(value)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}
