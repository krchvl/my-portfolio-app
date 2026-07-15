import { useState } from 'react';
import cn from '@/shared/lib/clsx';
import { Bell, Inbox } from 'lucide-react';
import { Card } from '@/shared/ui/layout';
import { Button } from '@/shared/ui/controls';
import { Skeleton, EmptyState, ErrorState } from '@/shared/ui/feedback';
import {
  NotificationCard,
  useGetNotificationsQuery,
  useGetNotificationStatsQuery,
  useMarkAsReadMutation,
  useMarkAllAsReadMutation,
} from '@/entities/notification';
import { NotificationFilters } from '@/features/notification-filters';
import type { NotificationCategory, NotificationStatus } from '@/entities/notification';
import isCustomError from '@/shared/lib/api';
import { useLang } from '@/shared/lib/localization';

interface NotificationListProps {
  className?: string;
}

export default function NotificationList({ className }: NotificationListProps) {
  const { t } = useLang();

  const [category, setCategory] = useState<NotificationCategory>('all');
  const [status, setStatus] = useState<NotificationStatus>('all');

  const {
    data: notifications = [],
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useGetNotificationsQuery({ category, status });

  const errorMessage = isCustomError(error) ? error.error : t.shared.unknownError;

  const { data: stats } = useGetNotificationStatsQuery();

  const [markAsRead] = useMarkAsReadMutation();
  const [markAllAsRead] = useMarkAllAsReadMutation();

  const isDataLoading = isLoading || isFetching;

  return (
    <div className={cn('w-full space-y-6', className)}>
      {stats && stats.totalUnread > 0 && (
        <Card
          size="none"
          className="bg-primary/5 border-primary/20 flex w-full flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
        >
          <div className="text-primary mx-auto flex min-w-0 items-start gap-3 sm:mx-0 sm:items-center">
            <Bell className="mt-0.5 hidden size-6 shrink-0 sm:mt-0 sm:block" />
            <span className="text-body font-medium wrap-break-word">
              {t.notifications.banner.text}
            </span>
          </div>
          <Button
            type="button"
            variant="primary"
            className="w-full shrink-0 sm:w-auto"
            onClick={() => markAllAsRead()}
          >
            {t.notifications.banner.readAll}
          </Button>
        </Card>
      )}

      <NotificationFilters
        activeCategory={category}
        activeStatus={status}
        onCategoryChange={setCategory}
        onStatusChange={setStatus}
      />

      {isDataLoading ? (
        <div className="w-full space-y-3">
          {[...Array(4)].map((_, i) => (
            <Card size="none" key={i} className="flex items-start gap-4 p-4">
              <Skeleton className="rounded-ui h-10 w-10 shrink-0" />
              <div className="flex-1 space-y-2 py-1">
                <Skeleton className="h-4 w-1/4 rounded" />
                <Skeleton className="h-3 w-3/4 rounded" />
              </div>
            </Card>
          ))}
        </div>
      ) : isError ? (
        <Card size="none" className="py-12">
          <ErrorState onRetry={refetch} description={errorMessage} />
        </Card>
      ) : notifications.length === 0 ? (
        <Card size="none" className="border-dashed py-12">
          <EmptyState
            icon={<Inbox className="text-foreground-secondary size-8" />}
            title="Уведомлений не найдено"
            description="Попробуйте изменить параметры фильтрации или загляните позже."
          />
        </Card>
      ) : (
        <div className={cn('space-y-3 transition-opacity duration-200')}>
          {notifications.map((notification) => (
            <NotificationCard
              key={notification.id}
              notification={notification}
              onRead={(id) => markAsRead(id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
