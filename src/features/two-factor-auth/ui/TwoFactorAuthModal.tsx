import { useState } from 'react';
import { Shield, Smartphone, SmartphoneNfc, ChevronRight } from 'lucide-react';

import { Button } from '@/shared/ui/controls';
import { BaseModal } from '@/shared/ui/overlays/BaseModal';
import { Badge } from '@/shared/ui/data-display';
import { useNotify } from '@/entities/notification';
import { useLang } from '@/shared/lib/localization';

import { AuthenticatorAppModal } from './AuthenticatorAppModal';
import { SmsCodesModal } from './SmsCodesModal';
import { RecoveryCodesModal } from './RecoveryCodesModal';

interface TwoFactorAuthModalProps {
  onClose: () => void;
}

type TwoFactorStep = 'main' | 'app' | 'sms' | 'recovery';

export function TwoFactorAuthModal({ onClose }: TwoFactorAuthModalProps) {
  const { t } = useLang();
  const [step, setStep] = useState<TwoFactorStep>('main');
  const [isEnabled, setIsEnabled] = useState(true);
  const { notify } = useNotify();

  const handleToggle2FA = () => {
    setIsEnabled(!isEnabled);
    notify({
      title: t.settings.security.twoFactorAuth.title,
      description: isEnabled
        ? t.settings.security.twoFactorAuth.status.off.title
        : t.settings.security.twoFactorAuth.status.on.title,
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
      title={t.settings.security.twoFactorAuth.title}
      description={t.settings.security.twoFactorAuth.fullDescription}
      onClose={onClose}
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
                {isEnabled
                  ? t.settings.security.twoFactorAuth.status.on.title
                  : t.settings.security.twoFactorAuth.status.off.title}
              </span>
              <span className="text-caption text-foreground-muted">
                {isEnabled
                  ? t.settings.security.twoFactorAuth.status.on.smallDescription
                  : t.settings.security.twoFactorAuth.status.off.smallDescription}
              </span>
            </div>
          </div>
          <Button variant="secondary" size="sm" onClick={handleToggle2FA}>
            {isEnabled
              ? t.settings.security.twoFactorAuth.status.on.toggle
              : t.settings.security.twoFactorAuth.status.off.toggle}
          </Button>
        </div>

        <div className="flex flex-col gap-2.5">
          <span className="text-caption text-foreground-muted font-bold tracking-wide uppercase">
            {t.settings.security.twoFactorAuth.methods.title}
          </span>

          <div
            onClick={() => setStep('app')}
            className="border-border hover:border-border-hover rounded-ui flex cursor-pointer items-center justify-between border p-3.5 transition-all"
          >
            <div className="flex items-center gap-3.5">
              <Smartphone className="text-foreground-secondary size-6" />
              <div className="flex flex-col gap-0.5">
                <div className="flex items-center gap-1">
                  <span className="text-body font-medium">
                    {t.settings.security.twoFactorAuth.methods.app.title}
                  </span>
                  <Badge variant="success" size="sm">
                    {t.settings.security.twoFactorAuth.methods.app.recommend}
                  </Badge>
                </div>
                <span className="text-caption text-foreground-muted max-w-sm">
                  {t.settings.security.twoFactorAuth.methods.app.smallDescription}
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
                <span className="text-body font-medium">
                  {t.settings.security.twoFactorAuth.methods.smsCode.title}
                </span>
                <span className="text-caption text-foreground-muted">
                  {t.settings.security.twoFactorAuth.methods.smsCode.smallDescription}
                </span>
              </div>
            </div>
            <ChevronRight className="text-foreground-muted size-5" />
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-caption text-foreground-muted font-bold tracking-wide uppercase">
            {t.settings.security.twoFactorAuth.reserveCodes.title}
          </span>
          <p className="text-caption text-foreground-muted">
            {t.settings.security.twoFactorAuth.reserveCodes.smallDescription}
          </p>
          <Button variant="secondary" className="mt-1 w-full" onClick={() => setStep('recovery')}>
            {t.settings.security.twoFactorAuth.reserveCodes.watch}
          </Button>
        </div>
      </div>
    </BaseModal>
  );
}
