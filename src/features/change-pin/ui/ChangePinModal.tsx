import { useMemo, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, Check, AlertCircle } from 'lucide-react';

import { Input } from '@/shared/ui/controls';
import { BaseModal } from '@/shared/ui/overlays/BaseModal';
import { useNotify } from '@/entities/notification';
import { useLang } from '@/shared/lib/localization';
import cn from '@/shared/lib/clsx';

import { changePinSchema, type ChangePinFormValues } from '../model/changePinSchema';

interface ChangePinModalProps {
  onClose: () => void;
}

export function ChangePinModal({ onClose }: ChangePinModalProps) {
  const { t } = useLang();
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const { notify, notifyError } = useNotify();

  const schema = useMemo(() => changePinSchema(t), [t]);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<ChangePinFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { currentPin: '', newPin: '', confirmPin: '' },
    mode: 'onChange',
  });

  const newPinValue = useWatch({ control, name: 'newPin' }) || '';

  const isDigitsOnly = /^\d+$/.test(newPinValue);
  const isCorrectLength = newPinValue.length >= 4 && newPinValue.length <= 6;
  const isNotRepeated = !/^(\d)\1+$/.test(newPinValue);
  const isNotSequential = !'012345678909876543210'.includes(newPinValue);

  const requirements = [
    {
      id: 'length',
      label: t.settings.security.changePin.requirements.content[0],
      valid: isDigitsOnly && isCorrectLength,
    },
    {
      id: 'complexity',
      label: t.settings.security.changePin.requirements.content[1],
      valid: newPinValue.length >= 4 && isNotRepeated && isNotSequential,
    },
  ];

  const onSubmit = async () => {
    try {
      notify({
        title: t.settings.security.changePin.title,
        description:
          t.settings.security.changePin.notifications?.success || 'Вы успешно изменили Ваш PIN-код',
        category: 'system',
      });
      onClose();
    } catch {
      notifyError(
        t.settings.security.changePin.title,
        t.settings.security.changePin.notifications?.error ||
          'Произошла ошибка при изменении PIN-кода',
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
      title={t.settings.security.changePin.title}
      description={t.settings.security.changePin.fullDescription}
      isSubmitting={isSubmitting}
      onClose={onClose}
      onConfirm={handleSubmit(onSubmit)}
    >
      <div className="flex flex-col gap-4 text-left">
        <div className="flex flex-col gap-1.5">
          <label className="text-caption font-semibold">
            {t.settings.security.changePin.form.currentPin.title}
          </label>
          <Input
            type={showCurrent ? 'text' : 'password'}
            maxLength={6}
            placeholder="• • • • • •"
            className="tracking-widest"
            error={!!errors.currentPin}
            rightIcon={renderEyeIcon(showCurrent, setShowCurrent)}
            {...register('currentPin')}
          />
          {errors.currentPin?.message && (
            <span className="text-danger text-caption">{errors.currentPin.message}</span>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-caption font-semibold">
            {t.settings.security.changePin.form.newPin.title}
          </label>
          <Input
            type={showNew ? 'text' : 'password'}
            maxLength={6}
            placeholder="• • • • • •"
            className="tracking-widest"
            error={!!errors.newPin}
            rightIcon={renderEyeIcon(showNew, setShowNew)}
            {...register('newPin')}
          />
          {errors.newPin?.message && (
            <span className="text-danger text-caption">{errors.newPin.message}</span>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-caption font-semibold">
            {t.settings.security.changePin.form.renewPin.title}
          </label>
          <Input
            type={showConfirm ? 'text' : 'password'}
            maxLength={6}
            placeholder="• • • • • •"
            className="tracking-widest"
            error={!!errors.confirmPin}
            rightIcon={renderEyeIcon(showConfirm, setShowConfirm)}
            {...register('confirmPin')}
          />
          {errors.confirmPin?.message && (
            <span className="text-danger text-caption">{errors.confirmPin.message}</span>
          )}
        </div>

        <div className="bg-surface-secondary/30 border-border/50 rounded-ui mt-1 flex flex-col gap-2 border p-3.5">
          <span className="text-foreground-muted text-[11px] font-bold tracking-wide uppercase">
            {t.settings.security.changePin.requirements.title}
          </span>
          <div className="flex flex-col gap-1.5 sm:flex-row sm:gap-6">
            {requirements.map((req) => (
              <div
                key={req.id}
                className={cn(
                  'text-caption flex items-center gap-2 font-medium transition-colors duration-200',
                  newPinValue.length === 0
                    ? 'text-foreground-muted'
                    : req.valid
                      ? 'text-success'
                      : 'text-warning',
                )}
              >
                {newPinValue.length === 0 ? (
                  <AlertCircle className="size-4 shrink-0" />
                ) : req.valid ? (
                  <Check className="size-4 shrink-0 stroke-[3px]" />
                ) : (
                  <AlertCircle className="size-4 shrink-0" />
                )}
                {req.label}
              </div>
            ))}
          </div>
        </div>
      </div>
    </BaseModal>
  );
}
