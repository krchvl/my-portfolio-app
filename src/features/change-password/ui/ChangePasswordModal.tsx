import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, Check, AlertCircle } from 'lucide-react';

import { Input } from '@/shared/ui/controls';
import { BaseModal } from '@/shared/ui/overlays/BaseModal';
import cn from '@/shared/lib/clsx';

import { changePasswordSchema, type ChangePasswordFormValues } from '../model/changePasswordSchema';
import { getPasswordStrength } from '../lib/getPasswordStrength';
import { useNotify } from '@/entities/notification';

interface ChangePasswordModalProps {
  onClose: () => void;
}

export function ChangePasswordModal({ onClose }: ChangePasswordModalProps) {
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const { notify, notifyError } = useNotify();

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
    mode: 'onChange',
  });

  const newPasswordValue = useWatch({ control, name: 'newPassword' }) || '';

  const strength = getPasswordStrength(newPasswordValue);

  const requirements = [
    { id: 'length', label: 'Минимум 8 символов', valid: newPasswordValue.length >= 8 },
    { id: 'digits', label: 'Цифры (0–9)', valid: /[0-9]/.test(newPasswordValue) },
    { id: 'uppercase', label: 'Заглавные буквы (A–Z)', valid: /[A-Z]/.test(newPasswordValue) },
    { id: 'lowercase', label: 'Строчные буквы (a–z)', valid: /[a-z]/.test(newPasswordValue) },
    {
      id: 'special',
      label: 'Специальные символы (!@#$%)',
      valid: /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(newPasswordValue),
    },
  ];

  const onSubmit = async () => {
    try {
      notify({
        title: 'Смена пароля',
        description: 'Вы успешно изменили Ваш пароль',
        category: 'system',
      });
      onClose();
    } catch {
      notifyError('Смена пароля', 'Произошла ошибка при изменении пароля');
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
      title="Смена пароля"
      description="Для обеспечения безопасности вашего аккаунта используйте надёжный пароль"
      confirmText={isSubmitting ? 'Сохранение...' : 'Сохранить изменения'}
      onClose={onClose}
      onConfirm={handleSubmit(onSubmit)}
    >
      <div className="flex flex-col gap-4 text-left">
        <div className="flex flex-col gap-1.5">
          <label className="text-caption font-semibold">Текущий пароль</label>
          <Input
            type={showCurrent ? 'text' : 'password'}
            placeholder="Введите текущий пароль"
            error={!!errors.currentPassword}
            rightIcon={renderEyeIcon(showCurrent, setShowCurrent)}
            {...register('currentPassword')}
          />
          {errors.currentPassword?.message && (
            <span className="text-danger text-caption">{errors.currentPassword.message}</span>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-caption font-semibold">Новый пароль</label>
          <Input
            type={showNew ? 'text' : 'password'}
            placeholder="Введите новый пароль"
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
            Надёжность пароля: {strength.strength}
          </span>
          {errors.newPassword?.message && (
            <span className="text-danger text-caption">{errors.newPassword.message}</span>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-caption font-semibold">Подтвердите новый пароль</label>
          <Input
            type={showConfirm ? 'text' : 'password'}
            placeholder="Повторите новый пароль"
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
