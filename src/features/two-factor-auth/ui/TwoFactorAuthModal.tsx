import { useState } from 'react';
import { Shield, Smartphone, SmartphoneNfc, ChevronRight } from 'lucide-react';

import { Button } from '@/shared/ui/controls';
import { BaseModal } from '@/shared/ui/overlays/BaseModal';
import { Badge } from '@/shared/ui/data-display';
import { useNotify } from '@/entities/notification';

import { AuthenticatorAppModal } from './AuthenticatorAppModal';
import { SmsCodesModal } from './SmsCodesModal';
import { RecoveryCodesModal } from './RecoveryCodesModal';

interface TwoFactorAuthModalProps {
  onClose: () => void;
}

type TwoFactorStep = 'main' | 'app' | 'sms' | 'recovery';

export function TwoFactorAuthModal({ onClose }: TwoFactorAuthModalProps) {
  const [step, setStep] = useState<TwoFactorStep>('main');
  const [isEnabled, setIsEnabled] = useState(true);
  const { notify } = useNotify();

  const handleToggle2FA = () => {
    setIsEnabled(!isEnabled);
    notify({
      title: 'Двухфакторная аутентификация',
      description: isEnabled ? '2FA успешно отключена' : '2FA успешно включена',
      category: 'system',
    });
  };

  const handleBackToMain = () => setStep('main');

  if (step === 'app') {
    return <AuthenticatorAppModal onClose={onClose} onBack={handleBackToMain} />;
  }

  if (step === 'sms') {
    return <SmsCodesModal onClose={onClose} onBack={handleBackToMain} />;
  }

  if (step === 'recovery') {
    return <RecoveryCodesModal onClose={onClose} onBack={handleBackToMain} />;
  }

  return (
    <BaseModal
      title="Двухфакторная аутентификация"
      description="Двухфакторная аутентификация добавляет дополнительный уровень защиты вашему аккаунту"
      onClose={onClose}
      footer={
        <div className="mt-2 flex w-full">
          <Button variant="secondary" className="w-full" onClick={onClose}>
            Закрыть
          </Button>
        </div>
      }
    >
      <div className="flex flex-col gap-4 text-left">
        <div
          className={`rounded-ui flex items-center justify-between border p-3.5 transition-colors ${
            isEnabled ? 'bg-success/5 border-success/20' : 'bg-surface-secondary/40 border-border'
          }`}
        >
          <div className="flex items-center gap-3">
            <div
              className={`rounded-full p-2 ${isEnabled ? 'bg-success/10 text-success' : 'bg-border text-foreground-muted'}`}
            >
              <Shield className="size-5" />
            </div>
            <div className="flex flex-col">
              <span
                className={`text-body font-semibold ${isEnabled ? 'text-success' : 'text-foreground-secondary'}`}
              >
                {isEnabled ? 'Включена' : 'Отключена'}
              </span>
              <span className="text-caption text-foreground-muted">
                {isEnabled ? '2FA активна с 12.05.2026' : 'Рекомендуется включить защиту'}
              </span>
            </div>
          </div>
          <Button variant="secondary" size="sm" onClick={handleToggle2FA}>
            {isEnabled ? 'Отключить' : 'Включить'}
          </Button>
        </div>

        <div className="flex flex-col gap-2.5">
          <span className="text-caption text-foreground-muted font-bold tracking-wide uppercase">
            Способ 2FA
          </span>

          <div
            onClick={() => setStep('app')}
            className="border-border hover:border-border-hover rounded-ui flex cursor-pointer items-center justify-between border p-3.5 transition-all"
          >
            <div className="flex items-center gap-3.5">
              <Smartphone className="text-foreground-secondary size-6" />
              <div className="flex flex-col gap-0.5">
                <div className="flex items-center gap-1">
                  <span className="text-body font-medium">Приложение аутентификатор</span>
                  <Badge variant="success" size="sm">
                    Рекомендуется
                  </Badge>
                </div>
                <span className="text-caption text-foreground-muted max-w-sm">
                  Получайте коды в приложении (Google Authenticator, Authy и др.)
                </span>
              </div>
            </div>
            <ChevronRight className="text-foreground-muted size-5" />
          </div>

          <div
            onClick={() => setStep('sms')}
            className="border-border hover:border-border-hover rounded-ui flex cursor-pointer items-center justify-between border p-3.5 transition-all"
          >
            <div className="flex items-center gap-3.5">
              <SmartphoneNfc className="text-foreground-secondary size-6" />
              <div className="flex flex-col gap-0.5">
                <span className="text-body font-medium">SMS-коды</span>
                <span className="text-caption text-foreground-muted">
                  Получайте коды на ваш номер телефона
                </span>
              </div>
            </div>
            <ChevronRight className="text-foreground-muted size-5" />
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-caption text-foreground-muted font-bold tracking-wide uppercase">
            Резервные коды
          </span>
          <p className="text-caption text-foreground-muted">
            Используйте резервные коды для входа, если у вас нет доступа к приложению или телефону
          </p>
          <Button variant="secondary" className="mt-1 w-full" onClick={() => setStep('recovery')}>
            Показать резервные коды
          </Button>
        </div>
      </div>
    </BaseModal>
  );
}
