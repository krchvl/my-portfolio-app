import { useState } from 'react';
import { Card } from '@/shared/ui/layout';
import { Dialog, DialogContent } from '@/shared/ui/overlays';
import { KeyRound, ShieldCheck, Smartphone, Monitor, LogOut, ChevronRight } from 'lucide-react';
import cn from '@/shared/lib/clsx';

import { ChangePasswordModal } from '@/features/change-password';
import { TwoFactorAuthModal } from '@/features/two-factor-auth';
import { ChangePinModal } from '@/features/change-pin';
import { ActiveSessionsModal } from '@/features/active-sessions';
import { LogoutAllModal } from '@/features/logout-all';
import { useLang } from '@/shared/lib/localization';

type SecurityModalType = 'password' | '2fa' | 'pin' | 'sessions' | 'logout-all' | null;

export function SecuritySettings() {
  const [activeModal, setActiveModal] = useState<SecurityModalType>(null);

  const closeModal = () => setActiveModal(null);

  const { t } = useLang();

  const menuItems = [
    {
      id: 'password' as const,
      icon: <KeyRound className="size-5" />,
      title: t.settings.security.changePassword.title,
      description: t.settings.security.changePassword.smallDescription,
    },
    {
      id: '2fa' as const,
      icon: <ShieldCheck className="size-5" />,
      title: t.settings.security.twoFactorAuth.title,
      description: (
        <span className="text-success font-medium">
          {t.settings.security.twoFactorAuth.smallDescription.on}
        </span>
      ),
    },
    {
      id: 'pin' as const,
      icon: <Smartphone className="size-5" />,
      title: t.settings.security.changePin.title,
      description: t.settings.security.changePin.smallDescription,
    },
    {
      id: 'sessions' as const,
      icon: <Monitor className="size-5" />,
      title: t.settings.security.activeSessions.title,
      description: t.settings.security.activeSessions.smallDescription,
    },
    {
      id: 'logout-all' as const,
      icon: <LogOut className="size-5" />,
      title: t.settings.security.logoutAll.title,
      description: t.settings.security.logoutAll.smallDescription,
      isDestructive: true,
    },
  ];

  return (
    <>
      <Card variant="raised" className="flex w-full flex-col gap-5">
        <h3 className="text-muted tracking-wide uppercase">{t.settings.security.title}</h3>

        <div className="flex flex-col gap-1">
          {menuItems.map((item) => (
            <div
              key={item.id}
              onClick={() => setActiveModal(item.id)}
              className="border-border/40 hover:bg-surface-secondary/30 rounded-ui flex cursor-pointer items-center justify-between border-b p-3 transition-colors last:border-0 last:pb-0"
            >
              <div className="flex items-center gap-4">
                <div
                  className={cn(
                    'shrink-0',
                    item.isDestructive ? 'text-danger' : 'text-foreground-secondary',
                  )}
                >
                  {item.icon}
                </div>
                <div className="flex flex-col">
                  <span
                    className={cn('text-body font-medium', item.isDestructive && 'text-danger')}
                  >
                    {item.title}
                  </span>
                  <div className="text-caption text-foreground-muted mt-0.5">
                    {item.description}
                  </div>
                </div>
              </div>
              <ChevronRight className="text-foreground-muted size-5 shrink-0" />
            </div>
          ))}
        </div>
      </Card>

      <Dialog open={activeModal === 'password'} onOpenChange={(open) => !open && closeModal()}>
        <DialogContent className="max-w-md">
          <ChangePasswordModal onClose={closeModal} />
        </DialogContent>
      </Dialog>

      <Dialog open={activeModal === '2fa'} onOpenChange={(open) => !open && closeModal()}>
        <DialogContent className="max-w-lg">
          <TwoFactorAuthModal onClose={closeModal} />
        </DialogContent>
      </Dialog>

      <Dialog open={activeModal === 'pin'} onOpenChange={(open) => !open && closeModal()}>
        <DialogContent className="max-w-md">
          <ChangePinModal onClose={closeModal} />
        </DialogContent>
      </Dialog>

      <Dialog open={activeModal === 'sessions'} onOpenChange={(open) => !open && closeModal()}>
        <DialogContent className="max-w-lg">
          <ActiveSessionsModal onClose={closeModal} />
        </DialogContent>
      </Dialog>

      <Dialog open={activeModal === 'logout-all'} onOpenChange={(open) => !open && closeModal()}>
        <DialogContent className="max-w-lg">
          <LogoutAllModal onClose={closeModal} />
        </DialogContent>
      </Dialog>
    </>
  );
}
