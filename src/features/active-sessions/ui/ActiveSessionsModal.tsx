import { Laptop, Smartphone, Monitor, type LucideIcon } from 'lucide-react';
import { Button } from '@/shared/ui/controls';
import { BaseModal } from '@/shared/ui/overlays/BaseModal';
import { useNotify } from '@/entities/notification';
import { useLang } from '@/shared/lib/localization';
import {
  useGetUserProfileQuery,
  useTerminateSessionMutation,
  useTerminateAllSessionsMutation,
} from '@/entities/user';
import { useTimeZone } from '@/shared/lib/timezone';

interface ActiveSessionsModalProps {
  onClose: () => void;
}

const deviceIcons: Record<string, LucideIcon> = {
  macOS: Laptop,
  Windows: Monitor,
  Linux: Monitor,
  iOS: Smartphone,
  Android: Smartphone,
};

export function ActiveSessionsModal({ onClose }: ActiveSessionsModalProps) {
  const { t } = useLang();
  const { notify, notifyError } = useNotify();
  const { formatDateRelative } = useTimeZone();
  const { data: user } = useGetUserProfileQuery();
  const [terminateSession] = useTerminateSessionMutation();
  const [terminateAllSessions] = useTerminateAllSessionsMutation();

  const sessions = user?.activeSessions || [];
  const currentSession = sessions.find((s) => s.isCurrent);
  const otherSessions = sessions.filter((s) => !s.isCurrent);

  const handleLogoutAll = async () => {
    try {
      await terminateAllSessions().unwrap();
      notify({
        title: t.settings.security.activeSessions.title,
        description:
          t.settings.security.logoutAll.notifications?.success ||
          'Вы успешно вышли из всех остальных устройств',
        category: 'system',
      });
    } catch {
      notifyError(
        t.settings.security.activeSessions.title,
        t.settings.security.logoutAll.notifications?.error || 'Не удалось завершить другие сессии',
      );
    }
  };

  const handleTerminateOne = async (id: string, deviceName: string) => {
    try {
      await terminateSession(id).unwrap();
      notify({
        title: t.settings.security.activeSessions.title,
        description: `${t.settings.security.activeSessions.notifications?.success || 'Сессия на устройстве успешно завершена'}: ${deviceName}`,
        category: 'system',
      });
    } catch {
      notifyError(
        t.settings.security.activeSessions.title,
        t.settings.security.activeSessions.notifications?.error ||
          'Не удалось завершить сессию на этом устройстве',
      );
    }
  };

  const CurrentIcon = currentSession ? deviceIcons[currentSession.os] || Laptop : Laptop;

  return (
    <BaseModal
      title={t.settings.security.activeSessions.title}
      description={t.settings.security.activeSessions.fullDescription}
      onClose={onClose}
      footer={
        <div className="mt-2 flex w-full flex-col gap-2">
          {otherSessions.length > 0 && (
            <Button
              onClick={handleLogoutAll}
              variant="danger"
              className="text-body cursor-pointer py-1 text-center font-medium"
            >
              {t.settings.security.logoutAll.title}
            </Button>
          )}
          <Button variant="secondary" className="w-full" onClick={onClose}>
            {t.shared.form.cancel || 'Отмена'}
          </Button>
        </div>
      }
    >
      <div className="flex flex-col gap-4 text-left">
        <div className="flex flex-col gap-2">
          <span className="text-foreground-muted text-[11px] font-bold tracking-wide uppercase">
            {t.settings.security.activeSessions.currentSession}
          </span>
          {currentSession ? (
            <div className="border-border bg-surface-secondary/20 rounded-ui flex items-center justify-between border p-3.5">
              <div className="flex items-center gap-3.5">
                <CurrentIcon className="text-foreground-secondary size-5 shrink-0" />
                <div className="flex flex-col">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-body font-semibold">
                      {currentSession.browser}, {currentSession.os}
                    </span>
                    <span className="bg-success/10 text-success rounded-sm px-1.5 py-0.5 text-[10px] font-semibold whitespace-nowrap">
                      {t.settings.security.activeSessions.currentSession}
                    </span>
                  </div>
                  <span className="text-caption text-foreground-muted mt-0.5">
                    {currentSession.location} • {currentSession.ip}
                  </span>
                </div>
              </div>
              <span className="text-caption text-foreground-muted font-medium whitespace-nowrap">
                {t.settings.security.activeSessions.now}
              </span>
            </div>
          ) : (
            <span className="text-caption text-foreground-muted">
              {t.settings.security.activeSessions.noData || 'Нет данных о текущей сессии'}
            </span>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-foreground-muted text-[11px] font-bold tracking-wide uppercase">
            {t.settings.security.activeSessions.otherSession}
          </span>
          {otherSessions.length === 0 ? (
            <div className="text-caption text-foreground-muted border-border rounded-ui border border-dashed p-4 text-center">
              {t.settings.security.activeSessions.noOtherSessions || 'Нет других активных сессий'}
            </div>
          ) : (
            <div className="flex max-h-48 flex-col gap-2 overflow-y-auto pr-1">
              {otherSessions.map((session) => {
                const OtherIcon = deviceIcons[session.os] || Laptop;
                return (
                  <div
                    key={session.id}
                    className="border-border rounded-ui flex items-center justify-between border p-3.5"
                  >
                    <div className="flex items-center gap-3.5">
                      <OtherIcon className="text-foreground-secondary size-5 shrink-0" />
                      <div className="flex flex-col">
                        <span className="text-body font-medium">
                          {session.browser}, {session.os}
                        </span>
                        <span className="text-caption text-foreground-muted mt-0.5">
                          {session.location} • {session.ip}
                        </span>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-3">
                      <span className="text-caption text-foreground-muted hidden sm:inline">
                        {session.lastActive
                          ? formatDateRelative(session.lastActive)
                          : t.settings.security.activeSessions.now}
                      </span>
                      <button
                        onClick={() =>
                          handleTerminateOne(session.id, `${session.browser} (${session.os})`)
                        }
                        className="text-caption text-danger cursor-pointer font-semibold hover:underline focus-visible:outline-hidden"
                      >
                        {t.settings.security.activeSessions.terminate || 'Завершить'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </BaseModal>
  );
}
