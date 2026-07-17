import { Card } from '@/shared/ui/layout';
import { ErrorState, Skeleton } from '@/shared/ui/feedback';
import { useGetMarketIndicatorsQuery } from '@/entities/market';
import { MiniSparkLine } from '@/shared/ui/data-display';
import { isCustomError } from '@/shared/lib/api';
import { useLang } from '@/shared/lib/localization';

export default function MarketIndicators() {
  const { t } = useLang();

  const { data: indicators = [], isLoading, error, refetch } = useGetMarketIndicatorsQuery();

  const errorMessage = isCustomError(error) ? error.error : t.shared.unknownError;

  if (isLoading) {
    return (
      <Card size="md" className="flex h-full flex-col justify-between">
        <div className="flex flex-col gap-y-2">
          <Skeleton className="h-6 w-1/4" />
        </div>

        <div className="mt-5 grid w-full grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
          {[...Array(5)].map((_, i) => (
            <Card
              key={i}
              variant="secondary"
              size="none"
              className="flex h-28 flex-col justify-between p-3"
            >
              <div className="flex flex-col gap-y-1.5">
                <Skeleton className="h-3.5 w-2/3" />
                <div className="flex items-center gap-x-2">
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-3.5 w-1/3" />
                </div>
              </div>
              <Skeleton className="rounded-ui-sm h-8 w-full" />
            </Card>
          ))}
        </div>
      </Card>
    );
  }

  if (error) {
    return (
      <Card
        size="md"
        className="flex h-full w-full flex-col items-center justify-center text-center"
      >
        <ErrorState description={errorMessage} onRetry={refetch} />
      </Card>
    );
  }

  return (
    <Card size="md" className="flex h-full flex-col justify-between">
      <div>
        <h2 className="text-muted tracking-wide uppercase">{t.analytics.marketIndicators}</h2>
      </div>

      <div className="mt-5 grid w-full grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
        {indicators.map((indicator) => {
          const isPositive = indicator.changePercent >= 0;

          return (
            <Card
              key={indicator.id}
              variant="secondary"
              size="none"
              hoverable
              className="flex h-28 w-full min-w-0 cursor-auto flex-col justify-between p-3 select-none"
            >
              <div className="flex min-w-0 flex-col">
                <span className="text-caption text-foreground-secondary truncate font-medium">
                  {indicator.name}
                </span>

                <div className="mt-1 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 overflow-hidden">
                  <span className="text-body text-foreground font-bold whitespace-nowrap">
                    {indicator.currentPrice.toLocaleString('ru-RU', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </span>
                  <span
                    className={`text-caption shrink-0 font-semibold whitespace-nowrap ${
                      isPositive ? 'text-success' : 'text-danger'
                    }`}
                  >
                    {isPositive ? '+' : ''}
                    {indicator.changePercent.toFixed(2)}%
                  </span>
                </div>
              </div>

              <div className="rounded-ui-sm mt-2 h-8 w-full overflow-hidden">
                <MiniSparkLine
                  points={indicator.sparklineData}
                  isPositive={isPositive}
                  needDividers={true}
                />
              </div>
            </Card>
          );
        })}
      </div>
    </Card>
  );
}
