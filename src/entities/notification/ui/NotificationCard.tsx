import { Card } from '@/shared/ui/layout';
import cn from '@/shared/lib/clsx';
import type { Notification } from '../model/types';
import { getNotificationStyles } from '../lib/getNotificationStyles';

interface NotificationCardProps {
  notification: Notification;
  onRead?: (id: string) => void;
  className?: string;
}

export const NotificationCard = ({ notification, onRead, className }: NotificationCardProps) => {
  const { id, title, description, category, isRead, createdAt } = notification;
  const { icon: Icon, bgClass, iconClass } = getNotificationStyles(category);

  const formattedTime = new Date(createdAt).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  const handleCardClick = () => {
    if (!isRead && onRead) {
      onRead(id);
    }
  };

  return (
    <Card
      size="none"
      onClick={handleCardClick}
      className={cn(
        'hover:bg-surface-secondary/40 relative flex cursor-pointer items-center gap-4 p-4 transition-all duration-200',
        className,
      )}
    >
      <div
        className={cn('rounded-ui flex h-10 w-10 shrink-0 items-center justify-center', bgClass)}
      >
        <Icon className={cn('h-5 w-5', iconClass)} />
      </div>

      <div className="min-w-0 flex-1 pr-4">
        <div className="mb-1 gap-2">
          <h4 className={cn('text-body font-semibold')}>{title}</h4>
        </div>
        <p className={cn('text-caption')}>{description}</p>
      </div>

      <div className="flex h-full items-center gap-x-2">
        <span className="text-caption shrink-0">{formattedTime}</span>

        {!isRead && <span className="bg-primary size-2 animate-pulse rounded-full" />}
      </div>
    </Card>
  );
};
