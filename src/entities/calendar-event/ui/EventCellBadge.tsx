import cn from '@/shared/lib/clsx';
import type { CalendarEvent } from '../model/types';
import { getEventStyles } from '../lib/getEventStyles';
import { Card } from '@/shared/ui/layout';

interface EventCellBadgeProps {
  event: CalendarEvent;
  onClick?: (eventId?: string) => void;
}

export function EventCellBadge({ event, onClick }: EventCellBadgeProps) {
  const meta = getEventStyles(event.type);

  return (
    <Card
      variant="secondary"
      onClick={(e) => {
        e.stopPropagation();
        onClick?.(event.assetId);
      }}
      className={cn(
        'rounded-ui-sm flex h-full w-full cursor-pointer items-center gap-x-1 p-0 py-2 text-sm font-medium transition-opacity',
        meta.bgClass,
      )}
      hoverable
    >
      <span className="shrink-0 rounded-full" />
      <span className="h-full">{event.title}</span>
    </Card>
  );
}
