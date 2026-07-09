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
  return (
    <PageSection title="Настройки" description="Управляйте аккаунтом и приложением">
      <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-12">
        <div className="flex h-full flex-col gap-6 md:col-span-5">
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
