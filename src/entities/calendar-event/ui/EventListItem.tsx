import cn from '@/shared/lib/clsx';
import type { CalendarEvent } from '../model/types';
import { getTitleOfEvent } from '../lib/getTitleOfEvent';
import { useGetAssetDetailsQuery } from '@/entities/asset';
import { Card } from '@/shared/ui/layout';
import { Skeleton } from '@/shared/ui/feedback';
import { useLang } from '@/shared/lib/localization';
import { useCurrency } from '@/shared/lib/currency';
import { useTimeZone } from '@/shared/lib/timezone';

interface EventListItemProps {
  event: CalendarEvent;
}

export function EventListItem({ event }: EventListItemProps) {
  const { data, error, isLoading } = useGetAssetDetailsQuery(event.assetId);
  const { t } = useLang();
  const { format } = useCurrency();
  const { formatEventTime } = useTimeZone();

  const isPositive = event.amount !== undefined && event.amount > 0;

  if (isLoading) {
    return (
      <Card
        variant="secondary"
        className={cn(
          'rounded-ui-sm flex h-full w-full items-center gap-x-1 p-0 py-2 text-sm font-medium',
        )}
      >
        <span className="shrink-0 rounded-full" />
        <Skeleton className="h-4 w-3/4" />
      </Card>
    );
  }

  if (error) {
    return null;
  }

  return (
    <div className="border-border/40 text-body flex items-start justify-between gap-x-3 border-b py-2">
      <div className="flex items-start gap-x-8">
        {event.datetime && <span className="font-medium">{formatEventTime(event.datetime)}</span>}
        <div className="flex flex-col gap-y-1">
          <div className="relative">
            <span className={cn('absolute top-2 -left-4 size-2 shrink-0 rounded-full')} />
            {data && <span className="font-semibold">{getTitleOfEvent(data, t, event)}</span>}
          </div>
          {event.amount !== null && event.amount !== undefined && (
            <span
              className={cn(
                'text-caption font-medium',
                isPositive ? 'text-success' : 'text-danger',
              )}
            >
              {format(event.amount, { showSign: true })}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
