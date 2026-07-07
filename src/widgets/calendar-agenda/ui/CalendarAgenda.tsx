import { Card } from '@/shared/ui/layout';
import { Skeleton, EmptyState } from '@/shared/ui/feedback';
import { EventListItem, type CalendarEvent } from '@/entities/calendar-event';
import { CalendarDays } from 'lucide-react';

interface CalendarAgendaProps {
  selectedDate: Date;
  events: CalendarEvent[];
  isLoading?: boolean;
}

const formatDateTitle = (date: Date) => {
  const today = new Date();
  const isToday = date.toDateString() === today.toDateString();

  const formatted = date.toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'long',
  });

  return isToday ? `Сегодня, ${formatted}` : formatted;
};

export default function CalendarAgenda({ selectedDate, events, isLoading }: CalendarAgendaProps) {
  const dateString = selectedDate.toLocaleDateString('sv-SE');
  const dayEvents = events.filter((event) => event.date === dateString);
  const title = formatDateTitle(selectedDate);

  if (isLoading) {
    return (
      <Card size="sm" className="flex h-full flex-col gap-y-4">
        <div className="flex flex-col gap-y-1">
          <h3 className="text-foreground text-h3 font-bold tracking-tight normal-case">{title}</h3>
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
            title="Нет событий"
            description="На выбранный день ничего не запланировано"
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
