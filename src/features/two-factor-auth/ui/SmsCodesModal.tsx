import { useMemo, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { IMaskInput } from 'react-imask';

import { Input, Button } from '@/shared/ui/controls';
import { BaseModal } from '@/shared/ui/overlays/BaseModal';
import { useNotify } from '@/entities/notification';
import { useLang } from '@/shared/lib/localization';

import { smsCodesSchema, type SmsCodesFormValues } from '../model/twoFactorAuthSchema';

interface SmsCodesModalProps {
  onClose: () => void;
  onBack: () => void;
}

export function SmsCodesModal({ onClose, onBack }: SmsCodesModalProps) {
  const { t } = useLang();
  const [isCodeSent, setIsCodeSent] = useState(false);
  const { notify, notifyError } = useNotify();

  const schema = useMemo(() => smsCodesSchema(t), [t]);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<SmsCodesFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { phone: '', code: '' },
    mode: 'onChange',
  });

  const onSubmit = async () => {
    try {
      if (!isCodeSent) {
        setIsCodeSent(true);
        notify({
          title: t.settings.security.twoFactorAuth.methods.smsCode.title,
          description:
            t.settings.security.twoFactorAuth.methods.smsCode.notifications?.sent ||
            'Код подтверждения отправлен на указанный номер',
          category: 'system',
        });
        return;
      }

      notify({
        title: t.settings.security.twoFactorAuth.title,
        description:
          t.settings.security.twoFactorAuth.methods.smsCode.notifications?.success ||
          'SMS-аутентификация успешно настроена',
        category: 'system',
      });
      onClose();
    } catch {
      notifyError(
        t.settings.security.twoFactorAuth.methods.smsCode.title,
        t.settings.security.twoFactorAuth.methods.smsCode.notifications?.error ||
          'Введен неверный код из SMS',
      );
    }
  };

  return (
    <BaseModal
      title={t.settings.security.twoFactorAuth.methods.smsCode.title}
      description={t.settings.security.twoFactorAuth.methods.smsCode.fullDescription}
      onClose={onClose}
      footer={
        <div className="mt-2 flex w-full justify-end gap-3">
          <Button variant="secondary" onClick={onBack} disabled={isSubmitting}>
            {t.shared.form.cancel}
          </Button>
          <Button onClick={handleSubmit(onSubmit)} variant="secondary" disabled={isSubmitting}>
            {isSubmitting
              ? t.shared.form.saving || 'Сохранение...'
              : isCodeSent
                ? t.shared.form.save
                : t.settings.security.twoFactorAuth.methods.smsCode.form.getCode}
          </Button>
        </div>
      }
    >
      <div className="flex flex-col gap-4 text-left">
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-1.5">
            <label className="text-caption font-semibold">
              {t.settings.security.twoFactorAuth.methods.smsCode.form.phoneNumber.title}
            </label>
            <div className="flex gap-2">
              <Controller
                control={control}
                name="phone"
                render={({ field: { onChange, value, ref } }) => (
                  <Input
                    as={IMaskInput}
                    mask="+7 (000) 000-00-00"
                    value={value}
                    unmask={true}
                    onAccept={(unmaskedValue: string) => onChange(unmaskedValue)}
                    inputRef={ref}
                    error={!!errors.phone}
                    disabled={isCodeSent}
                    className="flex-1"
                    placeholder="+7 (999) 123-45-67"
                  />
                )}
              />
            </div>
            {errors.phone?.message && (
              <span className="text-danger text-caption">{errors.phone.message}</span>
            )}
          </div>

          {isCodeSent && (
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
          )}
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-foreground-muted text-[11px] font-bold tracking-wide uppercase">
            {t.settings.security.twoFactorAuth.methods.smsCode.howItWorks.title}
          </span>
          <ol className="text-caption text-foreground-muted flex flex-col gap-1.5 font-medium">
            <li className="flex gap-2">
              <span className="text-primary font-bold">1</span>{' '}
              {t.settings.security.twoFactorAuth.methods.smsCode.howItWorks.steps[0]}
            </li>
            <li className="flex gap-2">
              <span className="text-primary font-bold">2</span>{' '}
              {t.settings.security.twoFactorAuth.methods.smsCode.howItWorks.steps[1]}
            </li>
          </ol>
        </div>
      </div>
    </BaseModal>
  );
}
