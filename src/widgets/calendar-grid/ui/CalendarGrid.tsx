import { Card } from '@/shared/ui/layout';
import { EventCellBadge, type CalendarEvent } from '@/entities/calendar-event';
import { Skeleton } from '@/shared/ui/feedback';
import cn from '@/shared/lib/clsx';

interface CalendarDayInfo {
  date: Date;
  dateString: string;
  isCurrentMonth: boolean;
  isToday: boolean;
}

interface CalendarGridProps {
  days: CalendarDayInfo[];
  events: CalendarEvent[];
  isLoading?: boolean;
  onEventClick?: (assetId?: string) => void;
}

const WEEK_DAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

export default function CalendarGrid({
  days = [],
  events,
  isLoading,
  onEventClick,
}: CalendarGridProps) {
  const eventsByDate = events.reduce<Record<string, CalendarEvent[]>>((acc, event) => {
    acc[event.date] ??= [];
    acc[event.date].push(event);
    return acc;
  }, {});

  return (
    <div className="flex flex-col gap-y-2">
      <div className="grid grid-cols-7 gap-2 px-1 text-center">
        {WEEK_DAYS.map((day) => (
          <div key={day} className="py-1 font-medium">
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-2">
        {days.map((day) => {
          const dayEvents = eventsByDate[day.dateString] || [];

          return (
            <Card
              key={day.dateString}
              size="none"
              variant={day.isCurrentMonth ? 'default' : 'secondary'}
              className={cn(
                'flex min-h-28 flex-col border p-2 transition-all',
                day.isToday && 'border-primary ring-primary/30 ring-1',
                !day.isCurrentMonth && 'pointer-events-none opacity-50 select-none',
              )}
            >
              <div className="mb-1.5 flex items-center justify-between">
                <span
                  className={cn(
                    'flex size-5 items-center justify-center rounded-full text-xs font-semibold',
                    day.isToday ? 'bg-primary text-surface' : 'text-foreground-secondary',
                    !day.isCurrentMonth && 'text-foreground-muted/60',
                  )}
                >
                  {day.date.getDate()}
                </span>
              </div>

              <div className="flex max-h-20 flex-1 scrollbar-thin flex-col gap-y-1 overflow-y-auto">
                {isLoading ? (
                  <div className="flex flex-col gap-y-1 pr-1">
                    <Skeleton className="rounded-ui-sm h-5 w-11/12" />
                    <Skeleton className="rounded-ui-sm h-5 w-4/5" />
                  </div>
                ) : (
                  dayEvents.map((event) => (
                    <EventCellBadge key={event.id} event={event} onClick={onEventClick} />
                  ))
                )}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
