import { Card } from '@/shared/ui/layout';
import cn from '@/shared/lib/clsx';
import type { Notification } from '../model/types';
import { getNotificationStyles } from '../lib/getNotificationStyles';
import { AssetAvatar } from '@/entities/asset';
import { useNavigate } from 'react-router-dom';

interface NotificationCardProps {
  notification: Notification;
  onRead?: (id: string) => void;
  className?: string;
}

export const NotificationCard = ({ notification, onRead, className }: NotificationCardProps) => {
  const navigate = useNavigate();
  const {
    id,
    assetId,
    title,
    description,
    category,
    isRead,
    createdAt,
    iconUrl,
    invertOnDark,
    categoryAsset,
  } = notification;
  const { icon: Icon } = getNotificationStyles(category);

  const formattedTime = new Date(createdAt).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  const handleCardClick = () => {
    if (!isRead && onRead) {
      onRead(id);

      if (assetId) navigate(`/portfolio/${assetId}`);
    }
    if (isRead && onRead && assetId) {
      navigate(`/portfolio/${assetId}`);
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
      <div className="relative shrink-0">
        <div
          className={cn(
            'bg-primary text-surface relative flex size-8 items-center justify-center rounded-full',
          )}
        >
          <Icon className={cn('size-4')} />
          {categoryAsset && iconUrl && (
            <AssetAvatar
              className="absolute size-7 translate-x-1/2 translate-y-1/2 border-none"
              size="sm"
              src={iconUrl}
              alt={title}
              name={title}
              category={categoryAsset}
              invertOnDark={invertOnDark}
            />
          )}
        </div>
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
