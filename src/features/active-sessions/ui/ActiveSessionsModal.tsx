import { Laptop, Smartphone, Monitor, type LucideIcon } from 'lucide-react';
import { Button } from '@/shared/ui/controls';
import { BaseModal } from '@/shared/ui/overlays/BaseModal';
import { useNotify } from '@/entities/notification';
import {
  useGetUserProfileQuery,
  useTerminateSessionMutation,
  useTerminateAllSessionsMutation,
} from '@/entities/user';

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
  const { notify, notifyError } = useNotify();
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
        title: 'Активные сессии',
        description: 'Вы успешно вышли из всех остальных устройств',
        category: 'system',
      });
    } catch {
      notifyError('Активные сессии', 'Не удалось завершить другие сессии');
    }
  };

  const handleTerminateOne = async (id: string, deviceName: string) => {
    try {
      await terminateSession(id).unwrap();
      notify({
        title: 'Завершение сессии',
        description: `Сессия на устройстве ${deviceName} успешно завершена`,
        category: 'system',
      });
    } catch {
      notifyError('Завершение сессии', 'Не удалось завершить сессию на этом устройстве');
    }
  };

  const CurrentIcon = currentSession ? deviceIcons[currentSession.os] || Laptop : Laptop;

  return (
    <BaseModal
      title="Активные сессии"
      description="Управляйте устройствами, на которых выполнен вход в ваш аккаунт"
      onClose={onClose}
      footer={
        <div className="mt-2 flex w-full flex-col gap-2">
          {otherSessions.length > 0 && (
            <Button
              onClick={handleLogoutAll}
              variant="danger"
              className="text-body cursor-pointer py-1 text-center font-medium"
            >
              Выйти из всех устройств
            </Button>
          )}
          <Button variant="secondary" className="w-full" onClick={onClose}>
            Закрыть
          </Button>
        </div>
      }
    >
      <div className="flex flex-col gap-4 text-left">
        <div className="flex flex-col gap-2">
          <span className="text-foreground-muted text-[11px] font-bold tracking-wide uppercase">
            Текущая сессия
          </span>
          {currentSession ? (
            <div className="border-border bg-surface-secondary/20 rounded-ui flex items-center justify-between border p-3.5">
              <div className="flex items-center gap-3.5">
                <CurrentIcon className="text-foreground-secondary size-5 shrink-0" />
                <div className="flex flex-col">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-body font-semibold">
                      {currentSession.browser} на {currentSession.os}
                    </span>
                    <span className="bg-success/10 text-success rounded-sm px-1.5 py-0.5 text-[10px] font-semibold whitespace-nowrap">
                      Текущая сессия
                    </span>
                  </div>
                  <span className="text-caption text-foreground-muted mt-0.5">
                    {currentSession.location} • {currentSession.ip}
                  </span>
                </div>
              </div>
              <span className="text-caption text-foreground-muted font-medium whitespace-nowrap">
                {currentSession.lastActive}
              </span>
            </div>
          ) : (
            <span className="text-caption text-foreground-muted">Нет данных о текущей сессии</span>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-foreground-muted text-[11px] font-bold tracking-wide uppercase">
            Другие активные сессии
          </span>
          {otherSessions.length === 0 ? (
            <div className="text-caption text-foreground-muted border-border rounded-ui border border-dashed p-4 text-center">
              Нет других активных сессий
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
                          {session.browser} на {session.os}
                        </span>
                        <span className="text-caption text-foreground-muted mt-0.5">
                          {session.location} • {session.ip}
                        </span>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-3">
                      <span className="text-caption text-foreground-muted hidden sm:inline">
                        {session.lastActive}
                      </span>
                      <button
                        onClick={() =>
                          handleTerminateOne(session.id, `${session.browser} (${session.os})`)
                        }
                        className="text-caption text-danger cursor-pointer font-semibold hover:underline focus-visible:outline-hidden"
                      >
                        Завершить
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
