import cn from '@/shared/lib/clsx';
import { Select } from '@/shared/ui/controls';
import { Tabs, TabsList, TabsTrigger } from '@/shared/ui/layout';
import { NOTIFICATION_FILTER_TYPES } from '../model/filterSchema';
import { getNotificationStyles } from '@/entities/notification';
import type { NotificationCategory, NotificationStatus } from '@/entities/notification';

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
  const getLabel = (cat: NotificationCategory): string => {
    if (cat === 'all') return 'Все';
    return getNotificationStyles(cat).label;
  };

  return (
    <div
      className={cn(
        'flex w-full flex-col justify-between gap-4 sm:flex-row sm:items-center',
        className,
      )}
    >
      <Tabs
        value={activeCategory}
        onValueChange={(val) => onCategoryChange(val as NotificationCategory)}
      >
        <TabsList label="Категории уведомлений">
          {NOTIFICATION_FILTER_TYPES.map((cat) => (
            <TabsTrigger key={cat} value={cat}>
              {getLabel(cat)}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <div className="w-full shrink-0 sm:w-56">
        <Select
          value={activeStatus}
          onChange={(e) => onStatusChange(e.target.value as NotificationStatus)}
        >
          <option value="all">Все уведомления</option>
          <option value="unread">Непрочитанные</option>
          <option value="read">Прочитанные</option>
        </Select>
      </div>
    </div>
  );
}
