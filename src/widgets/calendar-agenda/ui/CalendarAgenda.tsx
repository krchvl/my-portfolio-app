import { Card } from '@/shared/ui/layout';
import { Skeleton, EmptyState } from '@/shared/ui/feedback';
import { EventListItem, type CalendarEvent } from '@/entities/calendar-event';
import { CalendarDays } from 'lucide-react';
import { useLang } from '@/shared/lib/localization';
import { useTimeZone } from '@/shared/lib/timezone';
import { useMemo } from 'react';

interface CalendarAgendaProps {
  selectedDate: Date;
  events: CalendarEvent[];
  isLoading?: boolean;
}

export default function CalendarAgenda({ selectedDate, events, isLoading }: CalendarAgendaProps) {
  const { t } = useLang();
  const { formatDateTitle, timeZone } = useTimeZone();

  const targetDateString = useMemo(() => {
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });

    const parts = formatter.formatToParts(selectedDate);
    const year = parts.find((p) => p.type === 'year')?.value;
    const month = parts.find((p) => p.type === 'month')?.value;
    const day = parts.find((p) => p.type === 'day')?.value;

    return `${year}-${month}-${day}`;
  }, [selectedDate, timeZone]);

  const dayEvents = useMemo(() => {
    return events.filter((event) => {
      if (!event.datetime) return false;

      const eventDate = new Date(event.datetime);
      if (isNaN(eventDate.getTime())) return false;

      const formatter = new Intl.DateTimeFormat('en-US', {
        timeZone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      });

      const parts = formatter.formatToParts(eventDate);
      const year = parts.find((p) => p.type === 'year')?.value;
      const month = parts.find((p) => p.type === 'month')?.value;
      const day = parts.find((p) => p.type === 'day')?.value;

      return `${year}-${month}-${day}` === targetDateString;
    });
  }, [events, targetDateString, timeZone]);

  const title = formatDateTitle(selectedDate, false);

  if (isLoading) {
    return (
      <Card size="sm" className="flex h-full flex-col gap-y-4">
        <div className="flex flex-col gap-y-1">
          <h3 className="text-muted tracking-wide uppercase">{title}</h3>
        </div>

        <div className="flex flex-1 scrollbar-thin flex-col gap-y-1 overflow-y-auto pr-1">
          <div className="flex flex-col gap-y-4 py-2">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex items-start justify-between">
                <div className="flex w-full gap-x-2">
                  <Skeleton className="mt-1.5 size-2 h-2 w-2 shrink-0 rounded-full" />
                  <div className="flex w-3/5 flex-col gap-y-1.5">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-3 w-1/2" />
                  </div>
                </div>
                <Skeleton className="h-4 w-12 shrink-0" />
              </div>
            ))}
          </div>
        </div>
      </Card>
    );
  }

  if (dayEvents.length === 0) {
    return (
      <Card size="sm" className="flex h-full flex-col gap-y-4">
        <div className="flex flex-col gap-y-1">
          <h3 className="text-foreground text-h3 font-bold tracking-tight normal-case">{title}</h3>
        </div>

        <div className="flex flex-1 scrollbar-thin flex-col gap-y-1 overflow-y-auto pr-1">
          <EmptyState
            className="py-8"
            icon={<CalendarDays className="size-6" />}
            title={t.calendar.noEvents.title}
            description={t.calendar.noEvents.description}
          />
        </div>
      </Card>
    );
  }

  return (
    <Card size="sm" className="flex h-full flex-col gap-y-4">
      <div className="flex flex-col gap-y-1">
        <h3 className="text-muted tracking-wide uppercase">{title}</h3>
      </div>

      <div className="flex flex-1 scrollbar-thin flex-col gap-y-1 overflow-y-auto pr-1">
        <div className="flex flex-col">
          {dayEvents.map((event) => (
            <EventListItem key={event.id} event={event} />
          ))}
        </div>
      </div>
    </Card>
  );
}
