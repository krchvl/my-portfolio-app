import { Card } from '@/shared/ui/layout';
import { Skeleton, ErrorState } from '@/shared/ui/feedback';
import { formatPercent } from '@/shared/lib/format';
import cn from '@/shared/lib/clsx';
import { useGetDailyChangesQuery } from '@/entities/account';
import { isCustomError } from '@/shared/lib/api';
import { useLang } from '@/shared/lib/localization';
import { useCurrency } from '@/shared/lib/currency';

export default function DailyChanges() {
  const { t } = useLang();
  const { format } = useCurrency();
  const { data, isLoading, error, refetch } = useGetDailyChangesQuery();

  const errorMessage = isCustomError(error) ? error.error : t.shared.unknownError;

  if (isLoading) {
    return (
      <Card variant="raised" className="flex w-full flex-col gap-5 p-6">
        <Skeleton className="h-6 w-1/2" />
        <div className="mt-2 flex flex-col gap-5">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex items-center justify-between">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 w-16" />
            </div>
          ))}
        </div>
      </Card>
    );
  }

  if (error) {
    return (
      <Card variant="raised" className="flex h-64 w-full items-center justify-center p-6">
        <ErrorState description={errorMessage} onRetry={refetch} />
      </Card>
    );
  }

  if (!data) return null;

  const isProfitPositive = data.profitCurrency >= 0;

  return (
    <Card variant="raised" className="flex w-full flex-col gap-5 p-6">
      <span className="text-muted tracking-wide uppercase">{t.dashboard.dailyChange.title}</span>

      <div className="flex flex-col gap-4 text-sm">
        <div className="flex items-start justify-between">
          <span className="text-foreground text-body font-medium">
            {t.dashboard.dailyChange.profit}
          </span>
          <div className="text-body flex flex-col items-end gap-0.5">
            <span
              className={cn(
                'font-sans font-semibold',
                isProfitPositive ? 'text-success' : 'text-danger',
              )}
            >
              {format(data.profitCurrency, { showSign: true })}
            </span>
            <span
              className={cn(
                'text-body text-xs font-medium',
                isProfitPositive ? 'text-success' : 'text-danger',
              )}
            >
              {formatPercent(data.profitPercent, true)}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between py-1">
          <span className="text-foreground text-body font-medium">
            {t.dashboard.dailyChange.dailyIncome}
          </span>
          <span className="text-success text-body font-sans font-semibold">
            {format(data.income, { showSign: true })}
          </span>
        </div>

        <div className="flex items-center justify-between py-1">
          <span className="text-foreground text-body font-medium">
            {t.dashboard.dailyChange.dailyLoss}
          </span>
          <span className="text-danger text-body font-sans font-semibold">{format(data.loss)}</span>
        </div>

        <div className="flex items-center justify-between py-1">
          <span className="text-foreground text-body font-medium">
            {t.dashboard.dailyChange.dividends}
          </span>
          <span className="text-success text-body font-sans font-semibold">
            {format(data.dividends, { showSign: true })}
          </span>
        </div>
      </div>
    </Card>
  );
}
