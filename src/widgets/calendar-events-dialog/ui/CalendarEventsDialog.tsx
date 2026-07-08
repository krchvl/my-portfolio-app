import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/shared/ui/overlays';
import { EventCellBadge, type CalendarEvent } from '@/entities/calendar-event';
import { formatDateTitle } from '@/shared/lib/date';
import { Button } from '@/shared/ui/controls';

interface CalendarEventsDialogProps {
  selectedDay: { date: Date; dateString: string } | null;
  events: CalendarEvent[];
  onClose: () => void;
  onEventClick?: (assetId?: string) => void;
}

export default function CalendarEventsDialog({
  selectedDay,
  events,
  onClose,
  onEventClick,
}: CalendarEventsDialogProps) {
  const [renderedDay, setRenderedDay] = useState(selectedDay);
  const [renderedEvents, setRenderedEvents] = useState(events);

  useEffect(() => {
    async function changeRenderedThings() {
      if (selectedDay) {
        setRenderedDay(selectedDay);
        setRenderedEvents(events);
      }
    }

    changeRenderedThings();
  }, [selectedDay, events]);

  const isOpen = Boolean(selectedDay);

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-xs sm:max-w-sm">
        <DialogHeader>
          <DialogTitle className="text-h2 text-left">
            События {renderedDay && formatDateTitle(renderedDay.date, true)}
          </DialogTitle>
        </DialogHeader>

        <div className="mt-2 flex max-h-60 scrollbar-thin flex-col gap-y-2 overflow-y-auto pr-1">
          {renderedEvents.map((event) => (
            <div key={event.id} className="flex items-center gap-x-3">
              {event.time && <span className="font-medium">{event.time}</span>}
              <EventCellBadge
                event={event}
                onClick={() => {
                  onClose();
                  onEventClick?.(event.assetId);
                }}
              />
            </div>
          ))}
        </div>

        <div className="mt-5 flex justify-end">
          <Button onClick={onClose} variant="secondary" size="sm">
            Закрыть
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
