import cn from '@/shared/lib/clsx';
import type { CalendarEvent, CalendarEventType } from '../model/types';
import { getEventStyles } from '../lib/getEventStyles';
import { Card } from '@/shared/ui/layout';
import { useLang } from '@/shared/lib/localization';
import { useGetAssetDetailsQuery } from '@/entities/asset';
import { Skeleton } from '@/shared/ui/feedback';

interface EventCellBadgeProps {
  event: CalendarEvent;
  onClick?: (eventId?: string) => void;
}

export function EventCellBadge({ event, onClick }: EventCellBadgeProps) {
  const { t } = useLang();

  const { data, error, isLoading } = useGetAssetDetailsQuery(event.assetId);

  const meta = getEventStyles(event.type, t);

  if (isLoading) {
    return (
      <Card
        variant="secondary"
        className={cn(
          'rounded-ui-sm flex h-full w-full items-center gap-x-1 p-0 py-2 text-sm font-medium',
          meta.bgClass,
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

  const getTitleOfCellBadge = () => {
    if (!data) return '';

    const mapTypes: Record<CalendarEventType, string> = {
      coupon: t.calendar.typeNames.coupons,
      dividend: t.calendar.typeNames.dividends,
      report: t.calendar.typeNames.reports,
      meeting: t.calendar.typeNames.meetings,
      ipo: t.calendar.typeNames.ipo,
    };

    return `${mapTypes[event.type]} ${data.name}`;
  };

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
      <span className="h-full">{getTitleOfCellBadge()}</span>
    </Card>
  );
}
