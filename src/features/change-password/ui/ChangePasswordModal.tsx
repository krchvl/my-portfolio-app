import { useMemo, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, Check, AlertCircle } from 'lucide-react';

import { Input } from '@/shared/ui/controls';
import { BaseModal } from '@/shared/ui/overlays/BaseModal';
import cn from '@/shared/lib/clsx';

import { changePasswordSchema, type ChangePasswordFormValues } from '../model/changePasswordSchema';
import { getPasswordStrength } from '../lib/getPasswordStrength';
import { useNotify } from '@/entities/notification';
import { useLang } from '@/shared/lib/localization';

interface ChangePasswordModalProps {
  onClose: () => void;
}

export function ChangePasswordModal({ onClose }: ChangePasswordModalProps) {
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const { notify, notifyError } = useNotify();
  const { t } = useLang();

  const schema = useMemo(() => changePasswordSchema(t), [t]);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
    mode: 'onChange',
  });

  const newPasswordValue = useWatch({ control, name: 'newPassword' }) || '';

  const strength = useMemo(() => getPasswordStrength(newPasswordValue, t), [newPasswordValue, t]);

  const requirements = [
    {
      id: 'length',
      label: t.settings.security.changePassword.requirements.content[0],
      valid: newPasswordValue.length >= 8,
    },
    {
      id: 'digits',
      label: t.settings.security.changePassword.requirements.content[1],
      valid: /[0-9]/.test(newPasswordValue),
    },
    {
      id: 'uppercase',
      label: t.settings.security.changePassword.requirements.content[2],
      valid: /[A-Z]/.test(newPasswordValue),
    },
    {
      id: 'lowercase',
      label: t.settings.security.changePassword.requirements.content[3],
      valid: /[a-z]/.test(newPasswordValue),
    },
    {
      id: 'special',
      label: t.settings.security.changePassword.requirements.content[4],
      valid: /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(newPasswordValue),
    },
  ];

  const onSubmit = async () => {
    try {
      notify({
        title: t.settings.security.changePassword.title,
        description: t.settings.security.changePassword.notifications.success,
        category: 'system',
      });
      onClose();
    } catch {
      notifyError(
        t.settings.security.changePassword.title,
        t.settings.security.changePassword.notifications.error,
      );
    }
  };

  const renderEyeIcon = (visible: boolean, setVisible: (v: boolean) => void) => {
    const Icon = visible ? Eye : EyeOff;
    return (
      <Icon
        className="hover:text-foreground size-5 cursor-pointer transition-colors select-none"
        onClick={() => setVisible(!visible)}
      />
    );
  };

  return (
    <BaseModal
      title={t.settings.security.changePassword.title}
      description={t.settings.security.changePassword.fullDescription}
      isSubmitting={isSubmitting}
      onClose={onClose}
      onConfirm={handleSubmit(onSubmit)}
    >
      <div className="flex flex-col gap-4 text-left">
        <div className="flex flex-col gap-1.5">
          <label className="text-caption font-semibold">
            {t.settings.security.changePassword.form.currentPassword.title}
          </label>
          <Input
            type={showCurrent ? 'text' : 'password'}
            placeholder={t.settings.security.changePassword.form.currentPassword.placeholder}
            error={!!errors.currentPassword}
            rightIcon={renderEyeIcon(showCurrent, setShowCurrent)}
            {...register('currentPassword')}
          />
          {errors.currentPassword?.message && (
            <span className="text-danger text-caption">{errors.currentPassword.message}</span>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-caption font-semibold">
            {t.settings.security.changePassword.form.newPassword.title}
          </label>
          <Input
            type={showNew ? 'text' : 'password'}
            placeholder={t.settings.security.changePassword.form.newPassword.placeholder}
            error={!!errors.newPassword}
            rightIcon={renderEyeIcon(showNew, setShowNew)}
            {...register('newPassword')}
          />

          <div className="mt-1 flex gap-1">
            {[1, 2, 3, 4].map((step) => (
              <div
                key={step}
                className={cn(
                  'h-1 flex-1 rounded-full transition-colors duration-300',
                  step <= strength.score ? strength.color : 'bg-border/40',
                )}
              />
            ))}
          </div>
          <span
            className={cn(
              'text-caption mt-0.5 font-medium transition-colors',
              strength.score <= 2
                ? 'text-danger'
                : strength.score <= 4
                  ? 'text-warning'
                  : 'text-success',
            )}
          >
            {t.settings.security.changePassword.form.strength}: {strength.strength}
          </span>
          {errors.newPassword?.message && (
            <span className="text-danger text-caption">{errors.newPassword.message}</span>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-caption font-semibold">
            {t.settings.security.changePassword.form.renewPassword.title}
          </label>
          <Input
            type={showConfirm ? 'text' : 'password'}
            placeholder={t.settings.security.changePassword.form.renewPassword.placeholder}
            error={!!errors.confirmPassword}
            rightIcon={renderEyeIcon(showConfirm, setShowConfirm)}
            {...register('confirmPassword')}
          />
          {errors.confirmPassword?.message && (
            <span className="text-danger text-caption">{errors.confirmPassword.message}</span>
          )}
        </div>

        <div className="bg-surface-secondary/30 rounded-ui border-border/50 mt-1 grid grid-cols-1 gap-x-4 gap-y-2 border p-3.5 sm:grid-cols-2">
          {requirements.map((req) => (
            <div
              key={req.id}
              className={cn(
                'text-caption flex items-center gap-2 font-medium transition-colors duration-200',
                req.valid
                  ? 'text-success'
                  : newPasswordValue.length === 0
                    ? 'text-foreground-muted'
                    : req.valid
                      ? 'text-success'
                      : 'text-warning',
              )}
            >
              {req.valid ? (
                <Check className="size-4 shrink-0 stroke-[3px]" />
              ) : (
                <AlertCircle className="size-4 shrink-0" />
              )}
              {req.label}
            </div>
          ))}
        </div>
      </div>
    </BaseModal>
  );
}
