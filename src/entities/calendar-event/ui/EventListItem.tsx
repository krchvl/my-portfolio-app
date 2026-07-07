import cn from '@/shared/lib/clsx';
import type { CalendarEvent } from '../model/types';
import { formatCurrency } from '@/shared/lib/format';

interface EventListItemProps {
  event: CalendarEvent;
}

export function EventListItem({ event }: EventListItemProps) {
  const isPositive = event.amount !== undefined && event.amount > 0;

  return (
    <div className="border-border/40 text-body flex items-start justify-between gap-x-3 border-b py-2">
      <div className="flex items-start gap-x-8">
        {event.time && <span className="font-medium">{event.time}</span>}
        <div className="flex flex-col gap-y-1">
          <div className="relative">
            <span className={cn('absolute top-2 -left-4 size-2 shrink-0 rounded-full')} />
            <span className="font-semibold">{event.title}</span>
          </div>
          {event.amount !== undefined && (
            <span
              className={cn(
                'text-caption font-medium',
                isPositive ? 'text-success' : 'text-danger',
              )}
            >
              {formatCurrency(event.amount, true)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
