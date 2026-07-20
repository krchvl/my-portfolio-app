import { useState, useMemo } from 'react';
import { Card } from '@/shared/ui/layout';
import { EventCellBadge, type CalendarEvent } from '@/entities/calendar-event';
import { getEventStyles } from '@/entities/calendar-event/lib/getEventStyles';
import { Skeleton } from '@/shared/ui/feedback';
import cn from '@/shared/lib/clsx';
import CalendarEventsDialog from '@/widgets/calendar-events-dialog';
import { useLang } from '@/shared/lib/localization';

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

function DayCell({
  day,
  events,
  isLoading,
  onDayClick,
  onEventClick,
}: {
  day: CalendarDayInfo;
  events: CalendarEvent[];
  isLoading?: boolean;
  onDayClick: (day: CalendarDayInfo, events: CalendarEvent[]) => void;
  onEventClick?: (assetId?: string) => void;
}) {
  const { t } = useLang();

  const hasEvents = events.length > 0;

  return (
    <Card
      size="none"
      variant={day.isCurrentMonth ? 'default' : 'secondary'}
      onClick={() => onDayClick(day, events)}
      className={cn(
        'flex min-h-14 flex-col border p-1 transition-all md:min-h-28 md:p-2',
        day.isToday && 'border-primary ring-primary/30 ring-1',
        !day.isCurrentMonth && 'pointer-events-none opacity-50 select-none',
        hasEvents && 'cursor-pointer',
      )}
    >
      <div className="mb-1 flex items-center justify-between md:mb-1.5">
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

      <div className="flex flex-1 flex-col gap-y-1">
        {isLoading ? (
          <div className="hidden flex-col gap-y-1 pr-1 md:flex">
            <Skeleton className="rounded-ui-sm h-5 w-11/12" />
            <Skeleton className="rounded-ui-sm h-5 w-4/5" />
          </div>
        ) : hasEvents ? (
          <>
            <div className="hidden max-h-20 flex-1 scrollbar-thin flex-col gap-y-1 overflow-y-auto md:flex">
              {events.map((event) => (
                <div key={event.id} onClick={(e) => e.stopPropagation()}>
                  <EventCellBadge event={event} onClick={onEventClick} />
                </div>
              ))}
            </div>

            <div className="mt-auto flex flex-wrap justify-center gap-1 pb-1 md:hidden">
              {events.slice(0, 3).map((event) => {
                const styles = getEventStyles(event.type, t);
                return (
                  <div
                    key={event.id}
                    className={cn('size-1.5 rounded-full', `bg-${styles.color}`)}
                  />
                );
              })}
              {events.length > 3 && (
                <div className="text-foreground-muted text-[9px] leading-none font-bold">
                  +{events.length - 3}
                </div>
              )}
            </div>
          </>
        ) : null}
      </div>
    </Card>
  );
}

export default function CalendarGrid({
  days = [],
  events,
  isLoading,
  onEventClick,
}: CalendarGridProps) {
  const { t } = useLang();

  const [selectedDay, setSelectedDay] = useState<CalendarDayInfo | null>(null);

  const eventsMap = useMemo(() => {
    return events.reduce<Record<string, CalendarEvent[]>>((acc, event) => {
      const dateKey = event.datetime ? event.datetime.split('T')[0] : '';

      if (dateKey) {
        acc[dateKey] ??= [];
        acc[dateKey].push(event);
      }
      return acc;
    }, {});
  }, [events]);

  const handleDayClick = (day: CalendarDayInfo, dayEvents: CalendarEvent[]) => {
    if (dayEvents.length > 0) {
      setSelectedDay(day);
    }
  };

  const selectedEvents = selectedDay ? eventsMap[selectedDay.dateString] || [] : [];

  return (
    <div className="w-full select-none">
      <div className="flex flex-col gap-y-2">
        <div className="grid grid-cols-7 gap-1 px-1 text-center md:gap-2">
          {t.calendar.weekDays.map((day) => (
            <div key={day} className="text-caption py-1 font-medium md:text-sm">
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1 md:gap-2">
          {days.map((day) => (
            <DayCell
              key={day.dateString}
              day={day}
              events={eventsMap[day.dateString] || []}
              isLoading={isLoading}
              onDayClick={handleDayClick}
              onEventClick={onEventClick}
            />
          ))}
        </div>
      </div>

      <CalendarEventsDialog
        selectedDay={selectedDay}
        events={selectedEvents}
        onClose={() => setSelectedDay(null)}
        onEventClick={onEventClick}
      />
    </div>
  );
}
