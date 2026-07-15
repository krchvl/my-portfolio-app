import { useLang } from '@/shared/lib/localization';
import { PageSection } from '@/shared/ui/layout';
import NotificationList from '@/widgets/notification-list';

export default function NotificationsPage() {
  const { t } = useLang();

  return (
    <PageSection title={t.notifications.title} description={t.notifications.description}>
      <NotificationList />
    </PageSection>
  );
}
