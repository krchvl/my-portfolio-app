import { useLang } from '@/shared/lib/localization';
import { PageSection } from '@/shared/ui/layout';
import AboutApp from '@/widgets/about-app';
import {
  AppSettings,
  NotificationSettings,
  ProfileSettings,
  SecuritySettings,
  ThemeSettings,
} from '@/widgets/user-settings';

export default function SettingsPage() {
  const { t } = useLang();

  return (
    <PageSection title={t.settings.title} description={t.settings.description}>
      <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-12">
        <div className="flex flex-col gap-6 md:col-span-5">
          <ProfileSettings />
          <AppSettings />
          <SecuritySettings />
        </div>

        <div className="flex flex-col gap-6 md:col-span-7">
          <ThemeSettings />
          <NotificationSettings />
          <AboutApp />
        </div>
      </div>
    </PageSection>
  );
}
