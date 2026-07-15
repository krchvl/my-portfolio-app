import type { Dictionary } from '@/shared/lib/localization';
import type { CalendarEventType } from '../model/types';

interface EventMeta {
  color: string;
  bgClass: string;
  label: string;
}

export function getEventStyles(type: CalendarEventType, t: Dictionary): EventMeta {
  switch (type) {
    case 'dividend':
      return {
        color: 'primary',
        bgClass: 'bg-primary/10 dark:bg-primary/30',
        label: t?.calendar.categories.items.dividends,
      };
    case 'coupon':
      return {
        color: 'success',
        bgClass: 'bg-success/10 dark:bg-success/30',
        label: t?.calendar.categories.items.coupons,
      };
    case 'report':
      return {
        color: 'purple-500',
        bgClass: 'bg-purple-500/10 dark:bg-purple-500/30',
        label: t?.calendar.categories.items.reports,
      };
    case 'meeting':
      return {
        color: 'danger',
        bgClass: 'bg-danger/10 dark:bg-danger/30',
        label: t?.calendar.categories.items.meetings,
      };
    case 'ipo':
      return {
        color: 'info',
        bgClass: 'bg-info/10 dark:bg-info/30',
        label: t?.calendar.categories.items.ipo,
      };
  }
}
