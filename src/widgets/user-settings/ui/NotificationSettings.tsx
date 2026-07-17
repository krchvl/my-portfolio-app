import {
  useGetUserProfileQuery,
  useUpdateNotificationSettingsMutation,
  type NotificationSettings,
} from '@/entities/user';
import { Card } from '@/shared/ui/layout';
import { Skeleton } from '@/shared/ui/feedback';
import { Switch } from '@/shared/ui/controls';
import { ErrorState } from '@/shared/ui/feedback';
import { isCustomError } from '@/shared/lib/api';
import { useLang } from '@/shared/lib/localization';

export function NotificationSettings() {
  const { data: user, isLoading, error, refetch } = useGetUserProfileQuery();
  const [updateNotificationSettings] = useUpdateNotificationSettingsMutation();

  const { t } = useLang();

  const settings = user?.notificationSettings;
  const errorMessage = isCustomError(error) ? error.error : t.shared.unknownError;

  const handleToggle = async (key: keyof NotificationSettings, checked: boolean) => {
    await updateNotificationSettings({ [key]: checked }).unwrap();
  };

  if (isLoading) {
    return (
      <Card variant="raised" className="flex w-full flex-col gap-5">
        <h3 className="text-muted tracking-wide uppercase">{t.settings.notifications.title}</h3>
        <div className="flex flex-col gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="flex items-center justify-between py-1">
              <div className="flex w-2/3 flex-col gap-1.5">
                <Skeleton className="h-4 w-36" />
                <Skeleton className="h-3.5 w-56" />
              </div>
              <Skeleton className="h-6 w-11 shrink-0 rounded-full" />
            </div>
          ))}
        </div>
      </Card>
    );
  }

  if (error) {
    return (
      <Card variant="raised" className="flex w-full flex-col gap-5">
        <h3 className="text-muted tracking-wide uppercase">{t.settings.notifications.title}</h3>
        <ErrorState
          description={errorMessage}
          retryText="Обновить"
          onRetry={refetch}
          className="flex-row gap-2 p-0 text-xs"
        />
      </Card>
    );
  }

  if (!settings) return null;

  return (
    <Card variant="raised" className="flex w-full flex-col gap-5">
      <h3 className="text-muted tracking-wide uppercase">{t.settings.notifications.title}</h3>

      <div className="flex flex-col gap-4">
        <div className="border-border/40 flex items-center justify-between border-b pb-3 last:border-0 last:pb-0">
          <div className="flex flex-col gap-y-0.5">
            <span className="text-lg font-medium">{t.settings.notifications.push.title}</span>
            <span className="text-caption text-foreground-muted">
              {t.settings.notifications.push.description}
            </span>
          </div>
          <Switch
            checked={settings.pushEnabled}
            onChange={(e) => handleToggle('pushEnabled', e.target.checked)}
          />
        </div>

        <div className="border-border/40 flex items-center justify-between border-b pb-3 last:border-0 last:pb-0">
          <div className="flex flex-col gap-y-0.5">
            <span className="text-lg font-medium">{t.settings.notifications.email.title}</span>
            <span className="text-caption text-foreground-muted">
              {t.settings.notifications.email.description}
            </span>
          </div>
          <Switch
            checked={settings.emailEnabled}
            onChange={(e) => handleToggle('emailEnabled', e.target.checked)}
          />
        </div>

        <div className="border-border/40 flex items-center justify-between border-b pb-3 last:border-0 last:pb-0">
          <div className="flex flex-col gap-y-0.5">
            <span className="text-lg font-medium">{t.settings.notifications.dividends.title}</span>
            <span className="text-caption text-foreground-muted">
              {t.settings.notifications.dividends.description}
            </span>
          </div>
          <Switch
            checked={settings.dividendAlerts}
            onChange={(e) => handleToggle('dividendAlerts', e.target.checked)}
          />
        </div>

        <div className="border-border/40 flex items-center justify-between border-b pb-3 last:border-0 last:pb-0">
          <div className="flex flex-col gap-y-0.5">
            <span className="text-lg font-medium">{t.settings.notifications.prices.title}</span>
            <span className="text-caption text-foreground-muted">
              {t.settings.notifications.prices.description}
            </span>
          </div>
          <Switch
            checked={settings.priceAlerts}
            onChange={(e) => handleToggle('priceAlerts', e.target.checked)}
          />
        </div>
      </div>
    </Card>
  );
}
