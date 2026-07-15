import cn from '@/shared/lib/clsx';
import { Select } from '@/shared/ui/controls';
import { Tabs, TabsList, TabsTrigger } from '@/shared/ui/layout';
import { NOTIFICATION_FILTER_TYPES } from '../model/filterSchema';
import { getNotificationStyles } from '@/entities/notification';
import type { NotificationCategory, NotificationStatus } from '@/entities/notification';
import { useLang } from '@/shared/lib/localization';

interface NotificationFiltersProps {
  activeCategory: NotificationCategory;
  activeStatus: NotificationStatus;
  onCategoryChange: (category: NotificationCategory) => void;
  onStatusChange: (status: NotificationStatus) => void;
  className?: string;
}

export function NotificationFilters({
  activeCategory,
  activeStatus,
  onCategoryChange,
  onStatusChange,
  className,
}: NotificationFiltersProps) {
  const { t } = useLang();

  const getLabel = (cat: NotificationCategory): string => {
    if (cat === 'all') return t.notifications.tabs.all;
    return getNotificationStyles(cat, t).label;
  };

  return (
    <div
      className={cn(
        'flex w-full flex-col items-center justify-between gap-4 lg:flex-row',
        className,
      )}
    >
      <Tabs
        value={activeCategory}
        onValueChange={(val) => onCategoryChange(val as NotificationCategory)}
      >
        <TabsList
          label={t.notifications.select.title}
          className="border-border/50 left-1/2 w-full -translate-x-1/2 sm:w-fit lg:left-0 lg:mx-0 lg:translate-none"
        >
          {NOTIFICATION_FILTER_TYPES.map((cat) => (
            <TabsTrigger key={cat} value={cat}>
              {getLabel(cat)}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <div className="w-56 shrink-0">
        <Select
          value={activeStatus}
          onChange={(e) => onStatusChange(e.target.value as NotificationStatus)}
        >
          <option value="all">{t.notifications.select.all}</option>
          <option value="unread">{t.notifications.select.unread}</option>
          <option value="read">{t.notifications.select.read}</option>
        </Select>
      </div>
    </div>
  );
}
