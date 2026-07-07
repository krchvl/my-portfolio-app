import type { CalendarEventType } from '../model/types';

interface EventMeta {
  color: string;
  bgClass: string;
  label: string;
}

export function getEventStyles(type: CalendarEventType): EventMeta {
  switch (type) {
    case 'dividend':
      return {
        color: 'primary',
        bgClass: 'bg-primary/10 dark:bg-primary/30',
        label: 'Дивиденды',
      };
    case 'coupon':
      return { color: 'success', bgClass: 'bg-success/10 dark:bg-success/30', label: 'Купоны' };
    case 'report':
      return {
        color: 'purple-500',
        bgClass: 'bg-purple-500/10 dark:bg-purple-500/30',
        label: 'Отчеты компаний',
      };
    case 'meeting':
      return { color: 'danger', bgClass: 'bg-danger/10 dark:bg-danger/30', label: 'Заседания' };
    case 'ipo':
      return { color: 'info', bgClass: 'bg-info/10 dark:bg-info/30', label: 'IPO и размещения' };
  }
}
