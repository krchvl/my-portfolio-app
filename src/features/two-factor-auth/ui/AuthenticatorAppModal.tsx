import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Copy, Check, QrCode } from 'lucide-react';

import { Input, Button } from '@/shared/ui/controls';
import { BaseModal } from '@/shared/ui/overlays/BaseModal';
import { useNotify } from '@/entities/notification';
import { useLang } from '@/shared/lib/localization';

import {
  authenticatorAppSchema,
  type AuthenticatorAppFormValues,
} from '../model/twoFactorAuthSchema';

interface AuthenticatorAppModalProps {
  onClose: () => void;
  onBack: () => void;
}

export function AuthenticatorAppModal({ onClose, onBack }: AuthenticatorAppModalProps) {
  const { t } = useLang();
  const [copied, setCopied] = useState(false);
  const { notify, notifyError } = useNotify();

  const secretKey = 'JBSW Y3DE 6K2P H7XR';

  const schema = useMemo(() => authenticatorAppSchema(t), [t]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AuthenticatorAppFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { code: '' },
    mode: 'onChange',
  });

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(secretKey);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      notifyError(
        t.settings.security.twoFactorAuth.reserveCodes.copy,
        'Не удалось скопировать ключ',
      );
    }
  };

  const onSubmit = async () => {
    try {
      notify({
        title: t.settings.security.twoFactorAuth.methods.app.title,
        description:
          t.settings.security.twoFactorAuth.notifications?.success ||
          'Приложение успешно привязано',
        category: 'system',
      });
      onClose();
    } catch {
      notifyError(
        t.settings.security.twoFactorAuth.methods.app.title,
        t.settings.security.twoFactorAuth.notifications?.error,
      );
    }
  };

  return (
    <BaseModal
      title={t.settings.security.twoFactorAuth.methods.app.title}
      description={t.settings.security.twoFactorAuth.methods.app.fullDescription}
      onClose={onClose}
      footer={
        <div className="mt-2 flex w-full justify-end gap-3">
          <Button variant="secondary" onClick={onBack} disabled={isSubmitting}>
            {t.shared.form.cancel}
          </Button>
          <Button onClick={handleSubmit(onSubmit)} variant="secondary" disabled={isSubmitting}>
            {isSubmitting ? t.shared.form.saving : t.shared.form.save}
          </Button>
        </div>
      }
    >
      <div className="flex flex-col gap-5 text-left">
        <div className="flex flex-col gap-2">
          <span className="text-foreground-muted text-[11px] font-bold tracking-wide uppercase">
            {t.settings.security.twoFactorAuth.methods.app.howItWorks.title}
          </span>
          <ol className="text-caption text-foreground-muted flex flex-col gap-1.5 font-medium">
            <li className="flex gap-2">
              <span className="text-primary font-bold">1</span>{' '}
              {t.settings.security.twoFactorAuth.methods.app.howItWorks.steps[0]}
            </li>
            <li className="flex gap-2">
              <span className="text-primary font-bold">2</span>{' '}
              {t.settings.security.twoFactorAuth.methods.app.howItWorks.steps[1]}
            </li>
            <li className="flex gap-2">
              <span className="text-primary font-bold">3</span>{' '}
              {t.settings.security.twoFactorAuth.methods.app.howItWorks.steps[2]}
            </li>
          </ol>
        </div>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
          <div className="bg-foreground rounded-ui flex size-32 shrink-0 items-center justify-center p-2">
            <QrCode className="text-background size-full" />
          </div>

          <div className="flex flex-1 flex-col gap-3">
            <div className="flex flex-col gap-1.5">
              <label className="text-caption font-semibold">
                {t.settings.security.twoFactorAuth.methods.app.form.secretKey.title}
              </label>
              <div className="relative flex items-center">
                <Input
                  value={secretKey}
                  readOnly
                  className="bg-surface-secondary/40 pr-10 font-mono tracking-wider"
                  rightIcon={
                    copied ? (
                      <Check className="text-success size-4" />
                    ) : (
                      <Copy
                        className="text-foreground-muted hover:text-foreground size-4 cursor-pointer transition-colors"
                        onClick={handleCopy}
                      />
                    )
                  }
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-caption font-semibold">
                {t.settings.security.twoFactorAuth.methods.app.form.appCode.title}
              </label>
              <Input
                maxLength={6}
                placeholder={t.settings.security.twoFactorAuth.methods.app.form.appCode.placeholder}
                className="tracking-widest"
                error={!!errors.code}
                {...register('code')}
              />
              {errors.code?.message && (
                <span className="text-danger text-caption">{errors.code.message}</span>
              )}
            </div>
          </div>
        </div>
      </div>
    </BaseModal>
  );
}
