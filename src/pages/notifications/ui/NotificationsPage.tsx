import { PageSection } from '@/shared/ui/layout';
import NotificationList from '@/widgets/notification-list';

export default function NotificationsPage() {
  return (
    <PageSection title="Уведомления" description="Будьте в курсе важных событий">
      <NotificationList />
    </PageSection>
  );
}
