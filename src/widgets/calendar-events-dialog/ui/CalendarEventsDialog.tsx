import { useState } from 'react';
import { Dialog, DialogContent, BaseModal } from '@/shared/ui/overlays';
import { EventCellBadge, type CalendarEvent } from '@/entities/calendar-event';
import { Button } from '@/shared/ui/controls';
import { useLang } from '@/shared/lib/localization';
import { useTimeZone } from '@/shared/lib/timezone';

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
  const { t } = useLang();
  const { formatDateTitle, formatEventTime } = useTimeZone();

  const [prevSelectedDay, setPrevSelectedDay] = useState(selectedDay);
  const [renderedDay, setRenderedDay] = useState(selectedDay);
  const [renderedEvents, setRenderedEvents] = useState(events);

  if (selectedDay && selectedDay.dateString !== prevSelectedDay?.dateString) {
    setPrevSelectedDay(selectedDay);
    setRenderedDay(selectedDay);
    setRenderedEvents(events);
  }

  const isOpen = Boolean(selectedDay);

  const title = renderedDay
    ? `${t.calendar.modal.title} ${formatDateTitle(renderedDay.date, true)}`
    : '';

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-xs sm:max-w-sm">
        <BaseModal
          title={title}
          onClose={onClose}
          footer={
            <div className="mt-1 flex justify-end">
              <Button onClick={onClose} variant="secondary">
                {t.shared?.form?.cancel || 'Отмена'}
              </Button>
            </div>
          }
        >
          <div className="flex max-h-60 scrollbar-thin flex-col gap-y-2 overflow-y-auto pr-1">
            {renderedEvents.map((event) => (
              <div key={event.id} className="flex items-center gap-x-3">
                {event.datetime && (
                  <span className="font-medium">{formatEventTime(event.datetime)}</span>
                )}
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
        </BaseModal>
      </DialogContent>
    </Dialog>
  );
}
