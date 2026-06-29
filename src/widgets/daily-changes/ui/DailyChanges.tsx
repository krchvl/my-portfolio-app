import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/app/store/store';
import { getDailyChangesThunk } from '@/entities/account';
import { Card } from '@/shared/ui/layout';
import { Skeleton, ErrorState } from '@/shared/ui/feedback';
import { formatCurrency, formatPercent } from '@/shared/lib/format';
import cn from '@/shared/lib/clsx';

export default function DailyChanges() {
  const dispatch = useAppDispatch();
  const { items: data, isLoading, error } = useAppSelector((state) => state.account.dailyChanges);

  useEffect(() => {
    const promise = dispatch(getDailyChangesThunk());

    return () => {
      promise.abort();
    };
  }, [dispatch]);

  if (isLoading) {
    return (
      <Card variant="raised" className="flex w-full flex-col gap-5 p-6 lg:w-80">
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
      <Card variant="raised" className="flex h-64 w-full items-center justify-center p-6 lg:w-80">
        <ErrorState description={error} onRetry={() => dispatch(getDailyChangesThunk())} />
      </Card>
    );
  }

  if (!data) return null;

  const isProfitPositive = data.profitCurrency >= 0;

  return (
    <Card variant="raised" className="flex w-full flex-col gap-5 p-6 lg:w-80">
      <span className="text-muted tracking-wide uppercase">Изменение за день</span>

      <div className="flex flex-col gap-4 text-sm">
        <div className="border-border/40 flex items-start justify-between border-b pb-3">
          <span className="text-foreground text-body font-medium">Прибыль</span>
          <div className="flex flex-col items-end gap-0.5">
            <span
              className={cn(
                'font-sans font-semibold',
                isProfitPositive ? 'text-success' : 'text-error',
              )}
            >
              +{formatCurrency(data.profitCurrency)}
            </span>
            <span
              className={cn(
                'text-xs font-medium',
                isProfitPositive ? 'text-success' : 'text-error',
              )}
            >
              {formatPercent(data.profitPercent, true)}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between py-1">
          <span className="text-foreground text-body font-medium">Доход за день</span>
          <span className="text-success font-sans font-semibold">
            +{formatCurrency(data.income)}
          </span>
        </div>

        <div className="flex items-center justify-between py-1">
          <span className="text-foreground text-body font-medium">Убыток за день</span>
          <span className="text-danger font-sans font-semibold">{formatCurrency(data.loss)}</span>
        </div>

        <div className="flex items-center justify-between py-1">
          <span className="text-foreground text-body font-medium">Дивиденды</span>
          <span className="text-success font-sans font-semibold">
            +{formatCurrency(data.dividends)}
          </span>
        </div>
      </div>
    </Card>
  );
}
